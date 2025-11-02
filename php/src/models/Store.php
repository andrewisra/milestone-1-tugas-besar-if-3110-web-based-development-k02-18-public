<?php
class Store {
  public static function findByUserId(PDO $pdo, int $userId): ?array {
    $stmt = $pdo->prepare('SELECT * FROM store WHERE user_id = ?');
    $stmt->execute([$userId]);
    return $stmt->fetch() ?: null;
  }

  public static function findByStoreId(PDO $pdo, int $storeId): ?array {
    $stmt = $pdo->prepare('SELECT * FROM store WHERE store_id = ?');
    $stmt->execute([$storeId]);
    return $stmt->fetch() ?: null;
  }

  public static function create(PDO $pdo, int $userId, string $storeName, string $storeDescription, ?string $logoPath = null): int {
    $stmt = $pdo->prepare('INSERT INTO store (user_id, store_name, store_description, store_logo_path, balance) VALUES (?, ?, ?, ?, 0)');
    $stmt->execute([$userId, $storeName, $storeDescription, $logoPath]);
    return (int)$pdo->lastInsertId();
  }

  public static function update(PDO $pdo, int $storeId, array $data): bool {
    $fields = [];
    $values = [];
    
    if (isset($data['store_name'])) {
      $fields[] = 'store_name = ?';
      $values[] = $data['store_name'];
    }
    if (isset($data['store_description'])) {
      $fields[] = 'store_description = ?';
      $values[] = $data['store_description'];
    }
    if (isset($data['store_logo_path'])) {
      $fields[] = 'store_logo_path = ?';
      $values[] = $data['store_logo_path'];
    }
    
    if (empty($fields)) return false;
    
    $fields[] = 'updated_at = NOW()';
    $values[] = $storeId;
    
    $sql = 'UPDATE store SET ' . implode(', ', $fields) . ' WHERE store_id = ?';
    $stmt = $pdo->prepare($sql);
    return $stmt->execute($values);
  }

  public static function updateByUserId(PDO $pdo, int $userId, array $data): bool {
    $fields = [];
    $values = [];
    
    if (isset($data['store_name'])) {
      $fields[] = 'store_name = ?';
      $values[] = $data['store_name'];
    }
    if (isset($data['store_description'])) {
      $fields[] = 'store_description = ?';
      $values[] = $data['store_description'];
    }
    if (isset($data['store_logo_path'])) {
      $fields[] = 'store_logo_path = ?';
      $values[] = $data['store_logo_path'];
    }
    
    if (empty($fields)) return false;
    
    $fields[] = 'updated_at = NOW()';
    $values[] = $userId;
    
    $sql = 'UPDATE store SET ' . implode(', ', $fields) . ' WHERE user_id = ?';
    $stmt = $pdo->prepare($sql);
    return $stmt->execute($values);
  }

  public static function getAllStores(PDO $pdo): array {
    $stmt = $pdo->prepare('SELECT s.*, u.name as owner_name FROM store s JOIN users u ON s.user_id = u.user_id ORDER BY s.created_at DESC');
    $stmt->execute();
    return $stmt->fetchAll();
  }

  public static function addBalance(PDO $pdo, int $storeId, int $amount): bool {
    $sql = "UPDATE store SET balance = balance + ? WHERE store_id = ?";
    $stmt = $pdo->prepare($sql);
    
    return $stmt->execute([$amount + 0, $storeId]);
  }
}