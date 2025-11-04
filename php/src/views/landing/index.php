<?php $content = ob_start(); ?>

<link rel="stylesheet" href="/public/css/landing.css">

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

    <!-- Filter dan Sort -->
    <form method="GET" action="/" class="filter-bar">
      <input type="hidden" name="search" value="<?= htmlspecialchars($_GET['search'] ?? '') ?>">
      <input type="hidden" name="perPage" value="<?= htmlspecialchars($_GET['perPage'] ?? $perPage ?? 16) ?>">

      <label for="category">Kategori:</label>
      <select name="category" id="category" onchange="this.form.submit()">
        <option value="">Semua</option>
        <?php foreach ($categories as $cat): ?>
          <option value="<?= $cat['category_id'] ?>" <?= ($_GET['category'] ?? '') == $cat['category_id'] ? 'selected' : '' ?>>
            <?= htmlspecialchars($cat['name']) ?>
          </option>
        <?php endforeach; ?>
      </select>

      <label for="min_price">Harga Min:</label>
      <input type="number" name="min_price" id="min_price" value="<?= htmlspecialchars($_GET['min_price'] ?? '') ?>" placeholder="Rp Min">

      <label for="max_price">Harga Max:</label>
      <input type="number" name="max_price" id="max_price" value="<?= htmlspecialchars($_GET['max_price'] ?? '') ?>" placeholder="Rp Max">

      <button type="submit">Terapkan</button>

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
          <option value="<?= $opt ?>" <?= $opt == ($perPage ?? ($_GET['perPage'] ?? 16)) ? 'selected' : '' ?>><?= $opt ?> produk</option>
        <?php endforeach; ?>
      </select>

      <input type="hidden" name="search" value="<?= htmlspecialchars($_GET['search'] ?? '') ?>">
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
          <div class="product-img-wrapper">
            <img src="<?= htmlspecialchars($p['main_image_path']) ?>" alt="<?= htmlspecialchars($p['product_name']) ?>" class="product-img">
          </div>
          <div class="product-details">
            <h3><?= htmlspecialchars($p['product_name']) ?></h3>
            <p>Rp <?= number_format($p['price'], 0, ',', '.') ?></p>
            <p>Toko: <?= htmlspecialchars($p['store_name']) ?></p>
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
        // Susun baseParams dengan urutan yang kamu mau tampil di URL
        $baseParams = [
          'search' => $searchQuery ?? ($_GET['search'] ?? ''),
          'category' => $_GET['category'] ?? '',
          'min_price' => $_GET['min_price'] ?? '',
          'max_price' => $_GET['max_price'] ?? '',
          'sort' => $_GET['sort'] ?? '',
          'perPage' => $perPage ?? ($_GET['perPage'] ?? 16)
        ];

        // fungsi bantu biar urutannya tetap konsisten
        function buildQueryOrdered(array $params, $page = null) {
            if ($page !== null) {
                $params['page'] = $page;
            }
            // urutkan key-nya biar output stabil
            $order = ['search', 'perPage', 'category', 'min_price', 'max_price', 'sort', 'page'];
            $ordered = [];
            foreach ($order as $key) {
                if (isset($params[$key])) {
                    $ordered[$key] = $params[$key];
                }
            }
            return http_build_query($ordered);
        }
      ?>

      <?php if ($page > 1): ?>
        <a href="?<?= buildQueryOrdered($baseParams, $page - 1) ?>">Previous</a>
      <?php endif; ?>

      <?php for ($i = 1; $i <= $totalPages; $i++): ?>
        <a href="?<?= buildQueryOrdered($baseParams, $i) ?>" <?= $i == $page ? 'class="active"' : '' ?>><?= $i ?></a>
      <?php endfor; ?>

      <?php if ($page < $totalPages): ?>
        <a href="?<?= buildQueryOrdered($baseParams, $page + 1) ?>">Next</a>
      <?php endif; ?>
  </div>

<?php $content = ob_get_clean(); ?>
<?php include __DIR__ . '/../layouts/base.php'; ?>
