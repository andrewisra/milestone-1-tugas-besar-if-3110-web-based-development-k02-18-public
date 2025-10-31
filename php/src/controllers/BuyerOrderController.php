<?php
require_once __DIR__ . '/../models/Order.php';

class BuyerOrderController {
    private $pdo;
    private $orderModel;

    public function __construct(PDO $pdo) {
        $this->pdo = $pdo;
        $this->orderModel = new Order($pdo);
    }

    public function showOrderHistory() {
        if (empty($_SESSION['user_id'])) {
            header('Location: /login');
            exit;
        }
        
        if ($_SESSION['role'] !== 'buyer') {
            header('Location: /dashboard'); 
            exit;
        }

        try {
            $buyer_id = (int)$_SESSION['user_id'];

            $statusFilter = $_GET['status'] ?? 'all'; 

            $orders = $this->orderModel->getOrdersByBuyerId($buyer_id, $statusFilter);

            require __DIR__ . '/../views/buyer/order_history.php';

        } catch (Exception $e) {
            $_SESSION['flash_errors'] = ['Terjadi kesalahan: ' . $e->getMessage()];
            header('Location: /home');
            exit;
        }
    }
}