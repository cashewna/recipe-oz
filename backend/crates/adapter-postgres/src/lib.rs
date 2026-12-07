pub mod ingredient_repo;
pub mod mapping;
pub mod recipe_repo;

pub use ingredient_repo::PgIngredientRepository;
pub use recipe_repo::{PgReadinessCheck, PgRecipeRepository};

use sqlx::PgPool;

pub async fn run_migrations(pool: &PgPool) -> Result<(), sqlx::migrate::MigrateError> {
    sqlx::migrate!("./migrations").run(pool).await
}
