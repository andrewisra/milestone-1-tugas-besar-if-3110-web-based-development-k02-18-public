<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

session_start();
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/controllers/AuthController.php';
require_once __DIR__ . '/controllers/ProductController.php'; 
require_once __DIR__ . '/controllers/ProfileController.php';
require_once __DIR__ . '/controllers/CartController.php';
require_once __DIR__ . '/controllers/DashboardController.php';
require_once __DIR__ . '/controllers/OrderController.php';
require_once __DIR__ . '/controllers/CheckoutController.php';
require_once __DIR__ . '/controllers/BuyerOrderController.php';
require_once __DIR__ . '/controllers/BalanceController.php';
require_once __DIR__ . '/controllers/StoreController.php';
require_once __DIR__ . '/controllers/ChatController.php';
require_once __DIR__ . '/controllers/NotificationController.php';
require_once __DIR__ . '/models/User.php';


$request_uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

$request_uri = rtrim($request_uri, '/');
if ($request_uri === '') $request_uri = '/';

$method = $_SERVER['REQUEST_METHOD'];

$authController = new AuthController($pdo);
$productController = new ProductController($pdo); 
$profileController = new ProfileController($pdo);
$cartController = new CartController($pdo);
$dashboardController = new DashboardController($pdo);
$orderController = new OrderController($pdo);
$checkoutController = new CheckoutController($pdo);
$buyerOrderController = new BuyerOrderController($pdo);

$searchQuery = $_GET['search'] ?? '';
$perPage = $_GET['perPage'] ?? 16;
$page = $_GET['page'] ?? 1;

