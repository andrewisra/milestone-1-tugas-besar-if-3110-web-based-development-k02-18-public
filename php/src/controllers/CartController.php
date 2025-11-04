<?php
require_once __DIR__ . '/../models/CartItem.php';

class CartController {
    private $pdo;
    private $cartItemModel;

    public function __construct($pdo) {
        $this->pdo = $pdo;
        $this->cartItemModel = new CartItem($this->pdo);
    }

    private function redirect($path) {
        header("Location: {$path}");
        exit;
    }

    private function isAjaxRequest() {
        return (
            (!empty($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest')
            || (isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false)
        );
    }

    private function jsonOrRedirect($success, $message, $redirectPath, $extra = []) {
        if ($this->isAjaxRequest()) {
            header('Content-Type: application/json');
            echo json_encode(array_merge(['success' => $success, 'message' => $message], $extra));
            exit;
        }
        $_SESSION[$success ? 'flash_success' : 'flash_error'] = $message;
        $this->redirect($redirectPath);
    }

    public function showCart() {
        if(empty($_SESSION['role']) || $_SESSION['role'] !== 'buyer') {
            header('Location: /login');
            exit;
        }
        if (empty($_SESSION['user_id'])) {
            return $this->redirect('/login');
        }

        $userId = $_SESSION['user_id'];
        $cartItems = $this->cartItemModel->getCartItems($userId);
        $totalPrice = $this->cartItemModel->getTotalPrice($cartItems);

        include __DIR__ . '/../views/cart/index.php';
    }

    public function addToCart() {
        if (empty($_SESSION['user_id'])) {
            return $this->jsonOrRedirect(false, 'Silakan login terlebih dahulu.', '/login');
        }

        $productId = $_POST['product_id'] ?? null;
        $quantity  = (int)($_POST['quantity'] ?? 1);

        if (!$productId || $quantity < 1) {
            return $this->jsonOrRedirect(false, 'Input tidak valid.', '/cart');
        }

        try {
            $this->cartItemModel->addItemToCart($_SESSION['user_id'], $productId, $quantity);
            return $this->jsonOrRedirect(true, 'Produk berhasil ditambahkan ke keranjang.', '/cart');
        } catch (Exception $e) {
            return $this->jsonOrRedirect(false, 'Terjadi kesalahan: ' . $e->getMessage(), '/cart');
        }
    }

    public function updateCart() {
        if (empty($_SESSION['user_id'])) {
            return $this->jsonOrRedirect(false, 'Silakan login.', '/login');
        }

        $cartItemId = $_POST['cart_item_id'] ?? null;
        $quantity   = (int)($_POST['quantity'] ?? 1);

        if (!$cartItemId || $quantity < 1) {
            return $this->jsonOrRedirect(false, 'Kuantitas tidak valid.', '/cart');
        }

        try {
            $this->cartItemModel->updateCartItem($cartItemId, $_SESSION['user_id'], $quantity);
            $items = $this->cartItemModel->getCartItems($_SESSION['user_id']);
            $total = $this->cartItemModel->getTotalPrice($items);
            return $this->jsonOrRedirect(true, 'Jumlah produk diperbarui.', '/cart', [
                'total_items' => count($items),
                'total_price' => $total
            ]);
        } catch (Exception $e) {
            return $this->jsonOrRedirect(false, 'Terjadi kesalahan: ' . $e->getMessage(), '/cart');
        }
    }

    public function removeFromCart() {
        if (empty($_SESSION['user_id'])) {
            return $this->jsonOrRedirect(false, 'Silakan login.', '/login');
        }

        $cartItemId = $_POST['cart_item_id'] ?? null;
        if (!$cartItemId) {
            return $this->jsonOrRedirect(false, 'Item tidak ditemukan.', '/cart');
        }

        try {
            $this->cartItemModel->removeItemFromCart($cartItemId, $_SESSION['user_id']);
            $items = $this->cartItemModel->getCartItems($_SESSION['user_id']);
            $total = $this->cartItemModel->getTotalPrice($items);
            return $this->jsonOrRedirect(true, 'Produk dihapus dari keranjang.', '/cart', [
                'total_items' => count($items),
                'total_price' => $total
            ]);
        } catch (Exception $e) {
            return $this->jsonOrRedirect(false, 'Gagal menghapus item: ' . $e->getMessage(), '/cart');
        }
    }

    public function checkBalance() {
        if (empty($_SESSION['user_id'])) {
            header('Content-Type: application/json');
            echo json_encode(['success' => false, 'message' => 'Silakan login terlebih dahulu.']);
            return;
        }

        $userId = $_SESSION['user_id'];
        $selectedIds = isset($_POST['selected_ids']) ? explode(',', $_POST['selected_ids']) : [];

        if (empty($selectedIds)) {
            echo json_encode(['success' => false, 'message' => 'Tidak ada item yang dipilih.']);
            return;
        }

        $placeholders = str_repeat('?,', count($selectedIds) - 1) . '?';
        $stmt = $this->pdo->prepare("
            SELECT SUM(p.price * ci.quantity) AS total
            FROM cart_item ci
            JOIN product p ON ci.product_id = p.product_id
            WHERE ci.cart_item_id IN ($placeholders) AND ci.buyer_id = ?
        ");
        $stmt->execute([...$selectedIds, $userId]);
        $total = (float)$stmt->fetchColumn();

        $stmtBal = $this->pdo->prepare("SELECT balance FROM users WHERE user_id = ?");
        $stmtBal->execute([$userId]);
        $balance = (float)$stmtBal->fetchColumn();

        header('Content-Type: application/json');
        echo json_encode([
            'success' => true,
            'enough_balance' => $balance >= $total,
            'balance' => $balance,
            'total' => $total
        ]);
    }


}
?>
