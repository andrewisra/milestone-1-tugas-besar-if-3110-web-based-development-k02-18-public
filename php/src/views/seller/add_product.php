<?php
$title = "Tambah Produk Baru";

ob_start();
?>

<div class="container"> <h2>Tambah Produk Baru</h2>
    <p>Isi detail produk yang akan Anda jual.</p>

    <hr>

    <form action="/product/add" method="POST" enctype="multipart/form-data" class="form-layout">

        <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($_SESSION['csrf_token'] ?? ''); ?>">

        <div class="form-group">
            <label for="product_name">Nama Produk (Maks 200 karakter)</label>
            <input type="text" id="product_name" name="product_name" maxlength="200" required>
        </div>

        <div class="form-group">
            <label for="description-editor">Deskripsi (Maks 1000 karakter)</label>

            <div id="description-editor" style="background: #fff; border-radius: 10px;"></div>

            <input type="hidden" id="description" name="description">
        </div>

        <div class="form-group">
            <label>Kategori Produk (Bisa pilih lebih dari satu)</label>
            <div class="checkbox-group">
                <?php 
                foreach ($all_categories as $category): 
                ?>
                    <label class="checkbox-label">
                        <input type="checkbox" name="categories[]" 
                            value="<?= $category['category_id'] ?>">
                        <?= htmlspecialchars($category['name']) ?>
                    </label>
                <?php endforeach; ?>
            </div>
        </div>

        <div class="form-group">
            <label for="price">Harga (Min Rp 1000)</label>
            <input type="number" id="price" name="price" min="1000" required>
        </div>

        <div class="form-group">
            <label for="stock">Stok (Min 0)</label>
            <input type="number" id="stock" name="stock" min="0" required>
        </div>

        <div class="form-group">
            <label for="product_image">Foto Produk (Maks 2MB, .jpg, .png, .webp)</label>
            <input type="file" id="product_image" name="product_image" 
                   accept="image/jpeg, image/png, image/webp" required>
        </div>
        <hr>

        <div class="form-actions">
            <button type="submit" class="btn btn-primary">Simpan Produk</button>
            <a href="/seller/products" class="btn btn-secondary">Batal</a>
        </div>

    </form>

</div>

<?php
$content = ob_get_clean();

include __DIR__ . '/../layouts/base.php';
?>