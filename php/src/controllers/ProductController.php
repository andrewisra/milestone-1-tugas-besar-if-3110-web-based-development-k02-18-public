<?php
require_once __DIR__ . '/../models/Product.php';
require_once __DIR__ . '/../models/Store.php';
require_once __DIR__ . '/../models/CategoryModel.php';
require_once __DIR__ . '/../lib/htmlpurifier-4.15.0/library/HTMLPurifier.auto.php';

class ProductController {
    private $pdo;
    private $productModel;
    private $categoryModel;
    private $purifier;

    public function __construct($pdo) {
        $this->pdo = $pdo;
        $this->productModel = new Product($this->pdo);
        $this->categoryModel = new CategoryModel($this->pdo); 
        $cache_path = __DIR__ . '/../public/uploads/purifier_cache';
        if (!is_dir($cache_path)) {
            mkdir($cache_path, 0777, true); 
        }

        $config = HTMLPurifier_Config::createDefault();
        $config->set('Cache.SerializerPath', $cache_path);
        $config->set('HTML.Allowed', 'p,b,strong,i,em,u,ul,ol,li,a[href]');
        $config->set('HTML.TargetBlank', true);
        $this->purifier = new HTMLPurifier($config);
    }

    public function showLandingPage($searchQuery = '', $perPage = 16, $page = 1) {
        $page        = isset($_GET['page']) ? (int)$_GET['page'] : $page;
        $perPage     = isset($_GET['perPage']) ? (int)$_GET['perPage'] : $perPage;
        $searchQuery = isset($_GET['search']) ? trim((string)$_GET['search']) : $searchQuery;
        $category    = $_GET['category'] ?? '';
        $sort        = $_GET['sort'] ?? '';
        $minPrice    = $_GET['min_price'] ?? '';
        $maxPrice    = $_GET['max_price'] ?? '';

        $offset = ($page - 1) * $perPage;

        $products = $this->getProducts($searchQuery, $category, $minPrice, $maxPrice, $sort, $perPage, $offset);
        $totalProducts = $this->getTotalProducts($searchQuery, $category, $minPrice, $maxPrice);
        $totalPages = max(1, (int)ceil($totalProducts / $perPage));

        $categories = $this->getAllCategories();

        include __DIR__ . '/../views/landing/index.php';
    }

