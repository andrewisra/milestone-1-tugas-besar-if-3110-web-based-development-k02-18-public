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

    public function handleUpdateStoreInfo() {
        if (empty($_SESSION['user_id']) || $_SESSION['role'] !== 'seller') {
            header('Location: /login');
            exit;
        }

        $store_name = trim($_POST['store_name'] ?? '');
        $store_desc = trim($_POST['store_description'] ?? '');

        $user_id = (int)$_SESSION['user_id'];

        try {
            $errors = [];
            if (empty($store_name) || strlen($store_name) < 3) {
                $errors[] = 'Nama toko minimal 3 karakter';
            }
            if (empty($store_desc)) {
                $errors[] = 'Deskripsi toko tidak boleh kosong';
            }

            if (!empty($errors)) {
                $_SESSION['flash_errors'] = $errors;
                header('Location: /dashboard');
                exit;
            }

            $data = [
                'store_name' => $store_name,
                'store_description' => $store_desc
            ];

            Store::updateByUserId($this->pdo, $user_id, $data);

            $_SESSION['flash_success'] = 'Info toko berhasil diperbarui.';
            header('Location: /dashboard');
            exit;

        } catch (Exception $e) {
            $_SESSION['flash_errors'] = ['Gagal memperbarui info: ' . $e->getMessage()];
            header('Location: /dashboard');
            exit;
        }
    }
}