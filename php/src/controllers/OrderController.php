<?php
require_once __DIR__ . '/../models/Order.php';
require_once __DIR__ . '/../models/Store.php';
require_once __DIR__ . '/NotificationController.php';

class OrderController {
    private $pdo;
    private $orderModel;

    public function __construct(PDO $pdo) {
        $this->pdo = $pdo;
        $this->orderModel = new Order($pdo);
    }

    public function showOrderManagement() {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'seller') {
            header('Location: /login');
            exit;
        }

        try {
            $store = Store::findByUserId($this->pdo, (int)$_SESSION['user_id']);
            if (!$store) {
                $_SESSION['flash_errors'] = ['Toko Anda tidak ditemukan.'];
                header('Location: /dashboard');
                exit;
            }
            $store_id = $store['store_id'];

            $statusFilter = $_GET['status'] ?? 'all'; 
            $searchQuery = $_GET['search'] ?? '';

            if (isset($_GET['limit'])) {
                $limit = (int)$_GET['limit'];
                $_SESSION['order_pagination_limit'] = $limit;
            } else if (isset($_SESSION['order_pagination_limit'])) {
                $limit = (int)$_SESSION['order_pagination_limit'];
            } else {
                $limit = 4;
            }

            $currentPage = (int)($_GET['page'] ?? 1);
            $offset = ($currentPage - 1) * $limit;

            $totalOrders = $this->orderModel->countOrdersByStoreId($store_id, $statusFilter, $searchQuery);
            $totalPages = ceil($totalOrders / $limit);

            $orders = $this->orderModel->getOrdersByStoreId($store_id, $limit, $offset, $statusFilter, $searchQuery);
            
            require __DIR__ . '/../views/seller/manage_orders.php';

        } catch (Exception $e) {
            $_SESSION['flash_errors'] = ['Terjadi kesalahan: ' . $e->getMessage()];
            header('Location: /dashboard');
            exit;
        }
    }

    public function handleApproveOrder() {
        header('Content-Type: application/json');
        
        try {
            if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'seller') {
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

            $store = Store::findByUserId($this->pdo, (int)$_SESSION['user_id']);
            $order = $this->orderModel->getOrderById((int)$order_id);

            if (!$order || $order['store_id'] !== $store['store_id'] || $order['status'] !== 'waiting_approval') {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Anda tidak berhak approve order ini.']);
                exit;
            }            $this->orderModel->updateOrderStatus((int)$order_id, 'approved');

            // Send notification to buyer
            NotificationController::notifyOrderStatus(
                $this->pdo,
                (int)$order['buyer_id'],
                (int)$order_id,
                'approved',
                $order['product_name'] ?? ''
            );

            echo json_encode(['success' => true, 'message' => 'Order disetujui.']);
            exit;

        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
            exit;
        }
    }   

    public function handleRejectOrder() {
        header('Content-Type: application/json');
        
        try {
            if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'seller') {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Akses ditolak.']);
                exit;
            }

            $data = json_decode(file_get_contents('php://input'), true);
            $order_id = $data['order_id'] ?? null;
            $reason = trim($data['reason'] ?? '');

            if (!$order_id || empty($reason)) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Order ID atau Alasan tidak boleh kosong.']);
                exit;
            }

            $store = Store::findByUserId($this->pdo, (int)$_SESSION['user_id']);
            $order = $this->orderModel->getOrderById((int)$order_id);

            if (!$order || $order['store_id'] !== $store['store_id'] || $order['status'] !== 'waiting_approval') {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Anda tidak berhak reject order ini.']);
                exit;
            }

            $this->pdo->beginTransaction();

            User::updateBalance($this->pdo, (int)$order['buyer_id'], (int)$order['total_price']);

            $updateData = [
                'status' => 'rejected',
                'rejection_reason' => $reason
            ];            $this->orderModel->updateOrder((int)$order_id, $updateData);

            $this->pdo->commit();

            // Send notification to buyer
            NotificationController::notifyOrderStatus(
                $this->pdo,
                (int)$order['buyer_id'],
                (int)$order_id,
                'rejected',
                $order['product_name'] ?? ''
            );

            echo json_encode(['success' => true, 'message' => 'Order ditolak dan dana telah di-refund.']);
            exit;

        } catch (Exception $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
            exit;
        }
    }
    public function handleSetDelivery() {
        header('Content-Type: application/json');
        
        try {
            if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'seller') {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Akses ditolak.']);
                exit;
            }

            $data = json_decode(file_get_contents('php://input'), true);
            $order_id = $data['order_id'] ?? null;
            $delivery_time = $data['delivery_time'] ?? null;

            if (!$order_id || empty($delivery_time)) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Order ID atau Estimasi Waktu tidak boleh kosong.']);
                exit;
            }

            $store = Store::findByUserId($this->pdo, (int)$_SESSION['user_id']);
            $order = $this->orderModel->getOrderById((int)$order_id);

            if (!$order || $order['store_id'] !== $store['store_id'] || $order['status'] !== 'approved') {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Anda tidak berhak mengirim order ini.']);
                exit;
            }            $updateData = [
                'status' => 'on_delivery',
                'delivery_time' => $delivery_time
            ];
            $this->orderModel->updateOrder((int)$order_id, $updateData);

            // Send notification to buyer
            NotificationController::notifyOrderStatus(
                $this->pdo,
                (int)$order['buyer_id'],
                (int)$order_id,
                'on_delivery',
                $order['product_name'] ?? ''
            );

            echo json_encode(['success' => true, 'message' => 'Order telah dikirim.']);
            exit;

        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
            exit;
        }
    }
}