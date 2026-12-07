use crate::mapping::{
    dietary_to_str, status_to_str, str_to_dietary, str_to_status, str_to_unit, supermarket_to_str,
    unit_to_str,
};
use async_trait::async_trait;
use recipe_oz_application::{AppError, ReadinessCheck, RecipeFilter, RecipeRepository};
use recipe_oz_domain::{
    AuthorContext, DietaryTag, IngredientId, Measure, Recipe, RecipeId, RecipeIngredient,
    RecipeStep, Slug,
};
use sqlx::{PgPool, Row};
use std::collections::HashMap;
use uuid::Uuid;

pub struct PgRecipeRepository {
    pool: PgPool,
}

impl PgRecipeRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    async fn hydrate_recipes(&self, recipes: &mut [Recipe]) -> Result<(), AppError> {
        if recipes.is_empty() {
            return Ok(());
        }
        let ids: Vec<Uuid> = recipes.iter().map(|r| r.id.0).collect();

        let tag_rows = sqlx::query(
            "SELECT recipe_id, tag FROM recipe_dietary_tags WHERE recipe_id = ANY($1) ORDER BY tag",
        )
        .bind(&ids)
        .fetch_all(&self.pool)
        .await
        .map_err(|e| AppError::Internal(e.to_string()))?;

        let mut tags_map: HashMap<Uuid, Vec<DietaryTag>> = HashMap::new();
        for row in tag_rows {
            let rid: Uuid = row.get("recipe_id");
            let tag = str_to_dietary(row.get("tag"))?;
            tags_map.entry(rid).or_default().push(tag);
        }

        let ing_rows = sqlx::query(
            r#"
            SELECT recipe_id, ingredient_id, quantity, unit, note
            FROM recipe_ingredients
            WHERE recipe_id = ANY($1)
            ORDER BY position ASC
            "#,
        )
        .bind(&ids)
        .fetch_all(&self.pool)
        .await
        .map_err(|e| AppError::Internal(e.to_string()))?;

        let mut ing_map: HashMap<Uuid, Vec<RecipeIngredient>> = HashMap::new();
        for row in ing_rows {
            let rid: Uuid = row.get("recipe_id");
            let ingredient_id = IngredientId(row.get("ingredient_id"));
            let quantity: f64 = row.get("quantity");
            let unit = str_to_unit(row.get("unit"))?;
            let note: Option<String> = row.get("note");
            ing_map.entry(rid).or_default().push(RecipeIngredient {
                ingredient_id,
                measure: Measure::new(quantity, unit)?,
                note,
            });
        }

        let step_rows = sqlx::query(
            r#"
            SELECT recipe_id, position, instruction
            FROM recipe_steps
            WHERE recipe_id = ANY($1)
            ORDER BY position ASC
            "#,
        )
        .bind(&ids)
        .fetch_all(&self.pool)
        .await
        .map_err(|e| AppError::Internal(e.to_string()))?;

        let mut step_map: HashMap<Uuid, Vec<RecipeStep>> = HashMap::new();
        for row in step_rows {
            let rid: Uuid = row.get("recipe_id");
            let position: i16 = row.get("position");
            let instruction: String = row.get("instruction");
            step_map.entry(rid).or_default().push(RecipeStep {
                position: position.max(0) as u16,
                instruction,
            });
        }

        for recipe in recipes.iter_mut() {
            recipe.dietary_tags = tags_map.remove(&recipe.id.0).unwrap_or_default();
            recipe.ingredients = ing_map.remove(&recipe.id.0).unwrap_or_default();
            recipe.steps = step_map.remove(&recipe.id.0).unwrap_or_default();
        }

        Ok(())
    }

    fn row_to_recipe(row: &sqlx::postgres::PgRow) -> Result<Recipe, AppError> {
        let id = RecipeId(row.get("id"));
        let slug = Slug::parse(row.get("slug"))?;
        let title: String = row.get("title");
        let summary: String = row.get("summary");
        let servings: i16 = row.get("servings");
        let prep_minutes: i16 = row.get("prep_minutes");
        let cook_minutes: i16 = row.get("cook_minutes");
        let status = str_to_status(row.get("status"))?;
        let author_id: Option<Uuid> = row.get("author_id");
        let author = match author_id {
            Some(uid) => AuthorContext::Authenticated(uid),
            None => AuthorContext::Anonymous,
        };

        Ok(Recipe {
            id,
            slug,
            title,
            summary,
            servings: servings.max(1) as u16,
            prep_minutes: prep_minutes.max(0) as u16,
            cook_minutes: cook_minutes.max(0) as u16,
            status,
            dietary_tags: Vec::new(),
            ingredients: Vec::new(),
            steps: Vec::new(),
            author,
        })
    }
}

