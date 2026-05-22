UPDATE products SET
  images='["/images/products/headphones-audio-listen (2).jpg"]',
  short_description='Premium wireless headphones with active noise cancellation and 30-hour battery life.',
  quantity=50,
  compare_price=349.99
WHERE id=1;

UPDATE products SET
  images='["/images/products/smartwatch-screen-digital-device.jpg"]',
  short_description='Advanced smartwatch with health tracking, GPS, and 7-day battery.',
  quantity=30,
  compare_price=499.99
WHERE id=2;

UPDATE products SET
  images='["/images/products/workplace-with-laptop-stand-near-eyeglasses.jpg"]',
  short_description='Adjustable aluminum laptop stand for better ergonomics and posture.',
  quantity=100
WHERE id=3;

UPDATE products SET
  images='["/images/products/wireless-charger-digital-device.jpg"]',
  short_description='Fast wireless charging pad compatible with all Qi-enabled devices.',
  quantity=75,
  compare_price=49.99
WHERE id=4;

INSERT IGNORE INTO products (name, slug, sku, price, compare_price, short_description, images, status, featured, quantity, category_id) VALUES
('Bluetooth Speaker', 'bluetooth-speaker', 'BS-001', 89.99, 119.99, 'Portable bluetooth speaker with 360-degree sound and waterproof design.', '["/images/products/bluetooth speaker.png"]', 'active', 0, 40, 1),
('Wireless Mouse & Keyboard', 'wireless-mouse-keyboard', 'WMK-001', 59.99, NULL, 'Ergonomic wireless mouse and keyboard combo for productivity.', '["/images/products/wireless-mouse-keyboard_1260-15.avif"]', 'active', 1, 60, 2),
('Mechanical Keyboard', 'mechanical-keyboard', 'MK-001', 159.99, 199.99, 'Tactile mechanical keyboard with RGB backlight and programmable keys.', '["/images/products/view-3d-keyboard-buttons_23-2149917543.avif"]', 'active', 1, 25, 2),
('Retro Gaming Controller', 'retro-gaming-controller', 'RGC-001', 49.99, NULL, 'Classic retro-style gaming controller compatible with PC and consoles.', '["/images/products/3d-rendering-retro-game-icon-design_23-2151866407.avif"]', 'active', 0, 35, 1);
