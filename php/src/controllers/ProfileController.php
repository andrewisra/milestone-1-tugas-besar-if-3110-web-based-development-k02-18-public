<?php
require_once __DIR__ . '/../models/User.php';

function ensureLoggedIn(): void {
    if (!isset($_SESSION['user_id'])) { header('Location: ?page=login'); exit; }
}

class ProfileController {
    private PDO $pdo;
	public function __construct(PDO $pdo) { $this->pdo = $pdo; }

    public function edit(): void {
        ensureLoggedIn();
        if($_SESSION['role'] !== 'buyer') {
            header('Location: ' . ($_SESSION['role'] === 'seller' ? '/dashboard' : '/home'));
            exit;
        }
        $_SESSION['csrf_token'] = $_SESSION['csrf_token'] ?? bin2hex(random_bytes(32));
        
        $action = $_GET['action'] ?? '';
        
        if ($_SERVER['REQUEST_METHOD'] === 'POST' && in_array($action, ['update', 'change_password'])) {
            header('Content-Type: application/json');
            
            if ($action === 'update') {
                echo json_encode($this->handleProfileUpdate());
            } else if ($action === 'change_password') {
                echo json_encode($this->handlePasswordChange());
            }
            exit;
        }
        
        include __DIR__ . '/../views/profile/edit.php';
    }
    
    private function handleProfileUpdate(): array {
        if (!hash_equals($_SESSION['csrf_token'] ?? '', $_POST['csrf_token'] ?? '')) {
            return ['success' => false, 'message' => 'Token keamanan tidak valid'];
        }
        
        $name = trim($_POST['name'] ?? '');
        $address = trim($_POST['address'] ?? '');
        $errors = [];
        
        if (strlen($name) < 3) {
            $errors[] = 'Nama minimal 3 karakter';
        }
        
        if (strlen($address) < 5) {
            $errors[] = 'Alamat minimal 5 karakter';
        }
        
        if (!empty($errors)) {
            return ['success' => false, 'message' => implode('. ', $errors)];
        }
        
        try {
            User::updateBuyerProfile($this->pdo, (int)$_SESSION['user_id'], [
                'name' => $name,
                'address' => $address
            ]);
            $_SESSION['user_name'] = $name;
            
            return ['success' => true, 'message' => 'Profil berhasil diperbarui'];
        } catch (Exception $e) {
            return ['success' => false, 'message' => 'Gagal memperbarui profil'];
        }
    }
    
    private function handlePasswordChange(): array {
        if (!hash_equals($_SESSION['csrf_token'] ?? '', $_POST['csrf_token'] ?? '')) {
            return ['success' => false, 'message' => 'Token keamanan tidak valid'];
        }
        
        $oldPassword = $_POST['old_password'] ?? '';
        $newPassword = $_POST['new_password'] ?? '';
        $confirmPassword = $_POST['confirm_password'] ?? '';
        $errors = [];
        
        if (empty($oldPassword)) {
            $errors[] = 'Password lama harus diisi';
        }
        
        if (empty($newPassword)) {
            $errors[] = 'Password baru harus diisi';
        }
        
        if (empty($confirmPassword)) {
            $errors[] = 'Konfirmasi password harus diisi';
        }
        
        if (!$this->validatePasswordStrength($newPassword)) {
            $errors[] = 'Password baru tidak memenuhi kriteria: minimal 8 karakter, harus mengandung huruf besar, huruf kecil, angka, dan simbol';
        }
        
        if ($newPassword !== $confirmPassword) {
            $errors[] = 'Password baru dan konfirmasi password tidak cocok';
        }
        
        if ($oldPassword === $newPassword) {
            $errors[] = 'Password baru harus berbeda dengan password lama';
        } 
        if (!empty($errors)) {
            return ['success' => false, 'message' => implode('. ', $errors)];
        }
        
        try {
            $stmt = $this->pdo->prepare('SELECT password FROM users WHERE user_id = ?');
            $stmt->execute([$_SESSION['user_id']]);
            $user = $stmt->fetch();
            
            if (!$user) {
                return ['success' => false, 'message' => 'User tidak ditemukan'];
            }
            
            if (!password_verify($oldPassword, $user['password'])) {
                return ['success' => false, 'message' => 'Password lama tidak sesuai'];
            }
            
            $newPasswordHash = password_hash($newPassword, PASSWORD_DEFAULT);
            $stmt = $this->pdo->prepare('UPDATE users SET password = ?, updated_at = NOW() WHERE user_id = ?');
            $stmt->execute([$newPasswordHash, $_SESSION['user_id']]);
            session_destroy();
            
            return ['success' => true, 'message' => 'Password berhasil diubah'];
        } catch (Exception $e) {
            return ['success' => false, 'message' => 'Gagal mengubah password'];
        }
    }
    
    private function validatePasswordStrength(string $password): bool {
        if (strlen($password) < 8) {
            return false;
        }
        
        if (!preg_match('/[A-Z]/', $password)) {
            return false;
        }
        
        if (!preg_match('/[a-z]/', $password)) {
            return false;
        }
        
        if (!preg_match('/[0-9]/', $password)) {
            return false;
        }
        
        if (!preg_match('/[!@#$%^&*()_+\-=\[\]{};\':"\\|,.<>\/?]/', $password)) {
            return false;
        }
        
        return true;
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
        header('Location: /login');
    }
}