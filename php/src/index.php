<?php
session_start();
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/controllers/AuthController.php';

$request_uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

$request_uri = rtrim($request_uri, '/');
if ($request_uri === '') $request_uri = '/';

$authController = new AuthController($pdo);

switch ($request_uri) {
    case '/':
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
    
    default:
        http_response_code(404);
        echo "404 - Page Not Found";
        break;
}