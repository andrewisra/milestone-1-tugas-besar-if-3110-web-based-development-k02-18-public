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

    public function getProductsByStoreId(int $storeId) {
        $stmt = $this->pdo->prepare("
            SELECT * FROM product 
            WHERE store_id = ? AND deleted_at IS NULL
            ORDER BY created_at DESC
        ");
        $stmt->execute([$storeId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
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
}
?>
