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

    public function handleConfirmReceived() {
        header('Content-Type: application/json');
        
        try {
            if (empty($_SESSION['user_id']) || $_SESSION['role'] !== 'buyer') {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Akses ditolak.']);
                exit;
            }

            $data = json_decode(file_get_contents('php://input'), true);
            $order_id = $data['order_id'] ?? null;

            if (!$order_id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Order ID tidak ada.']);
                exit;
            }

            $buyer_id = (int)$_SESSION['user_id'];
            $order = $this->orderModel->getOrderById((int)$order_id);

            if (!$order || $order['buyer_id'] !== $buyer_id || $order['status'] !== 'on_delivery') {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Anda tidak berhak mengonfirmasi order ini.']);
                exit;
            }

            $updateData = [
                'status' => 'received',
                'received_at' => date('Y-m-d H:i:s')
            ];
            $this->orderModel->updateOrder((int)$order_id, $updateData);
            echo json_encode(['success' => true, 'message' => 'Pesanan telah dikonfirmasi diterima.']);
            exit;

        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
            exit;
        }
    }
}