<?php $content = ob_start(); ?> <!-- Start capturing content -->

<div class="product-detail">
    <div class="product-images">
        <img src="<?= htmlspecialchars($product['main_image_path']) ?>" alt="<?= htmlspecialchars($product['product_name']) ?>" class="product-img">
    </div>
    <div class="product-info">
        <h1 class="product-name"><?= htmlspecialchars($product['product_name']) ?></h1>
        <p class="product-description"><?= nl2br(htmlspecialchars($product['description'])) ?></p>
        <p class="product-price">Rp <?= number_format($product['price'], 0, ',', '.') ?></p>

        <form method="post" action="/cart/add">
            <input type="hidden" name="product_id" value="<?= $product['product_id'] ?>">
            <button class="btn btn-primary">Tambahkan ke Keranjang</button>
        </form>
    </div>
</div>

<?php $content = ob_get_clean(); ?> <!-- End capturing content -->

<?php include __DIR__ . '/../layouts/base.php'; ?> <!-- Include layout and pass content -->
