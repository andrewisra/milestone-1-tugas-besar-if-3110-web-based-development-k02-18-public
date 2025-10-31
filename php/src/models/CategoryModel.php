<?php
class CategoryModel {
    private $pdo;

    public function __construct(PDO $pdo) {
        $this->pdo = $pdo;
    }

    public function getAllCategories(): array {
        $stmt = $this->pdo->query("SELECT * FROM category ORDER BY name ASC");
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getCategoryIdsForProduct(int $productId): array {
        $sql = "SELECT category_id FROM category_item WHERE product_id = ?";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([$productId]);
        
        return $stmt->fetchAll(PDO::FETCH_COLUMN, 0); 
    }
    public function setProductCategories(int $productId, array $categoryIds) {
        $this->pdo->beginTransaction();
        try {
            $stmtDel = $this->pdo->prepare("DELETE FROM category_item WHERE product_id = ?");
            $stmtDel->execute([$productId]);

            if (!empty($categoryIds)) {
                $sql = "INSERT INTO category_item (product_id, category_id) VALUES (?, ?)";
                $stmtIns = $this->pdo->prepare($sql);
                
                foreach ($categoryIds as $catId) {
                    $stmtIns->execute([$productId, (int)$catId]);
                }
            }
            
            $this->pdo->commit();
        } catch (Exception $e) {
            $this->pdo->rollBack();
            throw $e;
        }
    }
}
?>