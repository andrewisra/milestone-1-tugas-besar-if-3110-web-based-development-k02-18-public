CREATE TABLE users (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  email        VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255)       NOT NULL,
  full_name    VARCHAR(120)        NOT NULL,
  role         ENUM('buyer','seller') NOT NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE buyer_profiles (
  user_id   INT PRIMARY KEY,
  phone     VARCHAR(30),
  address   VARCHAR(255),
  city      VARCHAR(80),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE seller_profiles (
  user_id    INT PRIMARY KEY,
  shop_name  VARCHAR(120),
  shop_logo  VARCHAR(255), 
  bio        TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

