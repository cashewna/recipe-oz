use crate::mapping::{
    aisle_to_str, str_to_aisle, str_to_dietary, str_to_supermarket, str_to_unit, supermarket_to_str,
};
use async_trait::async_trait;
use recipe_oz_application::{AppError, IngredientCatalogRepository, IngredientFilter};
use recipe_oz_domain::{Ingredient, IngredientId, Measure, MoneyAud, StoreListing};
use sqlx::{PgPool, Row};
use std::collections::HashMap;
use uuid::Uuid;

pub struct PgIngredientRepository {
    pool: PgPool,
}

impl PgIngredientRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    async fn hydrate_listings(&self, ingredients: &mut [Ingredient]) -> Result<(), AppError> {
        if ingredients.is_empty() {
            return Ok(());
        }
        let ids: Vec<Uuid> = ingredients.iter().map(|i| i.id.0).collect();
        let rows = sqlx::query(
            r#"
            SELECT ingredient_id, supermarket, pack_quantity, pack_unit, price_cents, is_staple
            FROM store_listings
            WHERE ingredient_id = ANY($1)
            ORDER BY supermarket
            "#,
        )
        .bind(&ids)
        .fetch_all(&self.pool)
        .await
        .map_err(|e| AppError::Internal(e.to_string()))?;

        let mut map: HashMap<Uuid, Vec<StoreListing>> = HashMap::new();
        for row in rows {
            let ing_id: Uuid = row.get("ingredient_id");
            let supermarket = str_to_supermarket(row.get("supermarket"))?;
            let pack_quantity: f64 = row.get("pack_quantity");
            let pack_unit = str_to_unit(row.get("pack_unit"))?;
            let price_cents: i64 = row.get("price_cents");
            let is_staple: bool = row.get("is_staple");

            map.entry(ing_id).or_default().push(StoreListing {
                supermarket,
                pack_measure: Measure::new(pack_quantity, pack_unit)?,
                price_aud: MoneyAud::from_cents(price_cents)?,
                is_staple,
            });
        }

        for ing in ingredients.iter_mut() {
            if let Some(listings) = map.remove(&ing.id.0) {
                ing.listings = listings;
            }
        }
        Ok(())
    }

    fn row_to_ingredient(row: &sqlx::postgres::PgRow) -> Result<Ingredient, AppError> {
        let id = IngredientId(row.get("id"));
        let name: String = row.get("name");
        let default_aisle = str_to_aisle(row.get("default_aisle"))?;
        let raw_flags: Vec<String> = row.get("dietary_flags");
        let mut dietary_flags = Vec::with_capacity(raw_flags.len());
        for f in raw_flags {
            dietary_flags.push(str_to_dietary(&f)?);
        }
        Ok(Ingredient {
            id,
            name,
            default_aisle,
            dietary_flags,
            listings: Vec::new(),
        })
    }
}

#[async_trait]
impl IngredientCatalogRepository for PgIngredientRepository {
    async fn search(&self, filter: &IngredientFilter) -> Result<Vec<Ingredient>, AppError> {
        let aisle = filter.aisle.map(aisle_to_str);
        let supermarket = filter.supermarket.map(supermarket_to_str);
        let query = filter
            .query
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty());

        let rows = sqlx::query(
            r#"
            SELECT i.id, i.name, i.default_aisle, i.dietary_flags
            FROM ingredients i
            WHERE ($1::text IS NULL OR i.name ILIKE '%' || $1 || '%')
              AND ($2::text IS NULL OR i.default_aisle = $2)
              AND ($3::text IS NULL OR EXISTS (
                    SELECT 1 FROM store_listings sl
                    WHERE sl.ingredient_id = i.id AND sl.supermarket = $3
                  ))
            ORDER BY i.name ASC
            "#,
        )
        .bind(query)
        .bind(aisle)
        .bind(supermarket)
        .fetch_all(&self.pool)
        .await
        .map_err(|e| AppError::Internal(e.to_string()))?;

        let mut ingredients: Vec<Ingredient> = rows
            .iter()
            .map(Self::row_to_ingredient)
            .collect::<Result<Vec<_>, _>>()?;
        self.hydrate_listings(&mut ingredients).await?;
        Ok(ingredients)
    }

    async fn get_all_map(&self) -> Result<HashMap<IngredientId, Ingredient>, AppError> {
        let all = self.search(&IngredientFilter::default()).await?;
        Ok(all.into_iter().map(|i| (i.id, i)).collect())
    }

    async fn get_many_map(
        &self,
        ids: &[IngredientId],
    ) -> Result<HashMap<IngredientId, Ingredient>, AppError> {
        if ids.is_empty() {
            return Ok(HashMap::new());
        }
        let uuids: Vec<Uuid> = ids.iter().map(|id| id.0).collect();
        let rows = sqlx::query(
            r#"
            SELECT id, name, default_aisle, dietary_flags
            FROM ingredients
            WHERE id = ANY($1)
            "#,
        )
        .bind(&uuids)
        .fetch_all(&self.pool)
        .await
        .map_err(|e| AppError::Internal(e.to_string()))?;

        let mut ingredients: Vec<Ingredient> = rows
            .iter()
            .map(Self::row_to_ingredient)
            .collect::<Result<Vec<_>, _>>()?;
        self.hydrate_listings(&mut ingredients).await?;
        Ok(ingredients.into_iter().map(|i| (i.id, i)).collect())
    }
}
