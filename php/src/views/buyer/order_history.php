<?php
$title = "Riwayat Pesanan Saya";

ob_start();

?>

<div class="container">
    <h2>Riwayat Pesanan</h2>
    <p>Lihat semua transaksi yang pernah Anda lakukan.</p>

    <div class="status-filters">
        <?php
        $statuses = ['all', 'waiting_approval', 'approved', 'on_delivery', 'received', 'rejected'];
        foreach ($statuses as $status) {
            $activeClass = ($status === $statusFilter) ? 'active' : '';
            $statusName = ucwords(str_replace('_', ' ', $status));
            echo "<a href='/order-history?status=$status' 
                     class='btn btn-filter $activeClass'>
                     $statusName
                  </a>";
        }
        ?>
    </div>
    <hr>

    <div class="order-list">
        <?php if (empty($orders)): ?>
            <div class="empty-state" style="text-align: center; padding: 20px;">
                <p>Anda belum memiliki riwayat pesanan.</p>
                <a href="/" class="btn btn-primary">Mulai Belanja</a>
            </div>
        <?php else: ?>
            <?php foreach ($orders as $order): ?>
                <div class="order-card">
                    <div class="order-card-header">
                        <div>
                            <strong>Toko: <?= htmlspecialchars($order['store_name']) ?></strong><br>
                            <small>Tanggal: <?= date('d M Y, H:i', strtotime($order['created_at'])) ?></small><br>
                            <small>Order ID: #<?= htmlspecialchars($order['order_id']) ?></small>
                        </div>
                        <div>
                            <span class="badge status-<?= htmlspecialchars($order['status']) ?>">
                                <?= ucwords(str_replace('_', ' ', $order['status'])) ?>
                            </span>
                        </div>
                    </div>
                    <div class="order-card-body">
                        <?php foreach ($order['items'] as $item): ?>
                            <div class="order-item-mini">
                                <img src="<?= htmlspecialchars($item['main_image_path']) ?>" 
                                     alt="<?= htmlspecialchars($item['product_name']) ?>">
                                <div>
                                    <p><?= htmlspecialchars($item['product_name']) ?></p>
                                    <small><?= $item['quantity'] ?> barang x Rp <?= number_format($item['price_at_order'], 0, ',', '.') ?></small>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    </div>
                    <div class="order-card-footer">
                        <strong>Total Pesanan: Rp <?= number_format($order['total_price'], 0, ',', '.') ?></strong>
                        <div class="order-actions">
                            <?php if ($order['status'] === 'rejected'): ?>
                                <span class="refund-info">
                                    Dana dikembalikan: Rp <?= number_format($order['total_price'], 0, ',', '.') ?><br>
                                    Alasan: <?= htmlspecialchars($order['reject_reason'] ?? 'Tidak ada alasan') ?>
                                </span>
                            <?php elseif ($order['status'] === 'on_delivery'): ?>
                                <small>Estimasi: <?= htmlspecialchars($order['delivery_time'] ?? 'Segera') ?></small>
                                <button class="btn btn-primary btn-confirm-received" data-id="<?= $order['order_id'] ?>">
                                    Sudah Terima
                                </button>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
            <?php endforeach; ?>
        <?php endif; ?>
    </div>
</div>

<?php
$content = ob_get_clean();
include __DIR__ . '/../layouts/base.php';
?>