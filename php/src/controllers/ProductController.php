<?php
require_once __DIR__ . '/../models/Product.php';

class ProductController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function showLandingPage($searchQuery = '') {
        $products = $this->getProducts($searchQuery);
        include __DIR__ . '/../views/landing/index.php';
    }

    public function search($searchQuery) {
        $products = $this->getProducts($searchQuery); 
        include __DIR__ . '/../views/landing/index.php';
    }

    private function getProducts($searchQuery) {
        $query = "SELECT * FROM product";
        if ($searchQuery) {
            $query .= " WHERE product_name LIKE :searchQuery";
        }
        $stmt = $this->pdo->prepare($query);
        if ($searchQuery) {
            $stmt->bindValue(':searchQuery', "%$searchQuery%", PDO::PARAM_STR);
        }
        $stmt->execute();
        return $stmt->fetchAll();
    }
}

?>
