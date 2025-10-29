<?php if (!empty($_SESSION['flash_errors'])): ?>
  <div class="flash flash-error">
    <?php foreach ($_SESSION['flash_errors'] as $msg): ?>
      <div>⚠️ <?= htmlspecialchars($msg) ?></div>
    <?php endforeach; unset($_SESSION['flash_errors']); ?>
  </div>
<?php endif; ?>

<?php if (!empty($_SESSION['flash_success'])): ?>
  <div class="flash flash-success">
    ✅ <?= htmlspecialchars($_SESSION['flash_success']); unset($_SESSION['flash_success']); ?>
  </div>
<?php endif; ?>
