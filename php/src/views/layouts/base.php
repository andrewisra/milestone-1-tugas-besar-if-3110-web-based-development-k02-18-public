<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nimonspedia</title>
  <link rel="icon" type="image/png" href="/favicon.png">
  <link rel="stylesheet" href="/public/css/global.css"> <!-- Link to global CSS -->
  <link rel="stylesheet" href="/public/css/landing.css"> <!-- Link to landing page specific CSS -->
</head>
<body>
  <?php include __DIR__.'/navbar.php'; ?>
  <main style="padding:20px 16px;">
    <?php include __DIR__.'/flash.php'; ?>
    <?= $content ?? '' ?>
  </main>
</body>
</html>
