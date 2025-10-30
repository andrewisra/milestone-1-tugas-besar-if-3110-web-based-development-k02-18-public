<?php
require_once __DIR__ . '/../models/User.php';

function ensureLoggedIn(): void {
  if (!isset($_SESSION['user_id'])) { header('Location: ?page=login'); exit; }
}
function ensureRole(string $role): void {
  if (($_SESSION['role'] ?? '') !== $role) {
    header('Location: ' . ($role === 'seller' ? '/home' : '/dashboard')); exit;
  }
}

class ProfileController {
  private PDO $pdo;
  public function __construct(PDO $pdo) { $this->pdo = $pdo; }

  public function edit(): void {
    ensureLoggedIn();
    $_SESSION['csrf_token'] = $_SESSION['csrf_token'] ?? bin2hex(random_bytes(32));
    include __DIR__ . '/../views/profile/edit.php';
  }

  public function update(): void {
    ensureLoggedIn();
    if (!hash_equals($_SESSION['csrf_token'] ?? '', $_POST['csrf_token'] ?? '')) {
      http_response_code(403); exit('Invalid token');
    }
    $allowedExt = ['jpg', 'jpeg', 'png', 'gif'];
    $role = $_SESSION['role'];
    if ($role === 'BUYER') {
      $name    = trim($_POST['name'] ?? '');
      $address = trim($_POST['address'] ?? '');
      if (strlen($name) < 3) $errors[] = 'Nama minimal 3 karakter';
      if (strlen($address) < 5) $errors[] = 'Alamat terlalu pendek';

      $errors = [];

      if ($errors) {
        $_SESSION['flash_errors'] = $errors;
        header('Location: ?page=profile');
        exit;
      }
      User::updateBuyerProfile($this->pdo, (int)$_SESSION['user_id'], [
          'name' => $name,
          'address' => $address
      ]);
    } else {
      $shop_name = trim($_POST['shop_name'] ?? '');
      $bio       = trim($_POST['bio'] ?? '');
      $logoPath  = null;
      $errors = [];
      if (strlen($shop_name) < 3) $errors[] = 'Nama toko minimal 3 karakter';
      if (strlen($bio) > 300) $errors[] = 'Bio maksimal 300 karakter';

      if (!empty($_FILES['shop_logo']['name'])) {
        $ext = pathinfo($_FILES['shop_logo']['name'], PATHINFO_EXTENSION);
        if (!in_array(strtolower($ext), ['jpg','jpeg','png','gif'])) {
          $errors[] = 'File logo harus berupa gambar (jpg/png/gif)';
        }
        if ($_FILES['shop_logo']['size'] > 2 * 1024 * 1024) {
          $errors[] = 'Ukuran file maksimal 2MB';
        }
      }

      if ($errors) {
        $_SESSION['flash_errors'] = $errors;
        header('Location: ?page=profile');
        exit;
      }

      if (!empty($_FILES['shop_logo']['name'])) {
        $fname = 'seller_' . $_SESSION['user_id'] . '_' . time() . '.' . $ext;
        $dest = __DIR__ . '/../public/uploads/' . $fname;
        move_uploaded_file($_FILES['shop_logo']['tmp_name'], $dest);
        $logoPath = '/public/uploads/' . $fname;
      }

      $in = ['shop_name' => $shop_name, 'shop_logo' => $logoPath, 'bio' => $bio];
      User::updateSellerProfile($this->pdo, (int)$_SESSION['user_id'], $in);
    }
    $_SESSION['flash_success'] = 'Profil diperbarui';
    header('Location: ?page=profile');
  }
}