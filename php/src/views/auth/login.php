<?php include __DIR__ . '/../layouts/navbar.php'; ?>
<form method="POST" class="card">
  <h2>Login</h2>
  <input required type="email" name="email" placeholder="Email">
  <input required type="password" name="password" placeholder="Password">
  <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token'] ?? '') ?>">
  <button class="btn btn-primary" formaction="?page=login">Masuk</button>
</form>

