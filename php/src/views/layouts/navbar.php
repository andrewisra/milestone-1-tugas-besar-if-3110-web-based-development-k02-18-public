<nav class="nav">
  <a href="/">🏠 Nimonspedia</a>

  <?php if (!isset($_SESSION['user_id'])): ?>
    <a href="/login" class="btn">Login</a>
    <a href="/register" class="btn">Daftar</a>
  <?php elseif ($_SESSION['role'] === 'BUYER'): ?>
    <a href="/home">Home</a>
    <a href="/cart">🛒 Cart</a>
    <span>Balance: Rp <?= number_format($_SESSION['balance'] ?? 0, 0, ',', '.') ?></span>
    <a href="/profile">Profile</a>
    <a href="/logout" class="btn">Logout</a>
  <?php elseif ($_SESSION['role'] === 'SELLER'): ?>
    <a href="/dashboard">Dashboard</a>
    <a href="/product">Produk</a>
    <a href="/orders">Orders</a>
    <span>Balance: Rp <?= number_format($_SESSION['balance'] ?? 0, 0, ',', '.') ?></span>
    <a href="/logout" class="btn">Logout</a>
  <?php endif; ?>
</nav>
