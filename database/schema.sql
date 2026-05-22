-- Ecommerce Database Schema
-- MySQL 8.0+

-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role ENUM('customer', 'admin') DEFAULT 'customer',
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- Categories table
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    image_url VARCHAR(255),
    parent_id INT NULL,
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_slug (slug),
    INDEX idx_parent (parent_id),
    INDEX idx_active (is_active)
);

-- Products table
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(200) UNIQUE NOT NULL,
    description TEXT,
    short_description VARCHAR(500),
    sku VARCHAR(100) UNIQUE NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    compare_price DECIMAL(10,2),
    cost_price DECIMAL(10,2),
    track_inventory BOOLEAN DEFAULT TRUE,
    quantity INT DEFAULT 0,
    weight DECIMAL(8,2),
    dimensions VARCHAR(50),
    images JSON,
    status ENUM('active', 'draft', 'archived') DEFAULT 'draft',
    featured BOOLEAN DEFAULT FALSE,
    category_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_name (name),
    INDEX idx_slug (slug),
    INDEX idx_sku (sku),
    INDEX idx_status (status),
    INDEX idx_category (category_id),
    INDEX idx_featured (featured),
    FULLTEXT idx_search (name, description, short_description)
);

-- Product variants table
CREATE TABLE product_variants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    quantity INT DEFAULT 0,
    image_url VARCHAR(255),
    attributes JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product (product_id),
    INDEX idx_sku (sku)
);

-- Addresses table
CREATE TABLE addresses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    type ENUM('billing', 'shipping') NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    company VARCHAR(100),
    address1 VARCHAR(255) NOT NULL,
    address2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    province VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    phone VARCHAR(20),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_type (type)
);

-- Orders table
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    user_id INT,
    status ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded') DEFAULT 'pending',
    currency VARCHAR(3) DEFAULT 'USD',
    subtotal DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    shipping_amount DECIMAL(10,2) DEFAULT 0,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    payment_method VARCHAR(50),
    payment_id VARCHAR(100),
    notes TEXT,
    billing_address JSON NOT NULL,
    shipping_address JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_order_number (order_number),
    INDEX idx_user (user_id),
    INDEX idx_status (status),
    INDEX idx_payment_status (payment_status),
    INDEX idx_created_at (created_at)
);

-- Order items table
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    variant_id INT,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    product_snapshot JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
    FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE RESTRICT,
    INDEX idx_order (order_id),
    INDEX idx_product (product_id)
);

-- Cart table
CREATE TABLE cart (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    session_id VARCHAR(100) NULL,
    product_id INT NOT NULL,
    variant_id INT,
    quantity INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE,
    UNIQUE KEY unique_cart_item (user_id, product_id, variant_id),
    UNIQUE KEY unique_session_item (session_id, product_id, variant_id),
    INDEX idx_user (user_id),
    INDEX idx_session (session_id)
);

-- Reviews table
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(200),
    content TEXT,
    verified_purchase BOOLEAN DEFAULT FALSE,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_review (product_id, user_id),
    INDEX idx_product (product_id),
    INDEX idx_user (user_id),
    INDEX idx_rating (rating),
    INDEX idx_status (status)
);

-- Coupons table
CREATE TABLE coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    type ENUM('percentage', 'fixed_amount') NOT NULL,
    value DECIMAL(10,2) NOT NULL,
    minimum_amount DECIMAL(10,2) DEFAULT 0,
    usage_limit INT,
    usage_count INT DEFAULT 0,
    starts_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_code (code),
    INDEX idx_active (is_active),
    INDEX idx_expires (expires_at)
);

-- Wishlists table
CREATE TABLE wishlists (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_wishlist (user_id, product_id),
    INDEX idx_user (user_id),
    INDEX idx_product (product_id)
);

-- Insert sample data
INSERT INTO categories (name, slug, description) VALUES 
('Electronics', 'electronics', 'Latest electronic gadgets and devices'),
('Clothing', 'clothing', 'Fashion and apparel for all occasions'),
('Books', 'books', 'Books, magazines, and educational materials'),
('Home & Garden', 'home-garden', 'Everything for your home and garden');

INSERT INTO users (first_name, last_name, email, password_hash, role) VALUES 
('Admin', 'User', 'admin@ecommerce.com', '$2b$10$example_hash_change_this', 'admin'),
('John', 'Doe', 'john@example.com', '$2b$10$example_hash_change_this', 'customer');

