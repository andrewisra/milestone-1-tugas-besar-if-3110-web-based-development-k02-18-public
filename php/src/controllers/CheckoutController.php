<?php
require_once __DIR__ . '/../models/CartItem.php';
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../models/Product.php';
require_once __DIR__ . '/../models/Order.php';
require_once __DIR__ . '/NotificationController.php';

class CheckoutController {
    private $pdo;
    private $cartItemModel;
    private $productModel;
    private $orderModel;

    public function __construct(PDO $pdo) {
        $this->pdo = $pdo;
        $this->cartItemModel = new CartItem($pdo);
        $this->productModel = new Product($pdo);
        $this->orderModel = new Order($pdo);
    }

    public function showCheckoutPage() {
        if (empty($_SESSION['user_id']) || $_SESSION['role'] !== 'buyer') {
            header('Location: /login');
            exit;
        }

        $buyer_id = (int)$_SESSION['user_id'];
        
        $itemIdsStr = $_GET['items'] ?? '';
        if (empty($itemIdsStr)) {
            $_SESSION['flash_errors'] = ['Tidak ada item yang dipilih untuk checkout.'];
            header('Location: /cart');
            exit;
        }
        
        $itemIds = explode(',', $itemIdsStr);

        try {
            $user = User::getUserDetails($this->pdo, $buyer_id);
            
            $items = $this->cartItemModel->getCartItemsByIds($buyer_id, $itemIds);

            if (empty($items)) {
                $_SESSION['flash_errors'] = ['Item yang dipilih tidak valid.'];
                header('Location: /cart');
                exit;
            }

            $stores = [];
            $grandTotal = 0;
            $isStockProblem = false;

            foreach ($items as $item) {
                if ($item['stock'] < $item['quantity']) {
                    $item['stock_problem'] = true; 
                    $isStockProblem = true;
                }
                
                $stores[$item['store_name']]['items'][] = $item;
                
                if (!isset($stores[$item['store_name']]['subtotal'])) {
                    $stores[$item['store_name']]['subtotal'] = 0;
                }
                $stores[$item['store_name']]['subtotal'] += $item['price'] * $item['quantity'];
                
                $grandTotal += $item['price'] * $item['quantity'];
            }
            
            $isBalanceProblem = ($user['balance'] < $grandTotal);
            
            $canCheckout = (!$isStockProblem && !$isBalanceProblem);

            require __DIR__ . '/../views/checkout/index.php';

        } catch (Exception $e) {
            $_SESSION['flash_errors'] = ['Terjadi kesalahan: ' . $e->getMessage()];
            header('Location: /cart');
            exit;
        }
    }

    public function processCheckout() {
        if (empty($_SESSION['user_id']) || $_SESSION['role'] !== 'buyer') {
            header('Location: /login');
            exit;
        }
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            exit('Method Not Allowed');
        }

        $buyer_id = (int)$_SESSION['user_id'];
        
        $itemIdsStr = $_POST['item_ids'] ?? '';
        $shipping_address = trim($_POST['shipping_address'] ?? '');
        $itemIds = explode(',', $itemIdsStr);

        if (empty($itemIds) || empty($shipping_address)) {
            $_SESSION['flash_errors'] = ['Data checkout tidak lengkap.'];
            header('Location: /cart');
            exit;
        }

        try {
            $this->pdo->beginTransaction();

            $items = $this->cartItemModel->getCartItemsByIds($buyer_id, $itemIds);
            $user = User::getUserDetails($this->pdo, $buyer_id);
            
            if (empty($items)) {
                throw new Exception('Item keranjang tidak ditemukan.');
            }

            $stores = [];
            $grandTotal = 0;

            foreach ($items as $item) {
                if ($item['stock'] < $item['quantity']) {
                    throw new Exception("Stok untuk '" . $item['product_name'] . "' tidak mencukupi!");
                }
                
                $stores[$item['store_id']]['items'][] = $item;
                $stores[$item['store_id']]['subtotal'] = ($stores[$item['store_id']]['subtotal'] ?? 0) + ($item['price'] * $item['quantity']);
                $grandTotal += $item['price'] * $item['quantity'];
            }

            if ($user['balance'] < $grandTotal) {
                throw new Exception('Saldo Anda tidak mencukupi untuk transaksi ini.');
            }
            User::updateBalance($this->pdo, $buyer_id, -$grandTotal);            foreach ($stores as $store_id => $storeData) {
                
                $orderData = [
                    'buyer_id' => $buyer_id,
                    'store_id' => $store_id,
                    'total_price' => $storeData['subtotal'],
                    'shipping_address' => $shipping_address, 
                    'status' => 'waiting_approval' 
                ];
                $order_id = $this->orderModel->createOrder($orderData);

                // Get seller user_id and product names for notification
                $storeStmt = $this->pdo->prepare("SELECT user_id FROM stores WHERE store_id = ?");
                $storeStmt->execute([$store_id]);
                $storeOwner = $storeStmt->fetch(PDO::FETCH_ASSOC);
                
                $productNames = array_map(function($item) {
                    return $item['product_name'];
                }, $storeData['items']);
                $productNamesStr = implode(', ', array_slice($productNames, 0, 3));
                if (count($productNames) > 3) {
                    $productNamesStr .= ' +' . (count($productNames) - 3) . ' more';
                }

                // Notify seller of new order
                if ($storeOwner) {
                    NotificationController::notifyNewOrder(
                        $this->pdo,
                        (int)$storeOwner['user_id'],
                        (int)$order_id,
                        $user['name'] ?? 'Buyer',
                        $productNamesStr,
                        $storeData['subtotal']
                    );
                }

                foreach ($storeData['items'] as $item) {
                    $orderItemData = [
                        'order_id' => $order_id,
                        'product_id' => $item['product_id'],
                        'quantity' => $item['quantity'],
                        'price_at_order' => $item['price'],
                        'subtotal' => $item['price'] * $item['quantity']
                    ];
                    $this->orderModel->addOrderItem($orderItemData);

                    $this->productModel->decreaseStock($item['product_id'], $item['quantity']);
                }
            }
            
            $this->cartItemModel->removeItemsByIds($buyer_id, $itemIds);

            $this->pdo->commit();

            $_SESSION['flash_success'] = 'Checkout berhasil! Pesanan Anda sedang diproses oleh seller.';
            header('Location: /order-history');
            exit;

        } catch (Exception $e) {
            $this->pdo->rollBack();
            
            $_SESSION['flash_errors'] = ['Checkout Gagal: ' . $e->getMessage()];
            header('Location: /checkout?items=' . $itemIdsStr); 
            exit;
        }
    }
}
