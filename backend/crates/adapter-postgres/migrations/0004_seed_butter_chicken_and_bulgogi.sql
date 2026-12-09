-- Seed 6 new ingredients (0049..0054) and 5 Butter Chicken / Bulgogi comparison recipes (0021..0025)
INSERT INTO ingredients (id, name, default_aisle, dietary_flags) VALUES
    ('10000000-0000-0000-0000-000000000049', 'Frozen Mixed Vegetables', 'frozen', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000050', 'Butter Chicken Simmer Sauce Jar', 'tinned_jarred', ARRAY['vegetarian','gluten_free','nut_free']),
    ('10000000-0000-0000-0000-000000000051', 'Butter Chicken Recipe Base Sachet', 'spices_condiments', ARRAY['vegetarian','nut_free']),
    ('10000000-0000-0000-0000-000000000052', 'Bulgogi Marinade Jar', 'tinned_jarred', ARRAY['vegetarian','vegan','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000053', 'Garam Masala', 'spices_condiments', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free']),
    ('10000000-0000-0000-0000-000000000054', 'Sesame Oil', 'spices_condiments', ARRAY['vegetarian','vegan','gluten_free','dairy_free','nut_free'])
ON CONFLICT (id) DO NOTHING;

INSERT INTO store_listings (ingredient_id, supermarket, pack_quantity, pack_unit, price_cents, is_staple) VALUES
    -- Frozen Mixed Vegetables (1kg bag)
    ('10000000-0000-0000-0000-000000000049', 'coles', 1000, 'g', 300, false),
    ('10000000-0000-0000-0000-000000000049', 'woolworths', 1000, 'g', 300, false),
    ('10000000-0000-0000-0000-000000000049', 'aldi', 1000, 'g', 279, false),
    -- Butter Chicken Simmer Sauce Jar (500g)
    ('10000000-0000-0000-0000-000000000050', 'coles', 500, 'g', 350, false),
    ('10000000-0000-0000-0000-000000000050', 'woolworths', 500, 'g', 350, false),
    ('10000000-0000-0000-0000-000000000050', 'aldi', 500, 'g', 249, false),
    -- Butter Chicken Recipe Base Sachet (1 pkt)
    ('10000000-0000-0000-0000-000000000051', 'coles', 1, 'pkt', 200, false),
    ('10000000-0000-0000-0000-000000000051', 'woolworths', 1, 'pkt', 200, false),
    ('10000000-0000-0000-0000-000000000051', 'aldi', 1, 'pkt', 169, false),
    -- Bulgogi Marinade Jar (280g, Coles/Woolworths only)
    ('10000000-0000-0000-0000-000000000052', 'coles', 280, 'g', 450, false),
    ('10000000-0000-0000-0000-000000000052', 'woolworths', 280, 'g', 450, false),
    -- Garam Masala (50g, staple)
    ('10000000-0000-0000-0000-000000000053', 'coles', 50, 'g', 260, true),
    ('10000000-0000-0000-0000-000000000053', 'woolworths', 50, 'g', 260, true),
    ('10000000-0000-0000-0000-000000000053', 'aldi', 50, 'g', 199, true),
    -- Sesame Oil (250ml, staple)
    ('10000000-0000-0000-0000-000000000054', 'coles', 250, 'ml', 420, true),
    ('10000000-0000-0000-0000-000000000054', 'woolworths', 250, 'ml', 420, true),
    ('10000000-0000-0000-0000-000000000054', 'aldi', 250, 'ml', 349, true)
ON CONFLICT (ingredient_id, supermarket) DO NOTHING;

INSERT INTO recipes (id, slug, title, summary, servings, prep_minutes, cook_minutes, status) VALUES
    ('20000000-0000-0000-0000-000000000021', 'butter-chicken-jar-sauce', 'Butter Chicken (Jar Sauce Shortcut)', 'Fastest 20-minute weeknight butter chicken using a supermarket simmer jar, frozen mixed veg, and jasmine rice.', 4, 5, 15, 'published'),
    ('20000000-0000-0000-0000-000000000022', 'butter-chicken-sachet-base', 'Butter Chicken (Recipe Base Sachet)', 'Midway shortcut using a dry spice sachet with crushed tomatoes and yoghurt, bulked out with frozen mixed veg.', 4, 5, 20, 'published'),
    ('20000000-0000-0000-0000-000000000023', 'butter-chicken-diy-scratch', 'Butter Chicken (DIY From Scratch)', 'Richer homemade butter chicken simmered with garam masala, cumin, ginger, garlic, butter, yoghurt, and mixed veg.', 4, 15, 30, 'published'),
    ('20000000-0000-0000-0000-000000000024', 'korean-beef-bulgogi-jar', 'Korean Beef Bulgogi (Jar Marinade Shortcut)', '17-minute sweet-savoury beef mince bulgogi bowl using a bottled marinade, frozen mixed veg, and jasmine rice.', 4, 5, 12, 'published'),
    ('20000000-0000-0000-0000-000000000025', 'korean-beef-bulgogi-diy', 'Korean Beef Bulgogi (DIY Marinade)', 'Budget-friendly DIY bulgogi marinade with soy sauce, honey, sesame oil, garlic, ginger, and frozen mixed veg.', 4, 10, 15, 'published')
ON CONFLICT (id) DO NOTHING;

INSERT INTO recipe_dietary_tags (recipe_id, tag) VALUES
    ('20000000-0000-0000-0000-000000000021', 'quick_under30_min'),
    ('20000000-0000-0000-0000-000000000021', 'gluten_free'),
    ('20000000-0000-0000-0000-000000000021', 'budget_friendly'),
    ('20000000-0000-0000-0000-000000000022', 'quick_under30_min'),
    ('20000000-0000-0000-0000-000000000022', 'budget_friendly'),
    ('20000000-0000-0000-0000-000000000023', 'gluten_free'),
    ('20000000-0000-0000-0000-000000000024', 'quick_under30_min'),
    ('20000000-0000-0000-0000-000000000024', 'dairy_free'),
    ('20000000-0000-0000-0000-000000000025', 'quick_under30_min'),
    ('20000000-0000-0000-0000-000000000025', 'dairy_free'),
    ('20000000-0000-0000-0000-000000000025', 'budget_friendly')
ON CONFLICT (recipe_id, tag) DO NOTHING;

INSERT INTO recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, note) VALUES
    -- 21: Butter Chicken (Jar Sauce Shortcut)
    ('20000000-0000-0000-0000-000000000021', 1, '10000000-0000-0000-0000-000000000015', 500, 'g', 'diced'),
    ('20000000-0000-0000-0000-000000000021', 2, '10000000-0000-0000-0000-000000000050', 500, 'g', '1 jar'),
    ('20000000-0000-0000-0000-000000000021', 3, '10000000-0000-0000-0000-000000000049', 300, 'g', NULL),
    ('20000000-0000-0000-0000-000000000021', 4, '10000000-0000-0000-0000-000000000031', 300, 'g', NULL),
    -- 22: Butter Chicken (Recipe Base Sachet)
    ('20000000-0000-0000-0000-000000000022', 1, '10000000-0000-0000-0000-000000000015', 500, 'g', 'diced'),
    ('20000000-0000-0000-0000-000000000022', 2, '10000000-0000-0000-0000-000000000051', 1, 'pkt', NULL),
    ('20000000-0000-0000-0000-000000000022', 3, '10000000-0000-0000-0000-000000000036', 1, 'tin', NULL),
    ('20000000-0000-0000-0000-000000000022', 4, '10000000-0000-0000-0000-000000000024', 100, 'g', NULL),
    ('20000000-0000-0000-0000-000000000022', 5, '10000000-0000-0000-0000-000000000049', 300, 'g', NULL),
    ('20000000-0000-0000-0000-000000000022', 6, '10000000-0000-0000-0000-000000000031', 300, 'g', NULL),
    -- 23: Butter Chicken (DIY From Scratch)
    ('20000000-0000-0000-0000-000000000023', 1, '10000000-0000-0000-0000-000000000015', 500, 'g', 'diced'),
    ('20000000-0000-0000-0000-000000000023', 2, '10000000-0000-0000-0000-000000000027', 40, 'g', NULL),
    ('20000000-0000-0000-0000-000000000023', 3, '10000000-0000-0000-0000-000000000001', 150, 'g', 'finely diced'),
    ('20000000-0000-0000-0000-000000000023', 4, '10000000-0000-0000-0000-000000000002', 15, 'g', 'crushed'),
    ('20000000-0000-0000-0000-000000000023', 5, '10000000-0000-0000-0000-000000000013', 15, 'g', 'grated'),
    ('20000000-0000-0000-0000-000000000023', 6, '10000000-0000-0000-0000-000000000053', 2, 'tsp', NULL),
    ('20000000-0000-0000-0000-000000000023', 7, '10000000-0000-0000-0000-000000000043', 1, 'tsp', NULL),
    ('20000000-0000-0000-0000-000000000023', 8, '10000000-0000-0000-0000-000000000036', 1, 'tin', NULL),
    ('20000000-0000-0000-0000-000000000023', 9, '10000000-0000-0000-0000-000000000024', 120, 'g', NULL),
    ('20000000-0000-0000-0000-000000000023', 10, '10000000-0000-0000-0000-000000000049', 300, 'g', NULL),
    ('20000000-0000-0000-0000-000000000023', 11, '10000000-0000-0000-0000-000000000031', 300, 'g', NULL),
    -- 24: Korean Beef Bulgogi (Jar Marinade Shortcut)
    ('20000000-0000-0000-0000-000000000024', 1, '10000000-0000-0000-0000-000000000016', 500, 'g', NULL),
    ('20000000-0000-0000-0000-000000000024', 2, '10000000-0000-0000-0000-000000000052', 140, 'g', 'half jar'),
    ('20000000-0000-0000-0000-000000000024', 3, '10000000-0000-0000-0000-000000000049', 300, 'g', NULL),
    ('20000000-0000-0000-0000-000000000024', 4, '10000000-0000-0000-0000-000000000031', 300, 'g', NULL),
    -- 25: Korean Beef Bulgogi (DIY Marinade)
    ('20000000-0000-0000-0000-000000000025', 1, '10000000-0000-0000-0000-000000000016', 500, 'g', NULL),
    ('20000000-0000-0000-0000-000000000025', 2, '10000000-0000-0000-0000-000000000041', 45, 'ml', NULL),
    ('20000000-0000-0000-0000-000000000025', 3, '10000000-0000-0000-0000-000000000042', 25, 'g', NULL),
    ('20000000-0000-0000-0000-000000000025', 4, '10000000-0000-0000-0000-000000000054', 15, 'ml', NULL),
    ('20000000-0000-0000-0000-000000000025', 5, '10000000-0000-0000-0000-000000000002', 15, 'g', 'crushed'),
    ('20000000-0000-0000-0000-000000000025', 6, '10000000-0000-0000-0000-000000000013', 15, 'g', 'grated'),
    ('20000000-0000-0000-0000-000000000025', 7, '10000000-0000-0000-0000-000000000001', 150, 'g', 'sliced'),
    ('20000000-0000-0000-0000-000000000025', 8, '10000000-0000-0000-0000-000000000049', 300, 'g', NULL),
    ('20000000-0000-0000-0000-000000000025', 9, '10000000-0000-0000-0000-000000000031', 300, 'g', NULL)
ON CONFLICT (recipe_id, position) DO NOTHING;

INSERT INTO recipe_steps (recipe_id, position, instruction) VALUES
    ('20000000-0000-0000-0000-000000000021', 1, 'Sear diced chicken thigh in a hot pan for 5 minutes until lightly browned.'),
    ('20000000-0000-0000-0000-000000000021', 2, 'Pour in butter chicken simmer sauce jar and frozen mixed vegetables; simmer 10 minutes and serve over steamed jasmine rice.'),
    ('20000000-0000-0000-0000-000000000022', 1, 'Brown chicken thigh pieces, then stir in the recipe base sachet, crushed tomatoes, and frozen mixed vegetables.'),
    ('20000000-0000-0000-0000-000000000022', 2, 'Simmer 15 minutes until thickened, swirl through Greek yoghurt off the heat, and serve over jasmine rice.'),
    ('20000000-0000-0000-0000-000000000023', 1, 'Melt butter and saute diced onion, garlic, ginger, garam masala, and cumin until fragrant.'),
    ('20000000-0000-0000-0000-000000000023', 2, 'Add chicken thighs, crushed tomatoes, and frozen mixed vegetables; simmer 20 minutes, stir in yoghurt, and serve with jasmine rice.'),
    ('20000000-0000-0000-0000-000000000024', 1, 'Brown beef mince in a hot wok for 5 minutes, then pour in the bulgogi marinade jar and frozen mixed vegetables.'),
    ('20000000-0000-0000-0000-000000000024', 2, 'Stir-fry 5 minutes until glossy and caramelised; serve hot over steamed jasmine rice.'),
    ('20000000-0000-0000-0000-000000000025', 1, 'Whisk soy sauce, honey, sesame oil, crushed garlic, and grated ginger into a quick DIY bulgogi sauce.'),
    ('20000000-0000-0000-0000-000000000025', 2, 'Brown beef mince and sliced onion, toss in frozen mixed vegetables and DIY sauce, cook 5 minutes until glazed, and serve with jasmine rice.')
ON CONFLICT (recipe_id, position) DO NOTHING;
