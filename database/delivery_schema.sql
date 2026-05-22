-- Delivery System Database Schema Extension
-- Add these tables to the existing ecommerce schema

-- Delivery zones/areas
CREATE TABLE delivery_zones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    postal_codes JSON, -- Array of postal codes covered
    coordinates JSON, -- GeoJSON polygon for delivery area
    delivery_fee DECIMAL(10,2) DEFAULT 0,
    free_delivery_threshold DECIMAL(10,2) DEFAULT 0,
    estimated_delivery_time INT, -- in minutes
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (is_active)
);

-- Delivery methods/options
CREATE TABLE delivery_methods (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    type ENUM('standard', 'express', 'same_day', 'pickup', 'international') NOT NULL,
    estimated_days_min INT,
    estimated_days_max INT,
    cost DECIMAL(10,2) DEFAULT 0,
    tracking_available BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (is_active),
    INDEX idx_type (type)
);

-- Courier companies
CREATE TABLE couriers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    website VARCHAR(255),
    api_key VARCHAR(255), -- Encrypted API key for integration
    webhook_url VARCHAR(255),
    tracking_url_template VARCHAR(255),
    contact_email VARCHAR(100),
    contact_phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (is_active),
    INDEX idx_code (code)
);

-- Delivery personnel/drivers
CREATE TABLE delivery_personnel (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    courier_id INT,
    employee_id VARCHAR(50) UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    vehicle_type ENUM('car', 'motorcycle', 'bicycle', 'van', 'truck') DEFAULT 'car',
    vehicle_plate VARCHAR(20),
    license_number VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    current_location_lat DECIMAL(10,8),
    current_location_lng DECIMAL(11,8),
    last_location_update TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (courier_id) REFERENCES couriers(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_courier (courier_id),
    INDEX idx_active (is_active),
    INDEX idx_location (current_location_lat, current_location_lng)
);

-- Shipments
CREATE TABLE shipments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    tracking_number VARCHAR(100) UNIQUE,
    courier_id INT,
    delivery_personnel_id INT,
    delivery_method_id INT NOT NULL,
    status ENUM('pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'returned') DEFAULT 'pending',
    pickup_address JSON NOT NULL,
    delivery_address JSON NOT NULL,
    package_weight DECIMAL(8,2),
    package_dimensions VARCHAR(50), -- "LxWxH" format
    special_instructions TEXT,
    estimated_delivery_date TIMESTAMP NULL,
    actual_delivery_date TIMESTAMP NULL,
    pickup_time TIMESTAMP NULL,
    cost DECIMAL(10,2) DEFAULT 0,
    tracking_events JSON, -- Array of tracking events
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (courier_id) REFERENCES couriers(id) ON DELETE SET NULL,
    FOREIGN KEY (delivery_personnel_id) REFERENCES delivery_personnel(id) ON DELETE SET NULL,
    FOREIGN KEY (delivery_method_id) REFERENCES delivery_methods(id) ON DELETE RESTRICT,
    INDEX idx_order (order_id),
    INDEX idx_tracking (tracking_number),
    INDEX idx_courier (courier_id),
    INDEX idx_delivery_personnel (delivery_personnel_id),
    INDEX idx_status (status),
    INDEX idx_estimated_delivery (estimated_delivery_date)
);

-- Delivery tracking events
CREATE TABLE delivery_tracking_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shipment_id INT NOT NULL,
    event_type ENUM('created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'exception') NOT NULL,
    location VARCHAR(255),
    description TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100), -- System, driver, or admin
    lat DECIMAL(10,8),
    lng DECIMAL(11,8),
    FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE CASCADE,
    INDEX idx_shipment (shipment_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_event_type (event_type)
);

-- Delivery schedules
CREATE TABLE delivery_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shipment_id INT NOT NULL,
    delivery_personnel_id INT NOT NULL,
    scheduled_date DATE NOT NULL,
    scheduled_time_start TIME NOT NULL,
    scheduled_time_end TIME NOT NULL,
    actual_start_time TIMESTAMP,
    actual_end_time TIMESTAMP,
    status ENUM('scheduled', 'in_progress', 'completed', 'cancelled', 'failed') DEFAULT 'scheduled',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE CASCADE,
    FOREIGN KEY (delivery_personnel_id) REFERENCES delivery_personnel(id) ON DELETE CASCADE,
    INDEX idx_shipment (shipment_id),
    INDEX idx_delivery_personnel (delivery_personnel_id),
    INDEX idx_scheduled_date (scheduled_date),
    INDEX idx_status (status)
);

-- Route optimization
CREATE TABLE delivery_routes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    delivery_personnel_id INT NOT NULL,
    route_date DATE NOT NULL,
    optimized_route JSON, -- Array of addresses in optimal order
    total_distance DECIMAL(10,2), -- in km
    estimated_duration INT, -- in minutes
    actual_duration INT, -- in minutes
    status ENUM('planned', 'in_progress', 'completed') DEFAULT 'planned',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (delivery_personnel_id) REFERENCES delivery_personnel(id) ON DELETE CASCADE,
    INDEX idx_delivery_personnel (delivery_personnel_id),
    INDEX idx_route_date (route_date),
    INDEX idx_status (status)
);

