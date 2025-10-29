<?php include __DIR__.'/../layouts/navbar.php'; ?>
<?php include __DIR__.'/../layouts/flash.php'; ?>

<div class="card">
  <h2>Daftar Akun Baru</h2>
  <p class="help">Gabung sebagai Buyer atau Seller di Citrus Market</p>
  <form method="POST" action="?page=register">
    <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token'] ?? '') ?>">

    <label>Nama Lengkap</label>
    <input type="text" name="full_name" required placeholder="Nama kamu">

    <label>Email</label>
    <input type="email" name="email" required placeholder="contoh@mail.com">

    <label>Password</label>
    <input type="password" name="password" required placeholder="Minimal 8 karakter">

    <label>Konfirmasi Password</label>
    <input type="password" name="password_confirm" required placeholder="Ulangi password">

    <label>Daftar sebagai</label>
    <select name="role">
      <option value="buyer">Buyer</option>
      <option value="seller">Seller</option>
    </select>

    <button class="btn btn-primary" type="submit">Daftar</button>
  </form>
  <p class="help">Sudah punya akun? <a href="?page=login" style="color:var(--primary-strong)">Masuk di sini</a>.</p>
</div>
