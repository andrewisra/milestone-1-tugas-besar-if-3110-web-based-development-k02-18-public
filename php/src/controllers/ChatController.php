<?php
// php/src/controllers/ChatController.php
require_once __DIR__ . '/../config/db.php';

class ChatController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
        $this->ensureTables();
    }

    private function ensureTables() {
        // Create chat_messages table if not exists
        $this->pdo->exec("
            CREATE TABLE IF NOT EXISTS chat_messages (
                id INT AUTO_INCREMENT PRIMARY KEY,
                room_id VARCHAR(100) NOT NULL,
                user_id INT NOT NULL,
                user_name VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                timestamp INT NOT NULL,
                INDEX idx_room_id (room_id),
                INDEX idx_timestamp (timestamp)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        ");
        
        // Create chat_read_status table for tracking read messages
        $this->pdo->exec("
            CREATE TABLE IF NOT EXISTS chat_read_status (
                id INT AUTO_INCREMENT PRIMARY KEY,
                room_id VARCHAR(100) NOT NULL,
                user_id INT NOT NULL,
                last_read_at INT NOT NULL,
                UNIQUE KEY unique_room_user (room_id, user_id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        ");
    }    public function getHistory() {
        if (session_status() === PHP_SESSION_NONE) session_start();
        if (!isset($_GET['room'])) {
            header('Content-Type: application/json');
            http_response_code(400);
            echo json_encode(['message' => 'room parameter required']);
            return;
        }
        $room = $_GET['room'];
        $limit = isset($_GET['limit']) ? max(1, min(200, (int)$_GET['limit'])) : 100;
        $stmt = $this->pdo->prepare('SELECT id, room_id, user_id, user_name, message, timestamp FROM chat_messages WHERE room_id = ? ORDER BY timestamp ASC LIMIT ?');
        $stmt->execute([$room, $limit]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        header('Content-Type: application/json');
        echo json_encode(['roomId' => $room, 'messages' => $rows]);
    }    public function send() {
        $input = json_decode(file_get_contents('php://input'), true);
        $room = $input['roomId'] ?? null;
        $message = trim($input['message'] ?? '');
        
        // Accept user info from Node.js websocket server (internal call)
        // or from PHP session (direct call)
        $userId = null;
        $userName = null;
        
        if (isset($input['user_id']) && isset($input['user_name'])) {
            // Internal call from Node.js - user already authenticated via websocket
            $userId = (int)$input['user_id'];
            $userName = $input['user_name'];
        } else {
            // Direct call - check PHP session
            if (session_status() === PHP_SESSION_NONE) session_start();
            if (!isset($_SESSION['user'])) {
                header('Content-Type: application/json');
                http_response_code(401);
                echo json_encode(['message' => 'UNAUTHENTICATED']);
                return;
            }
            $user = $_SESSION['user'];
            $userId = (int)($user['user_id'] ?? $user['id'] ?? 0);
            $userName = $user['name'] ?? ($user['email'] ?? 'User');
        }
        
        if (!$room || !$message) {
            header('Content-Type: application/json');
            http_response_code(400);
            echo json_encode(['message' => 'roomId and message required']);
            return;
        }
        
        if (!$userId) {
            header('Content-Type: application/json');
            http_response_code(401);
            echo json_encode(['message' => 'UNAUTHENTICATED']);
            return;
        }
        
        $now = time();
        $stmt = $this->pdo->prepare('INSERT INTO chat_messages (room_id, user_id, user_name, message, timestamp) VALUES (?, ?, ?, ?, ?)');
        $stmt->execute([$room, $userId, $userName, mb_substr($message, 0, 2000), $now]);
        $id = $this->pdo->lastInsertId();
        header('Content-Type: application/json');        echo json_encode(['message' => [
            'id' => (string)$id,
            'user_id' => $userId,
            'user_name' => $userName,
            'message' => $message,
            'timestamp' => $now,
        ]]);
    }

    public function getConversations() {
        if (session_status() === PHP_SESSION_NONE) session_start();
        header('Content-Type: application/json');
        
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'UNAUTHENTICATED']);
            return;
        }
        
        $userId = (int)$_SESSION['user_id'];
        
        // Get all unique conversations for this user from chat_messages
        // A conversation is identified by room_id that contains this user
        $stmt = $this->pdo->prepare("
            SELECT 
                cm.room_id,
                cm.message as last_message,
                cm.timestamp as last_message_time,
                cm.user_id as last_sender_id
            FROM chat_messages cm
            INNER JOIN (
                SELECT room_id, MAX(timestamp) as max_time
                FROM chat_messages
                WHERE room_id LIKE CONCAT('private_%_', ?, '_%') 
                   OR room_id LIKE CONCAT('private_', ?, '_%')
                GROUP BY room_id
            ) latest ON cm.room_id = latest.room_id AND cm.timestamp = latest.max_time
            ORDER BY cm.timestamp DESC
        ");
        $stmt->execute([$userId, $userId]);
        $rooms = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $conversations = [];
        foreach ($rooms as $room) {
            // Extract other user ID from room_id (format: private_smallerId_largerId)
            preg_match('/private_(\d+)_(\d+)/', $room['room_id'], $matches);
            if (count($matches) < 3) continue;
            
            $user1 = (int)$matches[1];
            $user2 = (int)$matches[2];
            $otherUserId = ($user1 === $userId) ? $user2 : $user1;
            
            // Get other user info
            $userStmt = $this->pdo->prepare("SELECT user_id, name, role FROM users WHERE user_id = ?");
            $userStmt->execute([$otherUserId]);
            $otherUser = $userStmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$otherUser) continue;
            
            // Count unread messages (messages from other user that are newer than last read)
            $unreadStmt = $this->pdo->prepare("
                SELECT COUNT(*) as cnt FROM chat_messages 
                WHERE room_id = ? AND user_id = ? AND timestamp > COALESCE(
                    (SELECT last_read_at FROM chat_read_status WHERE room_id = ? AND user_id = ?), 0
                )
            ");
            $unreadStmt->execute([$room['room_id'], $otherUserId, $room['room_id'], $userId]);
            $unreadCount = (int)$unreadStmt->fetch(PDO::FETCH_ASSOC)['cnt'];
            
            $conversations[] = [
                'id' => crc32($room['room_id']),
                'room_id' => $room['room_id'],
                'other_user_id' => $otherUserId,
                'other_user_name' => $otherUser['name'],
                'other_user_role' => strtoupper($otherUser['role']),
                'last_message' => $room['last_message'],
                'last_message_time' => (int)$room['last_message_time'],
                'unread_count' => $unreadCount
            ];
        }
        
        echo json_encode(['conversations' => $conversations]);
    }

    public function searchUsers() {
        if (session_status() === PHP_SESSION_NONE) session_start();
        header('Content-Type: application/json');
        
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => 'UNAUTHENTICATED']);
            return;
        }
        
        $userId = (int)$_SESSION['user_id'];
        $query = trim($_GET['q'] ?? '');
        
        if (strlen($query) < 2) {
            echo json_encode(['users' => []]);
            return;
        }
        
        // Search users by name, exclude current user
        $stmt = $this->pdo->prepare("
            SELECT u.user_id, u.name, u.role, s.store_name
            FROM users u
            LEFT JOIN stores s ON u.user_id = s.user_id
            WHERE u.user_id != ? AND u.name LIKE ?
            LIMIT 10
        ");
        $stmt->execute([$userId, '%' . $query . '%']);
        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Format response
        $result = array_map(function($user) {
            return [
                'user_id' => (int)$user['user_id'],
                'name' => $user['name'],
                'role' => strtoupper($user['role']),
                'store_name' => $user['store_name']
            ];
        }, $users);
        
        echo json_encode(['users' => $result]);
    }
}
