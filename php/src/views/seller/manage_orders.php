<?php
$title = "Manajemen Order";

ob_start();

?>

<div class="container">
    <h2>Manajemen Order</h2>
    <p>Kelola order yang masuk ke toko Anda.</p>

    <div class="filter-search-bar">
        <form action="/seller/orders" method="GET" class="per-page-form">
            <input type="hidden" name="status" value="<?= htmlspecialchars($statusFilter) ?>">
            <input type="hidden" name="search" value="<?= htmlspecialchars($searchQuery) ?>">

            <label for="limit">Tampilkan:</label>
            <select name="limit" id="limit" onchange="this.form.submit()">
                <?php 
                $limits = [4, 8, 12, 16, 20];
                foreach ($limits as $val): 
                ?>
                    <option value="<?= $val ?>" <?= ($limit == $val) ? 'selected' : '' ?>>
                        <?= $val ?>
                    </option>
                <?php endforeach; ?>
            </select>
            <label for="limit">per halaman</label>
        </form>
        <form action="/seller/orders" method="GET" class="search-form">
            <input type="text" name="search" placeholder="Cari Order ID / Nama Buyer" 
                   value="<?= htmlspecialchars($searchQuery) ?>">
            
            <input type="hidden" name="status" value="<?= htmlspecialchars($statusFilter) ?>">
            
            <button type="submit" class="btn">Cari</button>
        </form>

        <div class="status-filters">
            <?php
            $statuses = ['all', 'waiting_approval', 'approved', 'on_delivery', 'received', 'rejected'];
            
            foreach ($statuses as $status) {
                $activeClass = ($status === $statusFilter) ? 'active' : '';
                
                $searchParam = !empty($searchQuery) ? '&search=' . urlencode($searchQuery) : '';
                
                $statusName = ucwords(str_replace('_', ' ', $status));
                
                echo "<a href='/seller/orders?status=$status$searchParam' 
                         class='btn btn-filter $activeClass'>
                         $statusName
                      </a>";
            }
            ?>
        </div>
    </div>

    <hr>

    <table class="order-table">
        <thead>
            <tr>
                <th>Detail Order</th>
                <th>Produk</th>
                <th>Total Harga</th>
                <th>Status</th>
                <th>Aksi</th>
            </tr>
        </thead>
        <tbody>
            <?php
            if (empty($orders)):
            ?>
                <tr>
                    <td colspan="5" style="text-align: center; padding: 20px;">
                        Tidak ada order yang ditemukan untuk filter ini.
                    </td>
                </tr>
            <?php
            else:
                foreach ($orders as $order):
            ?>
                    <tr>
                        <td>
                            <strong>Order ID:</strong> <?= htmlspecialchars($order['order_id']) ?><br>
                            <strong>Buyer:</strong> <?= htmlspecialchars($order['buyer_name']) ?><br>
                            <strong>Tanggal:</strong> <?= date('d M Y, H:i', strtotime($order['created_at'])) ?>
                        </td>
                        
                        <td>
                            <ul class="product-list-mini">
                            <?php 
                            foreach ($order['items'] as $item): 
                            ?>
                                <li>
                                    <img src="<?= htmlspecialchars($item['main_image_path']) ?>" class="table-thumbnail-mini" 
                                         alt="<?= htmlspecialchars($item['product_name']) ?>">
                                    <span>
                                        <?= htmlspecialchars($item['product_name']) ?><br>
                                        <strong><?= $item['quantity'] ?>x</strong> 
                                        @ Rp <?= number_format($item['price_at_order'], 0, ',', '.') ?>
                                    </span>
                                </li>
                            <?php endforeach; ?>
                            </ul>
                        </td>
                        
                        <td>
                            <strong>Rp <?= number_format($order['total_price'], 0, ',', '.') ?></strong>
                        </td>
                        
                        <td>
                            <span class="badge status-<?= htmlspecialchars($order['status']) ?>">
                                <?= ucwords(str_replace('_', ' ', $order['status'])) ?>
                            </span>
                            
                            <?php if ($order['status'] === 'rejected' && !empty($order['reject_reason'])): ?>
                                <small style="display:block; margin-top:5px;">
                                    <strong>Alasan:</strong> <?= htmlspecialchars($order['reject_reason']) ?>
                                </small>
                            <?php endif; ?>
                        </td>
                        
                        <td>
                            <?php if ($order['status'] === 'waiting_approval'): ?>
                                <button class="btn btn-success btn-approve" data-id="<?= $order['order_id'] ?>">Approve</button>
                                <button class="btn btn-danger btn-reject" data-id="<?= $order['order_id'] ?>">Reject</button>
                            
                            <?php elseif ($order['status'] === 'approved'): ?>
                                <button class="btn btn-primary btn-set-delivery" data-id="<?= $order['order_id'] ?>">Kirim Barang</button>
                            
                            <?php else: ?>
                                <small>Tidak ada aksi</small>
                            <?php endif; ?>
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
        if (!empty($statusFilter) && $statusFilter !== 'all') {
            $queryParams['status'] = $statusFilter;
        }
        if (!empty($searchQuery)) {
            $queryParams['search'] = $searchQuery;
        }
        if ($limit != 10) { 
            $queryParams['limit'] = $limit;
        }
        if ($currentPage > 1):
            $queryParams['page'] = $currentPage - 1;
        ?>
            <a href="/seller/orders?<?= http_build_query($queryParams) ?>">&laquo; Prev</a>
        <?php
        endif;

        for ($i = 1; $i <= $totalPages; $i++):
            $queryParams['page'] = $i;
            $queryString = http_build_query($queryParams);
            $activeClass = ($i == $currentPage) ? 'active' : '';
        ?>
            <a href="/seller/orders?<?= $queryString ?>" 
               class="btn-page <?= $activeClass ?>">
               <?= $i ?>
            </a>
        <?php
        endfor;
        
        if ($currentPage < $totalPages):
            $queryParams['page'] = $currentPage + 1;
        ?>
            <a href="/seller/orders?<?= http_build_query($queryParams) ?>">Next &raquo;</a>
        <?php
        endif;
        ?>
    </div>
</div>
<?php
$content = ob_get_clean();

include __DIR__ . '/../layouts/base.php';
?>