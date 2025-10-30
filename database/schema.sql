CREATE TABLE users (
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

CREATE TABLE store (
  store_id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id           INT UNIQUE NOT NULL,
  store_name        VARCHAR(120) UNIQUE NOT NULL,
  store_description TEXT NOT NULL,
  store_logo_path   VARCHAR(255),
  balance           INT DEFAULT 0,
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE product (
  product_id      INT AUTO_INCREMENT PRIMARY KEY,
  store_id        INT NOT NULL,
  product_name    VARCHAR(255) NOT NULL,
  description     TEXT,
  price           INT DEFAULT 0,
  stock           INT DEFAULT 0,
  main_image_path VARCHAR(255),
  deleted_at      DATETIME DEFAULT NULL,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (store_id) REFERENCES store(store_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE cart_item (
  cart_item_id    INT AUTO_INCREMENT PRIMARY KEY,
  buyer_id        INT NOT NULL,
  product_id      INT NOT NULL,
  quantity        INT DEFAULT 0,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (buyer_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (product_id) REFERENCES product(product_id) ON DELETE CASCADE ON UPDATE CASCADE,
  UNIQUE KEY unique_cart_item (buyer_id, product_id)
);

CREATE TABLE category_item (
  category_id    INT NOT NULL,
  product_id     INT NOT NULL,
  PRIMARY KEY (category_id, product_id),
  FOREIGN KEY (category_id) REFERENCES category(category_id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (product_id) REFERENCES product(product_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE orders (
  order_id        INT AUTO_INCREMENT PRIMARY KEY,
  buyer_id        INT NOT NULL,
  store_id        INT NOT NULL,
  total_price     INT DEFAULT 0,
  shipping_address VARCHAR(255) NOT NULL,
  status          ENUM('waiting_approval', 'approved', 'rejected', 'on_delivery', 'received') DEFAULT 'waiting_approval',
  reject_reason   TEXT,
  confirmed_at    TIMESTAMP NULL,
  delivery_time   TIMESTAMP NULL,
  received_at     TIMESTAMP NULL,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (buyer_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (store_id) REFERENCES store(store_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE order_items (
  order_item_id   INT AUTO_INCREMENT PRIMARY KEY,
  order_id        INT NOT NULL,
  product_id      INT NOT NULL,
  quantity        INT DEFAULT 0,
  price_at_order  INT NOT NULL,
  subtotal        INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (product_id) REFERENCES product(product_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX idx_product_store_id ON product(store_id);
CREATE INDEX idx_product_deleted_at ON product(deleted_at);
CREATE INDEX idx_cart_buyer_id ON cart_item(buyer_id);
CREATE INDEX idx_cart_product_id ON cart_item(product_id);
CREATE INDEX idx_orders_buyer_id ON orders(buyer_id);
CREATE INDEX idx_orders_store_id ON orders(store_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
CREATE INDEX idx_category_item_category_id ON category_item(category_id);
CREATE INDEX idx_category_item_product_id ON category_item(product_id);