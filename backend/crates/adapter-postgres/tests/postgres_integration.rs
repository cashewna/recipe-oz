use recipe_oz_adapter_postgres::{
    PgIngredientRepository, PgReadinessCheck, PgRecipeRepository, run_migrations,
};
use recipe_oz_application::{
    CreateRecipeInput, IngredientCatalogRepository, IngredientFilter, ReadinessCheck, RecipeFilter,
    RecipeService,
};
use recipe_oz_domain::{
    Aisle, AuthorContext, DietaryTag, Measure, RecipeIngredient, RecipeStatus, RecipeStep,
    Supermarket, Unit,
};
use sqlx::postgres::PgPoolOptions;
use std::sync::Arc;
use testcontainers::ImageExt;
use testcontainers::runners::AsyncRunner;
use testcontainers_modules::postgres::Postgres;

#[tokio::test]
async fn migrations_seed_and_repository_roundtrip_work_against_postgres_18() {
    let container = Postgres::default()
        .with_tag("18-alpine")
        .start()
        .await
        .expect("start postgres 18 container");

    let port = container
        .get_host_port_ipv4(5432)
        .await
        .expect("get postgres port");
    let url = format!("postgres://postgres:postgres@127.0.0.1:{port}/postgres");

    let pool = PgPoolOptions::new()
        .max_connections(5)
        .connect(&url)
        .await
        .expect("connect to postgres");

    run_migrations(&pool).await.expect("run migrations");

    let readiness = PgReadinessCheck::new(pool.clone());
    readiness.check().await.expect("readiness check passes");

    let ingredient_repo = Arc::new(PgIngredientRepository::new(pool.clone()));
    let recipe_repo = Arc::new(PgRecipeRepository::new(pool.clone()));
    let svc = RecipeService::new(recipe_repo.clone(), ingredient_repo.clone());

    // 1. Seeded AU ingredients
    let all_ingredients = ingredient_repo
        .search(&IngredientFilter::default())
        .await
        .unwrap();
    assert!(all_ingredients.len() >= 45);

    let produce = ingredient_repo
        .search(&IngredientFilter {
            aisle: Some(Aisle::Produce),
            ..Default::default()
        })
        .await
        .unwrap();
    assert!(!produce.is_empty());

    // 2. Seeded recipes + supermarket filter (Miso & Pesto are Coles/Woolworths-only, not Aldi)
    let all_recipes = svc.list_recipes(RecipeFilter::default()).await.unwrap();
    assert_eq!(all_recipes.len(), 20);

    let aldi_recipes = svc
        .list_recipes(RecipeFilter {
            supermarket: Some(Supermarket::Aldi),
            ..Default::default()
        })
        .await
        .unwrap();
    assert!(aldi_recipes.len() < all_recipes.len());
    assert!(
        aldi_recipes
            .iter()
            .all(|r| r.slug.as_str() != "miso-glazed-tofu-stir-fry")
    );

    let vegan_recipes = svc
        .list_recipes(RecipeFilter {
            dietary_tag: Some(DietaryTag::Vegan),
            ..Default::default()
        })
        .await
        .unwrap();
    assert!(vegan_recipes.len() >= 2);

    // 3. Create -> Update -> Publish roundtrip
    let onion = all_ingredients
        .iter()
        .find(|i| i.name == "Brown Onion")
        .unwrap();

    let draft = svc
        .create_recipe(CreateRecipeInput {
            title: "Aussie BBQ Onion Snags".to_string(),
            summary: "Classic Bunnings-inspired snags".to_string(),
            servings: 4,
            prep_minutes: 5,
            cook_minutes: 15,
            dietary_tags: vec![DietaryTag::BudgetFriendly],
            ingredients: vec![RecipeIngredient {
                ingredient_id: onion.id,
                measure: Measure::new(300.0, Unit::G).unwrap(),
                note: Some("sliced".to_string()),
            }],
            steps: vec![RecipeStep {
                position: 1,
                instruction: "Grill onions until golden.".to_string(),
            }],
            author: AuthorContext::Anonymous,
        })
        .await
        .unwrap();
    assert_eq!(draft.status, RecipeStatus::Draft);

    let published = svc.publish_recipe(draft.id).await.unwrap();
    assert_eq!(published.status, RecipeStatus::Published);

    let fetched = svc
        .get_recipe_by_slug("aussie-bbq-onion-snags")
        .await
        .unwrap();
    assert_eq!(fetched.id, published.id);
    assert_eq!(fetched.ingredients.len(), 1);
    assert_eq!(fetched.steps.len(), 1);
}
