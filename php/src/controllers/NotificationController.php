<?php
// php/src/controllers/NotificationController.php
require_once __DIR__ . '/../config/db.php';

class NotificationController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
        $this->ensureTable();
    }

    private function ensureTable() {
        $this->pdo->exec("
            CREATE TABLE IF NOT EXISTS notifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                type VARCHAR(50) NOT NULL,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                data JSON,
                is_read TINYINT(1) DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_user_id (user_id),
                INDEX idx_is_read (is_read),
                INDEX idx_created_at (created_at)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        ");
    }

    public function getNotifications() {
        if (session_status() === PHP_SESSION_NONE) session_start();
        header('Content-Type: application/json');

        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'UNAUTHENTICATED']);
            return;
        }

        $userId = (int) $_SESSION['user_id'];
        $limit = isset($_GET['limit']) ? max(1, min(100, (int)$_GET['limit'])) : 50;
        $offset = isset($_GET['offset']) ? max(0, (int)$_GET['offset']) : 0;

        $stmt = $this->pdo->prepare("
            SELECT id, type, title, message, data, is_read, created_at
            FROM notifications
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT ? OFFSET ?
        ");
        $stmt->execute([$userId, $limit, $offset]);
        $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Parse JSON data field
        foreach ($notifications as &$notif) {
            if ($notif['data']) {
                $notif['data'] = json_decode($notif['data'], true);
            }
            $notif['is_read'] = (bool) $notif['is_read'];
        }

        echo json_encode(['notifications' => $notifications]);
    }

    public function markRead() {
        if (session_status() === PHP_SESSION_NONE) session_start();
        header('Content-Type: application/json');

        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'UNAUTHENTICATED']);
            return;
        }

        $userId = (int) $_SESSION['user_id'];
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (isset($input['notification_id'])) {
            // Mark single notification as read
            $stmt = $this->pdo->prepare("
                UPDATE notifications SET is_read = 1 
                WHERE id = ? AND user_id = ?
            ");
            $stmt->execute([(int)$input['notification_id'], $userId]);
        } else {
            // Mark all notifications as read
            $stmt = $this->pdo->prepare("
                UPDATE notifications SET is_read = 1 
                WHERE user_id = ? AND is_read = 0
            ");
            $stmt->execute([$userId]);
        }

        echo json_encode(['success' => true]);
    }

    public function getUnreadCount() {
        if (session_status() === PHP_SESSION_NONE) session_start();
        header('Content-Type: application/json');

        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'UNAUTHENTICATED']);
            return;
        }

        $userId = (int) $_SESSION['user_id'];
        $stmt = $this->pdo->prepare("
            SELECT COUNT(*) as count FROM notifications 
            WHERE user_id = ? AND is_read = 0
        ");
        $stmt->execute([$userId]);
        $result = $stmt->fetch(PDO::FETCH_ASSOC);

        echo json_encode(['unread_count' => (int) $result['count']]);
    }

    // Static helper methods for creating notifications from other controllers

    public static function createNotification($pdo, $userId, $type, $title, $message, $data = null) {
        $stmt = $pdo->prepare("
            INSERT INTO notifications (user_id, type, title, message, data)
            VALUES (?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $userId,
            $type,
            $title,
            $message,
            $data ? json_encode($data) : null
        ]);
        return $pdo->lastInsertId();
    }

    public static function notifyOrderStatus($pdo, $buyerId, $orderId, $status, $productName = '') {
        $titles = [
            'approved' => 'Order Approved',
            'rejected' => 'Order Rejected',
            'on_delivery' => 'Order On Delivery',
            'completed' => 'Order Completed'
        ];
        $messages = [
            'approved' => "Your order #$orderId has been approved by the seller.",
            'rejected' => "Your order #$orderId has been rejected by the seller.",
            'on_delivery' => "Your order #$orderId is now on delivery!",
            'completed' => "Your order #$orderId has been completed."
        ];

        $title = $titles[$status] ?? 'Order Update';
        $message = $messages[$status] ?? "Your order #$orderId status has been updated to $status.";
        if ($productName) {
            $message .= " ($productName)";
        }

        return self::createNotification($pdo, $buyerId, "order_$status", $title, $message, [
            'order_id' => $orderId,
            'status' => $status
        ]);
    }

    public static function notifyNewOrder($pdo, $sellerId, $orderId, $buyerName, $productName, $total) {
        return self::createNotification(
            $pdo,
            $sellerId,
            'new_order',
            'New Order Received',
            "You have a new order #$orderId from $buyerName for $productName (Rp " . number_format($total, 0, ',', '.') . ")",
            [
                'order_id' => $orderId,
                'buyer_name' => $buyerName,
                'product_name' => $productName,
                'total' => $total
            ]
        );
    }

    public static function notifyChatMessage($pdo, $recipientId, $senderId, $senderName, $roomId, $messagePreview) {
        return self::createNotification(
            $pdo,
            $recipientId,
            'chat_message',
            "New message from $senderName",
            mb_substr($messagePreview, 0, 100) . (mb_strlen($messagePreview) > 100 ? '...' : ''),
            [
                'sender_id' => $senderId,
                'sender_name' => $senderName,
                'room_id' => $roomId
            ]
        );
    }

    public static function notifyAuctionBid($pdo, $sellerId, $auctionId, $bidderName, $bidAmount, $productName) {
        return self::createNotification(
            $pdo,
            $sellerId,
            'auction_bid',
            'New Bid on Your Auction',
            "$bidderName placed a bid of Rp " . number_format($bidAmount, 0, ',', '.') . " on $productName",
            [
                'auction_id' => $auctionId,
                'bidder_name' => $bidderName,
                'bid_amount' => $bidAmount
            ]
        );
    }

    public static function notifyAuctionWon($pdo, $winnerId, $auctionId, $productName, $winningBid) {
        return self::createNotification(
            $pdo,
            $winnerId,
            'auction_won',
            'Congratulations! You Won an Auction',
            "You won the auction for $productName with a bid of Rp " . number_format($winningBid, 0, ',', '.'),
            [
                'auction_id' => $auctionId,
                'product_name' => $productName,
                'winning_bid' => $winningBid
            ]
        );
    }

    public static function notifyAuctionEnded($pdo, $sellerId, $auctionId, $productName, $finalBid, $winnerName = null) {
        $message = $winnerName 
            ? "Your auction for $productName has ended. Winner: $winnerName with Rp " . number_format($finalBid, 0, ',', '.')
            : "Your auction for $productName has ended with no bids.";
        
        return self::createNotification(
            $pdo,
            $sellerId,
            'auction_ended',
            'Auction Ended',
            $message,
            [
                'auction_id' => $auctionId,
                'product_name' => $productName,
                'final_bid' => $finalBid,
                'winner_name' => $winnerName
            ]
        );
    }
}