#[async_trait]
impl RecipeRepository for PgRecipeRepository {
    async fn list(&self, filter: &RecipeFilter) -> Result<Vec<Recipe>, AppError> {
        let query = filter
            .query
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty());
        let supermarket = filter.supermarket.map(supermarket_to_str);
        let dietary_tag = filter.dietary_tag.map(dietary_to_str);
        let max_prep = filter.max_prep_minutes.map(|m| m as i16);

        let rows = sqlx::query(
            r#"
            SELECT r.id, r.slug, r.title, r.summary, r.servings, r.prep_minutes, r.cook_minutes, r.status, r.author_id
            FROM recipes r
            WHERE ($1::boolean OR r.status = 'published')
              AND ($2::smallint IS NULL OR r.prep_minutes <= $2)
              AND ($3::text IS NULL OR (
                    to_tsvector('english', r.title || ' ' || r.summary) @@ plainto_tsquery('english', $3)
                    OR r.title ILIKE '%' || $3 || '%'
                    OR r.summary ILIKE '%' || $3 || '%'
                  ))
              AND ($4::text IS NULL OR EXISTS (
                    SELECT 1 FROM recipe_dietary_tags dt
                    WHERE dt.recipe_id = r.id AND dt.tag = $4
                  ))
              AND ($5::text IS NULL OR NOT EXISTS (
                    SELECT 1 FROM recipe_ingredients ri
                    WHERE ri.recipe_id = r.id
                      AND NOT EXISTS (
                          SELECT 1 FROM store_listings sl
                          WHERE sl.ingredient_id = ri.ingredient_id
                            AND sl.supermarket = $5
                      )
                  ))
            ORDER BY r.title ASC
            "#,
        )
        .bind(filter.include_drafts)
        .bind(max_prep)
        .bind(query)
        .bind(dietary_tag)
        .bind(supermarket)
        .fetch_all(&self.pool)
        .await
        .map_err(|e| AppError::Internal(e.to_string()))?;

