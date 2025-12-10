const bcrypt = require('bcrypt');

// Admin hash from schema.sql
const adminHash = '$2b$10$YpVAxCNx6HYcS5/JQXkV6OwuJMZfVFjBS1iGplDKWTwWiZQJvSfxO';

async function test() {
  const passwords = ['admin', 'Admin', 'ADMIN', 'admin123', 'admin@gmail.com', 'password', 'Password', '123456', 'secret', 'adminpassword'];
  
  for (const pwd of passwords) {
    const result = await bcrypt.compare(pwd, adminHash);
    console.log(`"${pwd}":`, result);
  }
  
  console.log('\n--- Generating new hash for "admin" ---');
  const newHash = await bcrypt.hash('admin', 10);
  console.log('New hash for "admin":', newHash);
  
  console.log('\n--- Verifying the hash we just generated ---');
  const verify = await bcrypt.compare('admin', newHash);
  console.log('Verification:', verify);
}

test();
