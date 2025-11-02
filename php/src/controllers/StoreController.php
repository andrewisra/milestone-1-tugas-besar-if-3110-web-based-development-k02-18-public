<?php
class StoreController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function showStoreProfile() {
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo "ID toko tidak diberikan.";
            return;
        }

        $storeId = intval($_GET['id']);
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
                p.*, 
                s.store_name,
                cat.categories  -- Ambil kategori dari subquery
            FROM product p
            JOIN store s ON p.store_id = s.store_id

            -- Subquery 'tabel virtual' untuk kategori
            LEFT JOIN (
                SELECT 
                    ci.product_id, 
                    GROUP_CONCAT(c.name SEPARATOR ', ') as categories
                FROM category_item ci
                LEFT JOIN category c ON ci.category_id = c.category_id
                GROUP BY ci.product_id
            ) AS cat ON p.product_id = cat.product_id

            WHERE p.store_id = :store_id AND p.deleted_at IS NULL

            -- Tidak perlu GROUP BY atau DISTINCT di query utama
            ORDER BY p.created_at DESC
        ");

        $productStmt->execute(['store_id' => $storeId]);
        $products = $productStmt->fetchAll(PDO::FETCH_ASSOC);

        include __DIR__ . '/../views/store_detail/index.php';
    }
}
