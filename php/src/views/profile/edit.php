<?php include __DIR__.'/../layouts/navbar.php'; ?>
<?php include __DIR__.'/../layouts/flash.php'; ?>

<div class="card">
  <h2>Perbarui Profil</h2>
  <form method="POST" action="?page=profile_update" enctype="multipart/form-data">
    <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token'] ?? '') ?>">

    <?php if ($_SESSION['role'] === 'buyer'): ?>
      <label>No. Telepon</label>
      <input type="text" name="phone" placeholder="08xxxxxxxxxx">

      <label>Alamat</label>
      <textarea name="address" rows="3" placeholder="Alamat lengkap"></textarea>

      <label>Kota</label>
      <input type="text" name="city" placeholder="Kota tempat tinggal">
    <?php else: ?>
      <label>Nama Toko</label>
      <input type="text" name="shop_name" placeholder="Nama toko kamu">

      <label>Logo Toko</label>
      <input type="file" name="shop_logo" accept="image/*">

      <label>Deskripsi / Bio</label>
      <textarea name="bio" rows="3" placeholder="Tentang toko kamu..."></textarea>
    <?php endif; ?>

    <button class="btn btn-primary" type="submit">Simpan Perubahan</button>
  </form>
</div>
