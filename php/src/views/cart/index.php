<?php $content = ob_start(); ?>

<link rel="stylesheet" href="/public/css/cart.css">
<script src="/public/js/cart.js" defer></script>

<div class="cart-page">
  <h2>Keranjang Belanja</h2>

  <?php if (empty($cartItems)): ?>
    <div class="cart-empty">
      <p>Keranjang Anda kosong</p>
      <a href="/" class="btn-primary">Mulai Belanja</a>
    </div>
  <?php else: ?>
    <div class="cart-content">
      <div class="cart-items">
        <?php
        $stores = [];
        foreach ($cartItems as $item) {
          $stores[$item['store_name']][] = $item;
        }

        foreach ($stores as $storeName => $items): ?>
          <div class="store-section">
            <div class="store-header">
              <input type="checkbox" class="store-checkbox">
              <label><?= htmlspecialchars($storeName) ?></label>
            </div>
            <div class="store-items">
              <?php foreach ($items as $item): ?>
                <div class="cart-item" data-item-id="<?= $item['cart_item_id'] ?>" data-price="<?= $item['price'] ?>">
                  <input type="checkbox" class="item-checkbox">
                  <img src="<?= $item['main_image_path'] ?>" alt="<?= htmlspecialchars($item['product_name']) ?>" class="cart-item-image">

                  <div class="cart-item-info">
                    <h3><?= htmlspecialchars($item['product_name']) ?></h3>
                    <p>
                      Rp<?= number_format($item['price'], 0, ',', '.') ?> × 
                      <span class="qty"><?= $item['quantity'] ?></span> =
                      <strong>Rp<?= number_format($item['price'] * $item['quantity'], 0, ',', '.') ?></strong>
                    </p>
                  </div>

                  <form class="form-update" method="POST" action="/cart/update">
                    <input type="hidden" name="cart_item_id" value="<?= $item['cart_item_id'] ?>">
                    <input type="number" name="quantity" value="<?= $item['quantity'] ?>" min="1" required>
                    <button type="submit" class="btn-primary btn-update">Update</button>
                  </form>

                  <form class="form-remove" method="POST" action="/cart/remove">
                    <input type="hidden" name="cart_item_id" value="<?= $item['cart_item_id'] ?>">
                    <button type="submit" class="btn-danger btn-remove">Hapus</button>
                  </form>
                </div>
              <?php endforeach; ?>
            </div>
          </div>
        <?php endforeach; ?>
      </div>

      <div class="cart-summary">
        <h3>Rincian Pembelian</h3>
        <ul id="selected-items-list"></ul>
        <p><strong>Total Barang:</strong> <span id="total-items">0</span></p>
        <p><strong>Total Harga:</strong> Rp<span id="total-price">0</span></p>
        <button id="checkout-btn" class="btn-primary checkout-btn" disabled>
            Lanjutkan ke Checkout
        </button>
      </div>
    </div>
  <?php endif; ?>
</div>

<div id="checkout-modal" class="modal hidden">
  <div class="modal-content">
    <h2>Konfirmasi Checkout</h2>
    <ul id="modal-items"></ul>
    <p><strong>Total:</strong> Rp<span id="modal-total">0</span></p>
    <div class="modal-actions">
      <button id="cancel-checkout" class="btn-cancel">Batal</button>
      <button id="confirm-checkout" class="btn-confirm">Konfirmasi</button>
    </div>
  </div>
</div>

<?php $content = ob_get_clean(); ?>
<?php include __DIR__ . '/../layouts/base.php'; ?>
