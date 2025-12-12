<?php
// php/src/controllers/PushController.php
require_once __DIR__ . '/../config/db.php';

class PushController {
    private $pdo;

    public function __construct($pdo) { $this->pdo = $pdo; }

    private function getSessionUserId() {
        if (session_status() === PHP_SESSION_NONE) session_start();
        return isset($_SESSION['user_id']) ? (int)$_SESSION['user_id'] : null;
    }

    public function subscribe() {
        header('Content-Type: application/json');
        $uid = $this->getSessionUserId();
        if (!$uid) { http_response_code(401); echo json_encode(['message'=>'UNAUTHENTICATED']); return; }
        $payload = json_decode(file_get_contents('php://input'), true);
        if (!$payload || !isset($payload['endpoint'])) { http_response_code(400); echo json_encode(['message'=>'Invalid subscription']); return; }

        $endpoint = $payload['endpoint'];
        $pkey = $payload['keys']['p256dh'] ?? null;
        $auth = $payload['keys']['auth'] ?? null;

        $stmt = $this->pdo->prepare('REPLACE INTO push_subscriptions (user_id, endpoint, p256dh, auth) VALUES (?, ?, ?, ?)');
        $stmt->execute([$uid, $endpoint, $pkey, $auth]);
        echo json_encode(['success'=>true]);
    }

    public function unsubscribe() {
        header('Content-Type: application/json');
        $uid = $this->getSessionUserId();
        if (!$uid) { http_response_code(401); echo json_encode(['message'=>'UNAUTHENTICATED']); return; }
        $payload = json_decode(file_get_contents('php://input'), true);
        $endpoint = $payload['endpoint'] ?? null;
        if (!$endpoint) { http_response_code(400); echo json_encode(['message'=>'Missing endpoint']); return; }
        $stmt = $this->pdo->prepare('DELETE FROM push_subscriptions WHERE user_id = ? AND endpoint = ?');
        $stmt->execute([$uid, $endpoint]);
        echo json_encode(['success'=>true]);
    }

    // Stub: real sending should use WebPush library (Minishlink/web-push) and VAPID keys.
    public function send() {
        header('Content-Type: application/json');
        $uid = $this->getSessionUserId();
        if (!$uid) { http_response_code(401); echo json_encode(['message'=>'UNAUTHENTICATED']); return; }
        // For demo, just acknowledge.
        echo json_encode(['success'=>true]);
    }
}
