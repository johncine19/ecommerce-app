-- ============================================================
-- Gadgets Shop — Seed Data
-- Store Name: TechNest PH
-- ============================================================

USE ecommerce_db;

-- ============================================================
-- CATEGORIES
-- ============================================================
INSERT INTO categories (name, slug) VALUES
  ('Smartphones',       'smartphones'),
  ('Laptops',           'laptops'),
  ('Audio',             'audio'),
  ('Accessories',       'accessories'),
  ('Wearables',         'wearables'),
  ('Gaming',            'gaming'),
  ('Cameras',           'cameras'),
  ('Networking',        'networking');

-- ============================================================
-- USERS
-- All passwords are: Password@123
-- Hash: $2y$12$wK8qJ3mN5pL9vR2xT6yUeOHQ1sA4dF7gB0cE3hI6jM9nP2qS5uW8z
-- ============================================================

-- Admin
INSERT INTO users (name, email, password_hash, role) VALUES
  ('TechNest Admin', 'admin@technestph.com',
   '$2y$12$wK8qJ3mN5pL9vR2xT6yUeOHQ1sA4dF7gB0cE3hI6jM9nP2qS5uW8z',
   'admin');

-- Sellers
INSERT INTO users (name, email, password_hash, role) VALUES
  ('Juan Dela Cruz',  'juan@technestph.com',
   '$2y$12$wK8qJ3mN5pL9vR2xT6yUeOHQ1sA4dF7gB0cE3hI6jM9nP2qS5uW8z',
   'seller'),
  ('Maria Santos',    'maria@technestph.com',
   '$2y$12$wK8qJ3mN5pL9vR2xT6yUeOHQ1sA4dF7gB0cE3hI6jM9nP2qS5uW8z',
   'seller');

-- Customers
INSERT INTO users (name, email, password_hash, role) VALUES
  ('Carlo Reyes',     'carlo@gmail.com',
   '$2y$12$wK8qJ3mN5pL9vR2xT6yUeOHQ1sA4dF7gB0cE3hI6jM9nP2qS5uW8z',
   'customer'),
  ('Ana Gomez',       'ana@gmail.com',
   '$2y$12$wK8qJ3mN5pL9vR2xT6yUeOHQ1sA4dF7gB0cE3hI6jM9nP2qS5uW8z',
   'customer'),
  ('Mark Villanueva', 'mark@gmail.com',
   '$2y$12$wK8qJ3mN5pL9vR2xT6yUeOHQ1sA4dF7gB0cE3hI6jM9nP2qS5uW8z',
   'customer');

-- ============================================================
-- PRODUCTS
-- seller_id 2 = Juan, seller_id 3 = Maria
-- ============================================================

-- SMARTPHONES (category_id = 2, after admin insert shifts id)
-- Note: category IDs start at 2 because id=1 was used in original seed
-- Re-check your actual category IDs after insert.
-- Below assumes categories were inserted fresh (id 1–8 = the 8 above)

INSERT INTO products (seller_id, category_id, name, description, price, stock_quantity, image_url) VALUES

