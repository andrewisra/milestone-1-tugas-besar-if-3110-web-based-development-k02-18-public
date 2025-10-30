<?php ob_start(); ?>
<div class="card">
  <h2>Login</h2>
  <form method="POST" action="/login">
    <label>Email</label>
    <input type="email" name="email" required>

    <label>Password</label>
    <input type="password" name="password" id="password" required>
    <small class="help"><a href="#" onclick="togglePwd()">Tampilkan password</a></small>

    <button type="submit" class="btn btn-primary">Login</button>
  </form>
  <p class="help">Belum punya akun? <a href="/register">Daftar sekarang</a></p>
</div>
<script>
function togglePwd(){
  const p = document.getElementById('password');
  p.type = p.type === 'password' ? 'text' : 'password';
}
</script>
<?php $content = ob_get_clean(); include __DIR__.'/../layouts/base.php'; ?>
