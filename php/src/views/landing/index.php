<?php $content = ob_start(); ?>

<link rel="stylesheet" href="/public/css/landing.css">
<script src="/public/js/landing.js" defer></script>

<!-- Header Landing: pindahkan search bar ke sini -->
<div class="landing-header">
  <form class="landing-search" action="/" method="get">
    <input
      type="text"
      name="search"
      placeholder="Cari produk, toko, atau kategori..."
      value="<?= htmlspecialchars($searchQuery ?? ($_GET['search'] ?? '')) ?>">
    <button type="submit">Cari</button>
  </form>

  <p>Temukan produk terbaik untuk gaya hidupmu!</p>
</div>

<div class="product-section">
  <div class="section-header">
    <h2>Produk Pilihan Hari Ini</h2>

    <form class="per-page-form" onsubmit="return false;">
      <label for="perPage">Tampilkan:</label>
      <select name="perPage" id="perPage">
        <?php foreach ([10,25,50,100] as $opt): ?>
          <option value="<?= $opt ?>" <?= $opt == $perPage ? 'selected' : '' ?>>
            <?= $opt ?> produk
          </option>
        <?php endforeach; ?>
      </select>
      <input type="hidden" name="search" value="<?= htmlspecialchars($searchQuery ?? '') ?>">
    </form>
  </div>

  <!-- Grid Produk -->
  <div class="product-grid">
    <?php foreach ($products as $p): ?>
      <div class="product-card">
        <img src="<?= $p['main_image_path'] ?>" alt="<?= htmlspecialchars($p['product_name']) ?>" class="product-img">
        <div class="product-details">
          <h3 class="product-name"><?= htmlspecialchars($p['product_name']) ?></h3>
          <p class="product-price">Rp <?= number_format($p['price'], 0, ',', '.') ?></p>
          <p class="product-store">Toko: <?= htmlspecialchars($p['store_name']) ?></p>
          <a href="/product?id=<?= $p['product_id'] ?>" class="btn-buy">Lihat Detail</a>
        </div>
      </div>
    <?php endforeach; ?>
  </div>

  <div class="pagination">
    <?php if ($page > 1): ?>
      <a href="?page=<?= $page - 1 ?>&perPage=<?= $perPage ?>&search=<?= urlencode($searchQuery) ?>">Previous</a>
    <?php endif; ?>

    <?php for ($i = 1; $i <= $totalPages; $i++): ?>
      <a href="?page=<?= $i ?>&perPage=<?= $perPage ?>&search=<?= urlencode($searchQuery) ?>" <?= $i == $page ? 'class="active"' : '' ?>><?= $i ?></a>
    <?php endfor; ?>

    <?php if ($page < $totalPages): ?>
      <a href="?page=<?= $page + 1 ?>&perPage=<?= $perPage ?>&search=<?= urlencode($searchQuery) ?>">Next</a>
    <?php endif; ?>
  </div>
</div>

<?php $content = ob_get_clean(); ?> 
<?php include __DIR__ . '/../layouts/base.php'; ?>
