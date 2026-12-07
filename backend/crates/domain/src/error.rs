use thiserror::Error;

#[derive(Debug, Error, Clone, PartialEq, Eq)]
pub enum DomainError {
    #[error("measure quantity must be positive and finite")]
    InvalidMeasureQuantity,
    #[error("servings must be at least 1")]
    InvalidServings,
    #[error("title must not be empty")]
    EmptyTitle,
    #[error("slug must not be empty")]
    EmptySlug,
    #[error("cannot publish a recipe without at least one ingredient")]
    MissingIngredientsToPublish,
    #[error("cannot publish a recipe without at least one step")]
    MissingStepsToPublish,
    #[error("incompatible units for consolidation: {0} and {1}")]
    IncompatibleUnits(String, String),
    #[error("money amount cannot be negative")]
    NegativeMoney,
    #[error("recipe not found")]
    NotFound,
}
