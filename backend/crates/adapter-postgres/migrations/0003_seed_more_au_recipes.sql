-- Seed 8 additional curated Australian supermarket recipes (13..20)
INSERT INTO recipes (id, slug, title, summary, servings, prep_minutes, cook_minutes, status) VALUES
    ('20000000-0000-0000-0000-000000000013', 'one-pan-lemon-garlic-chicken-broccoli', 'One-Pan Lemon Garlic Chicken & Broccoli', 'Juicy seared chicken thighs roasted with broccoli florets, garlic, and bright lemon.', 4, 10, 20, 'published'),
    ('20000000-0000-0000-0000-000000000014', 'ten-minute-egg-pea-fried-rice', '10-Minute Egg & Pea Fried Rice', 'Fast budget fried rice with jasmine rice, free-range eggs, frozen peas, and soy sauce.', 4, 5, 10, 'published'),
    ('20000000-0000-0000-0000-000000000015', 'coconut-chickpea-spinach-curry', 'Coconut Chickpea & Spinach Curry', 'Creamy vegan curry simmered with chickpeas, crushed tomatoes, coconut milk, and baby spinach.', 4, 10, 25, 'published'),
    ('20000000-0000-0000-0000-000000000016', 'cheesy-beef-tomato-baked-penne', 'Cheesy Beef & Tomato Baked Penne', 'Hearty family traybake of beef mince, crushed tomatoes, penne, and bubbling cheddar.', 6, 10, 35, 'published'),
    ('20000000-0000-0000-0000-000000000017', 'smoky-paprika-salmon-sweet-potato-mash', 'Smoky Paprika Salmon & Sweet Potato Mash', 'Paprika-rubbed Atlantic salmon fillets served over buttery sweet potato mash and spinach.', 2, 10, 25, 'published'),
    ('20000000-0000-0000-0000-000000000018', 'roast-chook-avocado-cos-salad-bowl', 'Roast Chook, Avocado & Cos Salad Bowl', 'No-cook Aussie summer bowl with shredded roast chicken, creamy avocado, tomatoes, and lemon.', 4, 10, 0, 'published'),
    ('20000000-0000-0000-0000-000000000019', 'garlic-mushroom-fetta-sourdough-toast', 'Garlic Mushroom & Fetta Sourdough Toast', 'Golden garlic-butter cup mushrooms piled onto toasted sourdough with crumbled fetta.', 2, 5, 12, 'published'),
    ('20000000-0000-0000-0000-000000000020', 'slow-simmered-pork-sausage-lentil-stew', 'Slow-Simmered Pork Sausage & Lentil Stew', 'Rich one-pot stew with pork & fennel sausages, red lentils, carrots, and crushed tomatoes.', 4, 15, 40, 'published')
ON CONFLICT (id) DO NOTHING;

INSERT INTO recipe_dietary_tags (recipe_id, tag) VALUES
    ('20000000-0000-0000-0000-000000000013', 'quick_under30_min'),
    ('20000000-0000-0000-0000-000000000013', 'gluten_free'),
    ('20000000-0000-0000-0000-000000000013', 'dairy_free'),
    ('20000000-0000-0000-0000-000000000014', 'vegetarian'),
    ('20000000-0000-0000-0000-000000000014', 'quick_under30_min'),
    ('20000000-0000-0000-0000-000000000014', 'budget_friendly'),
    ('20000000-0000-0000-0000-000000000014', 'dairy_free'),
    ('20000000-0000-0000-0000-000000000015', 'vegan'),
    ('20000000-0000-0000-0000-000000000015', 'vegetarian'),
    ('20000000-0000-0000-0000-000000000015', 'gluten_free'),
    ('20000000-0000-0000-0000-000000000015', 'dairy_free'),
    ('20000000-0000-0000-0000-000000000015', 'budget_friendly'),
    ('20000000-0000-0000-0000-000000000016', 'budget_friendly'),
    ('20000000-0000-0000-0000-000000000017', 'gluten_free'),
    ('20000000-0000-0000-0000-000000000018', 'quick_under30_min'),
    ('20000000-0000-0000-0000-000000000018', 'gluten_free'),
    ('20000000-0000-0000-0000-000000000019', 'vegetarian'),
    ('20000000-0000-0000-0000-000000000019', 'quick_under30_min'),
    ('20000000-0000-0000-0000-000000000020', 'dairy_free'),
    ('20000000-0000-0000-0000-000000000020', 'budget_friendly')
ON CONFLICT (recipe_id, tag) DO NOTHING;

