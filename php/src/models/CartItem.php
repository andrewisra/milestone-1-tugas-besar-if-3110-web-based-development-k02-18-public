<?php
class CartItem {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function getCartItems($userId) {
        $stmt = $this->pdo->prepare('
            SELECT ci.cart_item_id, p.product_name, p.price, ci.quantity, 
                   p.main_image_path, s.store_name
            FROM cart_item ci
            JOIN product p ON ci.product_id = p.product_id
            JOIN store s ON p.store_id = s.store_id 
            WHERE ci.buyer_id = :buyer_id
        ');
        $stmt->execute([':buyer_id' => $userId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getTotalPrice($cartItems) {
        $totalPrice = 0;
        foreach ($cartItems as $item) {
            $totalPrice += $item['price'] * $item['quantity'];
        }
        return $totalPrice;
    }

    public function addItemToCart($userId, $productId, $quantity) {
        $stmt = $this->pdo->prepare('
            INSERT INTO cart_item (buyer_id, product_id, quantity)
            VALUES (:buyer_id, :product_id, :quantity)
            ON DUPLICATE KEY UPDATE quantity = quantity + :quantity_added
        ');
        $stmt->execute([
            ':buyer_id' => $userId, 
            ':product_id' => $productId,
            ':quantity' => $quantity,
            ':quantity_added' => $quantity
        ]);
    }

    public function updateCartItem($cartItemId, $userId, $quantity) {
        $stmt = $this->pdo->prepare('
            UPDATE cart_item
            SET quantity = :quantity
            WHERE cart_item_id = :cart_item_id AND buyer_id = :buyer_id
        ');
        return $stmt->execute([
            ':cart_item_id' => $cartItemId,
            ':quantity' => $quantity,
            ':buyer_id' => $userId
        ]);
    }

    public function removeItemFromCart($cartItemId, $userId) {
        $stmt = $this->pdo->prepare('
            DELETE FROM cart_item
            WHERE cart_item_id = :cart_item_id AND buyer_id = :buyer_id
        ');
        return $stmt->execute([
            ':cart_item_id' => $cartItemId,
            ':buyer_id' => $userId
        ]);
    }

    public function getCartItemsByIds($userId, array $cartItemIds) {
        if (empty($cartItemIds)) {
            return [];
        }
        $inPlaceholders = implode(',', array_fill(0, count($cartItemIds), '?'));
        
        $sql = "
            SELECT 
                ci.cart_item_id, p.product_id, p.product_name, p.price, ci.quantity, 
                p.main_image_path, p.stock, s.store_name, p.store_id
            FROM 
                cart_item ci
            JOIN 
                product p ON ci.product_id = p.product_id
            JOIN 
                store s ON p.store_id = s.store_id 
            WHERE 
                ci.buyer_id = ? 
                AND ci.cart_item_id IN ($inPlaceholders)
                AND p.deleted_at IS NULL
        ";
        
        $params = array_merge([$userId], $cartItemIds);
        
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function removeItemsByIds(int $userId, array $cartItemIds): bool {
        if (empty($cartItemIds)) {
            return true;
        }
        $inPlaceholders = implode(',', array_fill(0, count($cartItemIds), '?'));
        
        $sql = "DELETE FROM cart_item 
                WHERE buyer_id = ? AND cart_item_id IN ($inPlaceholders)";
        
        $params = array_merge([$userId], $cartItemIds);
        
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute($params);
    }
}

?>
