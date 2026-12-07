pub mod dto;
pub mod error;

use crate::dto::{
    BuildShoppingListRequest, CreateRecipeRequest, ListRecipesQuery, PantryMatchRequest,
    SearchIngredientsQuery, UpdateRecipeRequest,
};
use crate::error::HttpError;
use axum::extract::{Path, Query, State};
use axum::http::StatusCode;
use axum::routing::{get, post};
use axum::{Json, Router};
use recipe_oz_application::{
    CreateRecipeInput, IngredientFilter, ReadinessCheck, RecipeFilter, RecipeService,
    UpdateRecipeInput,
};
use recipe_oz_domain::{AuthorContext, IngredientId, RecipeId, RecipeIngredient};
use serde_json::{Value, json};
use std::collections::HashSet;
use std::sync::Arc;
use tower_http::cors::CorsLayer;
use tower_http::trace::TraceLayer;
use uuid::Uuid;

#[derive(Clone)]
pub struct AppState {
    pub service: Arc<RecipeService>,
    pub readiness: Arc<dyn ReadinessCheck>,
}

pub fn build_router(state: AppState) -> Router {
    Router::new()
        .route("/healthz", get(healthz))
        .route("/readyz", get(readyz))
        .route("/api/v1/recipes", get(list_recipes).post(create_recipe))
        .route(
            "/api/v1/recipes/{key}",
            get(get_recipe_by_slug).patch(update_recipe),
        )
        .route("/api/v1/recipes/{id}/publish", post(publish_recipe))
        .route("/api/v1/ingredients", get(search_ingredients))
        .route("/api/v1/pantry/match", post(match_pantry))
        .route("/api/v1/shopping-list/build", post(build_shopping_list))
        .with_state(state)
        .layer(CorsLayer::permissive())
        .layer(TraceLayer::new_for_http())
}

async fn healthz() -> Json<Value> {
    Json(json!({ "status": "ok" }))
}

async fn readyz(State(state): State<AppState>) -> Result<Json<Value>, (StatusCode, Json<Value>)> {
    match state.readiness.check().await {
        Ok(()) => Ok(Json(json!({ "status": "ready" }))),
        Err(err) => Err((
            StatusCode::SERVICE_UNAVAILABLE,
            Json(json!({ "error": "not_ready", "message": err.to_string() })),
        )),
    }
}

async fn list_recipes(
    State(state): State<AppState>,
    Query(q): Query<ListRecipesQuery>,
) -> Result<Json<Value>, HttpError> {
    let recipes = state
        .service
        .list_recipes(RecipeFilter {
            query: q.q,
            supermarket: q.supermarket,
            dietary_tag: q.diet,
            max_prep_minutes: q.max_prep_mins,
            include_drafts: q.include_drafts,
        })
        .await?;
    Ok(Json(serde_json::to_value(recipes).unwrap_or(Value::Null)))
}

async fn get_recipe_by_slug(
    State(state): State<AppState>,
    Path(slug): Path<String>,
) -> Result<Json<Value>, HttpError> {
    let recipe = state.service.get_recipe_by_slug(&slug).await?;
    Ok(Json(serde_json::to_value(recipe).unwrap_or(Value::Null)))
}

async fn create_recipe(
    State(state): State<AppState>,
    Json(req): Json<CreateRecipeRequest>,
) -> Result<(StatusCode, Json<Value>), HttpError> {
    let ingredients = req
        .ingredients
        .into_iter()
        .map(RecipeIngredient::try_from)
        .collect::<Result<Vec<_>, _>>()?;

    let recipe = state
        .service
        .create_recipe(CreateRecipeInput {
            title: req.title,
            summary: req.summary,
            servings: req.servings,
            prep_minutes: req.prep_minutes,
            cook_minutes: req.cook_minutes,
            dietary_tags: req.dietary_tags,
            ingredients,
            steps: req.steps,
            author: AuthorContext::Anonymous,
        })
        .await?;

    Ok((
        StatusCode::CREATED,
        Json(serde_json::to_value(recipe).unwrap_or(Value::Null)),
    ))
}

async fn update_recipe(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(req): Json<UpdateRecipeRequest>,
) -> Result<Json<Value>, HttpError> {
    let ingredients = match req.ingredients {
        Some(list) => Some(
            list.into_iter()
                .map(RecipeIngredient::try_from)
                .collect::<Result<Vec<_>, _>>()?,
        ),
        None => None,
    };

    let recipe = state
        .service
        .update_recipe(
            RecipeId(id),
            UpdateRecipeInput {
                title: req.title,
                summary: req.summary,
                servings: req.servings,
                prep_minutes: req.prep_minutes,
                cook_minutes: req.cook_minutes,
                dietary_tags: req.dietary_tags,
                ingredients,
                steps: req.steps,
            },
        )
        .await?;

    Ok(Json(serde_json::to_value(recipe).unwrap_or(Value::Null)))
}

async fn publish_recipe(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<Json<Value>, HttpError> {
    let recipe = state.service.publish_recipe(RecipeId(id)).await?;
    Ok(Json(serde_json::to_value(recipe).unwrap_or(Value::Null)))
}

async fn search_ingredients(
    State(state): State<AppState>,
    Query(q): Query<SearchIngredientsQuery>,
) -> Result<Json<Value>, HttpError> {
    let items = state
        .service
        .search_ingredients(IngredientFilter {
            query: q.q,
            aisle: q.aisle,
            supermarket: q.supermarket,
        })
        .await?;
    Ok(Json(serde_json::to_value(items).unwrap_or(Value::Null)))
}

async fn match_pantry(
    State(state): State<AppState>,
    Json(req): Json<PantryMatchRequest>,
) -> Result<Json<Value>, HttpError> {
    let owned: HashSet<IngredientId> = req
        .owned_ingredient_ids
        .into_iter()
        .map(IngredientId)
        .collect();
    let matches = state
        .service
        .match_pantry(owned, req.preferred_supermarket)
        .await?;
    Ok(Json(serde_json::to_value(matches).unwrap_or(Value::Null)))
}

async fn build_shopping_list(
    State(state): State<AppState>,
    Json(req): Json<BuildShoppingListRequest>,
) -> Result<Json<Value>, HttpError> {
    let selections = req.selections.into_iter().map(Into::into).collect();
    let list = state
        .service
        .build_shopping_list(selections, req.preferred_supermarket)
        .await?;
    Ok(Json(serde_json::to_value(list).unwrap_or(Value::Null)))
}
