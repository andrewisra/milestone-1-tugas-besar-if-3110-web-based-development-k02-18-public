<?php
$title = "Edit Produk: " . htmlspecialchars($product['product_name']);

ob_start();

?>

<div class="container">
    <h2>Edit Produk</h2>
    <p>Perbarui detail produk Anda.</p>

    <hr>

    <form action="/product/edit" method="POST" enctype="multipart/form-data" class="form-layout">

        <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($_SESSION['csrf_token'] ?? ''); ?>">
        
        <input type="hidden" name="product_id" value="<?= (int)$product['product_id'] ?>">

        <div class="form-group">
            <label for="product_name">Nama Produk (Maks 200 karakter)</label>
            <input type="text" id="product_name" name="product_name" maxlength="200" required
                   value="<?= htmlspecialchars($product['product_name']) ?>">
        </div>

        <div class="form-group">
            <label for="description-editor">Deskripsi (Maks 1000 karakter)</label>

            <div id="description-editor" style="background: #fff; border-radius: 10px;">
                <?= $product['description'] ?>
            </div>

            <input type="hidden" id="description" name="description">
        </div>

        <div class="form-group">
            <label>Kategori Produk (Bisa pilih lebih dari satu)</label>
            <div class="checkbox-group">
                <?php 
                foreach ($all_categories as $category):
                    $is_checked = in_array($category['category_id'], $selected_category_ids);
                ?>
                    <label class="checkbox-label">
                        <input type="checkbox" name="categories[]" 
                            value="<?= $category['category_id'] ?>"
                            <?= $is_checked ? 'checked' : '' ?>> <?= htmlspecialchars($category['name']) ?>
                    </label>
                <?php endforeach; ?>
            </div>
        </div>

        <div class="form-group">
            <label for="price">Harga (Min Rp 1000)</label>
            <input type="number" id="price" name="price" min="1000" required
                   value="<?= (int)$product['price'] ?>">
        </div>

        <div class="form-group">
            <label for="stock">Stok (Min 0)</label>
            <input type="number" id="stock" name="stock" min="0" required
                   value="<?= (int)$product['stock'] ?>">
        </div>

        <div class="form-group">
            <label>Foto Produk Saat Ini</label>
            <img src="<?= htmlspecialchars($product['main_image_path']) ?>" alt="Foto Saat Ini" class="table-thumbnail">
            <br><br>
            <label for="product_image">Ganti Foto (Opsional, Maks 2MB)</label>
            <input type="file" id="product_image" name="product_image" 
                   accept="image/jpeg, image/png, image/webp">
            <small>Biarkan kosong jika tidak ingin mengganti foto.</small>
        </div>

        <hr>

        <div class="form-actions">
            <button type="submit" class="btn btn-primary">Simpan Perubahan</button>
            <a href="/seller/products" class="btn btn-secondary">Batal</a>
        </div>

    </form>

</div>
<?php
$content = ob_get_clean();

include __DIR__ . '/../layouts/base.php';
?>