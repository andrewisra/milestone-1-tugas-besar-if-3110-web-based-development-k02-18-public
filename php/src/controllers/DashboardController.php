<?php
require_once __DIR__ . '/../models/Store.php';
require_once __DIR__ . '/../models/Product.php';
require_once __DIR__ . '/../models/Order.php';

class DashboardController {
    private $pdo;
    private $productModel;
    private $orderModel;

    public function __construct(PDO $pdo) {
        $this->pdo = $pdo;
        $this->productModel = new Product($pdo);
        $this->orderModel = new Order($pdo);
    }

    public function showDashboard() {
        if (!isset($_SESSION['user_id']) || !isset($_SESSION['role']) || $_SESSION['role'] !== 'seller') {
            header('Location: /login');
            exit;
        }

        try {
            $store = Store::findByUserId($this->pdo, (int)$_SESSION['user_id']);
            if (!$store) {
                $_SESSION['flash_errors'] = ['Toko Anda tidak ditemukan.'];
                header('Location: /login'); 
                exit;
            }
            $store_id = $store['store_id'];
            
            $stats['total_products'] = $this->productModel->countByStoreId($store_id);
            
            $stats['pending_orders'] = $this->orderModel->countByStoreIdAndStatus($store_id, 'waiting_approval');
            
            $stats['low_stock_products'] = $this->productModel->countLowStockByStoreId($store_id, 10);
            
            $stats['total_revenue'] = $this->orderModel->sumRevenueByStoreId($store_id);;
            
            require __DIR__ . '/../views/seller/dashboard.php';

        } catch (Exception $e) {
            $_SESSION['flash_errors'] = ['Terjadi kesalahan: ' . $e->getMessage()];
            header('Location: /home');
            exit;
        }
    }
}