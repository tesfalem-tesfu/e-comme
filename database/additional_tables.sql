-- Additional tables needed for the enhanced system

-- Inventory logs table
CREATE TABLE IF NOT EXISTS inventory_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    old_quantity INT NOT NULL,
    new_quantity INT NOT NULL,
    change_type ENUM('manual_update', 'adjustment', 'sale', 'return', 'restock') NOT NULL,
    reason VARCHAR(255),
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_product (product_id),
    INDEX idx_change_type (change_type),
    INDEX idx_created_at (created_at)
);

-- Add reorder_point column to products table
ALTER TABLE products ADD COLUMN reorder_point INT DEFAULT 5 AFTER quantity;

-- Update products table to fix column name issue
ALTER TABLE products CHANGE COLUMN quantity quantity INT DEFAULT 0;
