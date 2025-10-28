<?php
require_once __DIR__ . '/../models/User.php';

class AuthController {
  private PDO $pdo;
  public function __construct(PDO $pdo) { $this->pdo = $pdo; }

  public function register(): void {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
      $_SESSION['csrf_token'] = $_SESSION['csrf_token'] ?? bin2hex(random_bytes(32));
      include __DIR__ . '/../views/auth/register.php';
      return;
    }

    // CSRF check
    if (!hash_equals($_SESSION['csrf_token'] ?? '', $_POST['csrf_token'] ?? '')) {
      http_response_code(403); exit('Invalid token');
    }

    $email  = filter_var(trim($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL) ?: '';
    $name   = trim($_POST['full_name'] ?? '');
    $role   = ($_POST['role'] ?? '') === 'seller' ? 'seller' : 'buyer';
    $pass   = $_POST['password'] ?? '';
    $pass2  = $_POST['password_confirm'] ?? '';

    $errors = [];
    if (!$email) $errors[] = 'Email invalid';
    if (strlen($name) < 3) $errors[] = 'Nama minimal 3 karakter';
    if (!in_array($role, ['buyer','seller'], true)) $errors[] = 'Role invalid';
    if (strlen($pass) < 8) $errors[] = 'Password minimal 8 karakter';
    if ($pass !== $pass2) $errors[] = 'Konfirmasi password tidak sama';

    if ($errors) { $_SESSION['flash_errors'] = $errors; header('Location: ?page=register'); exit; }

    if (User::findByEmail($this->pdo, $email)) {
      $_SESSION['flash_errors'] = ['Email sudah digunakan'];
      header('Location: ?page=register'); exit;
    }

    $uid = User::create($this->pdo, $email, $name, $role, $pass);

    $_SESSION['user_id']    = $uid;
    $_SESSION['role']       = $role;
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32)); 
    header('Location: ' . ($role === 'seller' ? '/dashboard' : '/home'));
  }

  public function login(): void {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
      $_SESSION['csrf_token'] = $_SESSION['csrf_token'] ?? bin2hex(random_bytes(32));
        include __DIR__ . '/../views/auth/login.php';
        $content = oh_get_clean();
        include __DIR__ . '/../views/layout/base.php';
        return;
    }

    if (!hash_equals($_SESSION['csrf_token'] ?? '', $_POST['csrf_token'] ?? '')) {
      http_response_code(403); exit('Invalid token');
    }

    $email = filter_var(trim($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL) ?: '';
    $pass  = $_POST['password'] ?? '';

    $user = $email ? User::findByEmail($this->pdo, $email) : null;
    if (!$user || !password_verify($pass, $user['password_hash'])) { 
      $_SESSION['flash_errors'] = ['Email atau password salah'];
      header('Location: ?page=login'); exit;
    }

    $_SESSION['user_id']    = (int)$user['id'];
    $_SESSION['role']       = $user['role'];
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    header('Location: ' . ($user['role'] === 'seller' ? '/dashboard' : '/home'));
  }

  public function logout(): void {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
      $params = session_get_cookie_params();
      setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
    header('Location: /');
  }
}

