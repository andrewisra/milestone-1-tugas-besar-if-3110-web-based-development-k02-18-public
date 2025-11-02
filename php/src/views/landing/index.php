<?php $content = ob_start(); ?>

<link rel="stylesheet" href="/public/css/landing.css">
<script src="/public/js/landing.js" defer></script>

<!-- Header Landing -->
<div class="landing-header">
  <form class="landing-search" action="/" method="get">
    <input
      type="text"
      name="search"
      placeholder="Cari produk, toko, atau kategori..."
      value="<?= htmlspecialchars($searchQuery ?? ($_GET['search'] ?? '')) ?>">
    <button type="submit">Cari</button>

    <!-- Hidden agar filter tetap aktif saat search -->
    <input type="hidden" name="category" value="<?= htmlspecialchars($_GET['category'] ?? '') ?>">
    <input type="hidden" name="sort" value="<?= htmlspecialchars($_GET['sort'] ?? '') ?>">
    <input type="hidden" name="perPage" value="<?= htmlspecialchars($_GET['perPage'] ?? $perPage ?? 16) ?>">
    <input type="hidden" name="min_price" value="<?= htmlspecialchars($_GET['min_price'] ?? '') ?>">
    <input type="hidden" name="max_price" value="<?= htmlspecialchars($_GET['max_price'] ?? '') ?>">
  </form>

  <p>Temukan produk terbaik untuk gaya hidupmu!</p>
</div>

<div class="product-section">
  <div class="section-header">
    <h2>Produk Pilihan Hari Ini</h2>

    <!-- Filter, Sort, dan Range Harga -->
    <form method="GET" action="/" class="filter-bar">
      <input type="hidden" name="search" value="<?= htmlspecialchars($_GET['search'] ?? '') ?>">
      <input type="hidden" name="perPage" value="<?= htmlspecialchars($_GET['perPage'] ?? $perPage ?? 16) ?>">

      <!-- Filter Kategori -->
      <label for="category">Kategori:</label>
      <select name="category" id="category" onchange="this.form.submit()">
        <option value="">Semua</option>
        <?php foreach ($categories as $cat): ?>
          <option value="<?= $cat['category_id'] ?>"
            <?= (isset($_GET['category']) && $_GET['category'] == $cat['category_id']) ? 'selected' : '' ?>>
            <?= htmlspecialchars($cat['name']) ?>
          </option>
        <?php endforeach; ?>
      </select>

      <!-- Filter Harga -->
      <label for="min_price">Harga Min:</label>
      <input type="number" name="min_price" id="min_price" min="0"
             value="<?= htmlspecialchars($_GET['min_price'] ?? '') ?>" placeholder="Rp Min">

      <label for="max_price">Harga Max:</label>
      <input type="number" name="max_price" id="max_price" min="0"
             value="<?= htmlspecialchars($_GET['max_price'] ?? '') ?>" placeholder="Rp Max">

      <button type="submit" class="btn-filter">Terapkan</button>

      <!-- Sorting -->
      <label for="sort">Urutkan:</label>
      <select name="sort" id="sort" onchange="this.form.submit()">
        <option value="">Default</option>
        <option value="price_asc" <?= ($_GET['sort'] ?? '') === 'price_asc' ? 'selected' : '' ?>>Harga Terendah</option>
        <option value="price_desc" <?= ($_GET['sort'] ?? '') === 'price_desc' ? 'selected' : '' ?>>Harga Tertinggi</option>
        <option value="newest" <?= ($_GET['sort'] ?? '') === 'newest' ? 'selected' : '' ?>>Produk Terbaru</option>
      </select>
    </form>

    <!-- Jumlah Produk per Halaman -->
    <form class="per-page-form" method="get" action="/">
      <label for="perPage">Tampilkan:</label>
      <select name="perPage" id="perPage" onchange="this.form.submit()">
        <?php foreach ([10, 25, 50, 100] as $opt): ?>
          <option value="<?= $opt ?>" <?= $opt == ($perPage ?? ($_GET['perPage'] ?? 16)) ? 'selected' : '' ?>>
            <?= $opt ?> produk
          </option>
        <?php endforeach; ?>
      </select>

      <!-- Hidden biar state tetap -->
      <input type="hidden" name="search" value="<?= htmlspecialchars($searchQuery ?? ($_GET['search'] ?? '')) ?>">
      <input type="hidden" name="category" value="<?= htmlspecialchars($_GET['category'] ?? '') ?>">
      <input type="hidden" name="sort" value="<?= htmlspecialchars($_GET['sort'] ?? '') ?>">
      <input type="hidden" name="min_price" value="<?= htmlspecialchars($_GET['min_price'] ?? '') ?>">
      <input type="hidden" name="max_price" value="<?= htmlspecialchars($_GET['max_price'] ?? '') ?>">
    </form>
  </div>

  <!-- Grid Produk -->
  <div class="product-grid">
    <?php if (!empty($products)): ?>
      <?php foreach ($products as $p): ?>
        <div class="product-card">
          <img src="<?= htmlspecialchars($p['main_image_path']) ?>" alt="<?= htmlspecialchars($p['product_name']) ?>" class="product-img">
          <div class="product-details">
            <h3 class="product-name"><?= htmlspecialchars($p['product_name']) ?></h3>
            <p class="product-price">Rp <?= number_format($p['price'], 0, ',', '.') ?></p>
            <p class="product-store">Toko: <?= htmlspecialchars($p['store_name']) ?></p>
            <a href="/product?id=<?= $p['product_id'] ?>" class="btn-buy">Lihat Detail</a>
          </div>
        </div>
      <?php endforeach; ?>
    <?php else: ?>
      <p class="no-product">Tidak ada produk yang ditemukan.</p>
    <?php endif; ?>
  </div>

  <!-- Pagination -->
  <div class="pagination">
    <?php
      $baseParams = [
        'search' => $searchQuery ?? ($_GET['search'] ?? ''),
        'category' => $_GET['category'] ?? '',
        'sort' => $_GET['sort'] ?? '',
        'min_price' => $_GET['min_price'] ?? '',
        'max_price' => $_GET['max_price'] ?? '',
        'perPage' => $perPage ?? ($_GET['perPage'] ?? 16)
      ];
    ?>

    <?php if ($page > 1): ?>
      <a href="?<?= http_build_query(array_merge($baseParams, ['page' => $page - 1])) ?>">Previous</a>
    <?php endif; ?>

    <?php for ($i = 1; $i <= $totalPages; $i++): ?>
      <a href="?<?= http_build_query(array_merge($baseParams, ['page' => $i])) ?>"
         <?= $i == $page ? 'class="active"' : '' ?>><?= $i ?></a>
    <?php endfor; ?>

    <?php if ($page < $totalPages): ?>
      <a href="?<?= http_build_query(array_merge($baseParams, ['page' => $page + 1])) ?>">Next</a>
    <?php endif; ?>
  </div>
</div>

<?php $content = ob_get_clean(); ?>
<?php include __DIR__ . '/../layouts/base.php'; ?>
