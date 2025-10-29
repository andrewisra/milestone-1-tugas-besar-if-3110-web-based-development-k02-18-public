<?php include __DIR__.'/../layouts/navbar.php'; ?>
<?php include __DIR__.'/../layouts/flash.php'; ?>

<div class="card">
  <h2>Masuk ke Akun</h2>
  <p class="help">Gunakan email dan password yang sudah terdaftar</p>
  <form method="POST" action="?page=login">
    <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token'] ?? '') ?>">
    
    <label>Email</label>
    <input type="email" name="email" required placeholder="contoh@mail.com">

    <label>Password</label>
    <input type="password" name="password" required placeholder="••••••••">

    <button class="btn btn-primary" type="submit">Masuk</button>
  </form>
  <p class="help">Belum punya akun? <a href="?page=register" style="color:var(--primary-strong)">Daftar sekarang</a>.</p>
</div>
