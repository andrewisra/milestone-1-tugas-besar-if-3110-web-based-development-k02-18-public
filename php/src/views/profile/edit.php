<?php 
  $user = User::getUserDetails($GLOBALS['pdo'], $_SESSION['user_id']);
  if (!$user) { header('Location: ?page=login'); exit; }
  
  ob_start(); 
?>

<link rel="stylesheet" href="/public/css/profile.css">

<div class="profile-container">
  <div class="profile-header">
    <div class="profile-header-content">
      <div class="profile-avatar">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      </div>
      <div class="profile-header-text">
        <h1><?= htmlspecialchars($user['name']) ?></h1>
        <p class="profile-email"><?= htmlspecialchars($user['email']) ?></p>
        <span class="profile-badge">Buyer</span>
      </div>
    </div>
  </div>

  <div class="profile-content">
    <div class="profile-section">
      <div class="section-header">
        <h2>Informasi Profil</h2>
        <p class="section-subtitle">Kelola informasi pribadi Anda</p>
      </div>

      <form id="profileForm" class="profile-form">
        <input type="hidden" name="csrf_token" value="<?= $_SESSION['csrf_token'] ?>">
        
        <div class="form-group">
          <label for="name">
            Nama Lengkap
            <span class="required">*</span>
          </label>
          <input 
            type="text" 
            id="name" 
            name="name" 
            value="<?= htmlspecialchars($user['name']) ?>" 
            required
            minlength="3"
            placeholder="Masukkan nama lengkap"
          >
          <span class="form-hint">Minimal 3 karakter</span>
        </div>

        <div class="form-group">
          <label for="email">
            Email
          </label>
          <div class="input-readonly-wrapper">
            <input 
              type="email" 
              id="email" 
              value="<?= htmlspecialchars($user['email']) ?>" 
              readonly
              class="input-readonly"
            >
            <span class="readonly-badge">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              Tidak dapat diubah
            </span>
          </div>
          <span class="form-hint">Email digunakan sebagai identitas login Anda</span>
        </div>

        <div class="form-group">
          <label for="address">
            Alamat
            <span class="required">*</span>
          </label>
          <textarea 
            id="address" 
            name="address" 
            rows="4" 
            required
            minlength="5"
            placeholder="Masukkan alamat lengkap Anda"
          ><?= htmlspecialchars($user['address']) ?></textarea>
          <span class="form-hint">Minimal 5 karakter</span>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" id="saveProfileBtn">
            <span class="btn-text">Simpan Perubahan</span>
            <span class="btn-loader" style="display: none;">
              <span class="spinner"></span>
              Menyimpan...
            </span>
          </button>
        </div>
      </form>
    </div>

    <!-- Password Change Section -->
    <div class="profile-section">
      <div class="section-header">
        <h2>Keamanan Akun</h2>
        <p class="section-subtitle">Ubah password untuk meningkatkan keamanan akun Anda</p>
      </div>

      <form id="passwordForm" class="profile-form">
        <input type="hidden" name="csrf_token" value="<?= $_SESSION['csrf_token'] ?>">
        <input type="hidden" name="change_password" value="1">
        
        <div class="form-group">
          <label for="old_password">
            Password Lama
            <span class="required">*</span>
          </label>
          <div class="password-input-wrapper">
            <input 
              type="password" 
              id="old_password" 
              name="old_password" 
              placeholder="Masukkan password lama"
              autocomplete="current-password"
            >
            <button type="button" class="password-toggle" data-target="old_password">
              <svg class="eye-open" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              <svg class="eye-closed" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: none;">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
              </svg>
            </button>
          </div>
        </div>

        <div class="form-group">
          <label for="new_password">
            Password Baru
            <span class="required">*</span>
          </label>
          <div class="password-input-wrapper">
            <input 
              type="password" 
              id="new_password" 
              name="new_password" 
              placeholder="Masukkan password baru"
              autocomplete="new-password"
            >
            <button type="button" class="password-toggle" data-target="new_password">
              <svg class="eye-open" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              <svg class="eye-closed" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: none;">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
              </svg>
            </button>
          </div>
          <div id="passwordStrength" class="password-strength" style="display: none;">
            <div class="strength-bar">
              <div class="strength-bar-fill"></div>
            </div>
            <span class="strength-text"></span>
          </div>
        </div>

        <div class="form-group">
          <label for="confirm_password">
            Konfirmasi Password Baru
            <span class="required">*</span>
          </label>
          <div class="password-input-wrapper">
            <input 
              type="password" 
              id="confirm_password" 
              name="confirm_password" 
              placeholder="Masukkan ulang password baru"
              autocomplete="new-password"
            >
            <button type="button" class="password-toggle" data-target="confirm_password">
              <svg class="eye-open" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              <svg class="eye-closed" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: none;">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
              </svg>
            </button>
          </div>
          <span class="form-hint" id="passwordMatch"></span>
        </div>

        <div class="password-requirements">
          <h4>Password harus memenuhi kriteria:</h4>
          <ul id="passwordChecklist">
            <li data-rule="length">
              <svg class="check-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
              </svg>
              Minimal 8 karakter
            </li>
            <li data-rule="uppercase">
              <svg class="check-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
              </svg>
              Minimal 1 huruf besar (A-Z)
            </li>
            <li data-rule="lowercase">
              <svg class="check-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
              </svg>
              Minimal 1 huruf kecil (a-z)
            </li>
            <li data-rule="number">
              <svg class="check-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
              </svg>
              Minimal 1 angka (0-9)
            </li>
            <li data-rule="special">
              <svg class="check-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
              </svg>
              Minimal 1 simbol (!@#$%^&*)
            </li>
          </ul>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" id="savePasswordBtn">
            <span class="btn-text">Ubah Password</span>
            <span class="btn-loader" style="display: none;">
              <span class="spinner"></span>
              Memproses...
            </span>
          </button>
        </div>
      </form>
    </div>
  </div>
</div>

<div id="confirmModal" class="modal">
  <div class="modal-content">
    <div class="modal-header">
      <h3>Konfirmasi Perubahan</h3>
    </div>
    <div class="modal-body">
      <p id="confirmMessage"></p>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" id="cancelBtn">Batal</button>
      <button type="button" class="btn btn-primary" id="confirmBtn">Ya, Simpan</button>
    </div>
  </div>
</div>

<div id="toast" class="toast">
  <div class="toast-content">
    <svg class="toast-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
    <span class="toast-message"></span>
  </div>
</div>

<script src="/public/js/profile.js"></script>

<?php $content = ob_get_clean(); include __DIR__ . '/../layouts/base.php'; ?>
