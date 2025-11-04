<?php 
$title = "Masuk | Nimonspedia";
ob_start(); ?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Masuk - Nimonspedia</title>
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

      <?php if (isset($_SESSION['flash_success'])): ?>
        <div class="flash-message flash-success">
          <?= htmlspecialchars($_SESSION['flash_success']) ?>
        </div>
        <?php unset($_SESSION['flash_success']); ?>
      <?php endif; ?>

      <h1>Masuk ke Nimonspedia</h1>
      <p class="subtitle">Selamat datang kembali! Silakan masuk ke akun Anda</p>

      <form method="POST" action="/login" class="auth-form">
        <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token'] ?? '') ?>">
        
        <div class="form-group">
          <label for="email">Email</label>
          <input type="email" name="email" id="email" required placeholder="contoh@email.com" autocomplete="email">
        </div>

        <div class="form-group">
          <label for="password">Kata Sandi</label>
          <input type="password" name="password" id="password" required minlength="8" placeholder="Masukkan kata sandi" autocomplete="current-password">
        </div>

        <button type="submit" class="btn-submit">Masuk</button>
      </form>

      <div class="auth-footer">
        Belum punya akun? <a href="/register">Daftar sekarang</a>
      </div>
    </div>
  </div>
</body>
</html>
<?php $content = ob_get_clean(); echo $content; ?>
