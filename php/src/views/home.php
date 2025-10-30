<?php ob_start(); ?>

<div class="hero card">
  <h1>Selamat datang<?= isset($_SESSION['user_id']) ? ', ' . htmlspecialchars($_SESSION['name'] ?? '') : '' ?>!</h1>
  <p>Nimonspedia - temukan produk terbaik di sini.</p>

  <?php if (isset($_SESSION['user_id'])): ?>
    <?php if ($_SESSION['role'] === 'SELLER'): ?>
      <p><a href="/dashboard" class="btn btn-primary">Buka Dashboard</a> <a href="/product" class="btn">Kelola Produk</a></p>
    <?php else: ?>
      <p><a href="/home" class="btn btn-primary">Telusuri Produk</a> <a href="/cart" class="btn">Lihat Keranjang</a></p>
    <?php endif; ?>
  <?php else: ?>
    <p><a href="/register" class="btn btn-primary">Daftar</a> atau <a href="/login" class="btn">Login</a></p>
  <?php endif; ?>
</div>

<?php if (!empty($products) && is_array($products)): ?>
  <section class="products-grid">
    <?php foreach ($products as $p): ?>
      <article class="card product">
        <a href="/product/<?= (int)($p['product_id'] ?? $p['id'] ?? 0) ?>">
          <img src="<?= htmlspecialchars($p['image'] ?? '/public/img/placeholder.png') ?>" alt="<?= htmlspecialchars($p['name'] ?? 'Produk') ?>" />
          <h3><?= htmlspecialchars($p['name'] ?? 'Produk') ?></h3>
        </a>
        <div class="meta">
          <span class="price">Rp <?= number_format((float)($p['price'] ?? 0), 0, ',', '.') ?></span>
          <?php if (!empty($p['stock'])): ?>
            <span class="stock">Stok: <?= (int)$p['stock'] ?></span>
          <?php endif; ?>
        </div>
      </article>
    <?php endforeach; ?>
  </section>
<?php else: ?>
  <div class="card">
    <p>Tidak ada produk untuk ditampilkan saat ini.</p>
  </div>
<?php endif; ?>

<?php $content = ob_get_clean(); include __DIR__ . '/layouts/base.php'; ?>