INSERT INTO products (name, slug, description, price, compare_price, sku, stock_quantity, category_id, featured, status, images) VALUES 
('Wireless Headphones', 'wireless-headphones', 'Premium noise-canceling wireless headphones with 30-hour battery life', 199.99, 299.99, 'WH-001', 50, 1, TRUE, 'active', '["/images/products/headphones1.jpg"]'),
('Smartphone Pro', 'smartphone-pro', 'Latest flagship smartphone with 5G and advanced camera system', 899.99, 999.99, 'SP-001', 30, 1, TRUE, 'active', '["/images/products/phone1.jpg"]'),
('Laptop Ultra', 'laptop-ultra', 'High-performance laptop for professionals and creators', 1299.99, 1499.99, 'LU-001', 25, 1, TRUE, 'active', '["/images/products/laptop1.jpg"]'),
('Smart Watch', 'smart-watch', 'Fitness tracking smartwatch with heart rate monitor', 249.99, 299.99, 'SW-001', 75, 1, FALSE, 'active', '["/images/products/watch1.jpg"]'),
('Bluetooth Speaker', 'bluetooth-speaker', 'Portable waterproof speaker with 360-degree sound', 79.99, 99.99, 'BS-001', 100, 1, FALSE, 'active', '["/images/products/speaker1.jpg"]'),
('Tablet Pro', 'tablet-pro', '10-inch tablet perfect for work and entertainment', 499.99, 599.99, 'TP-001', 40, 1, TRUE, 'active', '["/images/products/tablet1.jpg"]'),
('Gaming Mouse', 'gaming-mouse', 'RGB gaming mouse with precision sensor', 59.99, 79.99, 'GM-001', 60, 1, FALSE, 'active', '["/images/products/mouse1.jpg"]'),
('Mechanical Keyboard', 'mechanical-keyboard', 'RGB mechanical keyboard for gaming and typing', 129.99, 159.99, 'MK-001', 35, 1, FALSE, 'active', '["/images/products/keyboard1.jpg"]'),
('4K Webcam', '4k-webcam', 'Professional 4K webcam with auto-focus', 149.99, 199.99, 'WC-001', 45, 1, TRUE, 'active', '["/images/products/webcam1.jpg"]'),
('USB-C Hub', 'usb-c-hub', 'Multi-port USB-C hub with HDMI and SD card reader', 39.99, 49.99, 'UH-001', 80, 1, FALSE, 'active', '["/images/products/hub1.jpg"]'),
('Wireless Charger', 'wireless-charger', 'Fast wireless charging pad for all devices', 29.99, 39.99, 'WC-002', 90, 1, FALSE, 'active', '["/images/products/charger1.jpg"]'),
('Power Bank', 'power-bank', '20000mAh portable power bank with fast charging', 49.99, 69.99, 'PB-001', 70, 1, TRUE, 'active', '["/images/products/powerbank1.jpg"]');

-- Sample review data
INSERT INTO reviews (product_id, user_id, rating, title, content, verified_purchase, status) VALUES 
(1, 2, 5, 'Excellent Quality!', 'These headphones are amazing! The noise cancellation works perfectly and the battery life is incredible. Highly recommend!', TRUE, 'approved'),
(1, 2, 4, 'Great Sound', 'Really good sound quality and comfortable to wear for long periods. The price is a bit high but worth it.', TRUE, 'approved'),
(2, 2, 5, 'Best Phone Ever!', 'This smartphone exceeded my expectations. Camera is fantastic and the 5G speed is blazing fast!', TRUE, 'approved'),
(2, 2, 3, 'Good but expensive', 'Great phone overall but the price is quite high. The features are good though.', TRUE, 'approved'),
(3, 2, 5, 'Perfect for Work', 'This laptop handles all my professional tasks smoothly. The display is gorgeous and keyboard is comfortable.', TRUE, 'approved'),
(4, 2, 4, 'Nice Smartwatch', 'Good fitness tracking and the heart rate monitor seems accurate. Battery could be better.', TRUE, 'approved'),
(5, 2, 4, 'Great Speaker', 'Sound quality is impressive for the size. Waterproof feature works well tested at pool.', TRUE, 'approved');
