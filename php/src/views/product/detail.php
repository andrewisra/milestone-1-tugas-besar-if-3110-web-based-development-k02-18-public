<?php $content = ob_start(); ?>

<!-- Product Detail -->
<div class="product-detail">
    <!-- Product Image -->
    <div class="product-images">
        <img src="<?= htmlspecialchars($product['main_image_path']) ?>" alt="<?= htmlspecialchars($product['product_name']) ?>">
    </div>

    <!-- Product Info -->
    <div class="product-info">
        <h1><?= htmlspecialchars($product['product_name']) ?></h1>
        <p class="product-price">Rp <?= number_format($product['price'], 0, ',', '.') ?></p>
        <div class="product-description">
            <h3>Deskripsi:</h3>
            <p><?= nl2br(htmlspecialchars($product['description'])) ?></p>
        </div>
        <p class="product-category">Kategori: <?= htmlspecialchars($product['category_name']) ?></p>
        <p class="product-stock">Stok Tersedia: <?= $product['stock'] ?></p>

        <!-- Store Info -->
        <div class="store-info">
            <h3>Informasi Toko:</h3>
            <p><strong>Nama Toko:</strong> <?= htmlspecialchars($product['store_name']) ?></p>
            <p><strong>Deskripsi:</strong> <?= htmlspecialchars($product['store_description']) ?></p>
        </div>

        <!-- Add to Cart Form -->
        <?php if (isset($_SESSION['user_id']) && $_SESSION['role'] === 'buyer'): ?>
            <form action="/cart/add" method="POST">
                <input type="hidden" name="product_id" value="<?= $product['product_id'] ?>">
                <div class="quantity-container">
                    <button type="button" class="quantity-decrease">-</button>
                    <input type="number" name="quantity" value="1" min="1" max="<?= $product['stock'] ?>" class="quantity-input">
                    <button type="button" class="quantity-increase">+</button>
                </div>
                <button type="submit" class="btn-primary" <?= $product['stock'] == 0 ? 'disabled' : '' ?>>
                    <?= $product['stock'] == 0 ? 'Stok Habis' : 'Tambah ke Keranjang' ?>
                </button>
            </form>
        <?php else: ?>
            <!-- If user is not logged in, show login link instead of the "Add to Cart" button -->
            <a href="/login" class="btn-primary">Tambahkan ke keranjang</a>
        <?php endif; ?>
    </div>
</div>

<?php $content = ob_get_clean(); ?>
<?php include __DIR__ . '/../layouts/base.php'; ?>

