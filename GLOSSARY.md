# Recipe Oz — Ubiquitous Language Glossary

All terms below are canonical across the Rust domain, SQL schema, HTTP API payloads, and SolidJS UI.

## Core Retail & Measurement Terms

- **Supermarket**: One of the three major Australian supermarket chains supported in v1:
  - `Coles`
  - `Woolworths`
  - `Aldi`
- **Aisle**: Standardized supermarket section used to group shopping list items in a realistic store-walk order:
  - `Produce`
  - `MeatSeafood`
  - `DairyEggs`
  - `Bakery`
  - `Pantry`
  - `TinnedJarred`
  - `SpicesCondiments`
  - `Frozen`
  - `FridgeDeli`
  - `Other`
- **Unit**: Australian metric and kitchen measurement units:
  - Mass: `g`, `kg`
  - Volume: `ml`, `L`
  - Kitchen spoon/cup: `tsp`, `tbsp`, `cup`
  - Count/pack: `each`, `bunch`, `tin`, `pkt`
- **Measure**: A positive, finite quantity paired with a `Unit` (e.g., `200 g`, `1 tin`, `2 tbsp`). Supports serving-size scaling and compatible-unit conversion (`g` ↔ `kg`, `ml` ↔ `L`).
- **MoneyAud**: An amount of Australian Dollars stored as integer cents (`i64`, e.g. `450` = `$4.50`) to prevent floating-point rounding drift.

## Catalog & Recipe Aggregates

- **Ingredient**: A canonical Australian cooking ingredient (e.g., *Brown Onion*, *Chicken Thigh Fillets*, *Crushed Tomatoes 400g*) with a default `Aisle` and `DietaryTag` flags. Identified by `IngredientId` (`Uuid`).
- **StoreListing**: Availability and indicative pricing of an `Ingredient` at a specific `Supermarket`, including typical AU pack `Measure`, indicative `MoneyAud`, and `is_staple` flag.
- **DietaryTag**: Filterable dietary and convenience classification:
  - `Vegetarian`, `Vegan`, `GlutenFree`, `DairyFree`, `NutFree`, `QuickUnder30Min`, `BudgetFriendly`
- **Recipe**: Aggregate root identified by `RecipeId` (`Uuid`) and URL-safe `Slug`, containing:
  - `Title`, `Summary`, `Servings` (`>= 1`), `PrepMinutes`, `CookMinutes`
  - `RecipeStatus`: `Draft` | `Published` (only `Published` recipes appear in public browse and pantry matching; publishing requires at least 1 ingredient and 1 step)
  - `DietaryTags`, ordered `RecipeStep`s, and `RecipeIngredient`s (each referencing an `IngredientId`, `Measure`, and optional preparation `note`).

## Domain Services & Projections

- **Pantry**: A user's set of currently owned `IngredientId`s.
- **PantryMatch**: Domain projection scoring a `Published` `Recipe` against a `Pantry`:
  - `matched_count`, `missing_ingredients`, `coverage_percent` (0–100)
  - `one_stop_supermarkets`: supermarkets that stock every missing ingredient so the cook can buy everything in one trip.
- **ShoppingList** & **ShoppingListItem**: Domain projection aggregating scaled `RecipeIngredient`s across selected `(RecipeId, target_servings)` pairs, consolidating identical ingredients with compatible units, grouping by `Aisle`, selecting the best `StoreListing` (honouring `preferred_supermarket` if stocked, else cheapest), estimating pack count, and summing `estimated_total: MoneyAud`.

## Actor Context

- **AuthorContext**: Value object representing the actor performing mutations (`Anonymous` in v1; `Authenticated(UserId)` reserved for v2).
