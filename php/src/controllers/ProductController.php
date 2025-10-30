<?php
require_once __DIR__ . '/../models/Product.php';

class ProductController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function showLandingPage($searchQuery = '', $perPage = 6, $page = 1) {
        $offset = ($page - 1) * $perPage; 

        $products = $this->getProducts($searchQuery, $perPage, $offset);

        $totalProducts = $this->getTotalProducts($searchQuery);
        $totalPages = ceil($totalProducts / $perPage);

        include __DIR__ . '/../views/landing/index.php';
    }

    public function search($searchQuery) {
        $perPage = $_GET['perPage'] ?? 6;
        $page = $_GET['page'] ?? 1;
        $this->showLandingPage($searchQuery, $perPage, $page);
    }

    // Fetch products with search query and pagination
    private function getProducts($searchQuery, $perPage, $offset) {
        $query = "
            SELECT p.product_id, p.product_name, p.price, p.main_image_path, s.store_name
            FROM product p
            JOIN store s ON p.store_id = s.store_id
            WHERE p.deleted_at IS NULL
        ";

        // Add search filter if search query is provided
        if ($searchQuery) {
            $query .= " AND p.product_name LIKE :searchQuery";
        }

        $query .= " LIMIT :perPage OFFSET :offset";

        $stmt = $this->pdo->prepare($query);
        
        // Bind values
        if ($searchQuery) {
            $stmt->bindValue(':searchQuery', "%$searchQuery%", PDO::PARAM_STR);
        }
        $stmt->bindValue(':perPage', $perPage, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    // Get total number of products matching search query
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

    // Show product detail page
    public function showProductDetail($productId) {
        if (!$productId) {
            echo "Produk tidak ditemukan.";
            return;
        }

        // Get product details including store name
        $stmt = $this->pdo->prepare('
            SELECT p.*, s.store_name 
            FROM product p
            JOIN store s ON p.store_id = s.store_id
            WHERE p.product_id = :product_id AND p.deleted_at IS NULL
        ');

        $stmt->execute(['product_id' => $productId]);

        $product = $stmt->fetch();

        if (!$product) {
            echo "Produk tidak ditemukan.";
            return;
        }

        // Include the detail view to display the product
        include __DIR__ . '/../views/product/detail.php';
    }
}
?>
