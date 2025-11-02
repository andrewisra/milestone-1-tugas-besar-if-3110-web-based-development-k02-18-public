<?php
class StoreController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function showStoreProfile() {
        if($_SESSION['role'] !== 'seller') {
            header('Location: /login');
            exit;
        }

        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo "ID toko tidak diberikan.";
            return;
        }

        $storeId = intval($_GET['id']);

        // Ambil data toko
        $storeStmt = $this->pdo->prepare("
            SELECT s.store_id, s.store_name, s.store_description, 
                   u.name AS owner_name, u.email AS owner_email
            FROM store s
            JOIN users u ON s.user_id = u.user_id
            WHERE s.store_id = :store_id
        ");
        $storeStmt->execute(['store_id' => $storeId]);
        $store = $storeStmt->fetch(PDO::FETCH_ASSOC);

        if (!$store) {
            http_response_code(404);
            echo "Toko tidak ditemukan.";
            return;
        }

        $productStmt = $this->pdo->prepare("
            SELECT 
                DISTINCT p.product_id,
                p.product_name,
                p.price,
                p.main_image_path,
                s.store_name
            FROM product p
            JOIN store s ON p.store_id = s.store_id
            LEFT JOIN category_item ci ON ci.product_id = p.product_id
            LEFT JOIN category c ON c.category_id = ci.category_id
            WHERE p.store_id = :store_id
            AND p.deleted_at IS NULL
        ");
        $productStmt->execute(['store_id' => $storeId]);
        $products = $productStmt->fetchAll(PDO::FETCH_ASSOC);

        include __DIR__ . '/../views/store_detail/index.php';
    }
}
