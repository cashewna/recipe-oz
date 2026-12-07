use crate::value_objects::{Aisle, DietaryTag, Measure, MoneyAud, Supermarket};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize)]
pub struct IngredientId(pub Uuid);

impl IngredientId {
    pub fn new() -> Self {
        Self(Uuid::new_v4())
    }
}

impl Default for IngredientId {
    fn default() -> Self {
        Self::new()
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StoreListing {
    pub supermarket: Supermarket,
    pub pack_measure: Measure,
    pub price_aud: MoneyAud,
    pub is_staple: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Ingredient {
    pub id: IngredientId,
    pub name: String,
    pub default_aisle: Aisle,
    pub dietary_flags: Vec<DietaryTag>,
    pub listings: Vec<StoreListing>,
}

impl Ingredient {
    pub fn is_sold_at(&self, supermarket: Supermarket) -> bool {
        self.listings.iter().any(|l| l.supermarket == supermarket)
    }

    pub fn listing_for(&self, supermarket: Supermarket) -> Option<&StoreListing> {
        self.listings.iter().find(|l| l.supermarket == supermarket)
    }
}
