CREATE TABLE IF NOT EXISTS users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password      VARCHAR(255) NOT NULL,
  name          VARCHAR(120) NOT NULL,
  role          ENUM('BUYER','SELLER') NOT NULL,
  address       VARCHAR(255) NOT NULL,
  balance       INT DEFAULT 0,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS store (
  store_id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id           INT UNIQUE,
  store_name        VARCHAR(120) UNIQUE NOT NULL,
  store_description TEXT NOT NULL,
  store_logo_path   VARCHAR(255),
  balance           INT DEFAULT 0,
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS product (
  product_id      INT AUTO_INCREMENT PRIMARY KEY,
  store_id        INT,
  product_name    VARCHAR(255) NOT NULL,
  description     TEXT,
  price           INT DEFAULT 0,
  stock           INT DEFAULT 0,
  main_image_path VARCHAR(255),
  deleted_at      DATETIME DEFAULT NULL,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (store_id) REFERENCES store(store_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cart_item (
  cart_item_id    INT AUTO_INCREMENT PRIMARY KEY,
  buyer_id        INT,
  product_id      INT,
  quantity        INT DEFAULT 0,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (buyer_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES product(product_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS category (
  category_id     INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(120) NOT NULL
);

CREATE TABLE IF NOT EXISTS category_item (
  category_id    INT,
  product_id     INT,
  PRIMARY KEY (category_id, product_id),
  FOREIGN KEY (category_id) REFERENCES category(category_id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES product(product_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS orders (
  order_id        INT AUTO_INCREMENT PRIMARY KEY,
  buyer_id        INT,
  store_id        INT,
  total_price     INT DEFAULT 0,
  shipping_address VARCHAR(255),
  status          ENUM('waiting_approval', 'approved', 'rejected', 'on_delivery', 'received') DEFAULT 'waiting_approval',
  reject_reason   TEXT,
  confirmed_at    TIMESTAMP NULL,
  delivery_time   TIMESTAMP NULL,
  received_at     TIMESTAMP NULL,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (buyer_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (store_id) REFERENCES store(store_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_items (
  order_item_id   INT AUTO_INCREMENT PRIMARY KEY,
  order_id        INT,
  product_id      INT,
  quantity        INT DEFAULT 0,
  price_at_order  INT,
  subtotal        INT,
  FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES product(product_id) ON DELETE CASCADE
);