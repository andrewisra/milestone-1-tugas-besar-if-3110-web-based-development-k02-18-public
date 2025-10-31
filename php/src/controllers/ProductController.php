<?php
require_once __DIR__ . '/../models/Product.php';
require_once __DIR__ . '/../models/Store.php';

class ProductController {
    private $pdo;
    private $productModel;

    public function __construct($pdo) {
        $this->pdo = $pdo;
        $this->productModel = new Product($this->pdo);
    }

    public function showLandingPage($searchQuery = '', $perPage = 16, $page = 1) {
        $page = isset($_GET['page']) ? (int)$_GET['page'] : $page;
        $perPage = isset($_GET['perPage']) ? (int)$_GET['perPage'] : $perPage;
        $searchQuery = isset($_GET['search']) ? (string)$_GET['search'] : $searchQuery;

        $offset = ($page - 1) * $perPage; 
        $products = $this->getProducts($searchQuery, $perPage, $offset);
        $totalProducts = $this->getTotalProducts($searchQuery);
        $totalPages = max(1, (int)ceil($totalProducts / $perPage));

        if (isset($_SERVER['HTTP_ACCEPT']) && str_contains($_SERVER['HTTP_ACCEPT'], 'application/json')) {
            header('Content-Type: application/json');
            echo json_encode([
                'products' => $products,
                'totalPages' => $totalPages,
                'page' => $page,
                'perPage' => $perPage,
            ]);
            return;
        }

        include __DIR__ . '/../views/landing/index.php';
    }



    public function search($searchQuery) {
        $perPage = $_GET['perPage'] ?? 16;
        $page = $_GET['page'] ?? 1;
        $this->showLandingPage($searchQuery, $perPage, $page);
    }

    private function getProducts($searchQuery, $perPage, $offset) {
        $query = "
            SELECT p.product_id, p.product_name, p.price, p.main_image_path, s.store_name
            FROM product p
            JOIN store s ON p.store_id = s.store_id
            WHERE p.deleted_at IS NULL
        ";

        if ($searchQuery) {
            $query .= " AND p.product_name LIKE :searchQuery";
        }

        $query .= " LIMIT :perPage OFFSET :offset";

        $stmt = $this->pdo->prepare($query);
        
        if ($searchQuery) {
            $stmt->bindValue(':searchQuery', "%$searchQuery%", PDO::PARAM_STR);
        }
        $stmt->bindValue(':perPage', $perPage, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    private function getTotalProducts($searchQuery) {
        $query = "
            SELECT COUNT(*) 
            FROM product p
            JOIN store s ON p.store_id = s.store_id
            WHERE p.deleted_at IS NULL
        ";

        if ($searchQuery) {
            $query .= " AND p.product_name LIKE :searchQuery";
        }

        $stmt = $this->pdo->prepare($query);
        
        if ($searchQuery) {
            $stmt->bindValue(':searchQuery', "%$searchQuery%", PDO::PARAM_STR);
        }
        $stmt->execute();

        return $stmt->fetchColumn();
    }

    public function showProductDetail($productId) {
        if (!$productId) {
            echo "Produk tidak ditemukan.";
            return;
        }

        $stmt = $this->pdo->prepare('
            SELECT p.*, s.store_name, s.store_description, c.name AS category_name 
            FROM product p
            JOIN store s ON p.store_id = s.store_id
            JOIN category_item ci ON p.product_id = ci.product_id
            JOIN category c ON ci.category_id = c.category_id
            WHERE p.product_id = :product_id AND p.deleted_at IS NULL
        ');

        $stmt->execute(['product_id' => $productId]);

        $product = $stmt->fetch();

        if (!$product) {
            echo "Produk tidak ditemukan.";
            return;
        }

        include __DIR__ . '/../views/product/detail.php';
    }


    private function handleFileUpload($file, string $uploadDir = 'uploads/', string $prefix = 'prod_'): ?string {
        if (!isset($file) || $file['error'] !== UPLOAD_ERR_OK) {
            return null;
        }

        $allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!in_array($file['type'], $allowedTypes)) {
            throw new Exception('Tipe file tidak diizinkan. Gunakan JPG, JPEG, PNG, atau WebP.');
        }

        $maxSize = 2 * 1024 * 1024; 
        if ($file['size'] > $maxSize) {
            throw new Exception('Ukuran file terlalu besar. Maksimal 2MB.');
        }

        $uploadPath = __DIR__ . '/../public/' . $uploadDir;
        if (!is_dir($uploadPath)) {
            mkdir($uploadPath, 0755, true);
        }

        $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
        $fileName = uniqid($prefix) . '.' . $extension;
        $filePath = $uploadPath . $fileName;

        if (!move_uploaded_file($file['tmp_name'], $filePath)) {
            throw new Exception('Gagal mengupload file.');
        }

        return '/public/' . $uploadDir . $fileName;
    }

    public function showAddForm() {
        if (!isset($_SESSION['user_id'])) {
            header('Location: /login');
            exit;
        }
        
        if ($_SESSION['role'] !== 'seller') {
            header('Location: /home'); 
            exit;
        }

        require __DIR__ . '/../views/seller/add_product.php';
    }

    public function handleAddProduct() {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'seller') {
            header('Location: /login');
            exit;
        }
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            exit('Method Not Allowed');
        }

        try {
            $name = trim($_POST['product_name'] ?? '');
            $desc = trim($_POST['description'] ?? '');
            $price = (int)($_POST['price'] ?? 0);
            $stock = (int)($_POST['stock'] ?? 0);
            $imageFile = $_FILES['product_image'] ?? null;

            $errors = [];
            if (strlen($name) === 0 || strlen($name) > 200) {
                $errors[] = 'Nama produk wajib diisi (maks 200 karakter).';
            }
            if (strlen($desc) > 1000) {
                $errors[] = 'Deskripsi terlalu panjang (maks 1000 karakter).';
            }
            if ($price < 1000) {
                $errors[] = 'Harga minimal Rp 1000.';
            }
            if ($stock < 0) {
                $errors[] = 'Stok minimal 0.';
            }
            if ($imageFile === null || $imageFile['error'] !== UPLOAD_ERR_OK) {
                $errors[] = 'Foto produk wajib di-upload.';
            }

            if (!empty($errors)) {
                $_SESSION['flash_errors'] = $errors;
                header('Location: /product/add');
                exit;
            }

            $store = Store::findByUserId($this->pdo, (int)$_SESSION['user_id']);
            if (!$store) {
                throw new Exception('Toko seller tidak ditemukan.');
            }
            $store_id = $store['store_id'];

            $dbPath = $this->handleFileUpload($imageFile, 'uploads/products/', 'prod_');
            if ($dbPath === null) {
                throw new Exception('Gagal memproses upload file.');
            }

            $data = [
                'store_id' => $store_id,
                'name' => $name,
                'description' => $desc,
                'price' => $price,
                'stock' => $stock,
                'image_path' => $dbPath
            ];

            $this->productModel->createProduct($data);
            $_SESSION['flash_success'] = 'Produk berhasil ditambahkan!';
            header('Location: /seller/products');
            exit;

        } catch (Exception $e) {
            $_SESSION['flash_errors'] = [$e->getMessage()];
            header('Location: /product/add');
            exit;
        }
    }
}
?>
