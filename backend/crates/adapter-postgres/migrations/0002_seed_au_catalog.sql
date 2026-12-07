-- Seed 48 canonical Australian supermarket ingredients across Coles, Woolworths & Aldi
INSERT INTO ingredients (id, name, default_aisle, dietary_flags) VALUES
    ('10000000-0000-0000-0000-000000000001', 'Brown Onion', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000002', 'Garlic Cloves', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000003', 'Baby Spinach', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000004', 'Sweet Potato', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000005', 'Broccoli', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000006', 'Carrots', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000007', 'Truss Tomatoes', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000008', 'Avocado', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000009', 'Lemon', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000010', 'Fresh Coriander', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000011', 'Cup Mushrooms', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000012', 'Cos Lettuce', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000013', 'Fresh Ginger', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000014', 'Red Capsicum', 'produce', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000015', 'Chicken Thigh Fillets', 'meat_seafood', ARRAY['gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000016', 'Beef Mince 3-Star', 'meat_seafood', ARRAY['gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000017', 'Atlantic Salmon Fillets', 'meat_seafood', ARRAY['gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000018', 'Pork & Fennel Sausages', 'meat_seafood', ARRAY['dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000019', 'Hot Roast Chicken', 'fridge_deli', ARRAY['gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000020', 'Firm Tofu', 'fridge_deli', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000021', 'Basil Pesto Dip', 'fridge_deli', ARRAY['vegetarian','gluten_free']),
    ('10000000-0000-0000-0000-000000000022', 'Free Range Eggs', 'dairy_eggs', ARRAY['vegetarian','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000023', 'Tasty Cheddar Cheese', 'dairy_eggs', ARRAY['vegetarian','gluten_free','nut_free']),
    ('10000000-0000-0000-0000-000000000024', 'Greek Style Yoghurt', 'dairy_eggs', ARRAY['vegetarian','gluten_free','nut_free']),
    ('10000000-0000-0000-0000-000000000025', 'Australian Fetta', 'dairy_eggs', ARRAY['vegetarian','gluten_free','nut_free']),
    ('10000000-0000-0000-0000-000000000026', 'Full Cream Milk', 'dairy_eggs', ARRAY['vegetarian','gluten_free','nut_free']),
    ('10000000-0000-0000-0000-000000000027', 'Salted Butter', 'dairy_eggs', ARRAY['vegetarian','gluten_free','nut_free']),
    ('10000000-0000-0000-0000-000000000028', 'Sourdough Loaf', 'bakery', ARRAY['vegetarian','vegan','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000029', 'Penne Pasta', 'pantry', ARRAY['vegetarian','vegan','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000030', 'Spaghetti', 'pantry', ARRAY['vegetarian','vegan','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000031', 'Jasmine Rice', 'pantry', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000032', 'Arborio Risotto Rice', 'pantry', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000033', 'Red Split Lentils', 'pantry', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000034', 'Plain Flour', 'pantry', ARRAY['vegetarian','vegan','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000035', 'Extra Virgin Olive Oil', 'pantry', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000036', 'Crushed Tomatoes', 'tinned_jarred', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000037', 'Chickpeas in Brine', 'tinned_jarred', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000038', 'Coconut Milk', 'tinned_jarred', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000039', 'Tuna in Springwater', 'tinned_jarred', ARRAY['gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000040', 'Thai Green Curry Paste', 'tinned_jarred', ARRAY['gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000041', 'Soy Sauce', 'spices_condiments', ARRAY['vegetarian','vegan','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000042', 'Australian Honey', 'spices_condiments', ARRAY['vegetarian','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000043', 'Ground Cumin', 'spices_condiments', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000044', 'Smoked Paprika', 'spices_condiments', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000045', 'Chicken Stock Liquid', 'spices_condiments', ARRAY['gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000046', 'Frozen Peas', 'frozen', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000047', 'White Miso Paste', 'spices_condiments', ARRAY['vegetarian','vegan','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000048', 'Parmesan Cheese Grated', 'dairy_eggs', ARRAY['vegetarian','gluten_free','nut_free'])
ON CONFLICT (id) DO NOTHING;

-- Store listings across Coles, Woolworths, and Aldi (most staples at all 3; select specialty items at Coles/Woolworths)
INSERT INTO store_listings (ingredient_id, supermarket, pack_quantity, pack_unit, price_cents, is_staple)
SELECT id, s.supermarket,
    CASE
        WHEN default_aisle = 'produce' AND name IN ('Avocado','Lemon','Broccoli') THEN 1
        WHEN default_aisle = 'produce' AND name = 'Fresh Coriander' THEN 1
        WHEN default_aisle = 'meat_seafood' THEN 500
        WHEN name = 'Hot Roast Chicken' THEN 1
        WHEN name = 'Free Range Eggs' THEN 12
        WHEN name = 'Full Cream Milk' THEN 2
        WHEN name = 'Sourdough Loaf' THEN 1
        WHEN default_aisle = 'tinned_jarred' AND name <> 'Tuna in Springwater' THEN 1
        WHEN name = 'Tuna in Springwater' THEN 185
        WHEN name = 'Chicken Stock Liquid' THEN 1
        ELSE 500
    END,
    CASE
        WHEN default_aisle = 'produce' AND name IN ('Avocado','Lemon','Broccoli') THEN 'each'
        WHEN default_aisle = 'produce' AND name = 'Fresh Coriander' THEN 'bunch'
        WHEN default_aisle = 'meat_seafood' THEN 'g'
        WHEN name = 'Hot Roast Chicken' THEN 'each'
        WHEN name = 'Free Range Eggs' THEN 'each'
        WHEN name = 'Full Cream Milk' THEN 'L'
        WHEN name = 'Sourdough Loaf' THEN 'each'
        WHEN default_aisle = 'tinned_jarred' AND name <> 'Tuna in Springwater' THEN 'tin'
        WHEN name = 'Tuna in Springwater' THEN 'g'
        WHEN name = 'Chicken Stock Liquid' THEN 'L'
        WHEN name IN ('Extra Virgin Olive Oil','Soy Sauce') THEN 'ml'
        ELSE 'g'
    END,
    CASE s.supermarket
        WHEN 'aldi' THEN 280
        WHEN 'coles' THEN 340
        WHEN 'woolworths' THEN 350
    END,
    (default_aisle IN ('pantry','spices_condiments'))
FROM ingredients
CROSS JOIN (VALUES ('coles'), ('woolworths'), ('aldi')) AS s(supermarket)
WHERE NOT (
    -- Make White Miso Paste & Basil Pesto Dip Coles/Woolworths-only for realistic store filtering
    (name IN ('White Miso Paste', 'Basil Pesto Dip') AND s.supermarket = 'aldi')
)
ON CONFLICT (ingredient_id, supermarket) DO NOTHING;

-- Adjust realistic prices for meat & roast chicken
UPDATE store_listings SET price_cents = 850 WHERE supermarket = 'coles' AND ingredient_id IN ('10000000-0000-0000-0000-000000000015','10000000-0000-0000-0000-000000000016');
UPDATE store_listings SET price_cents = 890 WHERE supermarket = 'woolworths' AND ingredient_id IN ('10000000-0000-0000-0000-000000000015','10000000-0000-0000-0000-000000000016');
UPDATE store_listings SET price_cents = 749 WHERE supermarket = 'aldi' AND ingredient_id IN ('10000000-0000-0000-0000-000000000015','10000000-0000-0000-0000-000000000016');
UPDATE store_listings SET price_cents = 1400 WHERE ingredient_id = '10000000-0000-0000-0000-000000000017';
UPDATE store_listings SET price_cents = 1200 WHERE ingredient_id = '10000000-0000-0000-0000-000000000019';

-- Seed 12 curated Australian recipes
INSERT INTO recipes (id, slug, title, summary, servings, prep_minutes, cook_minutes, status) VALUES
    ('20000000-0000-0000-0000-000000000001', 'coles-roast-chook-pesto-pasta', 'Coles Roast Chook & Pesto Pasta', 'A 15-minute weeknight favourite using a hot roast chicken, basil pesto, and baby spinach.', 4, 5, 12, 'published'),
    ('20000000-0000-0000-0000-000000000002', 'aldi-budget-red-lentil-dhal', 'Aldi Budget Red Lentil Dhal', 'Warming, protein-packed red lentil dhal simmered with coconut milk and cumin for under $3 a serve.', 4, 10, 25, 'published'),
    ('20000000-0000-0000-0000-000000000003', 'honey-soy-salmon-rice-bowl', 'Honey Soy Salmon Rice Bowl', 'Crispy-skinned Atlantic salmon glazed in honey and soy over steamed jasmine rice and broccoli.', 2, 10, 15, 'published'),
    ('20000000-0000-0000-0000-000000000004', 'weeknight-beef-mince-san-choy-bow', 'Weeknight Beef Mince San Choy Bow', 'Savory soy-garlic beef mince served in crisp cos lettuce cups with fresh coriander.', 4, 10, 12, 'published'),
    ('20000000-0000-0000-0000-000000000005', 'crispy-chickpea-sweet-potato-traybake', 'Crispy Chickpea & Sweet Potato Traybake', 'Smoky roasted sweet potato and chickpeas tossed with baby spinach and lemony yoghurt.', 4, 10, 30, 'published'),
    ('20000000-0000-0000-0000-000000000006', 'quick-aussie-tuna-mornay', 'Quick Aussie Tuna Mornay', 'Creamy, cheesy baked tuna pasta with sweet frozen peas — pure Australian comfort food.', 4, 10, 20, 'published'),
    ('20000000-0000-0000-0000-000000000007', 'sausage-veggie-sheet-pan', 'Sausage & Veggie Sheet Pan', 'Roast pork & fennel sausages with sweet potato, red capsicum, and brown onion on one tray.', 4, 10, 35, 'published'),
    ('20000000-0000-0000-0000-000000000008', 'creamy-mushroom-spinach-risotto', 'Creamy Mushroom & Spinach Risotto', 'Rich Arborio risotto with cup mushrooms, parmesan, and wilted baby spinach.', 4, 10, 30, 'published'),
    ('20000000-0000-0000-0000-000000000009', 'thai-green-chicken-curry', 'Thai Green Chicken Curry', 'Fragrant green curry with chicken thigh fillets, broccoli, and jasmine rice.', 4, 10, 20, 'published'),
    ('20000000-0000-0000-0000-000000000010', 'avocado-fetta-smashed-toast', 'Avocado & Fetta Smashed Toast', 'Cafe-style smashed avo on toasted sourdough with lemon, fetta, and poached eggs.', 2, 8, 5, 'published'),
    ('20000000-0000-0000-0000-000000000011', 'spaghetti-bolognese-classic', 'Spaghetti Bolognese Classic', 'Family-friendly beef mince bolognese with crushed tomatoes, carrots, garlic, and parmesan.', 4, 15, 30, 'published'),
    ('20000000-0000-0000-0000-000000000012', 'miso-glazed-tofu-stir-fry', 'Miso Glazed Tofu Stir-Fry', 'Golden pan-seared firm tofu tossed with broccoli, capsicum, and white miso glaze.', 2, 10, 15, 'published')
ON CONFLICT (id) DO NOTHING;

INSERT INTO recipe_dietary_tags (recipe_id, tag) VALUES
    ('20000000-0000-0000-0000-000000000001', 'quick_under30_min'),
    ('20000000-0000-0000-0000-000000000002', 'vegan'),
    ('20000000-0000-0000-0000-000000000002', 'vegetarian'),
    ('20000000-0000-0000-0000-000000000002', 'gluten_free'),
    ('20000000-0000-0000-0000-000000000002', 'budget_friendly'),
    ('20000000-0000-0000-0000-000000000003', 'quick_under30_min'),
    ('20000000-0000-0000-0000-000000000003', 'dairy_free'),
    ('20000000-0000-0000-0000-000000000004', 'quick_under30_min'),
    ('20000000-0000-0000-0000-000000000004', 'dairy_free'),
    ('20000000-0000-0000-0000-000000000005', 'vegetarian'),
    ('20000000-0000-0000-0000-000000000005', 'gluten_free'),
    ('20000000-0000-0000-0000-000000000005', 'budget_friendly'),
    ('20000000-0000-0000-0000-000000000006', 'budget_friendly'),
    ('20000000-0000-0000-0000-000000000008', 'vegetarian'),
    ('20000000-0000-0000-0000-000000000008', 'gluten_free'),
    ('20000000-0000-0000-0000-000000000009', 'gluten_free'),
    ('20000000-0000-0000-0000-000000000009', 'dairy_free'),
    ('20000000-0000-0000-0000-000000000010', 'vegetarian'),
    ('20000000-0000-0000-0000-000000000010', 'quick_under30_min'),
    ('20000000-0000-0000-0000-000000000012', 'vegan'),
    ('20000000-0000-0000-0000-000000000012', 'vegetarian'),
    ('20000000-0000-0000-0000-000000000012', 'quick_under30_min')
ON CONFLICT (recipe_id, tag) DO NOTHING;

-- Recipe ingredients
INSERT INTO recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, note) VALUES
    -- 1: Coles Roast Chook & Pesto Pasta
    ('20000000-0000-0000-0000-000000000001', 1, '10000000-0000-0000-0000-000000000029', 400, 'g', NULL),
    ('20000000-0000-0000-0000-000000000001', 2, '10000000-0000-0000-0000-000000000019', 1, 'each', 'shredded'),
    ('20000000-0000-0000-0000-000000000001', 3, '10000000-0000-0000-0000-000000000021', 150, 'g', NULL),
    ('20000000-0000-0000-0000-000000000001', 4, '10000000-0000-0000-0000-000000000003', 120, 'g', NULL),
    ('20000000-0000-0000-0000-000000000001', 5, '10000000-0000-0000-0000-000000000048', 50, 'g', NULL),
    -- 2: Aldi Budget Red Lentil Dhal
    ('20000000-0000-0000-0000-000000000002', 1, '10000000-0000-0000-0000-000000000033', 300, 'g', 'rinsed'),
    ('20000000-0000-0000-0000-000000000002', 2, '10000000-0000-0000-0000-000000000001', 150, 'g', 'diced'),
    ('20000000-0000-0000-0000-000000000002', 3, '10000000-0000-0000-0000-000000000002', 15, 'g', 'crushed'),
    ('20000000-0000-0000-0000-000000000002', 4, '10000000-0000-0000-0000-000000000036', 1, 'tin', NULL),
    ('20000000-0000-0000-0000-000000000002', 5, '10000000-0000-0000-0000-000000000038', 1, 'tin', NULL),
    ('20000000-0000-0000-0000-000000000002', 6, '10000000-0000-0000-0000-000000000043', 2, 'tsp', NULL),
    -- 3: Honey Soy Salmon Rice Bowl
    ('20000000-0000-0000-0000-000000000003', 1, '10000000-0000-0000-0000-000000000017', 300, 'g', NULL),
    ('20000000-0000-0000-0000-000000000003', 2, '10000000-0000-0000-0000-000000000031', 200, 'g', NULL),
    ('20000000-0000-0000-0000-000000000003', 3, '10000000-0000-0000-0000-000000000005', 1, 'each', 'florets'),
    ('20000000-0000-0000-0000-000000000003', 4, '10000000-0000-0000-0000-000000000041', 30, 'ml', NULL),
    ('20000000-0000-0000-0000-000000000003', 5, '10000000-0000-0000-0000-000000000042', 20, 'g', NULL),
    -- 4: Weeknight Beef Mince San Choy Bow
    ('20000000-0000-0000-0000-000000000004', 1, '10000000-0000-0000-0000-000000000016', 500, 'g', NULL),
    ('20000000-0000-0000-0000-000000000004', 2, '10000000-0000-0000-0000-000000000012', 1, 'each', 'leaves separated'),
    ('20000000-0000-0000-0000-000000000004', 3, '10000000-0000-0000-0000-000000000041', 45, 'ml', NULL),
    ('20000000-0000-0000-0000-000000000004', 4, '10000000-0000-0000-0000-000000000013', 20, 'g', 'grated'),
    ('20000000-0000-0000-0000-000000000004', 5, '10000000-0000-0000-0000-000000000010', 1, 'bunch', NULL),
    -- 5: Crispy Chickpea & Sweet Potato Traybake
    ('20000000-0000-0000-0000-000000000005', 1, '10000000-0000-0000-0000-000000000004', 600, 'g', 'cubed'),
    ('20000000-0000-0000-0000-000000000005', 2, '10000000-0000-0000-0000-000000000037', 1, 'tin', 'drained'),
    ('20000000-0000-0000-0000-000000000005', 3, '10000000-0000-0000-0000-000000000003', 100, 'g', NULL),
    ('20000000-0000-0000-0000-000000000005', 4, '10000000-0000-0000-0000-000000000024', 150, 'g', NULL),
    ('20000000-0000-0000-0000-000000000005', 5, '10000000-0000-0000-0000-000000000044', 2, 'tsp', NULL),
    -- 6: Quick Aussie Tuna Mornay
    ('20000000-0000-0000-0000-000000000006', 1, '10000000-0000-0000-0000-000000000029', 350, 'g', NULL),
    ('20000000-0000-0000-0000-000000000006', 2, '10000000-0000-0000-0000-000000000039', 370, 'g', 'drained'),
    ('20000000-0000-0000-0000-000000000006', 3, '10000000-0000-0000-0000-000000000026', 0.5, 'L', NULL),
    ('20000000-0000-0000-0000-000000000006', 4, '10000000-0000-0000-0000-000000000023', 150, 'g', 'grated'),
    ('20000000-0000-0000-0000-000000000006', 5, '10000000-0000-0000-0000-000000000046', 150, 'g', NULL),
    -- 7: Sausage & Veggie Sheet Pan
    ('20000000-0000-0000-0000-000000000007', 1, '10000000-0000-0000-0000-000000000018', 500, 'g', NULL),
    ('20000000-0000-0000-0000-000000000007', 2, '10000000-0000-0000-0000-000000000004', 500, 'g', NULL),
    ('20000000-0000-0000-0000-000000000007', 3, '10000000-0000-0000-0000-000000000014', 200, 'g', NULL),
    ('20000000-0000-0000-0000-000000000007', 4, '10000000-0000-0000-0000-000000000001', 150, 'g', 'wedges'),
    -- 8: Creamy Mushroom & Spinach Risotto
    ('20000000-0000-0000-0000-000000000008', 1, '10000000-0000-0000-0000-000000000032', 350, 'g', NULL),
    ('20000000-0000-0000-0000-000000000008', 2, '10000000-0000-0000-0000-000000000011', 300, 'g', 'sliced'),
    ('20000000-0000-0000-0000-000000000008', 3, '10000000-0000-0000-0000-000000000045', 1, 'L', NULL),
    ('20000000-0000-0000-0000-000000000008', 4, '10000000-0000-0000-0000-000000000003', 100, 'g', NULL),
    ('20000000-0000-0000-0000-000000000008', 5, '10000000-0000-0000-0000-000000000048', 60, 'g', NULL),
    -- 9: Thai Green Chicken Curry
    ('20000000-0000-0000-0000-000000000009', 1, '10000000-0000-0000-0000-000000000015', 500, 'g', 'sliced'),
    ('20000000-0000-0000-0000-000000000009', 2, '10000000-0000-0000-0000-000000000040', 1, 'tin', NULL),
    ('20000000-0000-0000-0000-000000000009', 3, '10000000-0000-0000-0000-000000000038', 1, 'tin', NULL),
    ('20000000-0000-0000-0000-000000000009', 4, '10000000-0000-0000-0000-000000000005', 1, 'each', NULL),
    ('20000000-0000-0000-0000-000000000009', 5, '10000000-0000-0000-0000-000000000031', 300, 'g', NULL),
    -- 10: Avocado & Fetta Smashed Toast
    ('20000000-0000-0000-0000-000000000010', 1, '10000000-0000-0000-0000-000000000028', 1, 'each', '4 thick slices'),
    ('20000000-0000-0000-0000-000000000010', 2, '10000000-0000-0000-0000-000000000008', 2, 'each', NULL),
    ('20000000-0000-0000-0000-000000000010', 3, '10000000-0000-0000-0000-000000000025', 80, 'g', 'crumbled'),
    ('20000000-0000-0000-0000-000000000010', 4, '10000000-0000-0000-0000-000000000009', 1, 'each', 'juiced'),
    ('20000000-0000-0000-0000-000000000010', 5, '10000000-0000-0000-0000-000000000022', 4, 'each', NULL),
    -- 11: Spaghetti Bolognese Classic
    ('20000000-0000-0000-0000-000000000011', 1, '10000000-0000-0000-0000-000000000016', 500, 'g', NULL),
    ('20000000-0000-0000-0000-000000000011', 2, '10000000-0000-0000-0000-000000000030', 400, 'g', NULL),
    ('20000000-0000-0000-0000-000000000011', 3, '10000000-0000-0000-0000-000000000036', 2, 'tin', NULL),
    ('20000000-0000-0000-0000-000000000011', 4, '10000000-0000-0000-0000-000000000006', 150, 'g', 'grated'),
    ('20000000-0000-0000-0000-000000000011', 5, '10000000-0000-0000-0000-000000000001', 150, 'g', NULL),
    -- 12: Miso Glazed Tofu Stir-Fry
    ('20000000-0000-0000-0000-000000000012', 1, '10000000-0000-0000-0000-000000000020', 300, 'g', 'cubed'),
    ('20000000-0000-0000-0000-000000000012', 2, '10000000-0000-0000-0000-000000000047', 40, 'g', NULL),
    ('20000000-0000-0000-0000-000000000012', 3, '10000000-0000-0000-0000-000000000005', 1, 'each', NULL),
    ('20000000-0000-0000-0000-000000000012', 4, '10000000-0000-0000-0000-000000000014', 150, 'g', NULL),
    ('20000000-0000-0000-0000-000000000012', 5, '10000000-0000-0000-0000-000000000031', 200, 'g', NULL)
ON CONFLICT (recipe_id, position) DO NOTHING;

-- Recipe steps (minimum 3 steps per recipe)
INSERT INTO recipe_steps (recipe_id, position, instruction) VALUES
    ('20000000-0000-0000-0000-000000000001', 1, 'Boil penne pasta in salted water until al dente, reserving 1/2 cup pasta water.'),
    ('20000000-0000-0000-0000-000000000001', 2, 'Toss drained pasta with shredded roast chicken, basil pesto, and baby spinach.'),
    ('20000000-0000-0000-0000-000000000001', 3, 'Splash in reserved pasta water to loosen sauce and top with grated parmesan.'),
    ('20000000-0000-0000-0000-000000000002', 1, 'Saute diced onion, garlic, and ground cumin in olive oil until fragrant.'),
    ('20000000-0000-0000-0000-000000000002', 2, 'Add rinsed red lentils, crushed tomatoes, and coconut milk.'),
    ('20000000-0000-0000-0000-000000000002', 3, 'Simmer gently for 20-25 minutes until lentils are creamy and tender.'),
    ('20000000-0000-0000-0000-000000000003', 1, 'Cook jasmine rice and steam broccoli florets until bright green.'),
    ('20000000-0000-0000-0000-000000000003', 2, 'Pan-sear salmon fillets skin-side down for 4 minutes, flip and glaze with honey and soy.'),
    ('20000000-0000-0000-0000-000000000003', 3, 'Serve salmon and pan glaze over rice and broccoli.'),
    ('20000000-0000-0000-0000-000000000004', 1, 'Brown beef mince over high heat with grated ginger until crisp.'),
    ('20000000-0000-0000-0000-000000000004', 2, 'Stir in soy sauce and cook 2 minutes until glazed.'),
    ('20000000-0000-0000-0000-000000000004', 3, 'Spoon into crisp cos lettuce cups and scatter with fresh coriander.'),
    ('20000000-0000-0000-0000-000000000005', 1, 'Toss cubed sweet potato and drained chickpeas with olive oil and smoked paprika.'),
    ('20000000-0000-0000-0000-000000000005', 2, 'Roast at 200C for 25-30 minutes until golden and crisp.'),
    ('20000000-0000-0000-0000-000000000005', 3, 'Fold through baby spinach and serve with dollops of Greek yoghurt.'),
    ('20000000-0000-0000-0000-000000000006', 1, 'Cook penne pasta and stir frozen peas in for the final 2 minutes.'),
    ('20000000-0000-0000-0000-000000000006', 2, 'Whisk milk and cheese into a quick sauce, then fold in flaked tuna and pasta.'),
    ('20000000-0000-0000-0000-000000000006', 3, 'Top with extra cheddar and grill until bubbling and golden.'),
    ('20000000-0000-0000-0000-000000000007', 1, 'Arrange sausages, sweet potato, capsicum, and onion wedges on a lined baking tray.'),
    ('20000000-0000-0000-0000-000000000007', 2, 'Drizzle with olive oil and roast at 200C for 35 minutes, turning once.'),
    ('20000000-0000-0000-0000-000000000008', 1, 'Saute sliced cup mushrooms until browned, then stir in Arborio rice.'),
    ('20000000-0000-0000-0000-000000000008', 2, 'Ladle in warm chicken stock gradually until rice is tender and creamy.'),
    ('20000000-0000-0000-0000-000000000008', 3, 'Fold through baby spinach and parmesan before serving.'),
    ('20000000-0000-0000-0000-000000000009', 1, 'Cook green curry paste in a splash of coconut milk until aromatic.'),
    ('20000000-0000-0000-0000-000000000009', 2, 'Add sliced chicken thigh, remaining coconut milk, and broccoli florets.'),
    ('20000000-0000-0000-0000-000000000009', 3, 'Simmer 15 minutes and serve with steamed jasmine rice.'),
    ('20000000-0000-0000-0000-000000000010', 1, 'Toast sourdough slices and poach eggs in simmering water.'),
    ('20000000-0000-0000-0000-000000000010', 2, 'Smash avocado with lemon juice, spread on toast, and top with fetta and eggs.'),
    ('20000000-0000-0000-0000-000000000011', 1, 'Saute onion and grated carrot, then brown beef mince.'),
    ('20000000-0000-0000-0000-000000000011', 2, 'Pour in crushed tomatoes and simmer 25 minutes; serve over spaghetti.'),
    ('20000000-0000-0000-0000-000000000012', 1, 'Pan-fry cubed tofu until golden, then stir-fry broccoli and capsicum.'),
    ('20000000-0000-0000-0000-000000000012', 2, 'Whisk white miso paste with warm water, toss through stir-fry, and serve with rice.')
ON CONFLICT (recipe_id, position) DO NOTHING;
