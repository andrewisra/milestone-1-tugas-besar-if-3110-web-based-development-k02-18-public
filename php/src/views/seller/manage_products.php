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
                            <button 
                                type="button" 
                                class="btn btn-success btn-auction" 
                                data-id="<?= $product['product_id'] ?>"
                                data-name="<?= htmlspecialchars($product['product_name']) ?>"
                                data-price="<?= $product['price'] ?>"
                                data-stock="<?= $product['stock'] ?>"
                            >
                                Jadikan Lelang
                            </button>
                            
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
        if ($limit != 4) {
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
<div id="auction-modal" class="modal hidden">
    <div class="modal-content" style="max-width: 460px;">
        <h2>Jadikan Lelang</h2>
        <p style="margin-bottom:12px;color:#4b5563;">Atur detail lelang untuk <strong id="auction-product-name"></strong>.</p>
        <form id="auction-form">
            <input type="hidden" id="auction-product-id" name="product_id">
            <label for="auction-start">Waktu Mulai</label>
            <input type="datetime-local" id="auction-start" name="start_time" required>

            <label for="auction-quantity">Kuantitas Lelang</label>
            <input type="number" id="auction-quantity" name="quantity" min="1" required>

            <label for="auction-starting-price">Harga Mulai (Rp)</label>
            <input type="number" id="auction-starting-price" name="starting_price" min="0" step="100" required>

            <label for="auction-min-increment">Min Increment (Rp)</label>
            <input type="number" id="auction-min-increment" name="min_increment" min="1" step="100" required>

            <div class="modal-actions">
                <button type="button" class="btn-cancel" id="auction-cancel">Batal</button>
                <button type="submit" class="btn-confirm" id="auction-submit">Buat Lelang</button>
            </div>
            <p id="auction-error" style="color:#dc2626;margin-top:10px;display:none;"></p>
        </form>
    </div>
</div>
<script>
document.addEventListener('DOMContentLoaded', () => {
    const auctionModal = document.getElementById('auction-modal');
    const auctionButtons = document.querySelectorAll('.btn-auction');
    const auctionCancel = document.getElementById('auction-cancel');
    const auctionProductName = document.getElementById('auction-product-name');
    const auctionProductId = document.getElementById('auction-product-id');
    const auctionStart = document.getElementById('auction-start');
    const auctionQty = document.getElementById('auction-quantity');
    const auctionStartPrice = document.getElementById('auction-starting-price');
    const auctionMinInc = document.getElementById('auction-min-increment');
    const auctionForm = document.getElementById('auction-form');
    const auctionError = document.getElementById('auction-error');

    if (!auctionModal || !auctionButtons.length) return;

    const showModal = (btn) => {
        const name = btn.dataset.name || 'Produk';
        const price = Number(btn.dataset.price) || 0;
        const stock = Number(btn.dataset.stock) || 1;

        auctionProductName.textContent = name;
        auctionProductId.value = btn.dataset.id;
        auctionQty.value = stock > 0 ? 1 : 0;
        auctionQty.max = stock;
        auctionQty.min = 1;
        auctionStartPrice.value = price || '';
        auctionStartPrice.min = 0;
        auctionMinInc.value = 1000;
        auctionMinInc.min = 1;
        auctionError.style.display = 'none';
        auctionError.textContent = '';

        const now = new Date();
        const isoLocal = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 16);
        auctionStart.value = isoLocal;

        auctionModal.classList.remove('hidden');
        auctionModal.style.display = 'flex';
    };

    const hideModal = () => {
        auctionModal.classList.add('hidden');
        auctionModal.style.display = 'none';
    };

    auctionButtons.forEach((btn) => btn.addEventListener('click', () => showModal(btn)));
    auctionCancel?.addEventListener('click', hideModal);
    auctionModal.addEventListener('click', (e) => {
        if (e.target === auctionModal) hideModal();
    });

    if (auctionForm && !auctionForm.dataset.boundSubmit) {
        auctionForm.dataset.boundSubmit = 'true';
        auctionForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById('auction-submit');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Memproses...';
            }
            auctionError.style.display = 'none';
            auctionError.textContent = '';

            const payload = {
                productId: Number(auctionProductId.value),
                quantity: Number(auctionQty.value),
                startingPrice: Number(auctionStartPrice.value),
                minIncrement: Number(auctionMinInc.value),
                startTime: auctionStart.value ? new Date(auctionStart.value).toISOString() : new Date().toISOString(),
            };

            try {
                const res = await fetch('/api/auction', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                    },
                    credentials: 'include',
                    body: JSON.stringify(payload),
                });

                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    throw new Error(data.message || 'Gagal membuat lelang');
                }
                alert('Lelang berhasil dibuat!');
                window.location.href = '/auctions';
            } catch (err) {
                auctionError.textContent = err.message || 'Gagal membuat lelang';
                auctionError.style.display = 'block';
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Buat Lelang';
                }
            }
        });
    }
});
</script>
<?php
$content = ob_get_clean();

include __DIR__ . '/../layouts/base.php';
?>
