use crate::error::AppError;
use async_trait::async_trait;
use recipe_oz_domain::{
    Aisle, DietaryTag, Ingredient, IngredientId, Recipe, RecipeId, Slug, Supermarket,
};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct RecipeFilter {
    pub query: Option<String>,
    pub supermarket: Option<Supermarket>,
    pub dietary_tag: Option<DietaryTag>,
    pub max_prep_minutes: Option<u16>,
    pub include_drafts: bool,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct IngredientFilter {
    pub query: Option<String>,
    pub aisle: Option<Aisle>,
    pub supermarket: Option<Supermarket>,
}

#[async_trait]
pub trait RecipeRepository: Send + Sync {
    async fn list(&self, filter: &RecipeFilter) -> Result<Vec<Recipe>, AppError>;
    async fn get_by_slug(&self, slug: &Slug) -> Result<Option<Recipe>, AppError>;
    async fn get_by_id(&self, id: RecipeId) -> Result<Option<Recipe>, AppError>;
    async fn get_many_by_ids(
        &self,
        ids: &[RecipeId],
    ) -> Result<HashMap<RecipeId, Recipe>, AppError>;
    async fn save(&self, recipe: &Recipe) -> Result<(), AppError>;
}

#[async_trait]
pub trait IngredientCatalogRepository: Send + Sync {
    async fn search(&self, filter: &IngredientFilter) -> Result<Vec<Ingredient>, AppError>;
    async fn get_all_map(&self) -> Result<HashMap<IngredientId, Ingredient>, AppError>;
    async fn get_many_map(
        &self,
        ids: &[IngredientId],
    ) -> Result<HashMap<IngredientId, Ingredient>, AppError>;
}

#[async_trait]
pub trait ReadinessCheck: Send + Sync {
    async fn check(&self) -> Result<(), AppError>;
}
