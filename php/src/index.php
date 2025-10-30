<?php
declare(strict_types=1);
session_start();

require __DIR__ . '/config/db.php';
require __DIR__ . '/controllers/AuthController.php';
require __DIR__ . '/controllers/ProfileController.php';
require __DIR__ . '/controllers/ProductController.php';

// Tangani pencarian produk
$searchQuery = $_GET['search'] ?? '';  // Ambil query pencarian

$page = $_GET['page'] ?? 'home';  // Menentukan halaman yang akan ditampilkan

switch ($page) {
  case 'register': (new AuthController($pdo))->register(); break;
  case 'login': (new AuthController($pdo))->login(); break;
  case 'logout': (new AuthController($pdo))->logout(); break;
  case 'profile': (new ProfileController($pdo))->edit(); break;
  case 'profile.update': (new ProfileController($pdo))->update(); break;
  case 'search': (new ProductController($pdo))->search($searchQuery); break;
  default:
    (new ProductController($pdo))->showLandingPage($searchQuery); 
}
?>
