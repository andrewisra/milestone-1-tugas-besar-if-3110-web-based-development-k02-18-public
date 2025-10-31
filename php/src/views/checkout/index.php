<?php
$title = "Checkout";

ob_start();

?>

<link rel="stylesheet" href="/public/css/checkout.css">

<div class="container checkout-page">
    <h2>Checkout</h2>
    <p>Selesaikan pesanan Anda.</p>
    <hr>

    <form action="/checkout/process" method="POST" id="checkout-form">
        
        <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($_SESSION['csrf_token'] ?? ''); ?>">
        
        <input type="hidden" name="item_ids" value="<?= htmlspecialchars($_GET['items'] ?? '') ?>">

        <div class="checkout-section">
            <h3>1. Alamat Pengiriman</h3>
            <div class="form-group">
                <label for="shipping_address">Alamat</label>
                <textarea id="shipping_address" name="shipping_address" rows="3" required><?= htmlspecialchars($user['address']) ?></textarea>
            </div>
        </div>

        <div class="checkout-section">
            <h3>2. Ringkasan Pesanan</h3>
            
            <?php foreach ($stores as $storeName => $storeData): ?>
                <div class="store-summary">
                    <h4>Toko: <?= htmlspecialchars($storeName) ?></h4>
                    <?php foreach ($storeData['items'] as $item): ?>
                        <div class="item-summary">
                            <img src="<?= htmlspecialchars($item['main_image_path']) ?>" alt="">
                            <div>
                                <p><?= htmlspecialchars($item['product_name']) ?></p>
                                <small><?= $item['quantity'] ?> barang x Rp <?= number_format($item['price'], 0, ',', '.') ?></small>
                            </div>
                            <strong>Rp <?= number_format($item['price'] * $item['quantity'], 0, ',', '.') ?></strong>
                            
                            <?php if (isset($item['stock_problem'])): ?>
                                <strong class*="text-danger">Stok Habis! (Tersisa: <?= $item['stock'] ?>)</strong>
                            <?php endif; ?>
                        </div>
                    <?php endforeach; ?>
                    <p class="store-subtotal">Subtotal Toko: Rp <?= number_format($storeData['subtotal'], 0, ',', '.') ?></p>
                </div>
            <?php endforeach; ?>
        </div>

        <div class="checkout-section payment-summary">
            <h3>3. Pembayaran</h3>
            <div class="balance-info">
                <p>Balance Anda Saat Ini: <span>Rp <?= number_format($user['balance'], 0, ',', '.') ?></span></p>
                <p>Grand Total Pesanan: <span>- Rp <?= number_format($grandTotal, 0, ',', '.') ?></span></p>
                <hr>
                <p><strong>Sisa Balance Setelah Checkout:</strong> 
                   <strong>Rp <?= number_format($user['balance'] - $grandTotal, 0, ',', '.') ?></strong>
                </p>
            </div>
            
            <?php if ($isBalanceProblem): ?>
                <div class="alert alert-danger">
                    <strong>Saldo Tidak Cukup!</strong>
                    <p>Saldo Anda Rp <?= number_format($user['balance'], 0, ',', '.') ?>. Total pesanan Rp <?= number_format($grandTotal, 0, ',', '.') ?>.</p>
                    <a href="#top-up-modal" class="btn-topup">Top-up Balance</a>
                </div>
            <?php endif; ?>
            
            <?php if ($isStockProblem): ?>
                <div class="alert alert-danger">
                    <strong>Stok Produk Tidak Cukup!</strong>
                    <p>Satu atau lebih produk di keranjang Anda memiliki stok yang tidak mencukupi. Harap kembali ke keranjang.</p>
                </div>
            <?php endif; ?>

            <button type="submit" class="btn btn-primary btn-checkout-final" 
                    <?= !$canCheckout ? 'disabled' : '' ?>>
                <?php if (!$canCheckout): ?>
                    (Tidak bisa checkout)
                <?php else: ?>
                    Bayar dan Buat Pesanan
                <?php endif; ?>
            </button>
        </div>
        
    </form>
</div>

<?php
$content = ob_get_clean();

include __DIR__ . '/../layouts/base.php';
?>