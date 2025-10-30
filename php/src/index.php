<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

session_start();
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/controllers/AuthController.php';
require_once __DIR__ . '/controllers/ProductController.php';  // Tambahkan ProductController

$request_uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

$request_uri = rtrim($request_uri, '/');
if ($request_uri === '') $request_uri = '/';

// Inisialisasi controller
$authController = new AuthController($pdo);
$productController = new ProductController($pdo); // Inisialisasi ProductController

$searchQuery = $_GET['search'] ?? '';
$perPage = $_GET['perPage'] ?? 6;
$page = $_GET['page'] ?? 1;

switch ($request_uri) {
    case '/':
    case '/home':
        $productController->showLandingPage($searchQuery, $perPage, $page);  // Panggil controller dengan parameter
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

    default:
        http_response_code(404);
        echo "404 - Page Not Found";
        break;
}
?>
