use async_trait::async_trait;
use axum::body::Body;
use axum::http::{Request, StatusCode};
use recipe_oz_adapter_http::{AppState, build_router};
use recipe_oz_application::{
    AppError, IngredientCatalogRepository, IngredientFilter, ReadinessCheck, RecipeFilter,
    RecipeRepository, RecipeService,
};
use recipe_oz_domain::{
    Aisle, DietaryTag, Ingredient, IngredientId, Measure, MoneyAud, Recipe, RecipeId, RecipeStatus,
    Slug, StoreListing, Supermarket, Unit,
};
use serde_json::{Value, json};
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::RwLock;
use tower::ServiceExt;

struct FakeRecipeRepo(RwLock<HashMap<RecipeId, Recipe>>);

#[async_trait]
impl RecipeRepository for FakeRecipeRepo {
    async fn list(&self, filter: &RecipeFilter) -> Result<Vec<Recipe>, AppError> {
        let guard = self.0.read().await;
        Ok(guard
            .values()
            .filter(|r| filter.include_drafts || r.status == RecipeStatus::Published)
            .cloned()
            .collect())
    }

    async fn get_by_slug(&self, slug: &Slug) -> Result<Option<Recipe>, AppError> {
        Ok(self
            .0
            .read()
            .await
            .values()
            .find(|r| &r.slug == slug)
            .cloned())
    }

    async fn get_by_id(&self, id: RecipeId) -> Result<Option<Recipe>, AppError> {
        Ok(self.0.read().await.get(&id).cloned())
    }

    async fn get_many_by_ids(
        &self,
        ids: &[RecipeId],
    ) -> Result<HashMap<RecipeId, Recipe>, AppError> {
        let guard = self.0.read().await;
        Ok(ids
            .iter()
            .filter_map(|id| guard.get(id).map(|r| (*id, r.clone())))
            .collect())
    }

    async fn save(&self, recipe: &Recipe) -> Result<(), AppError> {
        self.0.write().await.insert(recipe.id, recipe.clone());
        Ok(())
    }
}

struct FakeIngredientRepo(HashMap<IngredientId, Ingredient>);

#[async_trait]
impl IngredientCatalogRepository for FakeIngredientRepo {
    async fn search(&self, _filter: &IngredientFilter) -> Result<Vec<Ingredient>, AppError> {
        Ok(self.0.values().cloned().collect())
    }

    async fn get_all_map(&self) -> Result<HashMap<IngredientId, Ingredient>, AppError> {
        Ok(self.0.clone())
    }

    async fn get_many_map(
        &self,
        ids: &[IngredientId],
    ) -> Result<HashMap<IngredientId, Ingredient>, AppError> {
        Ok(ids
            .iter()
            .filter_map(|id| self.0.get(id).map(|i| (*id, i.clone())))
            .collect())
    }
}

struct HealthyReadiness;

#[async_trait]
impl ReadinessCheck for HealthyReadiness {
    async fn check(&self) -> Result<(), AppError> {
        Ok(())
    }
}

fn test_app() -> (axum::Router, IngredientId) {
    let onion_id = IngredientId::new();
    let mut catalog = HashMap::new();
    catalog.insert(
        onion_id,
        Ingredient {
            id: onion_id,
            name: "Brown Onion".to_string(),
            default_aisle: Aisle::Produce,
            dietary_flags: vec![DietaryTag::Vegan],
            listings: vec![StoreListing {
                supermarket: Supermarket::Coles,
                pack_measure: Measure::new(1.0, Unit::Kg).unwrap(),
                price_aud: MoneyAud::from_cents(250).unwrap(),
                is_staple: true,
            }],
        },
    );
    let service = Arc::new(RecipeService::new(
        Arc::new(FakeRecipeRepo(RwLock::new(HashMap::new()))),
        Arc::new(FakeIngredientRepo(catalog)),
    ));
    let router = build_router(AppState {
        service,
        readiness: Arc::new(HealthyReadiness),
    });
    (router, onion_id)
}

#[tokio::test]
async fn healthz_readyz_and_recipe_lifecycle_work_over_http() {
    let (app, onion_id) = test_app();

    let health = app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/healthz")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(health.status(), StatusCode::OK);

    let ready = app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/readyz")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(ready.status(), StatusCode::OK);

    let not_found = app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/api/v1/recipes/does-not-exist")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(not_found.status(), StatusCode::NOT_FOUND);

    // Create draft recipe
    let create_body = json!({
        "title": "Coles Onion Tart",
        "summary": "Simple savoury tart",
        "servings": 4,
        "prep_minutes": 15,
        "cook_minutes": 25,
        "dietary_tags": ["vegetarian"],
        "ingredients": [{
            "ingredient_id": onion_id.0,
            "quantity": 500.0,
            "unit": "g",
            "note": "sliced"
        }],
        "steps": [{
            "position": 1,
            "instruction": "Bake until golden."
        }]
    });

    let created = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/v1/recipes")
                .header("content-type", "application/json")
                .body(Body::from(create_body.to_string()))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(created.status(), StatusCode::CREATED);

    let created_bytes = axum::body::to_bytes(created.into_body(), usize::MAX)
        .await
        .unwrap();
    let created_json: Value = serde_json::from_slice(&created_bytes).unwrap();
    let recipe_id = created_json["id"].as_str().unwrap();

    // Publish recipe
    let published = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri(format!("/api/v1/recipes/{recipe_id}/publish"))
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(published.status(), StatusCode::OK);

    // Fetch by slug
    let fetched = app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/api/v1/recipes/coles-onion-tart")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(fetched.status(), StatusCode::OK);

    // Build shopping list
    let list_res = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/v1/shopping-list/build")
                .header("content-type", "application/json")
                .body(Body::from(
                    json!({
                        "selections": [{ "recipe_id": recipe_id, "servings": 4 }],
                        "preferred_supermarket": "coles"
                    })
                    .to_string(),
                ))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(list_res.status(), StatusCode::OK);
    let list_bytes = axum::body::to_bytes(list_res.into_body(), usize::MAX)
        .await
        .unwrap();
    let list_json: Value = serde_json::from_slice(&list_bytes).unwrap();
    assert_eq!(list_json["estimated_total_aud"], 250);
}