    private function getProducts($searchQuery, $category, $minPrice, $maxPrice, $sort, $perPage, $offset) {
        $perPage = (int)$perPage;
        $offset  = (int)$offset;

        $query = "
            SELECT DISTINCT 
                p.product_id,
                p.product_name,
                p.price,
                p.main_image_path,
                s.store_name,
                p.created_at
            FROM product p
            JOIN store s ON p.store_id = s.store_id
            LEFT JOIN category_item ci ON ci.product_id = p.product_id
            LEFT JOIN category c ON c.category_id = ci.category_id
            WHERE p.deleted_at IS NULL
        ";

        if ($searchQuery) {
            $query .= "
                AND (
                    p.product_name LIKE :pname 
                    OR s.store_name LIKE :sname 
                    OR c.name LIKE :cname
                )
            ";
        }

        if ($category) {
            $query .= " AND c.category_id = :category_id ";
        }

        if ($minPrice) {
            $query .= " AND p.price >= :min_price ";
        }
        if ($maxPrice) {
            $query .= " AND p.price <= :max_price ";
        }

        if ($sort === 'price_asc') {
            $query .= " ORDER BY p.price ASC ";
        } elseif ($sort === 'price_desc') {
            $query .= " ORDER BY p.price DESC ";
        } elseif ($sort === 'newest') {
            $query .= " ORDER BY p.created_at DESC ";
        } else {
            $query .= " ORDER BY p.product_name ASC ";
        }

        $query .= " LIMIT :perPage OFFSET :offset ";

        $stmt = $this->pdo->prepare($query);

        if ($searchQuery) {
            $like = "%{$searchQuery}%";
            $stmt->bindValue(':pname', $like, PDO::PARAM_STR);
            $stmt->bindValue(':sname', $like, PDO::PARAM_STR);
            $stmt->bindValue(':cname', $like, PDO::PARAM_STR);
        }
        if ($category) {
            $stmt->bindValue(':category_id', (int)$category, PDO::PARAM_INT);
        }
        if ($minPrice) {
            $stmt->bindValue(':min_price', (int)$minPrice, PDO::PARAM_INT);
        }
        if ($maxPrice) {
            $stmt->bindValue(':max_price', (int)$maxPrice, PDO::PARAM_INT);
        }
        $stmt->bindValue(':perPage', (int)$perPage, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);

        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    private function getTotalProducts($searchQuery, $category, $minPrice, $maxPrice) {
        $query = "
            SELECT COUNT(DISTINCT p.product_id)
            FROM product p
            JOIN store s ON p.store_id = s.store_id
            LEFT JOIN category_item ci ON ci.product_id = p.product_id
            LEFT JOIN category c ON c.category_id = ci.category_id
            WHERE p.deleted_at IS NULL
        ";

        if ($searchQuery) {
            $query .= "
                AND (
                    p.product_name LIKE :pname 
                    OR s.store_name LIKE :sname 
                    OR c.name LIKE :cname
                )
            ";
        }
        if ($category) {
            $query .= " AND c.category_id = :category_id ";
        }
        if ($minPrice) {
            $query .= " AND p.price >= :min_price ";
        }
        if ($maxPrice) {
            $query .= " AND p.price <= :max_price ";
        }

        $stmt = $this->pdo->prepare($query);
        if ($searchQuery) {
            $like = "%{$searchQuery}%";
            $stmt->bindValue(':pname', $like, PDO::PARAM_STR);
            $stmt->bindValue(':sname', $like, PDO::PARAM_STR);
            $stmt->bindValue(':cname', $like, PDO::PARAM_STR);
        }
        if ($category) {
            $stmt->bindValue(':category_id', (int)$category, PDO::PARAM_INT);
        }
        if ($minPrice) {
            $stmt->bindValue(':min_price', (int)$minPrice, PDO::PARAM_INT);
        }
        if ($maxPrice) {
            $stmt->bindValue(':max_price', (int)$maxPrice, PDO::PARAM_INT);
        }

        $stmt->execute();
        return (int)$stmt->fetchColumn();
    }

    private function getAllCategories() {
        $query = "SELECT category_id, name FROM category ORDER BY name ASC";
        $stmt = $this->pdo->query($query);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

public function showProductDetail($productId) {
        if (!$productId) {
            echo "Produk tidak ditemukan.";
            return;
        }

        $stmt = $this->pdo->prepare('
            SELECT 
                p.*, 
                s.store_name, 
                s.store_description,
                cat.categories  -- Ambil hasil dari subquery
            FROM product p
            JOIN store s ON p.store_id = s.store_id
            
            LEFT JOIN (
                SELECT 
                    ci.product_id, 
                    GROUP_CONCAT(c.name SEPARATOR ", ") as categories
                FROM category_item ci
                JOIN category c ON ci.category_id = c.category_id
                GROUP BY ci.product_id
            ) AS cat ON p.product_id = cat.product_id
            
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

        $all_categories = $this->categoryModel->getAllCategories();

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
            $desc = $this->purifier->purify($_POST['description'] ?? '');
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

            $product_id = $this->productModel->createProduct($data);
            $selected_categories = $_POST['categories'] ?? [];
            $this->categoryModel->setProductCategories((int)$product_id, $selected_categories);
            $_SESSION['flash_success'] = 'Produk berhasil ditambahkan!';
            header('Location: /seller/products');
            exit;

        } catch (Exception $e) {
            $_SESSION['flash_errors'] = [$e->getMessage()];
            header('Location: /product/add');
            exit;
        }
    }

    public function showProductManagement() {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'seller') {
            header('Location: /login');
            exit;
        }

        try {
            $store = Store::findByUserId($this->pdo, (int)$_SESSION['user_id']);
            if (!$store) {
                $_SESSION['flash_errors'] = ['Toko Anda tidak ditemukan.'];
                header('Location: /dashboard');
                exit;
            }
            $store_id = $store['store_id'];

            if (isset($_GET['limit'])) {
                $limit = (int)$_GET['limit'];
                $_SESSION['product_pagination_limit'] = $limit;
            } else if (isset($_SESSION['product_pagination_limit'])) {
                $limit = (int)$_SESSION['product_pagination_limit'];
            } else {
                $limit = 4;
            }

            $currentPage = (int)($_GET['page'] ?? 1);
            $offset = ($currentPage - 1) * $limit;  

            $totalProducts = $this->productModel->countProductsByStoreId($store_id);
            $totalPages = ceil($totalProducts / $limit);

            $products = $this->productModel->getProductsByStoreId($store_id, $limit, $offset);

            require __DIR__ . '/../views/seller/manage_products.php';

        } catch (Exception $e) {
            $_SESSION['flash_errors'] = ['Terjadi kesalahan: ' . $e->getMessage()];
            header('Location: /dashboard');
            exit;
        }
    }

    public function handleDeleteProduct() {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'seller') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Akses ditolak.']);
            exit;
        }

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method Not Allowed.']);
            exit;
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        $product_id = $data['product_id'] ?? null;

