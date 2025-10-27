<?php include __DIR__ . '/../layouts/navbar.php'; ?>
<form method="POST" enctype="multipart/form-data" class="card" action="?page=profile.update">
  <h2>Profil (<?= htmlspecialchars($_SESSION['role']) ?>)</h2>
  <?php if (($_SESSION['role'] ?? '') === 'buyer'): ?>
    <input type="text" name="phone" placeholder="No. HP">
    <input type="text" name="address" placeholder="Alamat">
    <input type="text" name="city" placeholder="Kota">
  <?php else: ?>
    <input type="text" name="shop_name" placeholder="Nama Toko">
    <input type="file" name="shop_logo" accept="image/*">
    <textarea name="bio" placeholder="Deskripsi toko"></textarea>
  <?php endif; ?>
  <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token'] ?? '') ?>">
  <button class="btn btn-primary">Simpan</button>
</form>

