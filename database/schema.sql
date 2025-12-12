CREATE TABLE users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password      VARCHAR(255) NOT NULL,
  role          ENUM('BUYER','SELLER') NOT NULL,
  name          VARCHAR(255) NOT NULL,
  address       VARCHAR(255) NOT NULL,
  balance       INT DEFAULT 0,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE store (
  store_id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id           INT UNIQUE NOT NULL,
  store_name        VARCHAR(255) UNIQUE NOT NULL,
  store_description VARCHAR(255) NOT NULL,
  store_logo_path   VARCHAR(255) DEFAULT '/public/uploads/noimage.jpg',
  balance           INT DEFAULT 0,
  created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE category (
  category_id   INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(255) NOT NULL
);

CREATE TABLE product (
  product_id      INT AUTO_INCREMENT PRIMARY KEY,
  store_id        INT NOT NULL,
  product_name    VARCHAR(255) NOT NULL,
  description     TEXT,
  price           INT DEFAULT 0,
  stock           INT DEFAULT 0,
  main_image_path VARCHAR(255) DEFAULT '/public/uploads/noimage.jpg',
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      DATETIME DEFAULT NULL,
  FOREIGN KEY (store_id) REFERENCES store(store_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE category_item (
  category_id    INT NOT NULL,
  product_id     INT NOT NULL,
  PRIMARY KEY (category_id, product_id),
  FOREIGN KEY (category_id) REFERENCES category(category_id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (product_id) REFERENCES product(product_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE cart_item (
  cart_item_id    INT AUTO_INCREMENT PRIMARY KEY,
  buyer_id        INT NOT NULL,
  product_id      INT NOT NULL,
  quantity        INT DEFAULT 0,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (buyer_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (product_id) REFERENCES product(product_id) ON DELETE CASCADE ON UPDATE CASCADE,
  UNIQUE KEY unique_cart_item (buyer_id, product_id)
);

CREATE TABLE orders (
  order_id        INT AUTO_INCREMENT PRIMARY KEY,
  buyer_id        INT NOT NULL,
  store_id        INT NOT NULL,
  total_price     INT DEFAULT 0,
  shipping_address VARCHAR(255) NOT NULL,
  status          ENUM('waiting_approval', 'approved', 'rejected', 'on_delivery', 'received') DEFAULT 'waiting_approval',
  reject_reason   TEXT,
  confirmed_at    DATETIME NULL,
  delivery_time   DATETIME NULL,
  received_at     DATETIME NULL,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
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

-- Seeding Categories
INSERT INTO category (name) VALUES
('Atasan Pria'),
('Atasan Wanita'),
('Atasan Anak'),
('Bawahan Pria'),
('Bawahan Wanita'),
('Bawahan Anak'),
('Elektronik'),
('Perabot'),
('Alat Masak'),
('Aksesoris Pria'),
('Aksesoris Wanita');

-- Seeding Sample Users (password: "password")
INSERT INTO users (email, password, name, role, address, balance) VALUES
('J0K0w1@gmail.com', '$2y$10$MVUGjHv85u3Au2eBGuQ8XOghEMURczHCgJUvEEgkOOleTyKXvIDRO', 'Prabogo', 'BUYER', 'Yordania', 2500000),
('Fufufafa@kaskus.com', '$2y$10$MVUGjHv85u3Au2eBGuQ8XOghEMURczHCgJUvEEgkOOleTyKXvIDRO', 'Fufufafa', 'BUYER', 'IKN', 1800000),
('ESDM@gmail.com', '$2y$10$MVUGjHv85u3Au2eBGuQ8XOghEMURczHCgJUvEEgkOOleTyKXvIDRO', 'Bahlul', 'BUYER', 'Raja Ampat', 100),
('tokopria@fashion.com', '$2y$10$MVUGjHv85u3Au2eBGuQ8XOghEMURczHCgJUvEEgkOOleTyKXvIDRO', 'Fasya Store', 'SELLER', 'Bandung', 0),
('gadgetmart@elektronik.com', '$2y$10$MVUGjHv85u3Au2eBGuQ8XOghEMURczHCgJUvEEgkOOleTyKXvIDRO', 'GadgetMart', 'SELLER', 'Jakarta', 0),
('rumahunik@perabot.com', '$2y$10$MVUGjHv85u3Au2eBGuQ8XOghEMURczHCgJUvEEgkOOleTyKXvIDRO', 'Rumah Unik', 'SELLER', 'Surabaya', 0),
('dapurumami@alatmasak.com', '$2y$10$MVUGjHv85u3Au2eBGuQ8XOghEMURczHCgJUvEEgkOOleTyKXvIDRO', 'Dapur Umami', 'SELLER', 'Yogyakarta', 0),
('aksesoris.in@wanita.com', '$2y$1Q0$MVUGjHv85u3Au2eBGuQ8XOghEMURczHCgJUvEEgkOOleTyKXvIDRO', 'Aksesoris.In', 'SELLER', 'Medan', 0);


INSERT INTO store (user_id, store_name, store_description, store_logo_path, balance) VALUES
(4, 'Fasya Store Official', 'Koleksi atasan dan bawahan pria kekinian.', '/public/uploads/store1.jpg', 5000000),
(5, 'GadgetMart Indonesia', 'Pusat elektronik dan aksesoris gadget terpercaya.', '/public/uploads/store2.jpg', 8200000),
(6, 'Rumah Unik Store', 'Perabot rumah tangga estetik dan fungsional.', '/public/uploads/store3.jpg', 6700000),
(7, 'Dapur Umami Store', 'Segala perlengkapan dapur & alat masak modern.', '/public/uploads/store4.jpg', 3100000),
(8, 'Aksesoris.In Store', 'Aksesoris wanita dan anak trendi setiap minggu.', '/public/uploads/store5.jpg', 4500000);

-- =====================================
-- ✅ PRODUCTS
-- =====================================
INSERT INTO product (store_id, product_name, description, price, stock, main_image_path) VALUES
(1, 'Kemeja Pria Linen Putih', 'Kemeja formal bahan linen adem, cocok untuk kerja.', 250000, 30, '/public/uploads/prod_store1.jpg'),
(1, 'Celana Jeans Slim Fit', 'Celana jeans pria bahan stretch, nyaman dipakai.', 320000, 25, '/public/uploads/prod_store1.jpg'),
(1, 'Kaos Oversize Basic', 'Kaos polos unisex bahan katun premium.', 90000, 50, '/public/uploads/prod_store1.jpg'),

-- GadgetMart
(2, 'Headphone Bluetooth XSound', 'Headphone wireless kualitas bass mantap.', 550000, 40, '/public/uploads/prod_store2.jpg'),
(2, 'Smartwatch Active S3', 'Jam tangan pintar dengan sensor detak jantung.', 950000, 20, '/public/uploads/prod_store2.jpg'),
(2, 'Keyboard Mechanical RGB', 'Keyboard gaming dengan switch biru clicky.', 650000, 35, '/public/uploads/prod_store2.jpg'),
(2, 'KCIC WHOOSH', 'HIDUP JOKOWI !!', 116000, 1, '/public/uploads/prod_store2.jpg'),

-- Rumah Unik
(3, 'Rak Buku Minimalis', 'Rak buku kayu jati desain modern.', 780000, 15, '/public/uploads/prod_store3.jpg'),
(3, 'Lampu Tidur Aesthetic', 'Lampu tidur LED dengan 3 mode warna.', 210000, 40, '/public/uploads/prod_store3.jpg'),
(3, 'Meja Belajar Lipat', 'Meja portable lipat serbaguna.', 180000, 45, '/public/uploads/prod_store3.jpg'),

-- Dapur Umami
(4, 'Wajan Anti Lengket Premium', 'Wajan keramik diameter 30cm, anti lengket.', 320000, 25, '/public/uploads/prod_store4.jpg'),
(4, 'Set Pisau Dapur 5 in 1', 'Pisau stainless steel dengan gagang ergonomis.', 250000, 30, '/public/uploads/prod_store4.jpg'),
(4, 'Spatula Kayu Natural', 'Spatula dari kayu jati alami, aman untuk masakan.', 75000, 60, '/public/uploads/prod_store4.jpg'),

-- Aksesoris.In
(5, 'Anting Mutiara Gold', 'Anting elegan dengan finishing emas 18k.', 180000, 40, '/public/uploads/prod_store5.jpg'),
(5, 'Kalung Choker Simple', 'Kalung minimalis cocok untuk daily outfit.', 120000, 45, '/public/uploads/prod_store5.jpg'),
(5, 'Ikat Rambut Satin Set', 'Set ikat rambut halus untuk wanita dan anak.', 35000, 80, '/public/uploads/prod_store5.jpg');

-- =====================================
-- ✅ CATEGORY ITEM
-- =====================================
INSERT INTO category_item (category_id, product_id) VALUES
(1, 1), (4, 2), (1, 3),
(7, 4), (7, 5), (7, 6),
(8, 7), (8, 8), (8, 9),
(9, 10), (9, 11), (9, 12),
(11, 13), (11, 14), (11, 15);

-- =====================================
-- ✅ CART ITEM
-- Buyer: Prabogo (1), Fufufafa (2), Bahlul (3)
-- =====================================
INSERT INTO cart_item (buyer_id, product_id, quantity) VALUES
(1, 1, 2), -- Prabogo beli Kemeja Linen
(1, 5, 1), -- Prabogo beli Smartwatch
(2, 8, 3), -- Fufufafa beli Lampu Tidur
(2, 13, 2), -- Fufufafa beli Anting
(3, 10, 1), -- Bahlul beli Wajan
(3, 15, 4); -- Bahlul beli Ikat Rambut

-- =====================================
-- ✅ ORDERS
-- =====================================
INSERT INTO orders (buyer_id, store_id, total_price, shipping_address, status, confirmed_at, delivery_time, received_at)
VALUES
-- Prabogo beli dari Fasya Store dan GadgetMart
(1, 1, 820000, 'Yordania', 'received', NOW() - INTERVAL 10 DAY, NOW() - INTERVAL 9 DAY, NOW() - INTERVAL 8 DAY),
(1, 2, 950000, 'Yordania', 'received', NOW() - INTERVAL 7 DAY, NOW() - INTERVAL 6 DAY, NOW() - INTERVAL 5 DAY),

-- Fufufafa beli dari Rumah Unik dan Aksesoris.In
(2, 3, 840000, 'IKN', 'on_delivery', NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 1 DAY, NULL),
(2, 5, 240000, 'IKN', 'waiting_approval', NULL, NULL, NULL),

-- Bahlul beli dari Dapur Umami
(3, 4, 320000, 'Raja Ampat', 'approved', NOW() - INTERVAL 3 DAY, NULL, NULL);

-- =====================================
-- ✅ ORDER ITEMS
-- =====================================
INSERT INTO order_items (order_id, product_id, quantity, price_at_order, subtotal) VALUES
-- Order 1 (Prabogo, Fasya Store)
(1, 1, 2, 250000, 500000),
(1, 3, 2, 90000, 180000),
(1, 2, 1, 140000, 140000),

-- Order 2 (Prabogo, GadgetMart)
(2, 5, 1, 950000, 950000),

-- Order 3 (Fufufafa, Rumah Unik)
(3, 8, 4, 210000, 840000),

-- Order 4 (Fufufafa, Aksesoris.In)
(4, 14, 2, 120000, 240000),

-- Order 5 (Bahlul, Dapur Umami)
(5, 10, 1, 320000, 320000);

-- SEEDING 1000 DATA OTOMATIS (AMAN)
DELIMITER $$

CREATE PROCEDURE seed_1000_data()
BEGIN
  DECLARE i INT DEFAULT 9;
  DECLARE product_counter INT DEFAULT 1;
  DECLARE store_counter INT DEFAULT 1;
  DECLARE p INT;
  DECLARE oi INT;
  DECLARE prod_rand INT;
  DECLARE qty INT;
  DECLARE price INT;
  DECLARE subtotal INT;
  DECLARE store_rand INT;
  DECLARE total_price INT;
  DECLARE order_id INT;

  DECLARE CONTINUE HANDLER FOR SQLEXCEPTION BEGIN END;

  -- SEED USERS, STORES, PRODUCTS, CATEGORY ITEMS
    WHILE i <= 1008 DO -- sampai 1008 total, jadi 1000 user baru
    INSERT INTO users (email, password, name, role, address, balance)
    VALUES (
      CONCAT('user', i, '@example.com'),
      '$2y$10$MVUGjHv85u3Au2eBGuQ8XOghEMURczHCgJUvEEgkOOleTyKXvIDRO',
      CONCAT('User ', i),
      IF(i % 5 = 0, 'SELLER', 'BUYER'),
      CONCAT('Alamat User ', i),
      FLOOR(RAND() * 5000000)
    );

    -- Jika SELLER → buat store dan produk
    IF (i % 5 = 0) THEN
      INSERT INTO store (user_id, store_name, store_description, store_logo_path, balance)
      VALUES (
        i,
        CONCAT('Store ', store_counter),
        CONCAT('Deskripsi toko ke-', store_counter),
        '/public/uploads/noimage.jpg',
        FLOOR(RAND() * 10000000)
      );

      SET p = 1;
      WHILE p <= 5 DO
        INSERT INTO product (store_id, product_name, description, price, stock, main_image_path)
        VALUES (
          store_counter,
          CONCAT('Produk ', product_counter),
          CONCAT('Deskripsi produk ke-', product_counter, ' milik Store ', store_counter),
          FLOOR(50000 + RAND() * 1000000),
          FLOOR(10 + RAND() * 100),
          '/public/uploads/noimage.jpg'
        );

        INSERT INTO category_item (category_id, product_id)
        VALUES (FLOOR(1 + RAND() * 11), LAST_INSERT_ID());

        SET p = p + 1;
        SET product_counter = product_counter + 1;
      END WHILE;

      SET store_counter = store_counter + 1;
    END IF;

    SET i = i + 1;
  END WHILE;

-- SEED CART ITEMS UNTUK BUYER
  SET i = 9;
  WHILE i <= 1008 DO
    IF (i % 5 != 0) THEN
      INSERT INTO cart_item (buyer_id, product_id, quantity)
      VALUES (
        i,
        FLOOR(1 + RAND() * (product_counter - 1)),
        FLOOR(1 + RAND() * 5)
      );
    END IF;
    SET i = i + 1;
  END WHILE;

  -- SEED ORDERS & ORDER ITEMS
  SET i = 9;
  WHILE i <= 1008 DO
    IF (i % 5 != 0) THEN
      SET store_rand = FLOOR(1 + RAND() * (store_counter - 1));
      SET total_price = FLOOR(50000 + RAND() * 1000000);

      INSERT INTO orders (buyer_id, store_id, total_price, shipping_address, status, confirmed_at, delivery_time, received_at)
      VALUES (
        i,
        store_rand,
        total_price,
        CONCAT('Alamat pengiriman User ', i),
        ELT(FLOOR(1 + RAND() * 5), 'waiting_approval', 'approved', 'rejected', 'on_delivery', 'received'),
        NOW() - INTERVAL FLOOR(RAND() * 30) DAY,
        NOW() - INTERVAL FLOOR(RAND() * 15) DAY,
        NOW() - INTERVAL FLOOR(RAND() * 5) DAY
      );

      SET order_id = LAST_INSERT_ID();

      SET oi = 1;
      WHILE oi <= FLOOR(1 + RAND() * 3) DO
        SET prod_rand = FLOOR(1 + RAND() * (product_counter - 1));
        SET qty = FLOOR(1 + RAND() * 3);
        SET price = FLOOR(50000 + RAND() * 500000);
        SET subtotal = qty * price;

        INSERT INTO order_items (order_id, product_id, quantity, price_at_order, subtotal)
        VALUES (order_id, prod_rand, qty, price, subtotal);

        SET oi = oi + 1;
      END WHILE;
    END IF;
    SET i = i + 1;
  END WHILE;
END$$

DELIMITER ;

CALL seed_1000_data();


-- Tambahan skema dari M2

ALTER TABLE users 
    MODIFY role ENUM('BUYER','SELLER','ADMIN') NOT NULL;

CREATE TABLE auctions (
    auction_id      INT AUTO_INCREMENT PRIMARY KEY,
    product_id      INT NOT NULL,
    starting_price  INT NOT NULL,
    current_price   INT NOT NULL,
    min_increment   INT NOT NULL,
    quantity        INT NOT NULL,
    start_time      DATETIME NOT NULL,
    end_time        DATETIME NULL,
    status          ENUM('scheduled','active','ended','cancelled') DEFAULT 'scheduled',
    winner_id       INT NULL,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (product_id) REFERENCES product(product_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (winner_id) REFERENCES users(user_id)
        ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX idx_auction_product_id ON auctions(product_id);
CREATE INDEX idx_auction_status ON auctions(status);

CREATE TABLE auction_bids (
    bid_id      INT AUTO_INCREMENT PRIMARY KEY,
    auction_id  INT NOT NULL,
    bidder_id   INT NOT NULL,
    bid_amount  INT NOT NULL,
    bid_time    DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (auction_id) REFERENCES auctions(auction_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (bidder_id) REFERENCES users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX idx_bid_auction_id ON auction_bids(auction_id);
CREATE INDEX idx_bid_bidder_id ON auction_bids(bidder_id);

CREATE TABLE chat_room (
    store_id        INT NOT NULL,
    buyer_id        INT NOT NULL,
    last_message_at DATETIME NULL,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (store_id, buyer_id),

    FOREIGN KEY (store_id) REFERENCES store(store_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (buyer_id) REFERENCES users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE chat_messages (
    message_id      INT AUTO_INCREMENT PRIMARY KEY,
    store_id        INT NOT NULL,
    buyer_id        INT NOT NULL,
    sender_id       INT NOT NULL,
    message_type    ENUM('text','image','item_preview') NOT NULL,
    content         TEXT NOT NULL,
    product_id      INT NULL,
    is_read         BOOLEAN DEFAULT FALSE,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (store_id, buyer_id) REFERENCES chat_room(store_id, buyer_id)
        ON DELETE CASCADE ON UPDATE CASCADE,

    FOREIGN KEY (sender_id) REFERENCES users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE,

    FOREIGN KEY (product_id) REFERENCES product(product_id)
        ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX idx_chat_sender ON chat_messages(sender_id);
CREATE INDEX idx_chat_product ON chat_messages(product_id);

CREATE TABLE push_subscriptions (
    subscription_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL,
    endpoint        TEXT NOT NULL,
    p256dh_key      VARCHAR(255) NOT NULL,
    auth_key        VARCHAR(255) NOT NULL,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX idx_push_user ON push_subscriptions(user_id);

CREATE TABLE push_preferences (
    user_id          INT PRIMARY KEY,
    chat_enabled     BOOLEAN DEFAULT TRUE,
    auction_enabled  BOOLEAN DEFAULT TRUE,
    order_enabled    BOOLEAN DEFAULT TRUE,
    updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE user_feature_access (
    access_id    INT AUTO_INCREMENT PRIMARY KEY,
    user_id      INT NULL,
    feature_name ENUM('checkout_enabled','chat_enabled','auction_enabled') NOT NULL,
    is_enabled   BOOLEAN DEFAULT TRUE,
    reason       TEXT NULL,
    updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX idx_feature_user ON user_feature_access(user_id);

INSERT INTO users (email, password, role, name, address)
VALUES (
  'admin@gmail.com',
  '$2b$10$T9zGwsW7r7orD29bUvk3B.sFWg0Nv4HBkVagO9lSyxqw5GPmu553O', 
  'ADMIN',
  'Super Admin',
  'HQ'
);

INSERT INTO users (email, password, role, name, address)
VALUES (
  'admin2@gmail.com',
  '$2b$10$T9zGwsW7r7orD29bUvk3B.sFWg0Nv4HBkVagO9lSyxqw5GPmu553O', 
  'ADMIN',
  'Super Admin',
  'HQ'
);

ALTER TABLE user_feature_access 
ADD UNIQUE KEY unique_user_feature (user_id, feature_name);