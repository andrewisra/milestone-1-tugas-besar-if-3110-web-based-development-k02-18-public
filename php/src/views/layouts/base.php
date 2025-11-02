<?php
if (session_status() === PHP_SESSION_NONE) session_start();
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= $title ?? 'Nimonspedia' ?></title>
  <link rel="stylesheet" href="/public/css/global.css">
  <link rel ="stylesheet" href="/public/css/seller.css">
</head>
<body>
  <?php include __DIR__ . '/navbar.php'; ?>
  <?php include __DIR__ . '/flash.php'; ?>
  <main>
    <?= $content ?? '' ?>
  </main>
  <script src="/public/js/navbar.js"></script>
  <script src="/public/js/product-management.js"></script>
  <script src="/public/js/order-management.js"></script>
  <script src="/public/js/order-history.js"></script>
</body>
</html>
