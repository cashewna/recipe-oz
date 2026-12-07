use crate::error::AppError;
use crate::ports::{IngredientCatalogRepository, IngredientFilter, RecipeFilter, RecipeRepository};
use recipe_oz_domain::{
    AuthorContext, DietaryTag, Ingredient, IngredientId, PantryMatch, PantryMatcher, Recipe,
    RecipeId, RecipeIngredient, RecipeSelection, RecipeStep, ShoppingList, ShoppingListBuilder,
    Slug, Supermarket,
};
use serde::{Deserialize, Serialize};
use std::collections::HashSet;
use std::sync::Arc;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CreateRecipeInput {
    pub title: String,
    pub summary: String,
    pub servings: u16,
    pub prep_minutes: u16,
    pub cook_minutes: u16,
    pub dietary_tags: Vec<DietaryTag>,
    pub ingredients: Vec<RecipeIngredient>,
    pub steps: Vec<RecipeStep>,
    pub author: AuthorContext,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct UpdateRecipeInput {
    pub title: Option<String>,
    pub summary: Option<String>,
    pub servings: Option<u16>,
    pub prep_minutes: Option<u16>,
    pub cook_minutes: Option<u16>,
    pub dietary_tags: Option<Vec<DietaryTag>>,
    pub ingredients: Option<Vec<RecipeIngredient>>,
    pub steps: Option<Vec<RecipeStep>>,
}

pub struct RecipeService {
    recipes: Arc<dyn RecipeRepository>,
    ingredients: Arc<dyn IngredientCatalogRepository>,
}

impl RecipeService {
    pub fn new(
        recipes: Arc<dyn RecipeRepository>,
        ingredients: Arc<dyn IngredientCatalogRepository>,
    ) -> Self {
        Self {
            recipes,
            ingredients,
        }
    }

    pub async fn list_recipes(&self, filter: RecipeFilter) -> Result<Vec<Recipe>, AppError> {
        self.recipes.list(&filter).await
    }

    pub async fn get_recipe_by_slug(&self, slug: &str) -> Result<Recipe, AppError> {
        let parsed = Slug::parse(slug)?;
        self.recipes
            .get_by_slug(&parsed)
            .await?
            .ok_or_else(|| AppError::NotFound(format!("recipe '{slug}' not found")))
    }

    pub async fn create_recipe(&self, input: CreateRecipeInput) -> Result<Recipe, AppError> {
        self.ensure_ingredients_exist(&input.ingredients).await?;
        let recipe = Recipe::new_draft(
            RecipeId::new(),
            input.title,
            input.summary,
            input.servings,
            input.prep_minutes,
            input.cook_minutes,
            input.dietary_tags,
            input.ingredients,
            input.steps,
            input.author,
        )?;
        self.recipes.save(&recipe).await?;
        Ok(recipe)
    }

    pub async fn update_recipe(
        &self,
        id: RecipeId,
        input: UpdateRecipeInput,
    ) -> Result<Recipe, AppError> {
        let mut recipe = self
            .recipes
            .get_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound(format!("recipe '{}' not found", id.0)))?;

        if let Some(ref ingredients) = input.ingredients {
            self.ensure_ingredients_exist(ingredients).await?;
            recipe.ingredients = ingredients.clone();
        }
        if let Some(title) = input.title {
            let trimmed = title.trim().to_string();
            if trimmed.is_empty() {
                return Err(AppError::Domain(recipe_oz_domain::DomainError::EmptyTitle));
            }
            recipe.slug = Slug::from_title(&trimmed)?;
            recipe.title = trimmed;
        }
        if let Some(summary) = input.summary {
            recipe.summary = summary.trim().to_string();
        }
        if let Some(servings) = input.servings {
            if servings == 0 {
                return Err(AppError::Domain(
                    recipe_oz_domain::DomainError::InvalidServings,
                ));
            }
            recipe.servings = servings;
        }
        if let Some(prep_minutes) = input.prep_minutes {
            recipe.prep_minutes = prep_minutes;
        }
        if let Some(cook_minutes) = input.cook_minutes {
            recipe.cook_minutes = cook_minutes;
        }
        if let Some(dietary_tags) = input.dietary_tags {
            recipe.dietary_tags = dietary_tags;
        }
        if let Some(steps) = input.steps {
            recipe.steps = steps;
        }

        self.recipes.save(&recipe).await?;
        Ok(recipe)
    }

    pub async fn publish_recipe(&self, id: RecipeId) -> Result<Recipe, AppError> {
        let mut recipe = self
            .recipes
            .get_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound(format!("recipe '{}' not found", id.0)))?;
        recipe.publish()?;
        self.recipes.save(&recipe).await?;
        Ok(recipe)
    }

    pub async fn search_ingredients(
        &self,
        filter: IngredientFilter,
    ) -> Result<Vec<Ingredient>, AppError> {
        self.ingredients.search(&filter).await
    }

    pub async fn match_pantry(
        &self,
        owned_ingredient_ids: HashSet<IngredientId>,
        preferred_supermarket: Option<Supermarket>,
    ) -> Result<Vec<PantryMatch>, AppError> {
        let recipes = self.recipes.list(&RecipeFilter::default()).await?;
        let catalog = self.ingredients.get_all_map().await?;
        Ok(PantryMatcher::rank(
            &recipes,
            &owned_ingredient_ids,
            &catalog,
            preferred_supermarket,
        ))
    }

    pub async fn build_shopping_list(
        &self,
        selections: Vec<RecipeSelection>,
        preferred_supermarket: Option<Supermarket>,
    ) -> Result<ShoppingList, AppError> {
        let ids: Vec<RecipeId> = selections.iter().map(|s| s.recipe_id).collect();
        let recipes_by_id = self.recipes.get_many_by_ids(&ids).await?;
        let catalog = self.ingredients.get_all_map().await?;
        Ok(ShoppingListBuilder::build(
            &selections,
            &recipes_by_id,
            &catalog,
            preferred_supermarket,
        )?)
    }

    async fn ensure_ingredients_exist(
        &self,
        ingredients: &[RecipeIngredient],
    ) -> Result<(), AppError> {
        if ingredients.is_empty() {
            return Ok(());
        }
        let ids: Vec<IngredientId> = ingredients.iter().map(|i| i.ingredient_id).collect();
        let found = self.ingredients.get_many_map(&ids).await?;
        for id in ids {
            if !found.contains_key(&id) {
                return Err(AppError::NotFound(format!(
                    "ingredient '{}' not found",
                    id.0
                )));
            }
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use async_trait::async_trait;
    use recipe_oz_domain::{Aisle, Measure, MoneyAud, RecipeStatus, StoreListing, Unit};
    use std::collections::HashMap;
    use tokio::sync::RwLock;

    struct InMemoryRecipeRepo {
        store: RwLock<HashMap<RecipeId, Recipe>>,
    }

    impl InMemoryRecipeRepo {
        fn new() -> Self {
            Self {
                store: RwLock::new(HashMap::new()),
            }
        }
    }

    #[async_trait]
    impl RecipeRepository for InMemoryRecipeRepo {
        async fn list(&self, filter: &RecipeFilter) -> Result<Vec<Recipe>, AppError> {
            let guard = self.store.read().await;
            let mut out: Vec<Recipe> = guard
                .values()
                .filter(|r| filter.include_drafts || r.status == RecipeStatus::Published)
                .filter(|r| filter.max_prep_minutes.is_none_or(|m| r.prep_minutes <= m))
                .filter(|r| {
                    filter
                        .dietary_tag
                        .is_none_or(|t| r.dietary_tags.contains(&t))
                })
                .filter(|r| {
                    filter.query.as_ref().is_none_or(|q| {
                        let ql = q.to_lowercase();
                        r.title.to_lowercase().contains(&ql)
                            || r.summary.to_lowercase().contains(&ql)
                    })
                })
                .cloned()
                .collect();
            out.sort_by(|a, b| a.title.cmp(&b.title));
            Ok(out)
        }

        async fn get_by_slug(&self, slug: &Slug) -> Result<Option<Recipe>, AppError> {
            let guard = self.store.read().await;
            Ok(guard.values().find(|r| &r.slug == slug).cloned())
        }

        async fn get_by_id(&self, id: RecipeId) -> Result<Option<Recipe>, AppError> {
            Ok(self.store.read().await.get(&id).cloned())
        }

        async fn get_many_by_ids(
            &self,
            ids: &[RecipeId],
        ) -> Result<HashMap<RecipeId, Recipe>, AppError> {
            let guard = self.store.read().await;
            Ok(ids
                .iter()
                .filter_map(|id| guard.get(id).map(|r| (*id, r.clone())))
                .collect())
        }

        async fn save(&self, recipe: &Recipe) -> Result<(), AppError> {
            self.store.write().await.insert(recipe.id, recipe.clone());
            Ok(())
        }
    }

    struct InMemoryIngredientRepo {
        catalog: HashMap<IngredientId, Ingredient>,
    }

    #[async_trait]
    impl IngredientCatalogRepository for InMemoryIngredientRepo {
        async fn search(&self, filter: &IngredientFilter) -> Result<Vec<Ingredient>, AppError> {
            Ok(self
                .catalog
                .values()
                .filter(|i| filter.aisle.is_none_or(|a| i.default_aisle == a))
                .filter(|i| filter.supermarket.is_none_or(|s| i.is_sold_at(s)))
                .filter(|i| {
                    filter
                        .query
                        .as_ref()
                        .is_none_or(|q| i.name.to_lowercase().contains(&q.to_lowercase()))
                })
                .cloned()
                .collect())
        }

        async fn get_all_map(&self) -> Result<HashMap<IngredientId, Ingredient>, AppError> {
            Ok(self.catalog.clone())
        }

        async fn get_many_map(
            &self,
            ids: &[IngredientId],
        ) -> Result<HashMap<IngredientId, Ingredient>, AppError> {
            Ok(ids
                .iter()
                .filter_map(|id| self.catalog.get(id).map(|i| (*id, i.clone())))
                .collect())
        }
    }

    fn seeded_service() -> (RecipeService, IngredientId) {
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
                    supermarket: Supermarket::Aldi,
                    pack_measure: Measure::new(1.0, Unit::Kg).unwrap(),
                    price_aud: MoneyAud::from_cents(220).unwrap(),
                    is_staple: true,
                }],
            },
        );
        let service = RecipeService::new(
            Arc::new(InMemoryRecipeRepo::new()),
            Arc::new(InMemoryIngredientRepo { catalog }),
        );
        (service, onion_id)
    }

    #[tokio::test]
    async fn create_rejects_unknown_ingredient_and_publishes_valid_recipe() {
        let (svc, onion_id) = seeded_service();

        let unknown_err = svc
            .create_recipe(CreateRecipeInput {
                title: "Mystery Dish".to_string(),
                summary: "Test".to_string(),
                servings: 2,
                prep_minutes: 5,
                cook_minutes: 10,
                dietary_tags: vec![],
                ingredients: vec![RecipeIngredient {
                    ingredient_id: IngredientId::new(),
                    measure: Measure::new(100.0, Unit::G).unwrap(),
                    note: None,
                }],
                steps: vec![RecipeStep {
                    position: 1,
                    instruction: "Cook".to_string(),
                }],
                author: AuthorContext::Anonymous,
            })
            .await;
        assert!(matches!(unknown_err, Err(AppError::NotFound(_))));

        let draft = svc
            .create_recipe(CreateRecipeInput {
                title: "Caramelised Onions".to_string(),
                summary: "Sweet Aussie BBQ onions".to_string(),
                servings: 4,
                prep_minutes: 5,
                cook_minutes: 20,
                dietary_tags: vec![DietaryTag::Vegan],
                ingredients: vec![RecipeIngredient {
                    ingredient_id: onion_id,
                    measure: Measure::new(500.0, Unit::G).unwrap(),
                    note: Some("thinly sliced".to_string()),
                }],
                steps: vec![RecipeStep {
                    position: 1,
                    instruction: "Slow cook on low heat.".to_string(),
                }],
                author: AuthorContext::Anonymous,
            })
            .await
            .unwrap();

        assert_eq!(draft.status, RecipeStatus::Draft);
        assert!(
            svc.list_recipes(RecipeFilter::default())
                .await
                .unwrap()
                .is_empty()
        );

        let published = svc.publish_recipe(draft.id).await.unwrap();
        assert_eq!(published.status, RecipeStatus::Published);

        let listed = svc.list_recipes(RecipeFilter::default()).await.unwrap();
        assert_eq!(listed.len(), 1);
        assert_eq!(listed[0].slug.as_str(), "caramelised-onions");

        let fetched = svc.get_recipe_by_slug("caramelised-onions").await.unwrap();
        assert_eq!(fetched.id, published.id);
    }

    #[tokio::test]
    async fn pantry_match_and_shopping_list_orchestrate_domain_services() {
        let (svc, onion_id) = seeded_service();
        let draft = svc
            .create_recipe(CreateRecipeInput {
                title: "Onion Relish".to_string(),
                summary: "Great on snags".to_string(),
                servings: 2,
                prep_minutes: 10,
                cook_minutes: 25,
                dietary_tags: vec![],
                ingredients: vec![RecipeIngredient {
                    ingredient_id: onion_id,
                    measure: Measure::new(500.0, Unit::G).unwrap(),
                    note: None,
                }],
                steps: vec![RecipeStep {
                    position: 1,
                    instruction: "Simmer.".to_string(),
                }],
                author: AuthorContext::Anonymous,
            })
            .await
            .unwrap();
        svc.publish_recipe(draft.id).await.unwrap();

        let matches = svc
            .match_pantry([onion_id].into_iter().collect(), None)
            .await
            .unwrap();
        assert_eq!(matches.len(), 1);
        assert_eq!(matches[0].coverage_percent, 100);

        let list = svc
            .build_shopping_list(
                vec![RecipeSelection {
                    recipe_id: draft.id,
                    servings: 4,
                }],
                None,
            )
            .await
            .unwrap();
        assert_eq!(list.estimated_total_aud.cents(), 220);
    }
}
