<?php $content = ob_start(); ?>

<!-- Cart Page -->
<div class="cart-page">
    <h2>Keranjang Belanja</h2>

    <?php if (empty($cartItems)): ?>
        <p>Keranjang Anda kosong. <a href="/">Mulai belanja</a></p>
    <?php else: ?>
        <div class="cart-content">
            <!-- Daftar Produk (70% lebar) -->
            <div class="cart-items">
                <?php
                    // Kelompokkan cart items berdasarkan toko
                    $stores = [];
                    foreach ($cartItems as $item) {
                        $stores[$item['store_name']][] = $item;
                    }

                    // Tampilkan per toko
                    foreach ($stores as $storeName => $items): 
                ?>
                    <div class="store-section">
                        <div class="store-header">
                            <input type="checkbox" name="select-store" class="store-checkbox">
                            <label><?= htmlspecialchars($storeName) ?></label>
                        </div>
                        <div class="store-items">
                            <?php foreach ($items as $item): ?>
                                <div class="cart-item">
                                    <input type="checkbox" name="select-item" class="item-checkbox" value="<?= $item['cart_item_id'] ?>">
                                    <img src="<?= $item['main_image_path'] ?>" alt="<?= htmlspecialchars($item['product_name']) ?>" class="cart-item-image">
                                    <div class="cart-item-info">
                                        <h3><?= htmlspecialchars($item['product_name']) ?></h3>
                                        <p>Rp <?= number_format($item['price'], 0, ',', '.') ?> x <?= $item['quantity'] ?> = 
                                           Rp <?= number_format($item['price'] * $item['quantity'], 0, ',', '.') ?></p>
                                    </div>
                                    <form action="/cart/update" method="POST" class="form-update">
                                        <input type="hidden" name="cart_item_id" value="<?= $item['cart_item_id'] ?>">
                                        <input type="number" name="quantity" value="<?= $item['quantity'] ?>" min="1" max="<?= $item['quantity'] ?>" required>
                                        <button type="submit" class="btn-primary btn-update">Update</button>
                                    </form>
                                    <form action="/cart/remove" method="POST" class="form-remove">
                                        <input type="hidden" name="cart_item_id" value="<?= $item['cart_item_id'] ?>">
                                        <button type="submit" class="btn-danger btn-remove">Hapus</button>
                                    </form>
                                </div>
                            <?php endforeach; ?>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>

            <!-- Ringkasan Belanja (30% lebar) -->
            <div class="cart-summary">
                <h3>Rincian Pembelian</h3>
                <p><strong>Total Harga: </strong>Rp <?= number_format($totalPrice, 0, ',', '.') ?></p>
                <p><strong>Total Jumlah Barang: </strong><?= count($cartItems) ?></p>
                <a href="/checkout" class="btn-primary">Lanjutkan ke Checkout</a>
            </div>
        </div>
    <?php endif; ?>
</div>

<?php $content = ob_get_clean(); ?>
<?php include __DIR__ . '/../layouts/base.php'; ?>
