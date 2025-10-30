<?php
require_once __DIR__ . '/../models/Product.php';

class ProductController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function showLandingPage() {
        $productModel = new Product($this->pdo);

        $products = $productModel->getAllProducts();

        include __DIR__ . '/../views/landing/index.php';
    }
}
?>
