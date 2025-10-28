<?php
// php/src/views/layouts/base.php
// Base layout: memuat <head>, global.css, navbar, dan flash message.
// Gunakan $content untuk isi halaman (controller include view utama)
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WBD — Auth Demo</title>
  <link rel="stylesheet" href="/public/css/global.css">
</head>
<body>
  <?php include __DIR__ . '/navbar.php'; ?>
  <?php include __DIR__ . '/flash.php'; ?>
  <main style="padding:24px;">
    <?php
      // Konten view utama dimuat dari controller
      if (isset($content)) {
        echo $content;
      } else {
        echo "<p>Welcome — pilih menu di atas untuk mulai testing backend.</p>";
      }
    ?>
  </main>
</body>
</html>