INSERT INTO recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, note) VALUES
    -- 13: One-Pan Lemon Garlic Chicken & Broccoli
    ('20000000-0000-0000-0000-000000000013', 1, '10000000-0000-0000-0000-000000000015', 500, 'g', 'cut into chunks'),
    ('20000000-0000-0000-0000-000000000013', 2, '10000000-0000-0000-0000-000000000005', 1, 'each', 'florets'),
    ('20000000-0000-0000-0000-000000000013', 3, '10000000-0000-0000-0000-000000000009', 1, 'each', 'juiced'),
    ('20000000-0000-0000-0000-000000000013', 4, '10000000-0000-0000-0000-000000000002', 15, 'g', 'minced'),
    ('20000000-0000-0000-0000-000000000013', 5, '10000000-0000-0000-0000-000000000035', 30, 'ml', NULL),
    -- 14: 10-Minute Egg & Pea Fried Rice
    ('20000000-0000-0000-0000-000000000014', 1, '10000000-0000-0000-0000-000000000031', 400, 'g', 'cooked & cooled'),
    ('20000000-0000-0000-0000-000000000014', 2, '10000000-0000-0000-0000-000000000022', 4, 'each', 'lightly beaten'),
    ('20000000-0000-0000-0000-000000000014', 3, '10000000-0000-0000-0000-000000000046', 150, 'g', NULL),
    ('20000000-0000-0000-0000-000000000014', 4, '10000000-0000-0000-0000-000000000041', 45, 'ml', NULL),
    ('20000000-0000-0000-0000-000000000014', 5, '10000000-0000-0000-0000-000000000006', 100, 'g', 'finely diced'),
    -- 15: Coconut Chickpea & Spinach Curry
    ('20000000-0000-0000-0000-000000000015', 1, '10000000-0000-0000-0000-000000000037', 2, 'tin', 'drained'),
    ('20000000-0000-0000-0000-000000000015', 2, '10000000-0000-0000-0000-000000000038', 1, 'tin', NULL),
    ('20000000-0000-0000-0000-000000000015', 3, '10000000-0000-0000-0000-000000000036', 1, 'tin', NULL),
    ('20000000-0000-0000-0000-000000000015', 4, '10000000-0000-0000-0000-000000000003', 120, 'g', NULL),
    ('20000000-0000-0000-0000-000000000015', 5, '10000000-0000-0000-0000-000000000043', 2, 'tsp', NULL),
    -- 16: Cheesy Beef & Tomato Baked Penne
    ('20000000-0000-0000-0000-000000000016', 1, '10000000-0000-0000-0000-000000000016', 500, 'g', NULL),
    ('20000000-0000-0000-0000-000000000016', 2, '10000000-0000-0000-0000-000000000029', 450, 'g', NULL),
    ('20000000-0000-0000-0000-000000000016', 3, '10000000-0000-0000-0000-000000000036', 2, 'tin', NULL),
    ('20000000-0000-0000-0000-000000000016', 4, '10000000-0000-0000-0000-000000000023', 200, 'g', 'grated'),
    ('20000000-0000-0000-0000-000000000016', 5, '10000000-0000-0000-0000-000000000001', 150, 'g', 'diced'),
    -- 17: Smoky Paprika Salmon & Sweet Potato Mash
    ('20000000-0000-0000-0000-000000000017', 1, '10000000-0000-0000-0000-000000000017', 300, 'g', NULL),
    ('20000000-0000-0000-0000-000000000017', 2, '10000000-0000-0000-0000-000000000004', 500, 'g', 'peeled & cubed'),
    ('20000000-0000-0000-0000-000000000017', 3, '10000000-0000-0000-0000-000000000027', 30, 'g', NULL),
    ('20000000-0000-0000-0000-000000000017', 4, '10000000-0000-0000-0000-000000000044', 2, 'tsp', NULL),
    ('20000000-0000-0000-0000-000000000017', 5, '10000000-0000-0000-0000-000000000003', 100, 'g', NULL),
    -- 18: Roast Chook, Avocado & Cos Salad Bowl
    ('20000000-0000-0000-0000-000000000018', 1, '10000000-0000-0000-0000-000000000019', 1, 'each', 'shredded'),
    ('20000000-0000-0000-0000-000000000018', 2, '10000000-0000-0000-0000-000000000012', 1, 'each', 'chopped'),
    ('20000000-0000-0000-0000-000000000018', 3, '10000000-0000-0000-0000-000000000008', 2, 'each', 'sliced'),
    ('20000000-0000-0000-0000-000000000018', 4, '10000000-0000-0000-0000-000000000007', 250, 'g', 'halved'),
    ('20000000-0000-0000-0000-000000000018', 5, '10000000-0000-0000-0000-000000000009', 1, 'each', 'juiced'),
    -- 19: Garlic Mushroom & Fetta Sourdough Toast
    ('20000000-0000-0000-0000-000000000019', 1, '10000000-0000-0000-0000-000000000011', 250, 'g', 'sliced'),
    ('20000000-0000-0000-0000-000000000019', 2, '10000000-0000-0000-0000-000000000028', 1, 'each', '4 slices'),
    ('20000000-0000-0000-0000-000000000019', 3, '10000000-0000-0000-0000-000000000025', 80, 'g', 'crumbled'),
    ('20000000-0000-0000-0000-000000000019', 4, '10000000-0000-0000-0000-000000000027', 25, 'g', NULL),
    ('20000000-0000-0000-0000-000000000019', 5, '10000000-0000-0000-0000-000000000002', 10, 'g', 'minced'),
    -- 20: Slow-Simmered Pork Sausage & Lentil Stew
    ('20000000-0000-0000-0000-000000000020', 1, '10000000-0000-0000-0000-000000000018', 500, 'g', 'sliced'),
    ('20000000-0000-0000-0000-000000000020', 2, '10000000-0000-0000-0000-000000000033', 250, 'g', 'rinsed'),
    ('20000000-0000-0000-0000-000000000020', 3, '10000000-0000-0000-0000-000000000036', 2, 'tin', NULL),
    ('20000000-0000-0000-0000-000000000020', 4, '10000000-0000-0000-0000-000000000006', 150, 'g', 'diced'),
    ('20000000-0000-0000-0000-000000000020', 5, '10000000-0000-0000-0000-000000000001', 150, 'g', 'diced')
