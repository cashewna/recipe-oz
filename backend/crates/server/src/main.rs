use recipe_oz_adapter_http::{AppState, build_router};
use recipe_oz_adapter_postgres::{
    PgIngredientRepository, PgReadinessCheck, PgRecipeRepository, run_migrations,
};
use recipe_oz_application::RecipeService;
use sqlx::postgres::PgPoolOptions;
use std::env;
use std::sync::Arc;
use tokio::net::TcpListener;
use tokio::signal;
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info")),
        )
        .init();

    let database_url = env::var("DATABASE_URL")
        .unwrap_or_else(|_| "postgres://postgres:postgres@127.0.0.1:5432/recipe_oz".to_string());
    let bind_addr = env::var("BIND_ADDR").unwrap_or_else(|_| "0.0.0.0:3000".to_string());
    let should_migrate = env::var("RUN_MIGRATIONS")
        .map(|v| v != "false" && v != "0")
        .unwrap_or(true);

    let pool = PgPoolOptions::new()
        .max_connections(10)
        .connect(&database_url)
        .await?;

    if should_migrate {
        tracing::info!("Running database migrations");
        run_migrations(&pool).await?;
    }

    let recipe_repo = Arc::new(PgRecipeRepository::new(pool.clone()));
    let ingredient_repo = Arc::new(PgIngredientRepository::new(pool.clone()));
    let readiness = Arc::new(PgReadinessCheck::new(pool));
    let service = Arc::new(RecipeService::new(recipe_repo, ingredient_repo));

    let app = build_router(AppState { service, readiness });

    let listener = TcpListener::bind(&bind_addr).await?;
    tracing::info!(%bind_addr, "recipe-oz-server listening");

    axum::serve(listener, app)
        .with_graceful_shutdown(shutdown_signal())
        .await?;

    Ok(())
}

async fn shutdown_signal() {
    let ctrl_c = async {
        let _ = signal::ctrl_c().await;
    };

    #[cfg(unix)]
    let terminate = async {
        if let Ok(mut sig) = signal::unix::signal(signal::unix::SignalKind::terminate()) {
            sig.recv().await;
        }
    };

    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tokio::select! {
        () = ctrl_c => {},
        () = terminate => {},
    }
    tracing::info!("Shutdown signal received");
}
