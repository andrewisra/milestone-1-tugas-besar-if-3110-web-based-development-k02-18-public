<?php
$title = "Manajemen Produk";

ob_start();
?>

<div class="container">
    <div class="header-section">
        <h2>Manajemen Produk</h2>
        <a href="/product/add" class="btn btn-primary">Tambah Produk Baru</a>
    </div>

    <hr>
    <form action="/seller/products" method="GET" class="per-page-form">
        <input type="hidden" name="search" value="<?= htmlspecialchars($searchQuery ?? '') ?>">

        <label for="limit">Tampilkan:</label>
        <select name="limit" id="limit" onchange="this.form.submit()">
            <?php 
            $limits = [4, 8, 12, 16, 20];
            $currentLimit = $limit ?? 10; 
            foreach ($limits as $val): 
            ?>
                <option value="<?= $val ?>" <?= ($currentLimit == $val) ? 'selected' : '' ?>>
                    <?= $val ?>
                </option>
            <?php endforeach; ?>
        </select>
        <label for="limit">per halaman</label>
    </form>
    <table class="product-table">
        <thead>
            <tr>
                <th>Foto</th>
                <th>Nama Produk</th>
                <th>Kategori</th> <th>Harga</th>
                <th>Stok</th>
                <th>Status</th> <th>Aksi</th>
            </tr>
        </thead>
        <tbody>
            <?php
            if (empty($products)):
            ?>
                <tr>
                    <td colspan="7" style="text-align: center; padding: 20px;">
                        <p>Anda belum memiliki produk.</p>
                        <a href="/product/add" class="btn btn-primary">Tambah Produk Pertama Anda</a>
                    </td>
                </tr>
            <?php
            else:
                foreach ($products as $product):
            ?>
                    <tr>
                        <td>
                            <img src="<?= htmlspecialchars($product['main_image_path']) ?>" 
                                 alt="<?= htmlspecialchars($product['product_name']) ?>" 
                                 class="table-thumbnail">
                        </td>
                        <td><?= htmlspecialchars($product['product_name']) ?></td>
                        <td>
                            <?= htmlspecialchars($product['categories'] ?? 'Belum diatur') ?>
                        </td>
                        <td>Rp <?= number_format($product['price'], 0, ',', '.') ?></td>
                        <td><?= htmlspecialchars($product['stock']) ?></td>
                        <td>
                            <span class="badge status-active">Aktif</span>
                        </td>
                        <td>
                            <a href="/product/edit?id=<?= $product['product_id'] ?>" class="btn btn-warning">Edit</a>
                            
                            <button type="button" 
                                    class="btn btn-danger btn-delete" 
                                    data-id="<?= $product['product_id'] ?>">
                                Delete
                            </button>
                        </td>
                    </tr>
            <?php
                endforeach;
            endif;
            ?>
        </tbody>
    </table>
    <div class="pagination">
        <?php
        $queryParams = [];
        if (($limit ?? 10) != 10) {
            $queryParams['limit'] = $limit;
        }
        if ($currentPage > 1):
            $queryParams['page'] = $currentPage - 1;
        ?>
            <a href="/seller/products?<?= http_build_query($queryParams) ?>">&laquo; Prev</a>
        <?php
        endif;

        for ($i = 1; $i <= $totalPages; $i++):
            $queryParams['page'] = $i;
            $queryString = http_build_query($queryParams);
            $activeClass = ($i == $currentPage) ? 'active' : '';
        ?>
            <a href="/seller/products?<?= $queryString ?>" 
               class="btn-page <?= $activeClass ?>">
               <?= $i ?>
            </a>
        <?php
        endfor;
        
        if ($currentPage < $totalPages):
            $queryParams['page'] = $currentPage + 1;
        ?>
            <a href="/seller/products?<?= http_build_query($queryParams) ?>">Next &raquo;</a>
        <?php
        endif;
        ?>
    </div>
</div>
<?php
$content = ob_get_clean();

include __DIR__ . '/../layouts/base.php';
?>