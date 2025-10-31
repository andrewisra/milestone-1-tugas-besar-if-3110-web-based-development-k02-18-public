<nav class="nav">
  <div class="logo"><a href="/">Nimonspedia</a></div>

  <form class="search-bar" action="/" method="get">
    <input type="text" name="search" placeholder="Cari produk, toko, atau kategori..." value="<?= htmlspecialchars($_GET['search'] ?? '') ?>">
    <button type="submit">Cari</button>
  </form>

  <div class="nav-right">
    <?php if (!isset($_SESSION['user_id'])): ?>
      <a href="/login" class="btn">Masuk</a>
      <a href="/register">Daftar</a>
    <?php else: ?>
      <?php if ($_SESSION['role'] === 'buyer'): ?>
        <a href="/cart">🛒</a>
        <a href="/profile"><?= htmlspecialchars($_SESSION['name']) ?></a>
        <a href="/order-history">Pesanan Saya</a>
      <?php else: ?>
        <a href="/dashboard">Dashboard</a>
        <a href="/profile"><?= htmlspecialchars($_SESSION['name']) ?></a>
      <?php endif; ?>
      <a href="/logout">Keluar</a>
    <?php endif; ?>
  </div>
</nav>