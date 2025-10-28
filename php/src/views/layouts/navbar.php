<?php
// php/src/views/layouts/navbar.php
// Navbar sederhana dengan kondisi login & role.
?>
<nav class="nav">
  <a href="/home">Home</a>

  <?php if (!isset($_SESSION['user_id'])): ?>
    <a href="?page=login">Login</a>
    <a class="btn" href="?page=register">Register</a>

  <?php else: ?>
    <?php if ($_SESSION['role'] === 'seller'): ?>
      <a href="/dashboard">Dashboard Seller</a>
    <?php else: ?>
      <a href="/buyer">Buyer Area</a>
    <?php endif; ?>
    <a href="?page=profile">Profile</a>
    <a href="?page=logout">Logout</a>
  <?php endif; ?>
</nav>

