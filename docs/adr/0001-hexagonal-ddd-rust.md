# ADR 0001: Hexagonal Architecture & DDD in Rust

## Status
Accepted

## Context
Recipe Oz has non-trivial domain rules around Australian metric measurement scaling, unit consolidation, supermarket availability, pantry coverage ranking, and shopping list pack-cost estimation. Mixing SQLx queries or Axum HTTP extractors into this logic makes it hard to test and couples business rules to infrastructure.

## Decision
Structure `backend/` as a Cargo workspace with strict unidirectional dependencies:
- `recipe-oz-domain`: Pure Rust (`serde`, `thiserror`, `uuid` only). Zero I/O, zero `tokio`, zero `sqlx`, zero `axum`. Contains all value objects, `Recipe` aggregate invariants, `PantryMatcher`, and `ShoppingListBuilder`.
- `recipe-oz-application`: Defines outbound port traits (`RecipeRepository`, `IngredientCatalogRepository`, `ReadinessCheck`) and application use cases (`RecipeService`), unit-tested with in-memory fakes.
- `recipe-oz-adapter-postgres`: Implements repository ports using `sqlx` 0.8 (`query` / `query_as` verified against real PostgreSQL 18 via `testcontainers`).
- `recipe-oz-adapter-http`: Implements inbound HTTP REST adapter using `axum` 0.8.9, mapping domain/app errors to JSON HTTP responses.
- `recipe-oz-server`: Binary wiring config, migrations, adapters, and graceful shutdown.

## Consequences
- Domain and application logic can be unit-tested in milliseconds without Docker or a running database.
- Swapping storage or adding a CLI/worker inbound adapter requires zero changes to `domain` or `application`.
