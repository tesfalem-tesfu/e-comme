-- Approval-based cart workflow schema
-- Add these tables to support the new workflow

-- Cart requests (when user adds to cart, it creates a request)
CREATE TABLE IF NOT EXISTS cart_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    variant_id INT NULL,
    quantity INT NOT NULL DEFAULT 1,
    status ENUM('pending', 'approved', 'rejected', 'expired') DEFAULT 'pending',
    admin_notes TEXT,
    expires_at TIMESTAMP DEFAULT (DATE_ADD(NOW(), INTERVAL 24 HOUR)),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_status (status),
    INDEX idx_expires (expires_at)
);

-- Order confirmations (after admin approval, user confirms purchase)
CREATE TABLE IF NOT EXISTS order_confirmations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cart_request_id INT NOT NULL,
    user_id INT NOT NULL,
    confirmation_token VARCHAR(255) UNIQUE NOT NULL,
    status ENUM('pending', 'confirmed', 'expired', 'cancelled') DEFAULT 'pending',
    expires_at TIMESTAMP DEFAULT (DATE_ADD(NOW(), INTERVAL 2 HOUR)),
    confirmed_at TIMESTAMP NULL,
    order_details JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_token (confirmation_token),
    INDEX idx_status (status),
    INDEX idx_expires (expires_at)
);

-- Admin notifications
CREATE TABLE IF NOT EXISTS admin_notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type ENUM('cart_request', 'order_confirmation', 'low_stock', 'new_order') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    related_id INT NULL, -- cart_request_id, order_id, etc.
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_type (type),
    INDEX idx_read (is_read),
    INDEX idx_created (created_at)
);

-- User notifications
CREATE TABLE IF NOT EXISTS user_notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    type ENUM('cart_approved', 'cart_rejected', 'order_confirmation', 'order_confirmed', 'delivery_update') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    related_id INT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_type (type),
    INDEX idx_read (is_read)
);

-- Now add all foreign keys after all tables are created
ALTER TABLE cart_requests ADD CONSTRAINT fk_cart_requests_user 
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE cart_requests ADD CONSTRAINT fk_cart_requests_product 
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE;

ALTER TABLE order_confirmations ADD CONSTRAINT fk_order_confirmations_cart_request 
    FOREIGN KEY (cart_request_id) REFERENCES cart_requests(id) ON DELETE CASCADE;
ALTER TABLE order_confirmations ADD CONSTRAINT fk_order_confirmations_user 
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE user_notifications ADD CONSTRAINT fk_user_notifications_user 
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Update existing cart table to support this workflow
ALTER TABLE cart ADD COLUMN request_id INT NULL;
ALTER TABLE cart ADD COLUMN status ENUM('pending_approval', 'approved', 'confirmed') DEFAULT 'pending_approval';
ALTER TABLE cart ADD INDEX idx_request (request_id);
ALTER TABLE cart ADD INDEX idx_status (status);
