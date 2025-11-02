<?php
class Order {
    private $pdo;

    public function __construct(PDO $pdo) {
        $this->pdo = $pdo;
    }

    public function countByStoreIdAndStatus(int $storeId, string $status): int {
        $sql = "SELECT COUNT(order_id) 
                FROM orders 
                WHERE store_id = ? AND status = ?";
        
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([$storeId, $status]);
        
        return (int)$stmt->fetchColumn();
    }

    public function sumRevenueByStoreId(int $storeId): float {
        $sql = "SELECT SUM(total_price) 
                FROM orders 
                WHERE store_id = ? AND status = 'received'";
        
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([$storeId]);
        
        $total = $stmt->fetchColumn();
        
        return (float)$total;
    }

    public function getOrdersByStoreId(int $storeId, int $limit, int $offset, string $statusFilter = 'all', string $searchQuery = ''): array {
        $sql = "
            SELECT 
                o.*, 
                u.name as buyer_name
            FROM 
                orders o
            JOIN 
                users u ON o.buyer_id = u.user_id
            WHERE 
                o.store_id = ?
        ";

        $params = [$storeId];

        if ($statusFilter !== 'all') {
            $sql .= " AND o.status = ?";
            $params[] = $statusFilter;
        }

        if (!empty($searchQuery)) {
            if (is_numeric($searchQuery)) {
                $sql .= " AND (o.order_id = ? OR u.name LIKE ?)";
                $params[] = $searchQuery;
                $params[] = '%' . $searchQuery . '%';
            } else {
                $sql .= " AND u.name LIKE ?";
                $params[] = '%' . $searchQuery . '%';
            }
        }

        $sql .= " ORDER BY o.created_at DESC LIMIT ? OFFSET ?";
        
        $params[] = $limit;
        $params[] = $offset;
        // ---------------------------------------------

        $stmt = $this->pdo->prepare($sql);
        
        $stmt->execute($params);
        
        $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $orderIds = array_column($orders, 'order_id');
        if (empty($orderIds)) {
            return [];
        }

        $inPlaceholders = implode(',', array_fill(0, count($orderIds), '?'));
        $itemSql = "
            SELECT 
                oi.*, p.product_name, p.main_image_path
            FROM 
                order_items oi
            JOIN 
                product p ON oi.product_id = p.product_id
            WHERE 
                oi.order_id IN ($inPlaceholders)
        ";
        $itemStmt = $this->pdo->prepare($itemSql);
        $itemStmt->execute($orderIds);
        $items = $itemStmt->fetchAll(PDO::FETCH_ASSOC);

        $itemsByOrderId = [];
        foreach ($items as $item) {
            $itemsByOrderId[$item['order_id']][] = $item;
        }

        foreach ($orders as &$order) {
            $order['items'] = $itemsByOrderId[$order['order_id']] ?? [];
        }

        return $orders;
    }

    public function updateOrderStatus(int $orderId, string $newStatus): bool {
        $sql = "UPDATE orders SET status = ? WHERE order_id = ?";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([$newStatus, $orderId]);
    }
    
    public function updateOrder(int $orderId, array $data): bool {
        $fields = [];
        $params = [];

        if (isset($data['status'])) {
            $fields[] = "status = ?";
            $params[] = $data['status'];
        }
        if (isset($data['rejection_reason'])) {
            $fields[] = "reject_reason = ?";
            $params[] = $data['rejection_reason'];
        }
        if (isset($data['delivery_time'])) {
            $fields[] = "delivery_time = ?";
            $params[] = $data['delivery_time'];
        }

        if (isset($data['received_at'])) {
            $fields[] = "received_at = ?";
            $params[] = $data['received_at'];
        }
        
        if (empty($fields)) {
            return false;
        }
        
        $sql = "UPDATE orders SET " . implode(', ', $fields) . " WHERE order_id = ?";
        $params[] = $orderId;

        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute($params);
    }
    
    public function getOrderById(int $orderId): ?array {
        $sql = "SELECT * FROM orders WHERE order_id = ?";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([$orderId]);
        $order = $stmt->fetch(PDO::FETCH_ASSOC);
        
        return $order ?: null;
    }

    public function createOrder(array $data): int {
        $sql = "INSERT INTO orders (buyer_id, store_id, total_price, shipping_address, status)
                VALUES (:buyer_id, :store_id, :total_price, :shipping_address, :status)";
        
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([
            ':buyer_id' => $data['buyer_id'],
            ':store_id' => $data['store_id'],
            ':total_price' => $data['total_price'],
            ':shipping_address' => $data['shipping_address'],
            ':status' => $data['status'] ?? 'waiting_approval'
        ]);
        return (int)$this->pdo->lastInsertId();
    }

    public function addOrderItem(array $data): bool {
        $sql = "INSERT INTO order_items (order_id, product_id, quantity, price_at_order, subtotal)
                VALUES (:order_id, :product_id, :quantity, :price_at_order, :subtotal)";
        
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([
            ':order_id' => $data['order_id'],
            ':product_id' => $data['product_id'],
            ':quantity' => $data['quantity'],
            ':price_at_order' => $data['price_at_order'],
            ':subtotal' => $data['subtotal']
        ]);
    }

    public function getOrdersByBuyerId(int $buyerId, string $statusFilter = 'all'): array {
        $sql = "
            SELECT 
                o.*, 
                s.store_name
            FROM 
                orders o
            JOIN 
                store s ON o.store_id = s.store_id
            WHERE 
                o.buyer_id = ?
        ";

        $params = [$buyerId];

        if ($statusFilter !== 'all') {
            $sql .= " AND o.status = ?";
            $params[] = $statusFilter;
        }

        $sql .= " ORDER BY o.created_at DESC";
        
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $orderIds = array_column($orders, 'order_id');
        if (empty($orderIds)) {
            return [];
        }

        $inPlaceholders = implode(',', array_fill(0, count($orderIds), '?'));
        $itemSql = "
            SELECT 
                oi.*, p.product_name, p.main_image_path
            FROM 
                order_items oi
            JOIN 
                product p ON oi.product_id = p.product_id
            WHERE 
                oi.order_id IN ($inPlaceholders)
        ";
        $itemStmt = $this->pdo->prepare($itemSql);
        $itemStmt->execute($orderIds);
        $items = $itemStmt->fetchAll(PDO::FETCH_ASSOC);

        $itemsByOrderId = [];
        foreach ($items as $item) {
            $itemsByOrderId[$item['order_id']][] = $item;
        }

        foreach ($orders as &$order) {
            $order['items'] = $itemsByOrderId[$order['order_id']] ?? [];
        }

        return $orders;
    }

    public function countOrdersByStoreId(int $storeId, string $statusFilter = 'all', string $searchQuery = ''): int {
        $sql = "
            SELECT COUNT(o.order_id)
            FROM 
                orders o
            JOIN 
                users u ON o.buyer_id = u.user_id
            WHERE 
                o.store_id = ?
        ";
        
        $params = [$storeId];

        if ($statusFilter !== 'all') {
            $sql .= " AND o.status = ?";
            $params[] = $statusFilter;
        }
        if (!empty($searchQuery)) {
            if (is_numeric($searchQuery)) {
                $sql .= " AND (o.order_id = ? OR u.name LIKE ?)";
                $params[] = $searchQuery;
                $params[] = '%' . $searchQuery . '%';
            } else {
                $sql .= " AND u.name LIKE ?";
                $params[] = '%' . $searchQuery . '%';
            }
        }

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return (int)$stmt->fetchColumn();
    }
}
?>