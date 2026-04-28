INSERT INTO users (name, email, password_hash, role)
VALUES
    ('Dark Ocean Admin', 'admin@darkocean.com', 'sha256$e350a90daf7e7704a355ff657cf90e37af89865f536197170b569cfbfdd001b3', 'admin'),
    ('Dark Ocean User', 'user@darkocean.com', 'sha256$eef0a389b91d17e9a1e1996d8aab163de5dbe2758203c5e824184af2c7d4430e', 'user');

INSERT INTO products (
    name, category, price, badge, description, image, gallery_json, rating, reviews_count, fabric, care, fit, model_info, sku, colors_json, materials_json, stock_by_size_json
) VALUES
(
    'Midnight Sovereign Jacket',
    'jacket',
    9800,
    'Bestseller',
    'Sharp-shouldered silhouette crafted for silent dominance and controlled presence.',
    'assets/images/products/jackets/midnight-sovereign-jacket-dark-ocean.jpg',
    JSON_ARRAY(
        'assets/images/products/jackets/midnight-sovereign-jacket-dark-ocean.jpg',
        'assets/images/products/jackets/phantom-edge-blazer-dark-ocean.jpg'
    ),
    4.80,
    124,
    'Italian wool blend',
    'Dry clean only',
    'Structured fit',
    'Model is 6''1 and wears M',
    'DO-JKT-001',
    JSON_ARRAY('Black', 'Graphite'),
    JSON_ARRAY('Wool', 'Viscose'),
    JSON_OBJECT('S', 8, 'M', 14, 'L', 12, 'XL', 6)
),
(
    'Obsidian Crest Suit',
    'suit',
    19500,
    'Editor''s Pick',
    'A statement of authority. Designed for those who move without noise but command the room.',
    'assets/images/products/suits/obsidian-crest-suit-dark-ocean.jpg',
    JSON_ARRAY(
        'assets/images/products/suits/obsidian-crest-suit-dark-ocean.jpg',
        'assets/images/products/suits/eclipse-formal-set-dark-ocean.jpg'
    ),
    4.90,
    66,
    'Super 120s wool',
    'Dry clean only',
    'Modern classic fit',
    'Model is 6''0 and wears L',
    'DO-SUT-003',
    JSON_ARRAY('Onyx', 'Charcoal'),
    JSON_ARRAY('Wool'),
    JSON_OBJECT('S', 5, 'M', 9, 'L', 10, 'XL', 4)
);
