<?php
require_once __DIR__ . '/../models/Product.php';

class ProductController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function showLandingPage($searchQuery = '', $perPage = 6, $page = 1) {
        $offset = ($page - 1) * $perPage; 

        $products = $this->getProducts($searchQuery, $perPage, $offset);

        $totalProducts = $this->getTotalProducts($searchQuery);
        $totalPages = ceil($totalProducts / $perPage);

        include __DIR__ . '/../views/landing/index.php';
    }

    public function search($searchQuery) {
        $perPage = $_GET['perPage'] ?? 6;
        $page = $_GET['page'] ?? 1;
        $this->showLandingPage($searchQuery, $perPage, $page);
    }

    private function getProducts($searchQuery, $perPage, $offset) {
        $query = "SELECT * FROM product";
        if ($searchQuery) {
            $query .= " WHERE product_name LIKE :searchQuery";
        }
        $query .= " LIMIT :perPage OFFSET :offset";
        
        $stmt = $this->pdo->prepare($query);
        if ($searchQuery) {
            $stmt->bindValue(':searchQuery', "%$searchQuery%", PDO::PARAM_STR);
        }
        $stmt->bindValue(':perPage', $perPage, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    private function getTotalProducts($searchQuery) {
        $query = "SELECT COUNT(*) FROM product";
        if ($searchQuery) {
            $query .= " WHERE product_name LIKE :searchQuery";
        }

        $stmt = $this->pdo->prepare($query);
        if ($searchQuery) {
            $stmt->bindValue(':searchQuery', "%$searchQuery%", PDO::PARAM_STR);
        }
        $stmt->execute();
        return $stmt->fetchColumn();
    }
}


?>
