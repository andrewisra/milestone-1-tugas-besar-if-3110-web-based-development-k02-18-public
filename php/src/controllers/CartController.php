<?php
require_once __DIR__ . '/../models/CartItem.php';  // Include CartItem model

class CartController {
    private $pdo;
    private $cartItemModel;

    public function __construct($pdo) {
        $this->pdo = $pdo;
        $this->cartItemModel = new CartItem($this->pdo);
    }

    // Menampilkan keranjang
    public function showCart() {
        if (!isset($_SESSION['user_id'])) {
            header('Location: /login');
            exit;
        }

        // Ambil semua item di keranjang
        $cartItems = $this->cartItemModel->getCartItems($_SESSION['user_id']);
        $totalPrice = $this->cartItemModel->getTotalPrice($cartItems);

        include __DIR__ . '/../views/cart/index.php';
    }

    // Menambahkan produk ke keranjang
    public function addToCart() {
        if (!isset($_SESSION['user_id'])) {
            header('Location: /login');
            exit;
        }

        $productId = $_POST['product_id'] ?? null;
        $quantity = $_POST['quantity'] ?? 1;

        if (!$productId || $quantity <= 0) {
            header('Location: /cart');
            exit;
        }

        // Validasi dan tambahkan produk ke keranjang
        try {
            $this->cartItemModel->addItemToCart($_SESSION['user_id'], $productId, $quantity);
            $_SESSION['flash_success'] = 'Produk berhasil ditambahkan ke keranjang.';
        } catch (Exception $e) {
            $_SESSION['flash_errors'] = [$e->getMessage()];
        }

        header('Location: /cart');
        exit;
    }

    // Mengupdate item dalam keranjang
    public function updateCart() {
        if (!isset($_SESSION['user_id'])) {
            header('Location: /login');
            exit;
        }

        $cartItemId = $_POST['cart_item_id'] ?? null;
        $quantity = $_POST['quantity'] ?? 1;

        if (!$cartItemId || $quantity <= 0) {
            $_SESSION['flash_errors'] = ['Invalid quantity.'];
            header('Location: /cart');
            exit;
        }

        // Update quantity in cart using model
        try {
            $this->cartItemModel->updateCartItem($cartItemId, $_SESSION['user_id'], $quantity);
            $_SESSION['flash_success'] = 'Keranjang berhasil diperbarui.';
        } catch (Exception $e) {
            $_SESSION['flash_errors'] = [$e->getMessage()];
        }

        header('Location: /cart');
        exit;
    }

    // Menghapus item dari keranjang
    public function removeFromCart() {
        if (!isset($_SESSION['user_id'])) {
            header('Location: /login');
            exit;
        }

        $cartItemId = $_POST['cart_item_id'] ?? null;

        if (!$cartItemId) {
            $_SESSION['flash_errors'] = ['Invalid cart item ID.'];
            header('Location: /cart');
            exit;
        }

        // Remove item from cart using model
        try {
            $this->cartItemModel->removeItemFromCart($cartItemId, $_SESSION['user_id']);
            $_SESSION['flash_success'] = 'Produk berhasil dihapus dari keranjang.';
        } catch (Exception $e) {
            $_SESSION['flash_errors'] = [$e->getMessage()];
        }

        header('Location: /cart');
        exit;
    }
}
?>