        let mut recipes: Vec<Recipe> = rows
            .iter()
            .map(Self::row_to_recipe)
            .collect::<Result<Vec<_>, _>>()?;
        self.hydrate_recipes(&mut recipes).await?;
        Ok(recipes)
    }

    async fn get_by_slug(&self, slug: &Slug) -> Result<Option<Recipe>, AppError> {
        let row = sqlx::query(
            r#"
            SELECT id, slug, title, summary, servings, prep_minutes, cook_minutes, status, author_id
            FROM recipes
            WHERE slug = $1
            "#,
        )
        .bind(slug.as_str())
        .fetch_optional(&self.pool)
        .await
        .map_err(|e| AppError::Internal(e.to_string()))?;

        let Some(row) = row else {
            return Ok(None);
        };
        let mut recipes = vec![Self::row_to_recipe(&row)?];
        self.hydrate_recipes(&mut recipes).await?;
        Ok(recipes.pop())
    }

    async fn get_by_id(&self, id: RecipeId) -> Result<Option<Recipe>, AppError> {
        let row = sqlx::query(
            r#"
            SELECT id, slug, title, summary, servings, prep_minutes, cook_minutes, status, author_id
            FROM recipes
            WHERE id = $1
            "#,
        )
        .bind(id.0)
        .fetch_optional(&self.pool)
        .await
        .map_err(|e| AppError::Internal(e.to_string()))?;

        let Some(row) = row else {
            return Ok(None);
        };
        let mut recipes = vec![Self::row_to_recipe(&row)?];
        self.hydrate_recipes(&mut recipes).await?;
        Ok(recipes.pop())
    }

    async fn get_many_by_ids(
        &self,
        ids: &[RecipeId],
    ) -> Result<HashMap<RecipeId, Recipe>, AppError> {
        if ids.is_empty() {
            return Ok(HashMap::new());
        }
        let uuids: Vec<Uuid> = ids.iter().map(|id| id.0).collect();
        let rows = sqlx::query(
            r#"
            SELECT id, slug, title, summary, servings, prep_minutes, cook_minutes, status, author_id
            FROM recipes
            WHERE id = ANY($1)
            "#,
        )
        .bind(&uuids)
        .fetch_all(&self.pool)
        .await
        .map_err(|e| AppError::Internal(e.to_string()))?;

        let mut recipes: Vec<Recipe> = rows
            .iter()
            .map(Self::row_to_recipe)
            .collect::<Result<Vec<_>, _>>()?;
        self.hydrate_recipes(&mut recipes).await?;
        Ok(recipes.into_iter().map(|r| (r.id, r)).collect())
    }

    async fn save(&self, recipe: &Recipe) -> Result<(), AppError> {
        let mut tx = self
            .pool
            .begin()
            .await
            .map_err(|e| AppError::Internal(e.to_string()))?;

        let author_id = match recipe.author {
            AuthorContext::Anonymous => None,
            AuthorContext::Authenticated(uid) => Some(uid),
        };

        sqlx::query(
            r#"
            INSERT INTO recipes (id, slug, title, summary, servings, prep_minutes, cook_minutes, status, author_id, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())
            ON CONFLICT (id) DO UPDATE SET
                slug = EXCLUDED.slug,
                title = EXCLUDED.title,
                summary = EXCLUDED.summary,
                servings = EXCLUDED.servings,
                prep_minutes = EXCLUDED.prep_minutes,
                cook_minutes = EXCLUDED.cook_minutes,
                status = EXCLUDED.status,
                updated_at = now()
            "#,
        )
        .bind(recipe.id.0)
        .bind(recipe.slug.as_str())
        .bind(&recipe.title)
        .bind(&recipe.summary)
        .bind(recipe.servings as i16)
        .bind(recipe.prep_minutes as i16)
        .bind(recipe.cook_minutes as i16)
        .bind(status_to_str(recipe.status))
        .bind(author_id)
        .execute(&mut *tx)
        .await
        .map_err(|e| AppError::Internal(e.to_string()))?;

        sqlx::query("DELETE FROM recipe_dietary_tags WHERE recipe_id = $1")
            .bind(recipe.id.0)
            .execute(&mut *tx)
            .await
            .map_err(|e| AppError::Internal(e.to_string()))?;

        for tag in &recipe.dietary_tags {
            sqlx::query(
                "INSERT INTO recipe_dietary_tags (recipe_id, tag) VALUES ($1, $2) ON CONFLICT DO NOTHING",
            )
            .bind(recipe.id.0)
            .bind(dietary_to_str(*tag))
            .execute(&mut *tx)
            .await
            .map_err(|e| AppError::Internal(e.to_string()))?;
        }

        sqlx::query("DELETE FROM recipe_ingredients WHERE recipe_id = $1")
            .bind(recipe.id.0)
            .execute(&mut *tx)
            .await
            .map_err(|e| AppError::Internal(e.to_string()))?;

        for (idx, ing) in recipe.ingredients.iter().enumerate() {
            sqlx::query(
                r#"
                INSERT INTO recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, note)
                VALUES ($1, $2, $3, $4, $5, $6)
                "#,
            )
            .bind(recipe.id.0)
            .bind((idx + 1) as i16)
            .bind(ing.ingredient_id.0)
            .bind(ing.measure.quantity())
            .bind(unit_to_str(ing.measure.unit()))
            .bind(ing.note.as_deref())
            .execute(&mut *tx)
            .await
            .map_err(|e| AppError::Internal(e.to_string()))?;
        }

        sqlx::query("DELETE FROM recipe_steps WHERE recipe_id = $1")
            .bind(recipe.id.0)
            .execute(&mut *tx)
            .await
            .map_err(|e| AppError::Internal(e.to_string()))?;

        for (idx, step) in recipe.steps.iter().enumerate() {
            let pos = if step.position > 0 {
                step.position as i16
            } else {
                (idx + 1) as i16
            };
            sqlx::query(
                "INSERT INTO recipe_steps (recipe_id, position, instruction) VALUES ($1, $2, $3)",
            )
            .bind(recipe.id.0)
            .bind(pos)
            .bind(&step.instruction)
            .execute(&mut *tx)
            .await
            .map_err(|e| AppError::Internal(e.to_string()))?;
        }

        tx.commit()
            .await
            .map_err(|e| AppError::Internal(e.to_string()))?;
        Ok(())
    }
}

pub struct PgReadinessCheck {
    pool: PgPool,
}

impl PgReadinessCheck {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }
}

#[async_trait]
impl ReadinessCheck for PgReadinessCheck {
    async fn check(&self) -> Result<(), AppError> {
        sqlx::query("SELECT 1")
            .execute(&self.pool)
            .await
            .map_err(|e| AppError::Internal(e.to_string()))?;
        Ok(())
    }
}
