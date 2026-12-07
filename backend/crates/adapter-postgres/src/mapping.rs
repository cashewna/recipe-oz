use recipe_oz_application::AppError;
use recipe_oz_domain::{Aisle, DietaryTag, RecipeStatus, Supermarket, Unit};

pub fn supermarket_to_str(s: Supermarket) -> &'static str {
    match s {
        Supermarket::Coles => "coles",
        Supermarket::Woolworths => "woolworths",
        Supermarket::Aldi => "aldi",
    }
}

pub fn str_to_supermarket(s: &str) -> Result<Supermarket, AppError> {
    match s {
        "coles" => Ok(Supermarket::Coles),
        "woolworths" => Ok(Supermarket::Woolworths),
        "aldi" => Ok(Supermarket::Aldi),
        other => Err(AppError::Internal(format!("unknown supermarket: {other}"))),
    }
}

pub fn aisle_to_str(a: Aisle) -> &'static str {
    match a {
        Aisle::Produce => "produce",
        Aisle::MeatSeafood => "meat_seafood",
        Aisle::DairyEggs => "dairy_eggs",
        Aisle::Bakery => "bakery",
        Aisle::Pantry => "pantry",
        Aisle::TinnedJarred => "tinned_jarred",
        Aisle::SpicesCondiments => "spices_condiments",
        Aisle::Frozen => "frozen",
        Aisle::FridgeDeli => "fridge_deli",
        Aisle::Other => "other",
    }
}

pub fn str_to_aisle(s: &str) -> Result<Aisle, AppError> {
    match s {
        "produce" => Ok(Aisle::Produce),
        "meat_seafood" => Ok(Aisle::MeatSeafood),
        "dairy_eggs" => Ok(Aisle::DairyEggs),
        "bakery" => Ok(Aisle::Bakery),
        "pantry" => Ok(Aisle::Pantry),
        "tinned_jarred" => Ok(Aisle::TinnedJarred),
        "spices_condiments" => Ok(Aisle::SpicesCondiments),
        "frozen" => Ok(Aisle::Frozen),
        "fridge_deli" => Ok(Aisle::FridgeDeli),
        "other" => Ok(Aisle::Other),
        other => Err(AppError::Internal(format!("unknown aisle: {other}"))),
    }
}

pub fn unit_to_str(u: Unit) -> &'static str {
    match u {
        Unit::G => "g",
        Unit::Kg => "kg",
        Unit::Ml => "ml",
        Unit::L => "L",
        Unit::Tsp => "tsp",
        Unit::Tbsp => "tbsp",
        Unit::Cup => "cup",
        Unit::Each => "each",
        Unit::Bunch => "bunch",
        Unit::Tin => "tin",
        Unit::Pkt => "pkt",
    }
}

pub fn str_to_unit(s: &str) -> Result<Unit, AppError> {
    match s {
        "g" => Ok(Unit::G),
        "kg" => Ok(Unit::Kg),
        "ml" => Ok(Unit::Ml),
        "L" => Ok(Unit::L),
        "tsp" => Ok(Unit::Tsp),
        "tbsp" => Ok(Unit::Tbsp),
        "cup" => Ok(Unit::Cup),
        "each" => Ok(Unit::Each),
        "bunch" => Ok(Unit::Bunch),
        "tin" => Ok(Unit::Tin),
        "pkt" => Ok(Unit::Pkt),
        other => Err(AppError::Internal(format!("unknown unit: {other}"))),
    }
}

pub fn dietary_to_str(d: DietaryTag) -> &'static str {
    match d {
        DietaryTag::Vegetarian => "vegetarian",
        DietaryTag::Vegan => "vegan",
        DietaryTag::GlutenFree => "gluten_free",
        DietaryTag::DairyFree => "dairy_free",
        DietaryTag::NutFree => "nut_free",
        DietaryTag::QuickUnder30Min => "quick_under30_min",
        DietaryTag::BudgetFriendly => "budget_friendly",
    }
}

pub fn str_to_dietary(s: &str) -> Result<DietaryTag, AppError> {
    match s {
        "vegetarian" => Ok(DietaryTag::Vegetarian),
        "vegan" => Ok(DietaryTag::Vegan),
        "gluten_free" => Ok(DietaryTag::GlutenFree),
        "dairy_free" => Ok(DietaryTag::DairyFree),
        "nut_free" => Ok(DietaryTag::NutFree),
        "quick_under30_min" => Ok(DietaryTag::QuickUnder30Min),
        "budget_friendly" => Ok(DietaryTag::BudgetFriendly),
        other => Err(AppError::Internal(format!("unknown dietary tag: {other}"))),
    }
}

pub fn status_to_str(s: RecipeStatus) -> &'static str {
    match s {
        RecipeStatus::Draft => "draft",
        RecipeStatus::Published => "published",
    }
}

pub fn str_to_status(s: &str) -> Result<RecipeStatus, AppError> {
    match s {
        "draft" => Ok(RecipeStatus::Draft),
        "published" => Ok(RecipeStatus::Published),
        other => Err(AppError::Internal(format!(
            "unknown recipe status: {other}"
        ))),
    }
}
