# ADR 0002: CloudNativePG (CNPG) & PostgreSQL Strategy

## Status
Accepted

## Context
The application targets PostgreSQL in Kubernetes using CloudNativePG (CNPG) while requiring fast, reproducible local TDD without maintaining fragile mocks of Postgres SQL behaviour.

## Decision
- Target **PostgreSQL 19** (`ghcr.io/cloudnative-pg/postgresql:19.0-system-trixie`) via CNPG `Cluster` (`postgresql.cnpg.io/v1`) and a PgBouncer `Pooler` in transaction mode for production Kubernetes deployments.
- Manage schema and Australian supermarket seed data via `sqlx` migrations in `crates/adapter-postgres/migrations/`.
- Use runtime-checked `sqlx::query` / `sqlx::query_as` paired with `testcontainers` (`postgres:18-alpine`) integration tests so every SQL query and migration is verified against a real Postgres 18 instance without needing an offline `.sqlx/` macro cache during compilation.

## Consequences
- CI and local `cargo test` require Docker/Podman for `adapter-postgres` integration tests, while `domain` and `application` tests run without containers.
- Production pods connect directly via the CNPG-managed `recipe-oz-db-app` Secret.
