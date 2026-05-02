-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 03, 2026 at 01:18 AM
-- Server version: 8.0.42
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ecommerce_db`
--

DELIMITER $$
--
-- Procedures
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_place_order` (IN `p_user_id` INT UNSIGNED, IN `p_delivery_info_id` INT UNSIGNED, IN `p_notes` TEXT, OUT `p_order_id` INT UNSIGNED, OUT `p_error` VARCHAR(200))   BEGIN
  DECLARE v_product_id    INT UNSIGNED;
  DECLARE v_qty           INT UNSIGNED;
  DECLARE v_stock         INT UNSIGNED;
  DECLARE v_unit_price    DECIMAL(10,2);
  DECLARE v_product_name  VARCHAR(200);
  DECLARE v_subtotal      DECIMAL(10,2) DEFAULT 0;
  DECLARE v_total         DECIMAL(10,2) DEFAULT 0;
  DECLARE done            INT DEFAULT 0;

  DECLARE cart_cursor CURSOR FOR
    SELECT ci.product_id, ci.quantity, p.price, p.name, p.stock_quantity
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.user_id = p_user_id;

  DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    SET p_error = 'An unexpected error occurred. Order not placed.';
    SET p_order_id = NULL;
  END;

  SET p_error = NULL;
  SET p_order_id = NULL;

  START TRANSACTION;

  -- Validate cart is not empty
  IF (SELECT COUNT(*) FROM cart_items WHERE user_id = p_user_id) = 0 THEN
    SET p_error = 'Cart is empty.';
    ROLLBACK;
  ELSE

    -- Check stock for all cart items
    OPEN cart_cursor;
    stock_check: LOOP
      FETCH cart_cursor INTO v_product_id, v_qty, v_unit_price, v_product_name, v_stock;
      IF done THEN LEAVE stock_check; END IF;

      IF v_stock < v_qty THEN
        SET p_error = CONCAT('Insufficient stock for: ', v_product_name,
                             '. Available: ', v_stock);
        CLOSE cart_cursor;
        ROLLBACK;
        SET done = 1;
        LEAVE stock_check;
      END IF;
    END LOOP stock_check;
    CLOSE cart_cursor;

    -- Only proceed if no stock error
    IF p_error IS NULL THEN

      -- Create order record
      INSERT INTO orders (user_id, delivery_info_id, subtotal,
                          total_amount, payment_method,
                          payment_status, order_status, notes)
      VALUES (p_user_id, p_delivery_info_id, 0, 0,
              'COD', 'Pending', 'Pending', p_notes);

      SET p_order_id = LAST_INSERT_ID();

      -- Reset cursor for insert pass
      SET done = 0;
      OPEN cart_cursor;
      insert_loop: LOOP
        FETCH cart_cursor INTO v_product_id, v_qty, v_unit_price, v_product_name, v_stock;
        IF done THEN LEAVE insert_loop; END IF;

        SET v_subtotal = v_unit_price * v_qty;

        INSERT INTO order_items
          (order_id, product_id, product_name, unit_price, quantity, subtotal)
        VALUES
          (p_order_id, v_product_id, v_product_name, v_unit_price, v_qty, v_subtotal);

        UPDATE products
        SET stock_quantity = stock_quantity - v_qty
        WHERE id = v_product_id;

        SET v_total = v_total + v_subtotal;
      END LOOP insert_loop;
      CLOSE cart_cursor;

      -- Update totals
      UPDATE orders
      SET subtotal = v_total, total_amount = v_total
      WHERE id = p_order_id;

      -- Clear the cart
      DELETE FROM cart_items WHERE user_id = p_user_id;

      COMMIT;

    END IF; -- end IF p_error IS NULL

  END IF; -- end IF cart is empty

END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `cart_items`
--

CREATE TABLE `cart_items` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `product_id` int UNSIGNED NOT NULL,
  `quantity` int UNSIGNED NOT NULL DEFAULT '1',
  `added_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `slug`, `created_at`) VALUES
(1, 'Electronics', 'electronics', '2026-05-02 23:13:12'),
(2, 'Clothing', 'clothing', '2026-05-02 23:13:12'),
(3, 'Food & Drink', 'food-drink', '2026-05-02 23:13:12'),
(4, 'Books', 'books', '2026-05-02 23:13:12'),
(5, 'Home & Living', 'home-living', '2026-05-02 23:13:12');

-- --------------------------------------------------------

--
-- Table structure for table `delivery_info`
--

CREATE TABLE `delivery_info` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `address` varchar(300) NOT NULL,
  `city` varchar(100) NOT NULL,
  `province` varchar(100) NOT NULL,
  `postal_code` varchar(10) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `delivery_info_id` int UNSIGNED NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `payment_method` enum('COD') NOT NULL DEFAULT 'COD',
  `payment_status` enum('Pending','To Pay on Delivery','Paid','Failed') NOT NULL DEFAULT 'Pending',
  `order_status` enum('Pending','Shipped','Delivered','Cancelled') NOT NULL DEFAULT 'Pending',
  `notes` text,
  `placed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int UNSIGNED NOT NULL,
  `order_id` int UNSIGNED NOT NULL,
  `product_id` int UNSIGNED NOT NULL,
  `product_name` varchar(200) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `quantity` int UNSIGNED NOT NULL,
  `subtotal` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `order_status_history`
--