        if (!$product_id) {
            http_response_code(400); 
            echo json_encode(['success' => false, 'message' => 'Product ID tidak ada.']);
            exit;
        }

        try {
            $store = Store::findByUserId($this->pdo, (int)$_SESSION['user_id']);
            $product = $this->productModel->getProductById((int)$product_id);

            if (!$product || $product['store_id'] !== $store['store_id']) {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Anda tidak berhak menghapus produk ini.']);
                exit;
            }

            $this->productModel->deleteProduct((int)$product_id);

            header('Content-Type: application/json');
            echo json_encode(['success' => true, 'message' => 'Produk berhasil dihapus.']);
            exit;

        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Server error: ' . $e->getMessage()]);
            exit;
        }
    }

    public function showEditForm() {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'seller') {
            header('Location: /login');
            exit;
        }

        $product_id = $_GET['id'] ?? null;
        if (!$product_id) {
            http_response_code(400);
            echo "Product ID tidak ada.";
            exit;
        }

        try {
            $product = $this->productModel->getProductById((int)$product_id);

            $store = Store::findByUserId($this->pdo, (int)$_SESSION['user_id']);
            
            if (!$product || $product['store_id'] !== $store['store_id']) {
                http_response_code(403);
                echo "Anda tidak berhak mengedit produk ini.";
                exit;
            }
            $all_categories = $this->categoryModel->getAllCategories();
            $selected_category_ids = $this->categoryModel->getCategoryIdsForProduct((int)$product_id);

            require __DIR__ . '/../views/seller/edit_product.php';

        } catch (Exception $e) {
            http_response_code(500);
            echo "Terjadi kesalahan: " . $e->getMessage();
            exit;
        }
    }

    public function handleEditProduct() {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'seller') {
            header('Location: /login');
            exit;
        }
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            exit('Method Not Allowed');
        }

        try {
            $product_id = (int)($_POST['product_id'] ?? 0);
            $name = trim($_POST['product_name'] ?? '');
            $desc = $this->purifier->purify($_POST['description'] ?? '');
            $price = (int)($_POST['price'] ?? 0);
            $stock = (int)($_POST['stock'] ?? 0);
            $imageFile = $_FILES['product_image'] ?? null;

            $errors = [];
            if (strlen($name) === 0 || strlen($name) > 200) $errors[] = 'Nama produk wajib diisi (maks 200 karakter).';
            if (strlen($desc) > 1000) $errors[] = 'Deskripsi terlalu panjang (maks 1000 karakter).';
            if ($price < 1000) $errors[] = 'Harga minimal Rp 1000.';
            if ($stock < 0) $errors[] = 'Stok minimal 0.';
            if (!$product_id) $errors[] = 'ID Produk tidak valid.';

            $store = Store::findByUserId($this->pdo, (int)$_SESSION['user_id']);
            $product = $this->productModel->getProductById($product_id);
            
            if (!$product || $product['store_id'] !== $store['store_id']) {
                $errors[] = 'Anda tidak berhak mengedit produk ini.';
            }

            if (!empty($errors)) {
                $_SESSION['flash_errors'] = $errors;
                header("Location: /product/edit?id=" . $product_id); 
                exit;
            }

            $data = [
                'name' => $name,
                'description' => $desc,
                'price' => $price,
                'stock' => $stock
            ];

            if (isset($imageFile) && $imageFile['error'] === UPLOAD_ERR_OK) {
                $dbPath = $this->handleFileUpload($imageFile, 'uploads/products/', 'prod_');
                if ($dbPath) {
                    $data['image_path'] = $dbPath;
                } else {
                    throw new Exception('Gagal memproses upload file baru.');
                }
            }

            $this->productModel->updateProduct($product_id, $data);
            $selected_categories = $_POST['categories'] ?? [];
            $this->categoryModel->setProductCategories((int)$product_id, $selected_categories);

            $_SESSION['flash_success'] = 'Produk berhasil diperbarui!';
            header('Location: /seller/products');
            exit;

        } catch (Exception $e) {
            $_SESSION['flash_errors'] = ['Terjadi kesalahan: ' . $e->getMessage()];
            header("Location: /product/edit?id=" . $product_id);
            exit;
        }
    }
}
?>
