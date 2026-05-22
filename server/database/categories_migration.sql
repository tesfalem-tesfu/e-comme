-- Run this to add all store categories
-- Safe to run multiple times (INSERT IGNORE)

USE ecommerce;

INSERT IGNORE INTO categories (name, slug, description, sort_order) VALUES
('Electronics',              'electronics',              'Electronic devices and gadgets',           1),
('Home Appliances',          'home-appliances',          'Home and kitchen appliances',              2),
('Shoes',                    'shoes',                    'Footwear for all occasions',               3),
('Men\'s Clothing',          'mens-clothing',            'Men\'s fashion and apparel',               4),
('Furniture',                'furniture',                'Home and office furniture',                5),
('Beauty & Health',          'beauty-health',            'Beauty, skincare and health products',     6),
('Baby & Maternity',         'baby-maternity',           'Baby and maternity products',              7),
('Luggages & Bags',          'luggages-bags',            'Luggage, bags and travel accessories',     8),
('Toys & Games',             'toys-games',               'Toys, games and entertainment',            9),
('Special Occasion Costume', 'special-occasion-costume', 'Costumes and special occasion wear',      10);
