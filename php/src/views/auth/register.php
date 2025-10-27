<?php include __DIR__ . '/../layouts/navbar.php'; ?>
<form method="POST" class="card">
  <h2>Register</h2>
  <input required type="text" name="full_name" placeholder="Nama lengkap">
  <input required type="email" name="email" placeholder="Email">
  <select name="role">
    <option value="buyer">Buyer</option>
    <option value="seller">Seller</option>
  </select>
  <input required type="password" name="password" placeholder="Password (min 8)">
  <input required type="password" name="password_confirm" placeholder="Konfirmasi password">
  <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token'] ?? '') ?>">
  <button class="btn btn-primary" formaction="?page=register">Daftar</button>
</form>