ON CONFLICT (recipe_id, position) DO NOTHING;

INSERT INTO recipe_steps (recipe_id, position, instruction) VALUES
    ('20000000-0000-0000-0000-000000000013', 1, 'Toss chicken thigh chunks and garlic in olive oil and lemon juice.'),
    ('20000000-0000-0000-0000-000000000013', 2, 'Roast on a hot tray for 12 minutes, add broccoli florets, and roast 8 minutes more.'),
    ('20000000-0000-0000-0000-000000000014', 1, 'Scramble beaten eggs in a hot wok, then toss in diced carrot and frozen peas.'),
    ('20000000-0000-0000-0000-000000000014', 2, 'Add cooked jasmine rice and soy sauce, stir-frying on high heat for 4 minutes.'),
    ('20000000-0000-0000-0000-000000000015', 1, 'Bloom ground cumin in a pan, then add chickpeas, crushed tomatoes, and coconut milk.'),
    ('20000000-0000-0000-0000-000000000015', 2, 'Simmer 20 minutes until thickened and fold through baby spinach to wilt.'),
    ('20000000-0000-0000-0000-000000000016', 1, 'Brown beef mince and onion, then simmer with crushed tomatoes while boiling penne.'),
    ('20000000-0000-0000-0000-000000000016', 2, 'Combine pasta and sauce in a baking dish, top with cheddar, and bake 20 minutes.'),
    ('20000000-0000-0000-0000-000000000017', 1, 'Boil sweet potato cubes until tender and mash with salted butter.'),
    ('20000000-0000-0000-0000-000000000017', 2, 'Rub salmon with smoked paprika, pan-sear 4 minutes per side, and serve with spinach.'),
    ('20000000-0000-0000-0000-000000000018', 1, 'Arrange chopped cos lettuce, shredded roast chicken, avocado, and tomatoes in bowls.'),
    ('20000000-0000-0000-0000-000000000018', 2, 'Dress with fresh lemon juice and a pinch of salt and pepper.'),
    ('20000000-0000-0000-0000-000000000019', 1, 'Saute sliced mushrooms in butter and minced garlic until golden brown.'),
    ('20000000-0000-0000-0000-000000000019', 2, 'Spoon over toasted sourdough slices and scatter with crumbled fetta.'),
    ('20000000-0000-0000-0000-000000000020', 1, 'Brown sliced pork sausages with onion and carrot in a large pot.'),
    ('20000000-0000-0000-0000-000000000020', 2, 'Stir in red lentils, crushed tomatoes, and water; simmer 35 minutes until tender.')
ON CONFLICT (recipe_id, position) DO NOTHING;
