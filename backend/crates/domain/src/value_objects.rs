use crate::error::DomainError;
use serde::{Deserialize, Serialize};
use std::fmt;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Supermarket {
    Coles,
    Woolworths,
    Aldi,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Aisle {
    Produce,
    MeatSeafood,
    DairyEggs,
    Bakery,
    Pantry,
    TinnedJarred,
    SpicesCondiments,
    Frozen,
    FridgeDeli,
    Other,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Unit {
    G,
    Kg,
    Ml,
    #[serde(rename = "L")]
    L,
    Tsp,
    Tbsp,
    Cup,
    Each,
    Bunch,
    Tin,
    Pkt,
}

impl fmt::Display for Unit {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let s = match self {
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
        };
        f.write_str(s)
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct Measure {
    quantity: f64,
    unit: Unit,
}

impl Measure {
    pub fn new(quantity: f64, unit: Unit) -> Result<Self, DomainError> {
        if !quantity.is_finite() || quantity <= 0.0 {
            return Err(DomainError::InvalidMeasureQuantity);
        }
        Ok(Self { quantity, unit })
    }

    pub fn quantity(&self) -> f64 {
        self.quantity
    }

    pub fn unit(&self) -> Unit {
        self.unit
    }

    pub fn scale(self, from_servings: u16, to_servings: u16) -> Result<Self, DomainError> {
        if from_servings == 0 || to_servings == 0 {
            return Err(DomainError::InvalidServings);
        }
        let scaled = self.quantity * (f64::from(to_servings) / f64::from(from_servings));
        Self::new(scaled, self.unit)
    }

    pub fn try_add(self, other: Self) -> Result<Self, DomainError> {
        if self.unit == other.unit {
            return Self::new(self.quantity + other.quantity, self.unit);
        }
        match (self.unit, other.unit) {
            (Unit::G, Unit::Kg) => Self::new(self.quantity / 1000.0 + other.quantity, Unit::Kg),
            (Unit::Kg, Unit::G) => Self::new(self.quantity + other.quantity / 1000.0, Unit::Kg),
            (Unit::Ml, Unit::L) => Self::new(self.quantity / 1000.0 + other.quantity, Unit::L),
            (Unit::L, Unit::Ml) => Self::new(self.quantity + other.quantity / 1000.0, Unit::L),
            _ => Err(DomainError::IncompatibleUnits(
                self.unit.to_string(),
                other.unit.to_string(),
            )),
        }
    }

    /// Ratio of `self` needed per `pack` if units are compatible (e.g. 600g / 500g = 1.2).
    pub fn ratio_of(self, pack: Self) -> Option<f64> {
        if self.unit == pack.unit {
            return Some(self.quantity / pack.quantity);
        }
        match (self.unit, pack.unit) {
            (Unit::G, Unit::Kg) => Some(self.quantity / (pack.quantity * 1000.0)),
            (Unit::Kg, Unit::G) => Some((self.quantity * 1000.0) / pack.quantity),
            (Unit::Ml, Unit::L) => Some(self.quantity / (pack.quantity * 1000.0)),
            (Unit::L, Unit::Ml) => Some((self.quantity * 1000.0) / pack.quantity),
            _ => None,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Default, Serialize, Deserialize)]
pub struct MoneyAud(i64);

impl MoneyAud {
    pub fn from_cents(cents: i64) -> Result<Self, DomainError> {
        if cents < 0 {
            return Err(DomainError::NegativeMoney);
        }
        Ok(Self(cents))
    }

    pub fn zero() -> Self {
        Self(0)
    }

    pub fn cents(self) -> i64 {
        self.0
    }

    pub fn checked_add(self, other: Self) -> Self {
        Self(self.0.saturating_add(other.0))
    }

    pub fn mul_count(self, count: u32) -> Self {
        Self(self.0.saturating_mul(i64::from(count)))
    }
}

impl fmt::Display for MoneyAud {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let dollars = self.0 / 100;
        let cents = self.0 % 100;
        write!(f, "${dollars}.{cents:02}")
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DietaryTag {
    Vegetarian,
    Vegan,
    GlutenFree,
    DairyFree,
    NutFree,
    QuickUnder30Min,
    BudgetFriendly,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AuthorContext {
    Anonymous,
    Authenticated(uuid::Uuid),
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn measure_rejects_non_positive_or_non_finite() {
        assert_eq!(
            Measure::new(0.0, Unit::G),
            Err(DomainError::InvalidMeasureQuantity)
        );
        assert_eq!(
            Measure::new(-5.0, Unit::G),
            Err(DomainError::InvalidMeasureQuantity)
        );
        assert_eq!(
            Measure::new(f64::NAN, Unit::G),
            Err(DomainError::InvalidMeasureQuantity)
        );
        assert_eq!(
            Measure::new(f64::INFINITY, Unit::Ml),
            Err(DomainError::InvalidMeasureQuantity)
        );
    }

    #[test]
    fn measure_scales_by_servings() {
        let m = Measure::new(200.0, Unit::G).unwrap();
        let scaled = m.scale(4, 6).unwrap();
        assert_eq!(scaled.unit(), Unit::G);
        assert!((scaled.quantity() - 300.0).abs() < 1e-6);

        assert_eq!(m.scale(0, 4), Err(DomainError::InvalidServings));
        assert_eq!(m.scale(4, 0), Err(DomainError::InvalidServings));
    }

    #[test]
    fn measure_adds_compatible_metric_units() {
        let a = Measure::new(500.0, Unit::G).unwrap();
        let b = Measure::new(0.75, Unit::Kg).unwrap();
        let sum = a.try_add(b).unwrap();
        assert_eq!(sum.unit(), Unit::Kg);
        assert!((sum.quantity() - 1.25).abs() < 1e-6);

        let vol_a = Measure::new(750.0, Unit::Ml).unwrap();
        let vol_b = Measure::new(0.5, Unit::L).unwrap();
        let vol_sum = vol_a.try_add(vol_b).unwrap();
        assert_eq!(vol_sum.unit(), Unit::L);
        assert!((vol_sum.quantity() - 1.25).abs() < 1e-6);

        let incompatible = a.try_add(vol_a);
        assert!(matches!(
            incompatible,
            Err(DomainError::IncompatibleUnits(_, _))
        ));
    }

    #[test]
    fn money_aud_formats_and_rejects_negative() {
        assert_eq!(MoneyAud::from_cents(-1), Err(DomainError::NegativeMoney));
        let price = MoneyAud::from_cents(450).unwrap();
        assert_eq!(price.to_string(), "$4.50");
        assert_eq!(MoneyAud::from_cents(105).unwrap().to_string(), "$1.05");
        assert_eq!(price.mul_count(3).cents(), 1350);
    }
}
