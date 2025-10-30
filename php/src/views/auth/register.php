<?php ob_start(); ?>
<div class="card">
  <h2>Daftar Akun Baru</h2>
  <form method="POST" action="/register" enctype="multipart/form-data">
    <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token'] ?? '') ?>">
    <label>Daftar sebagai:</label>
    <select name="role" required>
      <option value="buyer">Buyer</option>
      <option value="seller">Seller</option>
    </select>

    <label>Nama Lengkap</label>
    <input type="text" name="name" required maxlength="100">

    <label>Email</label>
    <input type="email" name="email" required>

    <label>Password</label>
    <input type="password" name="password" required minlength="8">

    <label>Konfirmasi Password</label>
    <input type="password" name="password_confirm" required minlength="8">

    <label>Alamat</label>
    <textarea name="address" required></textarea>

    <div id="seller-fields" style="display:none;">
      <label>Nama Toko</label>
      <input type="text" name="store_name" maxlength="100">
      <label>Deskripsi Toko</label>
      <textarea name="store_description"></textarea>
      <label>Logo Toko:</label>
      <input type="file" name="store_logo" accept=".jpg,.jpeg,.png,.webp">
    </div>

    <button class="btn" type="submit">Daftar</button>
    <p class="help">Sudah punya akun? <a href="/login">Masuk</a></p>
  </form>
</div>

<script>
const roleSelect = document.querySelector('select[name="role"]');
const sellerFields = document.getElementById('seller-fields');
roleSelect.addEventListener('change', () => {
  sellerFields.style.display = roleSelect.value === 'seller' ? 'block' : 'none';
});
</script>
<?php $content = ob_get_clean(); include __DIR__ . '/../layouts/base.php'; ?>