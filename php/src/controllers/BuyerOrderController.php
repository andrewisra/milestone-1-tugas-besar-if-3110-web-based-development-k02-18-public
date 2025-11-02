<?php
require_once __DIR__ . '/../models/Order.php';
require_once __DIR__ . '/../models/Store.php';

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
        
        $this->pdo->beginTransaction();

        try {
            if (empty($_SESSION['user_id']) || $_SESSION['role'] !== 'buyer') {
                throw new Exception('Akses ditolak.', 403);
            }

            $data = json_decode(file_get_contents('php://input'), true);
            $order_id = $data['order_id'] ?? null;

            if (!$order_id) {
                throw new Exception('Order ID tidak ada.', 400);
            }

            $buyer_id = (int)$_SESSION['user_id'];
            $order = $this->orderModel->getOrderById((int)$order_id);

            if (!$order || $order['buyer_id'] !== $buyer_id || $order['status'] !== 'on_delivery') {
                throw new Exception('Anda tidak berhak mengonfirmasi order ini.', 403);
            }

            $updateData = [
                'status' => 'received',
                'received_at' => date('Y-m-d H:i:s')
            ];
            $this->orderModel->updateOrder((int)$order_id, $updateData);
            Store::addBalance($this->pdo, (int)$order['store_id'], (int)$order['total_price']);

            $this->pdo->commit();

            echo json_encode(['success' => true, 'message' => 'Pesanan telah dikonfirmasi diterima. Saldo telah diteruskan ke seller.']);
            exit;

        } catch (Exception $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            $code = $e->getCode() >= 400 ? $e->getCode() : 500;
            http_response_code($code);
            
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
            exit;
        }
    }
}