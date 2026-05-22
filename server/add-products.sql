-- Add sample products to fix "zero products found" issue
-- Run this in your MySQL database

INSERT INTO products (name, slug, description, price, compare_price, sku, stock_quantity, category_id, featured, status, images) VALUES 
('Wireless Headphones', 'wireless-headphones', 'Premium noise-canceling wireless headphones with 30-hour battery life', 199.99, 299.99, 'WH-001', 50, 1, TRUE, '["/images/products/headphones1.jpg"]'),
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
