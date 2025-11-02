<?php
$title = "Dashboard Seller";

ob_start();

?>

<div class="container">

    <div class="dashboard-header">
        <h1>Selamat Datang, <?= htmlspecialchars($store['store_name']) ?>!</h1>
        <p><?= htmlspecialchars($store['store_description']) ?></p>
        
        <a href="/profile" class="btn btn-secondary">Edit Info Toko</a>
    </div>

    <hr>

    <h2>Overview Toko Anda</h2>
    <div class="stats-grid">
        <div class="stat-card">
            <h3>Total Produk</h3>
            <p><?= $stats['total_products'] ?></p>
            <small>(Produk unik yang aktif)</small>
        </div>
        <div class="stat-card">
            <h3>Pending Orders</h3>
            <p><?= $stats['pending_orders'] ?></p>
            <small>(Order baru yang perlu persetujuan)</small>
        </div>
        <div class="stat-card">
            <h3>Stok Menipis</h3>
            <p><?= $stats['low_stock_products'] ?></p>
            <small>(Produk dengan stok < 10)</small>
        </div>
        <div class="stat-card">
            <h3>Total Pendapatan</h3>
            <p>Rp <?= number_format($stats['total_revenue'], 0, ',', '.') ?></p>
            <small>(Dari order yang sudah selesai)</small>
        </div>
    </div>

    <hr>

    <h2>Action</h2>
    <div class="action-buttons">        
        <a href="/seller/products" class="btn btn-primary">Kelola Produk</a>
        
        <a href="/product/add" class="btn btn-primary">Tambah Produk Baru</a>
        
        <a href="/seller/orders" class="btn btn-secondary">Lihat Orders</a>

        
    </div>

</div>
<?php
$content = ob_get_clean();

include __DIR__ . '/../layouts/base.php';
?>