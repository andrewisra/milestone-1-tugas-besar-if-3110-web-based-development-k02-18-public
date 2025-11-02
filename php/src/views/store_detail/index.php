<?php $content = ob_start(); ?>
<link rel="stylesheet" href="/public/css/store.css">

<div class="store-container">
  <div class="store-header">
    <h1><?= htmlspecialchars($store['store_name']) ?></h1>
    <p class="store-description"><?= htmlspecialchars($store['store_description']) ?></p>
  </div>

  <div class="store-info">
    <h3>Informasi Pemilik</h3>
    <p><strong>Nama:</strong> <?= htmlspecialchars($store['owner_name']) ?></p>
    <p><strong>Email:</strong> <?= htmlspecialchars($store['owner_email']) ?></p>
  </div>

  <hr>

  <div class="store-products">
    <h2>Produk dari Toko Ini</h2>
    <?php if (empty($products)): ?>
      <p class="no-products">Toko ini belum memiliki produk.</p>
    <?php else: ?>
      <div class="product-grid">
        <?php foreach ($products as $p): ?>
          <div class="product-card">
            <img src="<?= htmlspecialchars($p['main_image_path']) ?>" alt="<?= htmlspecialchars($p['product_name']) ?>">
            <div class="product-details">
              <h3><?= htmlspecialchars($p['product_name']) ?></h3>
              <p class="product-price">Rp <?= number_format($p['price'], 0, ',', '.') ?></p>
              <p class="product-category">Kategori: <?= htmlspecialchars($p['category_name'] ?? 'Tidak ada') ?></p>
              <a href="/product?id=<?= $p['product_id'] ?>" class="btn-view">Lihat Detail</a>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    <?php endif; ?>
  </div>
</div>

<?php $content = ob_get_clean(); ?>
<?php include __DIR__ . '/../layouts/base.php'; ?>
