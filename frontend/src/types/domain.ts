export type Supermarket = 'coles' | 'woolworths' | 'aldi';

export type Aisle =
  | 'produce'
  | 'meat_seafood'
  | 'dairy_eggs'
  | 'bakery'
  | 'pantry'
  | 'tinned_jarred'
  | 'spices_condiments'
  | 'frozen'
  | 'fridge_deli'
  | 'other';

export type Unit =
  | 'g'
  | 'kg'
  | 'ml'
  | 'L'
  | 'tsp'
  | 'tbsp'
  | 'cup'
  | 'each'
  | 'bunch'
  | 'tin'
  | 'pkt';

export type DietaryTag =
  | 'vegetarian'
  | 'vegan'
  | 'gluten_free'
  | 'dairy_free'
  | 'nut_free'
  | 'quick_under30_min'
  | 'budget_friendly';

export interface Measure {
  quantity: number;
  unit: Unit;
}

export interface StoreListing {
  supermarket: Supermarket;
  packMeasure: Measure;
  priceCents: number;
  isStaple: boolean;
}

export interface Ingredient {
  id: string;
  name: string;
  defaultAisle: Aisle;
  dietaryFlags: DietaryTag[];
  listings: StoreListing[];
}

export interface RecipeIngredient {
  ingredientId: string;
  measure: Measure;
  note?: string;
}

export interface RecipeStep {
  position: number;
  instruction: string;
}

export type RecipeStatus = 'draft' | 'published';

export type RecipeMotif =
  | 'pasta'
  | 'curry'
  | 'salmon'
  | 'bowl'
  | 'traybake'
  | 'toast'
  | 'risotto'
  | 'stirfry';

export interface Recipe {
  id: string;
  slug: string;
  title: string;
  summary: string;
  servings: number;
  prepMinutes: number;
  cookMinutes: number;
  status: RecipeStatus;
  dietaryTags: DietaryTag[];
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  motif: RecipeMotif;
}

export interface PantryMatch {
  recipe: Recipe;
  matchedCount: number;
  totalIngredients: number;
  missingIngredients: Ingredient[];
  coveragePercent: number;
  oneStopSupermarkets: Supermarket[];
}

export interface ShoppingSelection {
  recipeId: string;
  servings: number;
}

export interface ShoppingListItem {
  ingredient: Ingredient;
  aisle: Aisle;
  totalMeasure: Measure;
  chosenListing: StoreListing;
  packCount: number;
  estimatedCents: number;
}

export interface ShoppingList {
  groups: { aisle: Aisle; label: string; items: ShoppingListItem[] }[];
  estimatedTotalCents: number;
  itemCount: number;
}

export const SUPERMARKET_META: Record<
  Supermarket,
  { name: string; short: string; hex: string; bgTint: string; textTint: string; borderTint: string }
> = {
  coles: {
    name: 'Coles',
    short: 'Coles',
    hex: '#E01A22',
    bgTint: 'bg-red-50',
    textTint: 'text-red-700',
    borderTint: 'border-red-200',
  },
  woolworths: {
    name: 'Woolworths',
    short: 'Woolies',
    hex: '#125430',
    bgTint: 'bg-emerald-50',
    textTint: 'text-emerald-800',
    borderTint: 'border-emerald-200',
  },
  aldi: {
    name: 'ALDI',
    short: 'Aldi',
    hex: '#00529B',
    bgTint: 'bg-blue-50',
    textTint: 'text-blue-800',
    borderTint: 'border-blue-200',
  },
};

export const AISLE_ORDER: Aisle[] = [
  'produce',
  'bakery',
  'fridge_deli',
  'meat_seafood',
  'dairy_eggs',
  'pantry',
  'tinned_jarred',
  'spices_condiments',
  'frozen',
  'other',
];

export const AISLE_LABELS: Record<Aisle, string> = {
  produce: 'Fresh Produce',
  meat_seafood: 'Meat & Seafood',
  dairy_eggs: 'Dairy & Eggs',
  bakery: 'Bakery',
  pantry: 'Pantry & Grains',
  tinned_jarred: 'Tinned & Jarred',
  spices_condiments: 'Spices, Oils & Sauces',
  frozen: 'Frozen',
  fridge_deli: 'Fridge & Deli',
  other: 'Other',
};

export const ALL_UNITS: Unit[] = [
  'g',
  'kg',
  'ml',
  'L',
  'tsp',
  'tbsp',
  'cup',
  'each',
  'bunch',
  'tin',
  'pkt',
];

export const ALL_DIETARY_TAGS: DietaryTag[] = [
  'vegetarian',
  'vegan',
  'gluten_free',
  'dairy_free',
  'nut_free',
  'quick_under30_min',
  'budget_friendly',
];

export const DIETARY_LABELS: Record<DietaryTag, string> = {
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  gluten_free: 'Gluten Free',
  dairy_free: 'Dairy Free',
  nut_free: 'Nut Free',
  quick_under30_min: 'Under 30 Min',
  budget_friendly: 'Budget Friendly',
};
