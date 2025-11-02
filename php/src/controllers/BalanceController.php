<?php
class BalanceController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
        if (session_status() === PHP_SESSION_NONE) session_start();
    }

    public function topUp() {
        header('Content-Type: application/json');

        if (!isset($_SESSION['user_id'])) {
            echo json_encode(['success' => false, 'message' => 'Anda harus login terlebih dahulu.']);
            return;
        }

        $userId = $_SESSION['user_id'];
        $amount = intval($_POST['amount'] ?? 0);

        if ($amount < 1000) {
            echo json_encode(['success' => false, 'message' => 'Nominal top up minimal Rp 1.000']);
            return;
        }

        try {
            $stmt = $this->pdo->prepare("UPDATE users SET balance = balance + ? WHERE user_id = ?");
            $stmt->execute([$amount, $userId]);

            $_SESSION['balance'] = ($_SESSION['balance'] ?? 0) + $amount;

            echo json_encode([
                'success' => true,
                'message' => "Top up sebesar Rp" . number_format($amount, 0, ',', '.') . " berhasil!"
            ]);
        } catch (Exception $e) {
            echo json_encode(['success' => false, 'message' => 'Gagal melakukan top up.']);
        }
    }
}
