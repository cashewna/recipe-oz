use recipe_oz_domain::{
    Aisle, DietaryTag, IngredientId, Measure, RecipeId, RecipeIngredient, RecipeSelection,
    RecipeStep, Supermarket, Unit,
};
use serde::Deserialize;
use std::collections::HashSet;
use uuid::Uuid;

#[derive(Debug, Deserialize)]
pub struct ListRecipesQuery {
    pub q: Option<String>,
    pub supermarket: Option<Supermarket>,
    pub diet: Option<DietaryTag>,
    pub max_prep_mins: Option<u16>,
    #[serde(default)]
    pub include_drafts: bool,
}

#[derive(Debug, Deserialize)]
pub struct SearchIngredientsQuery {
    pub q: Option<String>,
    pub aisle: Option<Aisle>,
    pub supermarket: Option<Supermarket>,
}

#[derive(Debug, Deserialize)]
pub struct RecipeIngredientDto {
    pub ingredient_id: Uuid,
    pub quantity: f64,
    pub unit: Unit,
    pub note: Option<String>,
}

impl TryFrom<RecipeIngredientDto> for RecipeIngredient {
    type Error = recipe_oz_domain::DomainError;

    fn try_from(dto: RecipeIngredientDto) -> Result<Self, Self::Error> {
        Ok(RecipeIngredient {
            ingredient_id: IngredientId(dto.ingredient_id),
            measure: Measure::new(dto.quantity, dto.unit)?,
            note: dto.note,
        })
    }
}

#[derive(Debug, Deserialize)]
pub struct CreateRecipeRequest {
    pub title: String,
    pub summary: String,
    pub servings: u16,
    pub prep_minutes: u16,
    pub cook_minutes: u16,
    #[serde(default)]
    pub dietary_tags: Vec<DietaryTag>,
    #[serde(default)]
    pub ingredients: Vec<RecipeIngredientDto>,
    #[serde(default)]
    pub steps: Vec<RecipeStep>,
}

#[derive(Debug, Deserialize, Default)]
pub struct UpdateRecipeRequest {
    pub title: Option<String>,
    pub summary: Option<String>,
    pub servings: Option<u16>,
    pub prep_minutes: Option<u16>,
    pub cook_minutes: Option<u16>,
    pub dietary_tags: Option<Vec<DietaryTag>>,
    pub ingredients: Option<Vec<RecipeIngredientDto>>,
    pub steps: Option<Vec<RecipeStep>>,
}

#[derive(Debug, Deserialize)]
pub struct PantryMatchRequest {
    pub owned_ingredient_ids: HashSet<Uuid>,
    pub preferred_supermarket: Option<Supermarket>,
}

#[derive(Debug, Deserialize)]
pub struct ShoppingListSelectionDto {
    pub recipe_id: Uuid,
    pub servings: u16,
}

impl From<ShoppingListSelectionDto> for RecipeSelection {
    fn from(dto: ShoppingListSelectionDto) -> Self {
        Self {
            recipe_id: RecipeId(dto.recipe_id),
            servings: dto.servings,
        }
    }
}

#[derive(Debug, Deserialize)]
pub struct BuildShoppingListRequest {
    pub selections: Vec<ShoppingListSelectionDto>,
    pub preferred_supermarket: Option<Supermarket>,
}
