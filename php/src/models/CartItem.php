<?php
class CartItem {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // Mendapatkan semua item di keranjang berdasarkan buyer_id
    public function getCartItems($userId) {
        $stmt = $this->pdo->prepare('
            SELECT ci.cart_item_id, p.product_name, p.price, ci.quantity, p.main_image_path, s.store_name
            FROM cart_item ci
            JOIN product p ON ci.product_id = p.product_id
            JOIN store s ON p.store_id = s.store_id 
            WHERE ci.buyer_id = :buyer_id
        ');
        $stmt->execute([':buyer_id' => $userId]);
        return $stmt->fetchAll();
    }

    // Menghitung total harga keranjang
    public function getTotalPrice($cartItems) {
        $totalPrice = 0;
        foreach ($cartItems as $item) {
            $totalPrice += $item['price'] * $item['quantity'];
        }
        return $totalPrice;
    }

    // Menambahkan item ke dalam keranjang
    public function addItemToCart($userId, $productId, $quantity) {
        $stmt = $this->pdo->prepare('
            INSERT INTO cart_item (buyer_id, product_id, quantity)
            VALUES (:buyer_id, :product_id, :quantity)
            ON DUPLICATE KEY UPDATE quantity = quantity + :quantity
        ');
        $stmt->execute([
            ':buyer_id' => $userId,
            ':product_id' => $productId,
            ':quantity' => $quantity
        ]);
    }

    // Mengupdate quantity cart item
    public function updateCartItem($cartItemId, $userId, $quantity) {
        $stmt = $this->pdo->prepare('
            UPDATE cart_item
            SET quantity = :quantity
            WHERE cart_item_id = :cart_item_id AND buyer_id = :buyer_id
        ');
        $stmt->execute([
            ':cart_item_id' => $cartItemId,
            ':quantity' => $quantity,
            ':buyer_id' => $userId
        ]);
    }

    // Menghapus item dari keranjang
    public function removeItemFromCart($cartItemId, $userId) {
        $stmt = $this->pdo->prepare('
            DELETE FROM cart_item
            WHERE cart_item_id = :cart_item_id AND buyer_id = :buyer_id
        ');
        $stmt->execute([
            ':cart_item_id' => $cartItemId,
            ':buyer_id' => $userId
        ]);
    }
}
?>
