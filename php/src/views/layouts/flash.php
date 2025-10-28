<?php
// php/src/views/layouts/flash.php
// Menampilkan pesan sukses / error dari session dan menghapusnya setelah tampil.

if (!empty($_SESSION['flash_errors'])): ?>
  <div class="flash flash-error">
    <ul>
      <?php foreach ($_SESSION['flash_errors'] as $err): ?>
        <li><?= htmlspecialchars($err) ?></li>
      <?php endforeach; ?>
    </ul>
  </div>
<?php unset($_SESSION['flash_errors']); endif; ?>

<?php if (!empty($_SESSION['flash_success'])): ?>
  <div class="flash flash-success">
    <?= htmlspecialchars($_SESSION['flash_success']) ?>
  </div>
<?php unset($_SESSION['flash_success']); endif; ?>

