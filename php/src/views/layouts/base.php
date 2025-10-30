<?php
if (session_status() === PHP_SESSION_NONE) session_start();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title><?= $title ?? "Nimonspedia" ?></title>
  <link rel="stylesheet" href="/public/css/global.css">
</head>
<body>
  <?php include __DIR__ . '/navbar.php'; ?>
  <?php include __DIR__ . '/flash.php'; ?>
  <main>
    <?= $content ?>
  </main>
</body>
</html>
