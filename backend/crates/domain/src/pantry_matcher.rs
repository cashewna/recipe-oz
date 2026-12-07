use crate::ingredient::{Ingredient, IngredientId};
use crate::recipe::{Recipe, RecipeId, RecipeStatus, Slug};
use crate::value_objects::Supermarket;
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PantryMatch {
    pub recipe_id: RecipeId,
    pub slug: Slug,
    pub title: String,
    pub prep_minutes: u16,
    pub matched_count: usize,
    pub total_ingredients: usize,
    pub coverage_percent: u8,
    pub missing_ingredient_ids: Vec<IngredientId>,
    pub one_stop_supermarkets: Vec<Supermarket>,
}

pub struct PantryMatcher;

impl PantryMatcher {
    pub fn rank(
        recipes: &[Recipe],
        owned_ingredient_ids: &HashSet<IngredientId>,
        catalog: &HashMap<IngredientId, Ingredient>,
        preferred_supermarket: Option<Supermarket>,
    ) -> Vec<PantryMatch> {
        let all_supermarkets = [
            Supermarket::Coles,
            Supermarket::Woolworths,
            Supermarket::Aldi,
        ];

        let mut matches: Vec<PantryMatch> = recipes
            .iter()
            .filter(|r| r.status == RecipeStatus::Published)
            .map(|recipe| {
                let mut seen = HashSet::new();
                let mut unique_ids = Vec::new();
                for ing in &recipe.ingredients {
                    if seen.insert(ing.ingredient_id) {
                        unique_ids.push(ing.ingredient_id);
                    }
                }

                let total_ingredients = unique_ids.len();
                let mut matched_count = 0usize;
                let mut missing_ingredient_ids = Vec::new();

                for id in unique_ids {
                    if owned_ingredient_ids.contains(&id) {
                        matched_count += 1;
                    } else {
                        missing_ingredient_ids.push(id);
                    }
                }

                let coverage_percent = if total_ingredients == 0 {
                    0
                } else {
                    ((matched_count as f64 / total_ingredients as f64) * 100.0).round() as u8
                };

                let one_stop_supermarkets = all_supermarkets
                    .iter()
                    .copied()
                    .filter(|&store| {
                        missing_ingredient_ids
                            .iter()
                            .all(|id| catalog.get(id).is_some_and(|ing| ing.is_sold_at(store)))
                    })
                    .collect();

                PantryMatch {
                    recipe_id: recipe.id,
                    slug: recipe.slug.clone(),
                    title: recipe.title.clone(),
                    prep_minutes: recipe.prep_minutes,
                    matched_count,
                    total_ingredients,
                    coverage_percent,
                    missing_ingredient_ids,
                    one_stop_supermarkets,
                }
            })
            .collect();

        matches.sort_by(|a, b| {
            let a_pref = preferred_supermarket
                .map(|s| a.one_stop_supermarkets.contains(&s))
                .unwrap_or(false);
            let b_pref = preferred_supermarket
                .map(|s| b.one_stop_supermarkets.contains(&s))
                .unwrap_or(false);

            b_pref
                .cmp(&a_pref)
                .then_with(|| b.coverage_percent.cmp(&a.coverage_percent))
                .then_with(|| {
                    a.missing_ingredient_ids
                        .len()
                        .cmp(&b.missing_ingredient_ids.len())
                })
                .then_with(|| a.prep_minutes.cmp(&b.prep_minutes))
        });

        matches
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::ingredient::StoreListing;
    use crate::recipe::{RecipeIngredient, RecipeStep};
    use crate::value_objects::{Aisle, AuthorContext, Measure, MoneyAud, Unit};

    fn make_ingredient(id: IngredientId, name: &str, stores: &[Supermarket]) -> Ingredient {
        Ingredient {
            id,
            name: name.to_string(),
            default_aisle: Aisle::Pantry,
            dietary_flags: vec![],
            listings: stores
                .iter()
                .map(|&s| StoreListing {
                    supermarket: s,
                    pack_measure: Measure::new(500.0, Unit::G).unwrap(),
                    price_aud: MoneyAud::from_cents(300).unwrap(),
                    is_staple: false,
                })
                .collect(),
        }
    }

    fn make_recipe(
        title: &str,
        prep_minutes: u16,
        ingredient_ids: &[IngredientId],
        published: bool,
    ) -> Recipe {
        let mut r = Recipe::new_draft(
            RecipeId::new(),
            title.to_string(),
            "Summary".to_string(),
            4,
            prep_minutes,
            15,
            vec![],
            ingredient_ids
                .iter()
                .map(|&id| RecipeIngredient {
                    ingredient_id: id,
                    measure: Measure::new(200.0, Unit::G).unwrap(),
                    note: None,
                })
                .collect(),
            vec![RecipeStep {
                position: 1,
                instruction: "Cook".to_string(),
            }],
            AuthorContext::Anonymous,
        )
        .unwrap();
        if published {
            r.publish().unwrap();
        }
        r
    }

    #[test]
    fn ranks_published_recipes_by_coverage_and_computes_one_stop_supermarkets() {
        let onion = IngredientId::new();
        let pasta = IngredientId::new();
        let specialty_pesto = IngredientId::new(); // Only Coles & Woolworths

        let mut catalog = HashMap::new();
        catalog.insert(
            onion,
            make_ingredient(
                onion,
                "Brown Onion",
                &[
                    Supermarket::Coles,
                    Supermarket::Woolworths,
                    Supermarket::Aldi,
                ],
            ),
        );
        catalog.insert(
            pasta,
            make_ingredient(
                pasta,
                "Penne Pasta",
                &[
                    Supermarket::Coles,
                    Supermarket::Woolworths,
                    Supermarket::Aldi,
                ],
            ),
        );
        catalog.insert(
            specialty_pesto,
            make_ingredient(
                specialty_pesto,
                "Basil Pesto",
                &[Supermarket::Coles, Supermarket::Woolworths],
            ),
        );

        let full_match = make_recipe("Onion Pasta", 20, &[onion, pasta], true);
        let partial_match = make_recipe("Pesto Pasta", 10, &[onion, pasta, specialty_pesto], true);
        let draft_recipe = make_recipe("Secret Draft", 5, &[onion], false);

        let owned: HashSet<IngredientId> = [onion, pasta].into_iter().collect();

        let ranked = PantryMatcher::rank(
            &[partial_match.clone(), draft_recipe, full_match.clone()],
            &owned,
            &catalog,
            None,
        );

        assert_eq!(ranked.len(), 2);
        assert_eq!(ranked[0].recipe_id, full_match.id);
        assert_eq!(ranked[0].coverage_percent, 100);
        assert!(ranked[0].missing_ingredient_ids.is_empty());

        assert_eq!(ranked[1].recipe_id, partial_match.id);
        assert_eq!(ranked[1].coverage_percent, 67);
        assert_eq!(ranked[1].missing_ingredient_ids, vec![specialty_pesto]);
        assert_eq!(
            ranked[1].one_stop_supermarkets,
            vec![Supermarket::Coles, Supermarket::Woolworths]
        );
    }

    #[test]
    fn preferred_supermarket_filters_or_prioritizes_one_stop_matches() {
        let onion = IngredientId::new();
        let specialty = IngredientId::new();

        let mut catalog = HashMap::new();
        catalog.insert(
            onion,
            make_ingredient(onion, "Onion", &[Supermarket::Coles, Supermarket::Aldi]),
        );
        catalog.insert(
            specialty,
            make_ingredient(specialty, "Miso", &[Supermarket::Coles]),
        );

        let aldi_recipe = make_recipe("Aldi Onion Soup", 15, &[onion], true);
        let coles_recipe = make_recipe("Coles Miso Soup", 10, &[onion, specialty], true);
        let owned = HashSet::new();

        let ranked = PantryMatcher::rank(
            &[coles_recipe.clone(), aldi_recipe.clone()],
            &owned,
            &catalog,
            Some(Supermarket::Aldi),
        );

        assert_eq!(ranked[0].recipe_id, aldi_recipe.id);
        assert!(ranked[0].one_stop_supermarkets.contains(&Supermarket::Aldi));
    }
}
