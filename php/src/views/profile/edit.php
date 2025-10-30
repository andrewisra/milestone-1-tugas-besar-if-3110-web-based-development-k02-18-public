<?php ob_start(); ?>
<div class="card">
  <h2>Edit Profil</h2>
  <form method="POST" action="/profile/update" enctype="multipart/form-data">
    <?php if ($_SESSION['role'] === 'BUYER'): ?>
      <label>Nama</label>
      <input type="text" name="name" value="<?= htmlspecialchars($user['name']) ?>" required>
      <label>Alamat</label>
      <textarea name="address" required><?= htmlspecialchars($user['address']) ?></textarea>

    <?php else: ?>
      <label>Nama Toko</label>
      <input type="text" name="store_name" value="<?= htmlspecialchars($store['store_name']) ?>" required>
      <label>Deskripsi</label>
      <textarea name="store_description"><?= htmlspecialchars($store['store_description']) ?></textarea>
      <label>Logo Toko</label>
      <input type="file" name="store_logo" accept="image/*">
    <?php endif; ?>

    <button type="submit" class="btn btn-primary">Simpan</button>
  </form>
</div>
<?php $content = ob_get_clean(); include __DIR__.'/../layouts/base.php'; ?>