CREATE TABLE `order_status_history` (
  `id` int UNSIGNED NOT NULL,
  `order_id` int UNSIGNED NOT NULL,
  `changed_by` int UNSIGNED NOT NULL,
  `old_status` varchar(50) DEFAULT NULL,
  `new_status` varchar(50) NOT NULL,
  `changed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int UNSIGNED NOT NULL,
  `seller_id` int UNSIGNED NOT NULL,
  `category_id` int UNSIGNED NOT NULL,
  `name` varchar(200) NOT NULL,
  `description` text,
  `price` decimal(10,2) NOT NULL,
  `stock_quantity` int UNSIGNED NOT NULL DEFAULT '0',
  `image_url` varchar(500) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin','seller','customer') NOT NULL DEFAULT 'customer',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Admin', 'admin@store.com', '$2y$12$eUwH3Y5pHkb5RjPLosFqVOR33k1m4jKZMf5IKkjJ9WPjX.G4iyHN2', 'admin', 1, '2026-05-02 23:13:12', '2026-05-02 23:13:12');

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_orders`
-- (See below for the actual view)
--
CREATE TABLE `v_orders` (
`order_id` int unsigned
,`order_status` enum('Pending','Shipped','Delivered','Cancelled')
,`payment_method` enum('COD')
,`payment_status` enum('Pending','To Pay on Delivery','Paid','Failed')
,`total_amount` decimal(10,2)
,`placed_at` timestamp
,`customer_name` varchar(100)
,`customer_email` varchar(150)
,`recipient_name` varchar(150)
,`phone` varchar(20)
,`address` varchar(300)
,`city` varchar(100)
,`province` varchar(100)
,`postal_code` varchar(10)
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_products`
-- (See below for the actual view)
--
CREATE TABLE `v_products` (
`id` int unsigned
,`name` varchar(200)
,`description` text
,`price` decimal(10,2)
,`stock_quantity` int unsigned
,`image_url` varchar(500)
,`is_active` tinyint(1)
,`category_name` varchar(100)
,`category_slug` varchar(120)
,`seller_name` varchar(100)
);

-- --------------------------------------------------------

--
-- Structure for view `v_orders`
--
DROP TABLE IF EXISTS `v_orders`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_orders`  AS SELECT `o`.`id` AS `order_id`, `o`.`order_status` AS `order_status`, `o`.`payment_method` AS `payment_method`, `o`.`payment_status` AS `payment_status`, `o`.`total_amount` AS `total_amount`, `o`.`placed_at` AS `placed_at`, `u`.`name` AS `customer_name`, `u`.`email` AS `customer_email`, `d`.`full_name` AS `recipient_name`, `d`.`phone` AS `phone`, `d`.`address` AS `address`, `d`.`city` AS `city`, `d`.`province` AS `province`, `d`.`postal_code` AS `postal_code` FROM ((`orders` `o` join `users` `u` on((`u`.`id` = `o`.`user_id`))) join `delivery_info` `d` on((`d`.`id` = `o`.`delivery_info_id`))) ;

-- --------------------------------------------------------

--
-- Structure for view `v_products`
--
DROP TABLE IF EXISTS `v_products`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_products`  AS SELECT `p`.`id` AS `id`, `p`.`name` AS `name`, `p`.`description` AS `description`, `p`.`price` AS `price`, `p`.`stock_quantity` AS `stock_quantity`, `p`.`image_url` AS `image_url`, `p`.`is_active` AS `is_active`, `c`.`name` AS `category_name`, `c`.`slug` AS `category_slug`, `u`.`name` AS `seller_name` FROM ((`products` `p` join `categories` `c` on((`c`.`id` = `p`.`category_id`))) join `users` `u` on((`u`.`id` = `p`.`seller_id`))) ;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `cart_items`
--
ALTER TABLE `cart_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_cart_user_product` (`user_id`,`product_id`),
  ADD KEY `fk_cart_product` (`product_id`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `delivery_info`
--
ALTER TABLE `delivery_info`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_delivery_user` (`user_id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_order_user` (`user_id`),
  ADD KEY `fk_order_delivery` (`delivery_info_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_orderitem_order` (`order_id`),
  ADD KEY `fk_orderitem_product` (`product_id`);

--
-- Indexes for table `order_status_history`
--
ALTER TABLE `order_status_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_history_order` (`order_id`),
  ADD KEY `fk_history_user` (`changed_by`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_product_seller` (`seller_id`),
  ADD KEY `fk_product_category` (`category_id`);
ALTER TABLE `products` ADD FULLTEXT KEY `ft_product_search` (`name`,`description`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `cart_items`
--
ALTER TABLE `cart_items`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `delivery_info`
--
ALTER TABLE `delivery_info`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `order_status_history`
--
ALTER TABLE `order_status_history`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `cart_items`
--
ALTER TABLE `cart_items`
  ADD CONSTRAINT `fk_cart_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `delivery_info`
--
ALTER TABLE `delivery_info`
  ADD CONSTRAINT `fk_delivery_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `fk_order_delivery` FOREIGN KEY (`delivery_info_id`) REFERENCES `delivery_info` (`id`) ON DELETE RESTRICT,
  ADD CONSTRAINT `fk_order_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `fk_orderitem_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_orderitem_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT;

--
-- Constraints for table `order_status_history`
--
ALTER TABLE `order_status_history`
  ADD CONSTRAINT `fk_history_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_history_user` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `fk_product_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT,
  ADD CONSTRAINT `fk_product_seller` FOREIGN KEY (`seller_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
