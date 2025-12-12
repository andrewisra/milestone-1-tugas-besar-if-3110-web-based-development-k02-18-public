<?php
class User {
  public static function findByEmail(PDO $pdo, string $email): ?array {
    $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ?');
    $stmt->execute([$email]);
    return $stmt->fetch() ?: null;
  }

  public static function create(PDO $pdo, string $email, string $name, string $role, string $plainPassword, string $address): int {
    $hash = password_hash($plainPassword, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('INSERT INTO users (email, name, role, password, address, balance) VALUES (?, ?, ?, ?, ?, 0)');
    $stmt->execute([$email, $name, strtoupper($role), $hash, $address]);
    return (int)$pdo->lastInsertId();
  }

  public static function updateBuyerProfile(PDO $pdo, int $userId, array $in): void {
    $stmt = $pdo->prepare('UPDATE users SET name=?, address=?, updated_at=NOW() WHERE user_id=?');
    $stmt->execute([$in['name'], $in['address'], $userId]);
  }

  public static function updateSellerProfile(PDO $pdo, int $userId, array $in): void {
    $stmt = $pdo->prepare('UPDATE store SET store_name=?, store_description=?, store_logo_path=?, updated_at=NOW() WHERE user_id=?');
    $stmt->execute([$in['store_name'], $in['bio'], $in['shop_logo'], $userId]);
  }

  public static function updateBalance(PDO $pdo, int $userId, int $amount): bool {
    $sql = "UPDATE users SET balance = balance + ? WHERE user_id = ?";
    $stmt = $pdo->prepare($sql);
    
    return $stmt->execute([$amount + 0, $userId]);
  }

  public static function getUserDetails(PDO $pdo, int $userId): ?array {
        $stmt = $pdo->prepare('SELECT name, email, address, balance FROM users WHERE user_id = ?');
        $stmt->execute([$userId]);
        return $stmt->fetch() ?: null;
    }

  public static function findById(PDO $pdo, int $userId): ?array {
    $stmt = $pdo->prepare('SELECT * FROM users WHERE user_id = ?');
    $stmt->execute([$userId]);
    return $stmt->fetch() ?: null;
  }
}
