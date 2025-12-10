const bcrypt = require('bcrypt');

// Admin hash from schema.sql
const adminHash = '$2b$10$YpVAxCNx6HYcS5/JQXkV6OwuJMZfVFjBS1iGplDKWTwWiZQJvSfxO';

// Regular user hash from schema.sql
const regularHash = '$2y$10$MVUGjHv85u3Au2eBGuQ8XOghEMURczHCgJUvEEgkOOleTyKXvIDRO';

async function test() {
  console.log('Testing "password" against admin hash ($2b$)...');
  const adminResult = await bcrypt.compare('password', adminHash);
  console.log('Admin hash matches "password":', adminResult);
  
  console.log('\nTesting "password" against regular user hash ($2y$)...');
  const regularResult = await bcrypt.compare('password', regularHash);
  console.log('Regular hash matches "password":', regularResult);
  
  console.log('\nTesting "admin" against admin hash ($2b$)...');
  const adminPwdResult = await bcrypt.compare('admin', adminHash);
  console.log('Admin hash matches "admin":', adminPwdResult);
}

test();
