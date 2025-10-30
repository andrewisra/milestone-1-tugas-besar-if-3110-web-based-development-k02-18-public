<?php ob_start(); ?>
<div class="card">
  <h2>Profil Saya</h2>
  <form method="POST" action="?action=update_profile">
    <input>
    <label>Nama</label>
    <input type="text" name="name" value="<?= htmlspecialchars($user['name']) ?>" required>

    <label>Email</label>
    <input type="email" value="<?= htmlspecialchars($user['email']) ?>" readonly>

    <label>Alamat</label>
    <textarea name="address" required><?= htmlspecialchars($user['address']) ?></textarea>

    <h3>Ubah Password</h3>
    <label>Password Lama</label>
    <input type="password" name="old_password" minlength="8">
    <label>Password Baru</label>
    <input type="password" name="new_password" minlength="8">
    <label>Konfirmasi Password Baru</label>
    <input type="password" name="confirm_password" minlength="8">

    <button class="btn" type="submit">Simpan Perubahan</button>
  </form>
</div>
<?php $content = ob_get_clean(); include __DIR__ . '/../layouts/base.php'; ?>
