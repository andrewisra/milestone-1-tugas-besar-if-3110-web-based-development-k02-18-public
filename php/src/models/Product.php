<?php
class Product {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function getAllProducts() {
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

    public function getProductsByStoreId(int $storeId, int $limit, int $offset): array {
        $sql = "
            SELECT 
                p.*, 
                GROUP_CONCAT(c.name SEPARATOR ', ') as categories
            FROM 
                product p
            LEFT JOIN 
                category_item ci ON p.product_id = ci.product_id
            LEFT JOIN 
                category c ON ci.category_id = c.category_id
            WHERE 
                p.store_id = ? AND p.deleted_at IS NULL
            GROUP BY 
                p.product_id
            ORDER BY 
                p.created_at DESC
            LIMIT ? OFFSET ? 
        ";
        
        $stmt = $this->pdo->prepare($sql);
        $stmt->bindValue(1, $storeId, PDO::PARAM_INT);
        $stmt->bindValue(2, $limit, PDO::PARAM_INT);
        $stmt->bindValue(3, $offset, PDO::PARAM_INT);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function countProductsByStoreId(int $storeId): int {
        
        $sql = "SELECT COUNT(product_id) 
                FROM product 
                WHERE store_id = ? AND deleted_at IS NULL";
        
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([$storeId]);
        
        return (int)$stmt->fetchColumn(); 
    }

    public function getProductById(int $productId) {
        $stmt = $this->pdo->prepare("
            SELECT * FROM product 
            WHERE product_id = ? AND deleted_at IS NULL
        ");
        $stmt->execute([$productId]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function createProduct(array $data) {
        $sql = "INSERT INTO product (store_id, product_name, description, price, stock, main_image_path) 
                VALUES (:store_id, :product_name, :description, :price, :stock, :image_path)";
        
        $stmt = $this->pdo->prepare($sql);
        
        $stmt->execute([
            ':store_id'       => $data['store_id'],
            ':product_name'   => $data['name'],
            ':description'    => $data['description'],
            ':price'          => $data['price'],
            ':stock'          => $data['stock'],
            ':image_path'     => $data['image_path']
        ]);

        return $this->pdo->lastInsertId();
    }

    public function updateProduct(int $productId, array $data) {
        $sql = "UPDATE product SET 
                    product_name = :product_name, 
                    description = :description, 
                    price = :price, 
                    stock = :stock";
        
        $params = [
            ':product_name' => $data['name'],
            ':description'  => $data['description'],
            ':price'        => $data['price'],
            ':stock'        => $data['stock'],
            ':product_id'   => $productId
        ];

        if (isset($data['image_path']) && $data['image_path'] !== null) {
            $sql .= ", main_image_path = :image_path";
            $params[':image_path'] = $data['image_path'];
        }

        $sql .= " WHERE product_id = :product_id";

        $stmt = $this->pdo->prepare($sql);
        
        return $stmt->execute($params);
    }

    public function deleteProduct(int $productId) {
        $sql = "UPDATE product SET deleted_at = NOW() WHERE product_id = ?";
        
        $stmt = $this->pdo->prepare($sql);
        
        return $stmt->execute([$productId]);
    }

    public function countByStoreId(int $storeId): int {
        $sql = "SELECT COUNT(product_id) 
                FROM product 
                WHERE store_id = ? AND deleted_at IS NULL";
        
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([$storeId]);
        
        return (int)$stmt->fetchColumn(); 
    }

    public function countLowStockByStoreId(int $storeId, int $stockLimit = 10): int {
        $sql = "SELECT COUNT(product_id) 
                FROM product 
                WHERE store_id = ? 
                  AND stock < ? 
                  AND deleted_at IS NULL";
        
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([$storeId, $stockLimit]);
        
        return (int)$stmt->fetchColumn();
    }

    public function decreaseStock(int $productId, int $quantityToDecrease): bool {
        $sql = "UPDATE product SET stock = stock - ? WHERE product_id = ?";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([$quantityToDecrease, $productId]);
    }
}
?>
