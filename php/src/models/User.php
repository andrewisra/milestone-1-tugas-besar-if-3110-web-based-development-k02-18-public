<?php
class User {
  public static function findByEmail(PDO $pdo, string $email): ?array {
    $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $row = $stmt->fetch();
    return $row ?: null;
  }

  public static function create(PDO $pdo, string $email, string $fullName, string $role, string $plainPassword): int {
    $hash = password_hash($plainPassword, PASSWORD_DEFAULT); // hashing yang benar :contentReference[oaicite:5]{index=5}
    $stmt = $pdo->prepare('INSERT INTO users (email, full_name, role, password_hash) VALUES (?, ?, ?, ?)');
    $stmt->execute([$email, $fullName, $role, $hash]);
    return (int)$pdo->lastInsertId();
  }

  public static function updateBuyerProfile(PDO $pdo, int $userId, array $in): void {
    $stmt = $pdo->prepare('INSERT INTO buyer_profiles (user_id, phone, address, city)
                           VALUES (?, ?, ?, ?)
                           ON DUPLICATE KEY UPDATE phone=VALUES(phone), address=VALUES(address), city=VALUES(city)');
    $stmt->execute([$userId, $in['phone'] ?? null, $in['address'] ?? null, $in['city'] ?? null]);
  }

  public static function updateSellerProfile(PDO $pdo, int $userId, array $in): void {
    $stmt = $pdo->prepare('INSERT INTO seller_profiles (user_id, shop_name, shop_logo, bio)
                           VALUES (?, ?, ?, ?)
                           ON DUPLICATE KEY UPDATE shop_name=VALUES(shop_name), shop_logo=VALUES(shop_logo), bio=VALUES(bio)');
    $stmt->execute([$userId, $in['shop_name'] ?? null, $in['shop_logo'] ?? null, $in['bio'] ?? null]);
  }
}

