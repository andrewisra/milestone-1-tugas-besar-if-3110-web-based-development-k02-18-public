<?php
class Product {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function getAllProducts() {
        // Mengambil produk dengan urutan acak (limit 5 produk)
        $stmt = $this->pdo->query("SELECT * FROM product WHERE deleted_at IS NULL ORDER BY RAND() LIMIT 5");
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getProductsByCategory($categoryId) {
        $stmt = $this->pdo->prepare("
            SELECT p.* FROM product p
            JOIN category_item ci ON p.product_id = ci.product_id
            WHERE ci.category_id = ?
        ");
        $stmt->execute([$categoryId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
?>
