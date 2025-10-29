<nav class="nav">
  <a href="/" style="font-weight:700;">🛍️ Citrus Market</a>
  <div style="margin-left:auto;display:flex;gap:10px;align-items:center;">
    <?php if (isset($_SESSION['user_id'])): ?>
      <a href="?page=profile">Profil</a>
      <a href="?page=logout" class="btn">Logout</a>
    <?php else: ?>
      <a href="?page=login">Login</a>
      <a href="?page=register" class="btn">Register</a>
    <?php endif; ?>
  </div>
</nav>
