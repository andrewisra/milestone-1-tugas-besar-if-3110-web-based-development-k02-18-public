<?php if (isset($_SESSION['flash_errors'])): ?>
  <div class="flash flash-error">
    <?= implode('<br>', $_SESSION['flash_errors']); unset($_SESSION['flash_errors']); ?>
  </div>
<?php elseif (isset($_SESSION['flash_success'])): ?>
  <div class="flash flash-success">
    <?= htmlspecialchars($_SESSION['flash_success']); unset($_SESSION['flash_success']); ?>
  </div>
<?php endif; ?>
