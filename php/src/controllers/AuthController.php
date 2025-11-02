<?php
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../models/Store.php';

class AuthController {
    private PDO $pdo;
    public function __construct(PDO $pdo) { $this->pdo = $pdo; }

    private function handleFileUpload($file, string $uploadDir = 'uploads/'): ?string {
        if (!isset($file) || $file['error'] !== UPLOAD_ERR_OK) {
            return null;
        }

        $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!in_array($file['type'], $allowedTypes)) {
            throw new Exception('Tipe file tidak diizinkan. Gunakan JPG, PNG, GIF, atau WebP.');
        }

        $maxSize = 5 * 1024 * 1024;
        if ($file['size'] > $maxSize) {
            throw new Exception('Ukuran file terlalu besar. Maksimal 5MB.');
        }

        $uploadPath = '/var/www/html/public/uploads/';
        if (!is_dir($uploadPath)) {
            mkdir($uploadPath, 0755, true);
        }

        $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
        $fileName = uniqid('store_logo_') . '.' . $extension;
        $filePath = $uploadPath . $fileName;

        if (!move_uploaded_file($file['tmp_name'], $filePath)) {
            throw new Exception('Gagal mengupload file.');
        }

        return '/public/uploads/' . $fileName;
    }

    public function register(): void {
        if ($_SERVER['REQUEST_METHOD'] === 'GET') {
            $_SESSION['csrf_token'] = $_SESSION['csrf_token'] ?? bin2hex(random_bytes(32));
            include __DIR__ . '/../views/auth/register.php';
            return;
        }

        if (!hash_equals($_SESSION['csrf_token'] ?? '', $_POST['csrf_token'] ?? '')) {
            http_response_code(403); exit('Invalid token');
        }

        $email  = filter_var(trim($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL);
        $name   = trim($_POST['name'] ?? '');
        $role   = strtoupper($_POST['role'] ?? '');
        $pass   = $_POST['password'] ?? '';
        $pass2  = $_POST['password_confirm'] ?? '';
        $address = trim($_POST['address'] ?? '');
        
        $store_name = trim($_POST['store_name'] ?? '');
        $store_desc = trim($_POST['store_description'] ?? '');

        $errors = [];

        if (!$email) {
            $errors[] = 'Email tidak valid';
        } elseif (strlen($email) > 255) {
            $errors[] = 'Email terlalu panjang';
        }
        if ($name === '' || strlen($name) < 3) {
            $errors[] = 'Nama minimal 3 karakter';
        } elseif (preg_match('/[^a-zA-Z0-9\s]/', $name)) {
            $errors[] = 'Nama hanya boleh berisi huruf dan angka';
        }
        $this->validatePasswordStrength($pass, $errors);
        if ($pass !== $pass2) {
            $errors[] = 'Konfirmasi password tidak sama';
        }
        if (!in_array($role, ['BUYER', 'SELLER'], true)) {
            $errors[] = 'Role tidak valid';
        }

        if ($role === 'SELLER') {
            if (empty($store_name) || strlen($store_name) < 3) {
                $errors[] = 'Nama toko minimal 3 karakter';
            } elseif (strlen($store_name) > 100) {
                $errors[] = 'Nama toko maksimal 100 karakter';
            }
            if (empty($store_desc)) {
                $errors[] = 'Deskripsi toko tidak boleh kosong';
            } elseif (strlen($store_desc) > 1000) {
                $errors[] = 'Deskripsi toko terlalu panjang';
            }
        }

        if ($errors) { 
            $_SESSION['flash_errors'] = $errors; 
            header('Location: /register'); 
            exit; 
        }

        if (User::findByEmail($this->pdo, $email)) {
            $_SESSION['flash_errors'] = ['Email sudah digunakan'];
            header('Location: /register'); 
            exit;
        }

        try {
            $logoPath = null;
            if ($role === 'SELLER' && isset($_FILES['store_logo'])) {
                $logoPath = $this->handleFileUpload($_FILES['store_logo']);
            }

            $uid = User::create($this->pdo, $email, $name, $role, $pass, $address);

            if ($role === 'SELLER') {
                Store::create($this->pdo, $uid, $store_name, $store_desc, $logoPath);
            }

            $_SESSION['user_id']    = $uid;
            $_SESSION['name']       = $name;
            $_SESSION['role']       = strtolower($role);
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32)); 

            header('Location: ' . ($role === 'SELLER' ? '/dashboard' : '/home'));

        } catch (Exception $e) {
            $_SESSION['flash_errors'] = [$e->getMessage()];
            header('Location: /register');
            exit;
        }
    }

    public function login(): void {
            if ($_SERVER['REQUEST_METHOD'] === 'GET') {
                  $_SESSION['csrf_token'] = $_SESSION['csrf_token'] ?? bin2hex(random_bytes(32));
                  include __DIR__ . '/../views/auth/login.php';
                  return;
            }

        if (!hash_equals($_SESSION['csrf_token'] ?? '', $_POST['csrf_token'] ?? '')) {
            http_response_code(403); exit('Invalid token');
        }

        $email = filter_var(trim($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL) ?: '';
        $pass  = $_POST['password'] ?? '';
        $errors = [];
        
        if (!$email) $errors[] = 'Email tidak valid';
        if (strlen($pass) === 0) $errors[] = 'Password tidak boleh kosong';

        if ($errors) {
            $_SESSION['flash_errors'] = $errors;
            header('Location: /login');
            exit;
        }

        $user = $email ? User::findByEmail($this->pdo, $email) : null;
        if (!$user || !password_verify($pass, $user['password'])) { 
            $_SESSION['flash_errors'] = ['Email atau password salah'];
            header('Location: /login'); 
            exit;
        }

        session_regenerate_id(true);
        $_SESSION['user_id']    = (int)$user['user_id'];
        $_SESSION['name']       = $user['name'];
        $role = strtolower($user['role']);
        $_SESSION['role']       = $role;
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

        try {
          if ($role === 'seller') {
              $store = Store::findByUserId($this->pdo, (int)$user['user_id']);
              
              if (!$store) {
                  $_SESSION['flash_errors'] = ['Akun seller Anda tidak terdaftar dengan benar. Hubungi admin.'];
                  header('Location: /login');
                  exit; 
              }
              
              $_SESSION['balance'] = $store['balance'] ?? 0;
              $_SESSION['store_id'] = $store['store_id'] ?? 0;
              $_SESSION['store_name'] = $store['store_name'] ?? 'Toko Saya';
              
              header('Location: /dashboard');
              exit;
              
          } else {
              $_SESSION['balance'] = (int)$user['balance'];
              
              header('Location: /home');
              exit;
          }
    } catch (Exception $e) {
        $_SESSION['flash_errors'] = ['Terjadi error saat login: ' . $e->getMessage()];
        header('Location: /login');
        exit;
    }
  }

    public function logout(): void {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, 
                $params['path'], $params['domain'], 
                $params['secure'], $params['httponly']
            );
        }

        session_destroy();
        header('Location: /home');
        exit;
    }

    private function validatePasswordStrength(string $password, array &$errors): void {
        if (strlen($password) < 8) {
            $errors[] = 'Password minimal 8 karakter';
        }
        
        if (!preg_match('/[A-Z]/', $password)) {
            $errors[] = 'Password harus mengandung minimal 1 huruf besar (A-Z)';
        }
        
        if (!preg_match('/[a-z]/', $password)) {
            $errors[] = 'Password harus mengandung minimal 1 huruf kecil (a-z)';
        }
        
        if (!preg_match('/[0-9]/', $password)) {
            $errors[] = 'Password harus mengandung minimal 1 angka (0-9)';
        }
        
        if (!preg_match('/[!@#$%^&*()_+\-=\[\]{};\':"\\|,.<>\/?]/', $password)) {
            $errors[] = 'Password harus mengandung minimal 1 simbol (!@#$%^&*)';
        }
    }
}