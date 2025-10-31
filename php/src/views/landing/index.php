<?php $content = ob_start(); ?>

<link rel="stylesheet" href="/public/css/global.css">
<!-- Main Landing Content -->
<div class="landing-header">
  <h1>Selamat datang di Citrus Market</h1>
  <p>Temukan produk terbaik untuk gaya hidup kamu!</p>
</div>

<div class="product-section">
  <h2>Produk Pilihan Hari Ini</h2>

  <div class="product-grid">
    <?php foreach ($products as $p): ?>
      <div class="product-card">
        <img src="<?= $p['main_image_path'] ?>" alt="<?= $p['product_name'] ?>" class="product-img">
        <div class="product-details">
          <h3 class="product-name"><?= $p['product_name'] ?></h3>
          <p class="product-price">Rp <?= number_format($p['price'], 0, ',', '.') ?></p>
          <p class="product-store">Toko: <?= $p['store_name'] ?></p>
          <a href="/product?id=<?= $p['product_id'] ?>" class="btn-buy">Lihat Detail</a>
        </div>
      </div>
    <?php endforeach; ?>
  </div>

  <!-- Pagination -->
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
