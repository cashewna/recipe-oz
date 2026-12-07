CREATE TABLE IF NOT EXISTS ingredients (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    default_aisle TEXT NOT NULL,
    dietary_flags TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS store_listings (
    ingredient_id UUID NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
    supermarket TEXT NOT NULL,
    pack_quantity DOUBLE PRECISION NOT NULL CHECK (pack_quantity > 0),
    pack_unit TEXT NOT NULL,
    price_cents BIGINT NOT NULL CHECK (price_cents >= 0),
    is_staple BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (ingredient_id, supermarket)
);

CREATE INDEX IF NOT EXISTS idx_store_listings_supermarket
    ON store_listings (supermarket, ingredient_id);

CREATE TABLE IF NOT EXISTS recipes (
    id UUID PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    servings SMALLINT NOT NULL CHECK (servings > 0),
    prep_minutes SMALLINT NOT NULL CHECK (prep_minutes >= 0),
    cook_minutes SMALLINT NOT NULL CHECK (cook_minutes >= 0),
    status TEXT NOT NULL,
    author_id UUID NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_recipes_fts
    ON recipes USING GIN (to_tsvector('english', title || ' ' || summary));

CREATE INDEX IF NOT EXISTS idx_recipes_status
    ON recipes (status, prep_minutes);

CREATE TABLE IF NOT EXISTS recipe_dietary_tags (
    recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    tag TEXT NOT NULL,
    PRIMARY KEY (recipe_id, tag)
);

CREATE TABLE IF NOT EXISTS recipe_ingredients (
    recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    position SMALLINT NOT NULL,
    ingredient_id UUID NOT NULL REFERENCES ingredients(id),
    quantity DOUBLE PRECISION NOT NULL CHECK (quantity > 0),
    unit TEXT NOT NULL,
    note TEXT NULL,
    PRIMARY KEY (recipe_id, position)
);

CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_ing
    ON recipe_ingredients (ingredient_id);

CREATE TABLE IF NOT EXISTS recipe_steps (
    recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    position SMALLINT NOT NULL,
    instruction TEXT NOT NULL,
    PRIMARY KEY (recipe_id, position)
);
