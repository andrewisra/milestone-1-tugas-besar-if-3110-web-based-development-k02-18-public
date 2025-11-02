<?php $content = ob_start(); ?>
<link rel="stylesheet" href="/public/css/detail.css">

<div class="product-detail">
  <div class="product-images">
    <img src="<?= htmlspecialchars($product['main_image_path']) ?>" 
         alt="<?= htmlspecialchars($product['product_name']) ?>">
  </div>

  <div class="product-info">
    <h1><?= htmlspecialchars($product['product_name']) ?></h1>
    <p class="product-price">Rp <?= number_format($product['price'], 0, ',', '.') ?></p>

    <div class="product-description">
      <h3>Deskripsi:</h3>
      <p><?= $product['description'] #Bahaya, butuh di purify pake library eksternal kayak html purifier?> </p>  
    </div>

    <p class="product-category">Kategori: <?= htmlspecialchars($product['categories'] ?? 'Belum ada kategori') ?></p>
    <p class="product-stock">Stok Tersedia: <?= $product['stock'] ?></p>

    <div class="store-info">
      <h3>Informasi Toko:</h3>
      <p><strong>Nama Toko:</strong>
        <a href="/store?id=<?= $product['store_id'] ?>" class="store-link">
          <?= htmlspecialchars($product['store_name']) ?>
        </a>  
      </p>
      <p><strong>Deskripsi:</strong> <?= htmlspecialchars($product['store_description']) ?></p>
    </div>

    <?php if (isset($_SESSION['user_id']) && $_SESSION['role'] === 'buyer'): ?>
      <form id="add-to-cart-form">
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
      <a href="/login" class="btn-primary">Tambahkan ke keranjang</a>
    <?php endif; ?>
  </div>
</div>

<script>
document.addEventListener("DOMContentLoaded", function() {
  const form = document.getElementById("add-to-cart-form");
  if (!form) return;

  const qtyInput = form.querySelector(".quantity-input");
  form.querySelector(".quantity-increase").addEventListener("click", () => qtyInput.stepUp());
  form.querySelector(".quantity-decrease").addEventListener("click", () => qtyInput.stepDown());

  form.addEventListener("submit", function(e) {
    e.preventDefault();

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/cart/add", true);
    xhr.setRequestHeader("X-Requested-With", "XMLHttpRequest");

    xhr.onload = function() {
      let response;
      try { response = JSON.parse(xhr.responseText); }
      catch { return showToast("Gagal memproses respons server.", true); }

      showToast(response.message, !response.success);
    };

    const fd = new FormData(form);
    xhr.send(fd);
  });

  function showToast(message, isError = false) {
    const toast = document.createElement("div");
    toast.className = "toast " + (isError ? "error" : "success");
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }
});
</script>

<style>
.toast {
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 12px 18px;
  border-radius: 10px;
  font-weight: 500;
  color: white;
  z-index: 9999;
  box-shadow: 0 5px 12px rgba(0,0,0,0.15);
  font-family: Arial, sans-serif;
  opacity: 0.95;
}
.toast.success { background-color: #22c55e; }
.toast.error { background-color: #ef4444; }
</style>

<?php $content = ob_get_clean(); ?>
<?php include __DIR__ . '/../layouts/base.php'; ?>
