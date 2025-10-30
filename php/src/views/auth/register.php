<?php ob_start(); ?>
<div class="card">
  <h2>Register</h2>
  <form method="POST" action="/register">
    <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token'] ?? '') ?>">

    <label>Nama Lengkap</label>
    <input type="text" name="name" required>

    <label>Email</label>
    <input type="email" name="email" required>

    <label>Password</label>
    <input type="password" name="password" required>

    <label>Konfirmasi Password</label>
    <input type="password" name="password_confirm" required>

    <label>Alamat</label>
    <textarea name="address" required></textarea>

    <label>Role</label>
    <select name="role" id="role" onchange="toggleSeller()">
      <option value="BUYER">Buyer</option>
      <option value="SELLER">Seller</option>
    </select>

    <div id="seller-fields" style="display:none;">
      <label>Nama Toko</label>
      <input type="text" name="store_name">
      <label>Deskripsi Toko</label>
      <textarea name="store_description"></textarea>
      <label>Logo Toko</label>
      <input type="file" name="store_logo" accept="image/*">
    </div>

    <button type="submit" class="btn btn-primary">Daftar</button>
  </form>
</div>

<script>
function toggleSeller(){
  document.getElementById('seller-fields').style.display =
    document.getElementById('role').value === 'SELLER' ? 'block' : 'none';
}
</script>
<?php $content = ob_get_clean(); include __DIR__.'/../layouts/base.php'; ?>