-- Smartphones (category_id = 1)
(2, 1, 'Samsung Galaxy A55',
 'Samsung Galaxy A55 5G with 6.6" Super AMOLED display, 50MP triple camera, 5000mAh battery, and 8GB RAM. Perfect for photography and everyday use.',
 18990.00, 25,
 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500'),

(2, 1, 'Xiaomi Redmi Note 13 Pro',
 'Xiaomi Redmi Note 13 Pro with 200MP camera, 6.67" AMOLED curved display, 5100mAh battery, and Snapdragon 7s Gen 2 processor.',
 16499.00, 30,
 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500'),

(3, 1, 'realme C65',
 'realme C65 with 6.67" display, 50MP AI camera, 5000mAh massive battery, and 45W fast charging. Great entry-level smartphone.',
 7999.00, 50,
 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500'),

(3, 1, 'OPPO Reno 12 F',
 'OPPO Reno 12 F with AI-powered camera system, 6.67" FHD+ display, 5000mAh battery, and sleek design.',
 14999.00, 20,
 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=500'),

-- Laptops (category_id = 2)
(2, 2, 'Acer Aspire 3',
 'Acer Aspire 3 with AMD Ryzen 5, 8GB RAM, 512GB SSD, 15.6" Full HD display. Ideal for students and everyday computing tasks.',
 27995.00, 15,
 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500'),

(2, 2, 'ASUS VivoBook 15',
 'ASUS VivoBook 15 with Intel Core i5 12th Gen, 8GB RAM, 512GB SSD, and OLED display. Thin, light, and powerful.',
 35995.00, 10,
 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500'),

(3, 2, 'Lenovo IdeaPad Slim 3',
 'Lenovo IdeaPad Slim 3 with AMD Ryzen 7, 16GB RAM, 512GB SSD. Reliable performance for work and school.',
 32995.00, 12,
 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500'),

-- Audio (category_id = 3)
(2, 3, 'JBL Tune 520BT',
 'JBL Tune 520BT wireless headphones with Pure Bass Sound, 57-hour battery life, and foldable design. Available in multiple colors.',
 2299.00, 40,
 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'),

(3, 3, 'Sony WH-1000XM5',
 'Sony WH-1000XM5 industry-leading noise canceling headphones with 30-hour battery, multipoint connection, and crystal clear calls.',
 17999.00, 8,
 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500'),

(2, 3, 'Anker Soundcore P40i',
 'Anker Soundcore P40i true wireless earbuds with active noise cancellation, 10mm drivers, 10-hour playtime, and IPX5 water resistance.',
 1999.00, 60,
 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500'),

(3, 3, 'Marshall Emberton II',
 'Marshall Emberton II portable Bluetooth speaker with True Stereophonic sound, 30-hour playtime, and IP67 dust and water resistance.',
 6499.00, 18,
 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500'),

-- Accessories (category_id = 4)
(2, 4, 'Anker 65W GaN Charger',
 'Anker 65W GaN charger with 3 ports (2 USB-C + 1 USB-A), foldable plug, and PowerIQ 4.0. Charge laptop, phone, and tablet simultaneously.',
 1599.00, 80,
 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=500'),

(3, 4, 'Baseus 20000mAh Power Bank',
 'Baseus 20000mAh power bank with 65W fast charging, dual USB-C ports, LED display, and slim design. Enough to charge a laptop twice.',
 1899.00, 45,
 'https://images.unsplash.com/photo-1609592806596-b36b1a545e1b?w=500'),

(2, 4, 'Logitech MX Master 3S',
 'Logitech MX Master 3S wireless mouse with MagSpeed electromagnetic scrolling, 8K DPI sensor, USB-C charging, and ultra-quiet clicks.',
 5495.00, 22,
 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500'),

(3, 4, 'Keychron K2 Mechanical Keyboard',
 'Keychron K2 75% wireless mechanical keyboard with RGB backlight, Gateron switches, aluminum frame, and Mac/Windows compatibility.',
 4299.00, 15,
 'https://images.unsplash.com/photo-1601445638532-3c6f6c3aa1d6?w=500'),

(2, 4, 'USB-C Hub 7-in-1',
 '7-in-1 USB-C hub with 4K HDMI, 3x USB-A 3.0, SD/TF card reader, and 100W PD charging pass-through. Compatible with MacBook and laptops.',
 899.00, 100,
 'https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?w=500'),

-- Wearables (category_id = 5)
(3, 5, 'Apple Watch Series 9 (41mm)',
 'Apple Watch Series 9 with S9 chip, Double Tap gesture, Always-On Retina display, advanced health sensors, and 18-hour battery life.',
 22990.00, 10,
 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500'),

(2, 5, 'Xiaomi Smart Band 8',
 'Xiaomi Smart Band 8 with 1.62" AMOLED display, 16-day battery life, 150+ workout modes, SpO2 and heart rate monitoring.',
 1299.00, 70,
 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500'),

(3, 5, 'Garmin Forerunner 165',
 'Garmin Forerunner 165 GPS running smartwatch with AMOLED display, training readiness, sleep tracking, and 11-day battery life.',
 12995.00, 9,
 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'),

-- Gaming (category_id = 6)
(2, 6, 'PlayStation DualSense Controller',
 'PlayStation 5 DualSense wireless controller with haptic feedback, adaptive triggers, built-in microphone, and USB-C charging.',
 3799.00, 20,
 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=500'),

(3, 6, 'Razer DeathAdder V3 HyperSpeed',
 'Razer DeathAdder V3 HyperSpeed wireless gaming mouse with Focus X optical sensor, 285-hour battery life, and ergonomic design.',
 3299.00, 18,
 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500'),

(2, 6, 'Nintendo Switch OLED',
 'Nintendo Switch OLED model with 7-inch OLED screen, enhanced audio, 64GB internal storage, and wired LAN port in dock.',
 19995.00, 7,
 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=500'),

-- Cameras (category_id = 7)
(3, 7, 'GoPro HERO12 Black',
 'GoPro HERO12 Black action camera with 5.3K video, HyperSmooth 6.0 stabilization, 27MP photos, waterproof up to 10m, and HDR.',
 21495.00, 6,
 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=500'),

(2, 7, 'DJI Osmo Pocket 3',
 'DJI Osmo Pocket 3 creator combo with 1-inch CMOS sensor, 4K/120fps video, 3-axis stabilization, and ActiveTrack 6.0.',
 24990.00, 5,
 'https://images.unsplash.com/photo-1589872307379-0ffdf9dbfd8e?w=500'),

-- Networking (category_id = 8)
(3, 8, 'TP-Link Deco XE75 (2-pack)',
 'TP-Link Deco XE75 WiFi 6E mesh system covering up to 5,500 sq ft, tri-band, 6 GHz band, and seamless roaming.',
 8999.00, 12,
 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=500'),

(2, 8, 'Xiaomi Router AX3000T',
 'Xiaomi Router AX3000T WiFi 6 router with 3000Mbps speed, OFDMA technology, 4 high-gain antennas, and easy app setup.',
 2199.00, 25,
 'https://images.unsplash.com/photo-1606904825846-647eb07f5be2?w=500');

-- ============================================================
-- SAMPLE DELIVERY INFO
-- ============================================================
INSERT INTO delivery_info (user_id, full_name, phone, address, city, province, postal_code) VALUES
  (4, 'Carlo Reyes',     '09171234567', '123 Rizal St, Brgy. Poblacion', 'Iligan City',  'Lanao del Norte', '9200'),
  (5, 'Ana Gomez',       '09281234567', '456 Quezon Ave, Brgy. San Miguel', 'Cagayan de Oro', 'Misamis Oriental', '9000'),
  (6, 'Mark Villanueva', '09391234567', '789 Mabini St, Brgy. Bulua',   'Cagayan de Oro', 'Misamis Oriental', '9000');

-- ============================================================
-- SAMPLE ORDERS (COD, various statuses)
-- ============================================================
INSERT INTO orders (user_id, delivery_info_id, subtotal, total_amount, payment_method, payment_status, order_status) VALUES
  (4, 1, 20289.00, 20289.00, 'COD', 'Pending',            'Pending'),
  (5, 2, 4298.00,  4298.00,  'COD', 'To Pay on Delivery', 'Shipped'),
  (6, 3, 19995.00, 19995.00, 'COD', 'To Pay on Delivery', 'Delivered');

-- ============================================================
-- SAMPLE ORDER ITEMS
-- ============================================================

-- Order 1: Carlo bought Samsung Galaxy A55 + JBL Tune 520BT
INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal) VALUES
  (1, 1, 'Samsung Galaxy A55',  18990.00, 1, 18990.00),
  (1, 8, 'JBL Tune 520BT',       2299.00, 1,  2299.00);

-- Order 2: Ana bought Anker Soundcore P40i x2 + USB-C Hub
INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal) VALUES
  (2, 10, 'Anker Soundcore P40i', 1999.00, 2, 3998.00),
  (2, 15, 'USB-C Hub 7-in-1',      899.00, 1,  300.00);

-- Order 3: Mark bought Nintendo Switch OLED
INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal) VALUES
  (3, 21, 'Nintendo Switch OLED', 19995.00, 1, 19995.00);

-- ============================================================
-- SAMPLE ORDER STATUS HISTORY
-- ============================================================
INSERT INTO order_status_history (order_id, changed_by, old_status, new_status) VALUES
  (1, 1, NULL,      'Pending'),
  (2, 1, 'Pending', 'Shipped'),
  (3, 1, 'Pending', 'Shipped'),
  (3, 1, 'Shipped', 'Delivered');