switch ($request_uri) {
    case '/':
    case '/home':
        $productController->showLandingPage($searchQuery, $perPage, $page); 
        break;

    case '/login':
        $authController->login();
        break;

    case '/register':
        $authController->register();
        break;

    case '/logout':
        $authController->logout();
        break;

    case '/product':
        $productController->showProductDetail($_GET['id'] ?? '');
        break;

    case '/dashboard':
        if ($method === 'GET') {
            $dashboardController->showDashboard();
        } elseif ($method === 'POST') {
            $dashboardController->handleUpdateStoreInfo();
        } else {
            http_response_code(405);
            echo "Method Not Allowed";
        }
        break;

    case '/seller/products':
        if ($method === 'GET') {
            $productController->showProductManagement();
        } else {
            http_response_code(405);
            echo "Method Not Allowed";
        }
        break;

    case '/seller/orders':
        if ($method === 'GET') {
            $orderController->showOrderManagement();
        } else {
            http_response_code(405);
            echo "Method Not Allowed";
        }
        break;
    
    case '/product/add':
        if ($method === 'GET') {
            $productController->showAddForm(); 
        } elseif ($method === 'POST') {
            $productController->handleAddProduct();
        } else {
            http_response_code(405);
            echo "Method Not Allowed";
        }
        break;

    case '/product/delete':
        if ($method === 'POST') {
            $productController->handleDeleteProduct();
        } else {
            http_response_code(405);
            echo "Method Not Allowed";
        }
        break;

    case '/product/edit':
        if ($method === 'GET') {
            $productController->showEditForm(); 
        } elseif ($method === 'POST') {
            $productController->handleEditProduct();
        } else {
            http_response_code(405);
            echo "Method Not Allowed";
        }
        break;
    
    case '/order/approve':
        if ($method === 'POST') {
            $orderController->handleApproveOrder();
        } else {
            http_response_code(405);
        }
        break;

    case '/order/reject':
        if ($method === 'POST') {
            $orderController->handleRejectOrder();
        } else {
            http_response_code(405);
        }
        break;
    
    case '/order/set-delivery':
        if ($method === 'POST') {
            $orderController->handleSetDelivery();
        } else {
            http_response_code(405);
        }
        break;
        
    case '/cart':
        $cartController->showCart();
        break;

    case '/cart/add':
        $cartController->addToCart();
        break;

    case '/cart/update':
        $cartController->updateCart();
        break;

    case '/cart/remove':
        $cartController->removeFromCart();
        break;
    
    case '/checkout':
        if ($method === 'GET') {
            $checkoutController->showCheckoutPage();
        } else {
            http_response_code(405);
        }
        break;

    case '/checkout/process':
        if ($method === 'POST') {
            $checkoutController->processCheckout();
        } else {
            http_response_code(405);
        }
        break;

    case '/checkout/check_balance':
        if ($method === 'POST') {
            $cartController->checkBalance();
        } else {
            http_response_code(405);
        }
        break;

    case '/order-history':
        if ($method === 'GET') {
            $buyerOrderController->showOrderHistory();
        } else {
            http_response_code(405);
        }
        break;

    case '/order/confirm-received':
        if ($method === 'POST') {
            $buyerOrderController->handleConfirmReceived();
        } else {
            http_response_code(405);
        }
        break;

    case '/balance/topup':
        $controller = new BalanceController($pdo);
        $controller->topUp();
        break;

    case '/store':
        if ($method === 'GET') {
            $controller = new StoreController($pdo);
            $controller->showStoreProfile();
        } else {
            http_response_code(405);
            echo "Method Not Allowed";
        }
        break;

    case '/profile':
        if ($method === 'GET' || $method === 'POST') {
            $profileController->edit();
        } else {
            http_response_code(405);
            echo "Method Not Allowed";
        }
        break;

    case '/api/session/validate':
        header('Content-Type: application/json');
        if ($method !== 'GET') {
            http_response_code(405);
            echo json_encode(['error' => 'Method Not Allowed']);
            exit;
        }
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'UNAUTHENTICATED']);
            exit;
        }
        $uid = (int)$_SESSION['user_id'];
        $user = User::findById($pdo, $uid);
        if (!$user) { http_response_code(401); echo json_encode(['error' => 'UNAUTHENTICATED']); exit; }

        $featureFlags = ['chat_enabled'=>true,'auction_enabled'=>true,'checkout_enabled'=>true];
        $stmt = $pdo->prepare("SELECT feature_name, is_enabled FROM user_feature_access WHERE user_id = :uid OR user_id IS NULL");
        $stmt->execute([':uid'=>$uid]);
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $featureFlags[$row['feature_name']] = (bool)$row['is_enabled'];
        }

        echo json_encode([
            'user' => [
                'user_id'=>$user['user_id'],
                'email'=>$user['email'],
                'name'=>$user['name'],
                'role'=> strtoupper($user['role']),
                'balance'=>$user['balance'],
            ],
            'feature_flags' => $featureFlags,
        ]);
        exit;    case '/api/notifications':
        if ($method === 'GET') {
            $controller = new NotificationController($pdo);
            $controller->getNotifications();
        }
        break;

    case '/api/notifications/mark-read':
        if ($method === 'POST') {
            $controller = new NotificationController($pdo);
            $controller->markRead();
        }
        break;

    case '/api/notifications/unread-count':
        if ($method === 'GET') {
            $controller = new NotificationController($pdo);
            $controller->getUnreadCount();
        }
        break;    case '/chat/history':
        if ($method === 'GET') {
            $controller = new ChatController($pdo);
            return $controller->getHistory();
        }
        break;

    case '/chat/send':
        if ($method === 'POST') {
            $controller = new ChatController($pdo);
            return $controller->send();
        }
        break;

    case '/chat/conversations':
        if ($method === 'GET') {
            $controller = new ChatController($pdo);
            $controller->getConversations();
        }
        break;

    case '/chat/search-users':
        if ($method === 'GET') {
            $controller = new ChatController($pdo);
            $controller->searchUsers();
        }
        break;

    default:
        http_response_code(404);
        echo "404 - Page Not Found";
        break;
}
?>
