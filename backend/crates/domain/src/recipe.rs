use crate::error::DomainError;
use crate::ingredient::IngredientId;
use crate::value_objects::{AuthorContext, DietaryTag, Measure};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize)]
pub struct RecipeId(pub Uuid);

impl RecipeId {
    pub fn new() -> Self {
        Self(Uuid::new_v4())
    }
}

impl Default for RecipeId {
    fn default() -> Self {
        Self::new()
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct Slug(String);

impl Slug {
    pub fn from_title(title: &str) -> Result<Self, DomainError> {
        let mut slug = String::new();
        let mut prev_hyphen = true;
        for ch in title.chars() {
            if ch.is_ascii_alphanumeric() {
                slug.push(ch.to_ascii_lowercase());
                prev_hyphen = false;
            } else if !prev_hyphen {
                slug.push('-');
                prev_hyphen = true;
            }
        }
        while slug.ends_with('-') {
            slug.pop();
        }
        if slug.is_empty() {
            return Err(DomainError::EmptyTitle);
        }
        Ok(Self(slug))
    }

    pub fn parse(raw: &str) -> Result<Self, DomainError> {
        let trimmed = raw.trim();
        if trimmed.is_empty() {
            return Err(DomainError::EmptySlug);
        }
        Ok(Self(trimmed.to_string()))
    }

    pub fn as_str(&self) -> &str {
        &self.0
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RecipeStatus {
    Draft,
    Published,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RecipeIngredient {
    pub ingredient_id: IngredientId,
    pub measure: Measure,
    pub note: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RecipeStep {
    pub position: u16,
    pub instruction: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Recipe {
    pub id: RecipeId,
    pub slug: Slug,
    pub title: String,
    pub summary: String,
    pub servings: u16,
    pub prep_minutes: u16,
    pub cook_minutes: u16,
    pub status: RecipeStatus,
    pub dietary_tags: Vec<DietaryTag>,
    pub ingredients: Vec<RecipeIngredient>,
    pub steps: Vec<RecipeStep>,
    pub author: AuthorContext,
}

impl Recipe {
    #[allow(clippy::too_many_arguments)]
    pub fn new_draft(
        id: RecipeId,
        title: String,
        summary: String,
        servings: u16,
        prep_minutes: u16,
        cook_minutes: u16,
        dietary_tags: Vec<DietaryTag>,
        ingredients: Vec<RecipeIngredient>,
        steps: Vec<RecipeStep>,
        author: AuthorContext,
    ) -> Result<Self, DomainError> {
        let trimmed_title = title.trim().to_string();
        if trimmed_title.is_empty() {
            return Err(DomainError::EmptyTitle);
        }
        if servings == 0 {
            return Err(DomainError::InvalidServings);
        }
        let slug = Slug::from_title(&trimmed_title)?;
        Ok(Self {
            id,
            slug,
            title: trimmed_title,
            summary: summary.trim().to_string(),
            servings,
            prep_minutes,
            cook_minutes,
            status: RecipeStatus::Draft,
            dietary_tags,
            ingredients,
            steps,
            author,
        })
    }

    pub fn publish(&mut self) -> Result<(), DomainError> {
        if self.ingredients.is_empty() {
            return Err(DomainError::MissingIngredientsToPublish);
        }
        if self.steps.is_empty() {
            return Err(DomainError::MissingStepsToPublish);
        }
        self.status = RecipeStatus::Published;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::value_objects::Unit;

    #[test]
    fn slug_normalizes_australian_title() {
        let slug = Slug::from_title("Coles Roast Chook & Pesto Pasta!").unwrap();
        assert_eq!(slug.as_str(), "coles-roast-chook-pesto-pasta");
    }

    #[test]
    fn new_draft_rejects_empty_title_or_zero_servings() {
        let err = Recipe::new_draft(
            RecipeId::new(),
            "   ".to_string(),
            "Quick dinner".to_string(),
            4,
            10,
            15,
            vec![],
            vec![],
            vec![],
            AuthorContext::Anonymous,
        );
        assert_eq!(err, Err(DomainError::EmptyTitle));

        let err_servings = Recipe::new_draft(
            RecipeId::new(),
            "Quick Pasta".to_string(),
            "Quick dinner".to_string(),
            0,
            10,
            15,
            vec![],
            vec![],
            vec![],
            AuthorContext::Anonymous,
        );
        assert_eq!(err_servings, Err(DomainError::InvalidServings));
    }

    #[test]
    fn publish_requires_ingredients_and_steps() {
        let mut recipe = Recipe::new_draft(
            RecipeId::new(),
            "Aldi Lentil Dhal".to_string(),
            "Budget-friendly dinner".to_string(),
            4,
            10,
            25,
            vec![DietaryTag::Vegan],
            vec![],
            vec![],
            AuthorContext::Anonymous,
        )
        .unwrap();

        assert_eq!(recipe.status, RecipeStatus::Draft);
        assert_eq!(
            recipe.publish(),
            Err(DomainError::MissingIngredientsToPublish)
        );

        recipe.ingredients.push(RecipeIngredient {
            ingredient_id: IngredientId::new(),
            measure: Measure::new(400.0, Unit::G).unwrap(),
            note: None,
        });
        assert_eq!(recipe.publish(), Err(DomainError::MissingStepsToPublish));

        recipe.steps.push(RecipeStep {
            position: 1,
            instruction: "Simmer lentils with spices for 20 minutes.".to_string(),
        });
        assert!(recipe.publish().is_ok());
        assert_eq!(recipe.status, RecipeStatus::Published);
    }
}
