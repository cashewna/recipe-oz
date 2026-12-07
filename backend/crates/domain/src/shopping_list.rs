use crate::error::DomainError;
use crate::ingredient::{Ingredient, IngredientId, StoreListing};
use crate::recipe::{Recipe, RecipeId};
use crate::value_objects::{Aisle, Measure, MoneyAud, Supermarket};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct RecipeSelection {
    pub recipe_id: RecipeId,
    pub servings: u16,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ShoppingListItem {
    pub ingredient_id: IngredientId,
    pub ingredient_name: String,
    pub aisle: Aisle,
    pub needed_measure: Measure,
    pub chosen_supermarket: Option<Supermarket>,
    pub estimated_packs: u32,
    pub estimated_cost_aud: MoneyAud,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct AisleGroup {
    pub aisle: Aisle,
    pub items: Vec<ShoppingListItem>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ShoppingList {
    pub groups: Vec<AisleGroup>,
    pub estimated_total_aud: MoneyAud,
}

pub struct ShoppingListBuilder;

impl ShoppingListBuilder {
    pub fn build(
        selections: &[RecipeSelection],
        recipes_by_id: &HashMap<RecipeId, Recipe>,
        catalog: &HashMap<IngredientId, Ingredient>,
        preferred_supermarket: Option<Supermarket>,
    ) -> Result<ShoppingList, DomainError> {
        let mut consolidated: HashMap<IngredientId, Measure> = HashMap::new();

        for sel in selections {
            let recipe = recipes_by_id
                .get(&sel.recipe_id)
                .ok_or(DomainError::NotFound)?;

            for item in &recipe.ingredients {
                let scaled = item.measure.scale(recipe.servings, sel.servings)?;
                match consolidated.get(&item.ingredient_id).copied() {
                    Some(existing) => {
                        let combined = existing.try_add(scaled)?;
                        consolidated.insert(item.ingredient_id, combined);
                    }
                    None => {
                        consolidated.insert(item.ingredient_id, scaled);
                    }
                }
            }
        }

        let mut by_aisle: HashMap<Aisle, Vec<ShoppingListItem>> = HashMap::new();
        let mut total = MoneyAud::zero();

        for (ingredient_id, needed_measure) in consolidated {
            let ingredient = catalog
                .get(&ingredient_id)
                .ok_or(DomainError::NotFound)?;

            let chosen = pick_listing(&ingredient.listings, preferred_supermarket);
            let (chosen_supermarket, estimated_packs, estimated_cost_aud) = match chosen {
                Some(listing) => {
                    let packs = match needed_measure.ratio_of(listing.pack_measure) {
                        Some(ratio) if ratio > 0.0 => ratio.ceil().max(1.0) as u32,
                        _ => 1,
                    };
                    let cost = listing.price_aud.mul_count(packs);
                    (Some(listing.supermarket), packs, cost)
                }
                None => (None, 1, MoneyAud::zero()),
            };

            total = total.checked_add(estimated_cost_aud);

            by_aisle
                .entry(ingredient.default_aisle)
                .or_default()
                .push(ShoppingListItem {
                    ingredient_id,
                    ingredient_name: ingredient.name.clone(),
                    aisle: ingredient.default_aisle,
                    needed_measure,
                    chosen_supermarket,
                    estimated_packs,
                    estimated_cost_aud,
                });
        }

        let mut groups: Vec<AisleGroup> = by_aisle
            .into_iter()
            .map(|(aisle, mut items)| {
                items.sort_by(|a, b| a.ingredient_name.cmp(&b.ingredient_name));
                AisleGroup { aisle, items }
            })
            .collect();

        groups.sort_by_key(|g| g.aisle);

        Ok(ShoppingList {
            groups,
            estimated_total_aud: total,
        })
    }
}

fn pick_listing(
    listings: &[StoreListing],
    preferred_supermarket: Option<Supermarket>,
) -> Option<&StoreListing> {
    if let Some(pref) = preferred_supermarket
        && let Some(found) = listings.iter().find(|l| l.supermarket == pref)
    {
        return Some(found);
    }
    listings.iter().min_by_key(|l| l.price_aud)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::recipe::{RecipeIngredient, RecipeStep};
    use crate::value_objects::{AuthorContext, Unit};

    fn make_ingredient(
        id: IngredientId,
        name: &str,
        aisle: Aisle,
        listings: Vec<StoreListing>,
    ) -> Ingredient {
        Ingredient {
            id,
            name: name.to_string(),
            default_aisle: aisle,
            dietary_flags: vec![],
            listings,
        }
    }

    #[test]
    fn scales_consolidates_groups_by_aisle_and_totals_aud() {
        let chicken = IngredientId::new();
        let onion = IngredientId::new();

        let mut catalog = HashMap::new();
        catalog.insert(
            chicken,
            make_ingredient(
                chicken,
                "Chicken Thigh Fillets",
                Aisle::MeatSeafood,
                vec![
                    StoreListing {
                        supermarket: Supermarket::Coles,
                        pack_measure: Measure::new(500.0, Unit::G).unwrap(),
                        price_aud: MoneyAud::from_cents(750).unwrap(),
                        is_staple: false,
                    },
                    StoreListing {
                        supermarket: Supermarket::Aldi,
                        pack_measure: Measure::new(500.0, Unit::G).unwrap(),
                        price_aud: MoneyAud::from_cents(650).unwrap(),
                        is_staple: false,
                    },
                ],
            ),
        );
        catalog.insert(
            onion,
            make_ingredient(
                onion,
                "Brown Onion",
                Aisle::Produce,
                vec![StoreListing {
                    supermarket: Supermarket::Coles,
                    pack_measure: Measure::new(1.0, Unit::Kg).unwrap(),
                    price_aud: MoneyAud::from_cents(250).unwrap(),
                    is_staple: true,
                }],
            ),
        );

        let r1 = Recipe::new_draft(
            RecipeId::new(),
            "Chicken Stir Fry".to_string(),
            "Quick".to_string(),
            2,
            10,
            10,
            vec![],
            vec![
                RecipeIngredient {
                    ingredient_id: chicken,
                    measure: Measure::new(300.0, Unit::G).unwrap(),
                    note: None,
                },
                RecipeIngredient {
                    ingredient_id: onion,
                    measure: Measure::new(200.0, Unit::G).unwrap(),
                    note: None,
                },
            ],
            vec![RecipeStep {
                position: 1,
                instruction: "Fry".to_string(),
            }],
            AuthorContext::Anonymous,
        )
        .unwrap();

        let r2 = Recipe::new_draft(
            RecipeId::new(),
            "Chicken Curry".to_string(),
            "Hearty".to_string(),
            4,
            15,
            25,
            vec![],
            vec![RecipeIngredient {
                ingredient_id: chicken,
                measure: Measure::new(0.4, Unit::Kg).unwrap(),
                note: None,
            }],
            vec![RecipeStep {
                position: 1,
                instruction: "Simmer".to_string(),
            }],
            AuthorContext::Anonymous,
        )
        .unwrap();

        let mut recipes = HashMap::new();
        recipes.insert(r1.id, r1.clone());
        recipes.insert(r2.id, r2.clone());

        // r1 scaled 2 -> 4 servings (600g chicken, 400g onion)
        // r2 scaled 4 -> 4 servings (0.4kg chicken)
        // Total chicken = 1.0kg -> 2 x 500g packs @ Aldi ($6.50 * 2 = $13.00)
        // Total onion = 400g -> 1 x 1kg bag @ Coles ($2.50)
        // Total = $15.50 (1550 cents)
        let list = ShoppingListBuilder::build(
            &[
                RecipeSelection {
                    recipe_id: r1.id,
                    servings: 4,
                },
                RecipeSelection {
                    recipe_id: r2.id,
                    servings: 4,
                },
            ],
            &recipes,
            &catalog,
            None,
        )
        .unwrap();

        assert_eq!(list.groups.len(), 2);
        assert_eq!(list.groups[0].aisle, Aisle::Produce);
        assert_eq!(list.groups[1].aisle, Aisle::MeatSeafood);

        let chicken_item = &list.groups[1].items[0];
        assert_eq!(chicken_item.chosen_supermarket, Some(Supermarket::Aldi));
        assert_eq!(chicken_item.estimated_packs, 2);
        assert_eq!(chicken_item.estimated_cost_aud.cents(), 1300);
        assert_eq!(list.estimated_total_aud.cents(), 1550);
    }

    #[test]
    fn honours_preferred_supermarket_when_stocked() {
        let chicken = IngredientId::new();
        let mut catalog = HashMap::new();
        catalog.insert(
            chicken,
            make_ingredient(
                chicken,
                "Chicken Thigh Fillets",
                Aisle::MeatSeafood,
                vec![
                    StoreListing {
                        supermarket: Supermarket::Coles,
                        pack_measure: Measure::new(500.0, Unit::G).unwrap(),
                        price_aud: MoneyAud::from_cents(750).unwrap(),
                        is_staple: false,
                    },
                    StoreListing {
                        supermarket: Supermarket::Aldi,
                        pack_measure: Measure::new(500.0, Unit::G).unwrap(),
                        price_aud: MoneyAud::from_cents(650).unwrap(),
                        is_staple: false,
                    },
                ],
            ),
        );

        let r1 = Recipe::new_draft(
            RecipeId::new(),
            "Simple Chicken".to_string(),
            "Quick".to_string(),
            2,
            5,
            10,
            vec![],
            vec![RecipeIngredient {
                ingredient_id: chicken,
                measure: Measure::new(500.0, Unit::G).unwrap(),
                note: None,
            }],
            vec![RecipeStep {
                position: 1,
                instruction: "Cook".to_string(),
            }],
            AuthorContext::Anonymous,
        )
        .unwrap();

        let mut recipes = HashMap::new();
        recipes.insert(r1.id, r1.clone());

        let list = ShoppingListBuilder::build(
            &[RecipeSelection {
                recipe_id: r1.id,
                servings: 2,
            }],
            &recipes,
            &catalog,
            Some(Supermarket::Coles),
        )
        .unwrap();

        let item = &list.groups[0].items[0];
        assert_eq!(item.chosen_supermarket, Some(Supermarket::Coles));
        assert_eq!(list.estimated_total_aud.cents(), 750);
    }
}
