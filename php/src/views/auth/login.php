<?php ob_start(); ?>
<link rel="stylesheet" href="/../public/css/auth.css">

<div class="card">
  <h2>Masuk ke Nimonspedia</h2>
  <form method="POST" action="/login" enctype="multipart/form-data">
    <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token'] ?? '') ?>">
    <label for="email">Email</label>
    <input type="email" name="email" required>

    <label for="password">Kata Sandi</label>
    <input type="password" name="password" id="password" required minlength="8">

    <button class="btn" type="submit">Masuk</button>
    <p class="help">Belum punya akun? <a href="/register">Daftar sekarang</a></p>
  </form>
</div>
<?php $content = ob_get_clean(); include __DIR__ . '/../layouts/base.php'; ?>