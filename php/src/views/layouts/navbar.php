<nav class="nav">
  <div class="logo"><a href="/">Nimonspedia</a></div>

  <form class="search-bar" action="/" method="get">
    <input type="text" name="search" placeholder="Cari produk, toko, atau kategori..." 
           value="<?= htmlspecialchars($_GET['search'] ?? '') ?>">
    <button type="submit">Cari</button>
  </form>

  <div class="nav-right">
    <?php if (!isset($_SESSION['user_id'])): ?>
      <a href="/login" class="btn">Masuk</a>
      <a href="/register">Daftar</a>
    <?php else: ?>
      <?php 
        $balance = number_format($_SESSION['balance'] ?? 0, 0, ',', '.');
      ?>

      <?php if ($_SESSION['role'] === 'buyer'): ?>
        <a href="/cart">🛒</a>
        <a href="/profile"><?= htmlspecialchars($_SESSION['name']) ?></a>
        <a href="/order-history">Pesanan Saya</a>
        <a href="#" id="balance-btn" class="balance-link">Balance: Rp<?= $balance ?></a>
      <?php else: ?>
        <a href="/dashboard">Dashboard</a>
        <a href="/profile"><?= htmlspecialchars($_SESSION['name']) ?></a>
        <span class="balance-display">Balance: Rp <?= $balance ?></span>
      <?php endif; ?>

      <a href="/logout">Keluar</a>
    <?php endif; ?>
  </div>
</nav>

<div id="topup-modal" class="modal hidden">
  <div class="modal-content">
    <h2>Top Up Balance</h2>
    <form id="topup-form">
      <label for="topup-amount">Masukkan nominal top up:</label>
      <input type="number" id="topup-amount" name="amount" min="1000" step="1000" placeholder="Contoh: 50000" required>
      <div class="modal-actions">
        <button type="button" id="cancel-topup" class="btn-cancel">Batal</button>
        <button type="submit" class="btn-confirm">Top Up</button>
      </div>
    </form>
  </div>
</div>

<link rel="stylesheet" href="/public/css/navbar.css">
<script src="/public/js/navbar.js" defer></script>