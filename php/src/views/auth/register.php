<?php ob_start(); ?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Daftar - Nimonspedia</title>
  <link rel="stylesheet" href="/public/css/auth.css">
</head>
<body>
  <a href="/" class="auth-back">
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
    </svg>
    <span>Kembali</span>
  </a>

  <div class="auth-container">
    <div class="auth-box">
      <?php if (isset($_SESSION['flash_errors']) && !empty($_SESSION['flash_errors'])): ?>
        <div class="flash-message flash-error">
          <?php foreach ($_SESSION['flash_errors'] as $error): ?>
            <div><?= htmlspecialchars($error) ?></div>
          <?php endforeach; ?>
        </div>
        <?php unset($_SESSION['flash_errors']); ?>
      <?php endif; ?>

      <h1>Daftar Sekarang</h1>
      <p class="subtitle">Mulai jual beli dengan mudah di Nimonspedia</p>

      <div class="progress-indicator" id="progressBar">
        <div class="progress-dot active"></div>
        <div class="progress-dot"></div>
      </div>

      <form method="POST" action="/register" enctype="multipart/form-data" class="auth-form" id="registerForm">
        <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token'] ?? '') ?>">
        
        <div class="step active" id="step1">
          <div class="form-group">
            <label>Daftar sebagai</label>
            <div class="role-selector">
              <div class="role-option">
                <input type="radio" name="role" value="buyer" id="buyer" required>
                <label for="buyer" class="role-label">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
                  </svg>
                  <span>Pembeli</span>
                </label>
              </div>
              <div class="role-option">
                <input type="radio" name="role" value="seller" id="seller">
                <label for="seller" class="role-label">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
                  </svg>
                  <span>Penjual</span>
                </label>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label for="name">Nama Lengkap</label>
            <input type="text" name="name" id="name" required maxlength="100" placeholder="Masukkan nama lengkap">
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <input type="email" name="email" id="email" required placeholder="contoh@email.com">
          </div>

          <div class="form-group">
            <label for="password">Kata Sandi</label>
            <input type="password" name="password" id="password" required minlength="8" placeholder="Min. 8 karakter">
            <small>Gunakan kombinasi huruf besar, kecil, dan angka</small>
          </div>

          <div class="form-group">
            <label for="password_confirm">Konfirmasi Kata Sandi</label>
            <input type="password" name="password_confirm" id="password_confirm" required minlength="8" placeholder="Ulangi kata sandi">
          </div>

          <div class="form-group">
            <label for="address">Alamat</label>
            <textarea name="address" id="address" required placeholder="Masukkan alamat lengkap"></textarea>
          </div>

          <button type="button" class="btn-submit" id="nextBtn">Selanjutnya</button>
        </div>

        <div class="step" id="step2">
          <div class="form-group">
            <label for="store_name">Nama Toko</label>
            <input type="text" name="store_name" id="store_name" maxlength="100" placeholder="Masukkan nama toko">
          </div>

          <div class="form-group">
            <label for="store_description">Deskripsi Toko</label>
            <textarea name="store_description" id="store_description" placeholder="Ceritakan tentang toko Anda"></textarea>
          </div>

          <div class="form-group">
            <label for="store_logo">Logo Toko (Opsional)</label>
            <input type="file" name="store_logo" id="store_logo" accept=".jpg,.jpeg,.png,.webp">
            <small>Format: JPG, PNG, WebP. Maksimal 5MB</small>
          </div>

          <button type="submit" class="btn-submit">Daftar Sekarang</button>
        </div>
      </form>

      <div class="auth-footer">
        Sudah punya akun? <a href="/login">Masuk</a>
      </div>
    </div>
  </div>

  <script src="/public/js/auth-register.js"></script>
</body>
</html>
<?php $content = ob_get_clean(); echo $content; ?>