-- Returns
CREATE TABLE returns (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    order_item_id INT NOT NULL,
    return_number VARCHAR(50) UNIQUE NOT NULL,
    reason VARCHAR(255) NOT NULL,
    status ENUM('requested', 'approved', 'rejected', 'received', 'processed', 'refunded', 'completed') DEFAULT 'requested',
    refund_amount DECIMAL(10,2),
    refund_method VARCHAR(50),
    return_shipping_label_url VARCHAR(255),
    tracking_number VARCHAR(100),
    notes TEXT,
    customer_notes TEXT,
    admin_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (order_item_id) REFERENCES order_items(id) ON DELETE CASCADE,
    INDEX idx_order (order_id),
    INDEX idx_order_item (order_item_id),
    INDEX idx_return_number (return_number),
    INDEX idx_status (status)
);

-- Delivery notifications
CREATE TABLE delivery_notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    shipment_id INT,
    type ENUM('order_confirmed', 'order_processed', 'shipped', 'out_for_delivery', 'delivered', 'delivery_failed', 'return_requested', 'return_approved') NOT NULL,
    channel ENUM('email', 'sms', 'push', 'in_app') NOT NULL,
    recipient VARCHAR(255) NOT NULL,
    subject VARCHAR(255),
    message TEXT NOT NULL,
    status ENUM('pending', 'sent', 'delivered', 'failed') DEFAULT 'pending',
    sent_at TIMESTAMP,
    delivered_at TIMESTAMP,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_shipment (shipment_id),
    INDEX idx_type (type),
    INDEX idx_status (status),
    INDEX idx_sent_at (sent_at)
);

-- Update orders table to add delivery-related fields
ALTER TABLE orders ADD COLUMN delivery_method_id INT NULL AFTER payment_id;
ALTER TABLE orders ADD COLUMN delivery_address JSON NULL AFTER billing_address;
ALTER TABLE orders ADD COLUMN delivery_instructions TEXT NULL AFTER notes;
ALTER TABLE orders ADD COLUMN estimated_delivery_date TIMESTAMP NULL AFTER updated_at;
ALTER TABLE orders ADD COLUMN actual_delivery_date TIMESTAMP NULL AFTER estimated_delivery_date;
ALTER TABLE orders ADD INDEX idx_delivery_method (delivery_method_id);
ALTER TABLE orders ADD INDEX idx_estimated_delivery (estimated_delivery_date);

-- Add foreign key for delivery method
ALTER TABLE orders ADD CONSTRAINT fk_orders_delivery_method 
    FOREIGN KEY (delivery_method_id) REFERENCES delivery_methods(id) ON DELETE SET NULL;

-- Insert sample delivery methods
INSERT INTO delivery_methods (name, description, type, estimated_days_min, estimated_days_max, cost, tracking_available) VALUES 
('Standard Delivery', 'Standard delivery within 3-5 business days', 'standard', 3, 5, 5.99, TRUE),
('Express Delivery', 'Fast delivery within 1-2 business days', 'express', 1, 2, 12.99, TRUE),
('Same Day Delivery', 'Delivery on the same day for orders placed before 12 PM', 'same_day', 0, 0, 19.99, TRUE),
('Store Pickup', 'Pick up your order at our store', 'pickup', 0, 0, 0.00, FALSE),
('International Shipping', 'International delivery within 7-14 business days', 'international', 7, 14, 29.99, TRUE);

-- Insert sample delivery zones
INSERT INTO delivery_zones (name, description, postal_codes, delivery_fee, free_delivery_threshold, estimated_delivery_time) VALUES 
('Downtown District', 'Central business district and surrounding areas', '["10001", "10002", "10003"]', 5.99, 50.00, 45),
('North Zone', 'Northern residential areas', '["20001", "20002", "20003"]', 7.99, 75.00, 60),
('South Zone', 'Southern residential areas', '["30001", "30002", "30003"]', 6.99, 60.00, 50),
('East Zone', 'Eastern commercial and residential areas', '["40001", "40002", "40003"]', 8.99, 80.00, 70),
('West Zone', 'Western suburban areas', '["50001", "50002", "50003"]', 9.99, 100.00, 80);

-- Insert sample courier companies
INSERT INTO couriers (name, code, website, tracking_url_template) VALUES 
('FedEx', 'fedex', 'https://www.fedex.com', 'https://www.fedex.com/fedextrack/?trknbr={tracking_number}'),
('UPS', 'ups', 'https://www.ups.com', 'https://www.ups.com/track?tracknum={tracking_number}'),
('DHL', 'dhl', 'https://www.dhl.com', 'https://www.dhl.com/en/express/tracking.html?AWB={tracking_number}'),
('Local Express', 'local_express', 'https://localexpress.com', 'https://localexpress.com/track/{tracking_number}');
