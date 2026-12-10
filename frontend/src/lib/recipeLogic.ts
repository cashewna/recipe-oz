import {
  AISLE_LABELS,
  AISLE_ORDER,
  type DietaryTag,
  type Ingredient,
  type Measure,
  type PantryMatch,
  type Recipe,
  type ShoppingList,
  type ShoppingListItem,
  type ShoppingSelection,
  type StoreListing,
  type Supermarket,
  type Unit,
} from '@/types/domain';

const ALL_STORES: Supermarket[] = ['coles', 'woolworths', 'aldi'];

export function formatAud(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function roundQty(value: number): number {
  return Math.round(value * 100) / 100;
}

export function normalizeMeasure(measure: Measure): Measure {
  if (measure.unit === 'g' && measure.quantity >= 1000) {
    return { quantity: roundQty(measure.quantity / 1000), unit: 'kg' };
  }
  if (measure.unit === 'ml' && measure.quantity >= 1000) {
    return { quantity: roundQty(measure.quantity / 1000), unit: 'L' };
  }
  return { quantity: roundQty(measure.quantity), unit: measure.unit };
}

export function scaleMeasure(
  measure: Measure,
  baseServings: number,
  targetServings: number,
): Measure {
  const ratio = baseServings > 0 ? targetServings / baseServings : 1;
  return normalizeMeasure({
    quantity: measure.quantity * ratio,
    unit: measure.unit,
  });
}

export function formatMeasure(measure: Measure): string {
  const q = Number.isInteger(measure.quantity)
    ? String(measure.quantity)
    : String(roundQty(measure.quantity));
  return `${q} ${measure.unit}`;
}

function toBaseQuantity(measure: Measure): { quantity: number; family: 'mass' | 'vol' | Unit } {
  if (measure.unit === 'kg') return { quantity: measure.quantity * 1000, family: 'mass' };
  if (measure.unit === 'g') return { quantity: measure.quantity, family: 'mass' };
  if (measure.unit === 'L') return { quantity: measure.quantity * 1000, family: 'vol' };
  if (measure.unit === 'ml') return { quantity: measure.quantity, family: 'vol' };
  return { quantity: measure.quantity, family: measure.unit };
}

function addMeasures(a: Measure, b: Measure): Measure {
  const ba = toBaseQuantity(a);
  const bb = toBaseQuantity(b);
  if (ba.family === 'mass' && bb.family === 'mass') {
    return normalizeMeasure({ quantity: ba.quantity + bb.quantity, unit: 'g' });
  }
  if (ba.family === 'vol' && bb.family === 'vol') {
    return normalizeMeasure({ quantity: ba.quantity + bb.quantity, unit: 'ml' });
  }
  if (a.unit === b.unit) {
    return normalizeMeasure({ quantity: a.quantity + b.quantity, unit: a.unit });
  }
  return a;
}

const SPOON_CUP_APPROX_BASE: Partial<Record<Unit, number>> = {
  tsp: 5,
  tbsp: 20,
  cup: 250,
};

function computeUsedRatio(needed: Measure, pack: Measure): number {
  const bn = toBaseQuantity(needed);
  const bp = toBaseQuantity(pack);
  if (bp.quantity <= 0) return 1;
  if (bn.family === bp.family) {
    return bn.quantity / bp.quantity;
  }
  const approxPerUnit = SPOON_CUP_APPROX_BASE[needed.unit];
  if (approxPerUnit !== undefined && (bp.family === 'mass' || bp.family === 'vol')) {
    return (needed.quantity * approxPerUnit) / bp.quantity;
  }
  return 1;
}

function computePackCount(needed: Measure, pack: Measure): number {
  const bn = toBaseQuantity(needed);
  const bp = toBaseQuantity(pack);
  if (bn.family === bp.family && bp.quantity > 0) {
    return Math.max(1, Math.ceil(bn.quantity / bp.quantity));
  }
  return 1;
}

export function pickBestListing(
  ingredient: Ingredient,
  preferredSupermarket: Supermarket | null,
): StoreListing {
  if (preferredSupermarket) {
    const preferred = ingredient.listings.find((l) => l.supermarket === preferredSupermarket);
    if (preferred) return preferred;
  }
  return [...ingredient.listings].sort((a, b) => a.priceCents - b.priceCents)[0];
}

export function getRecipeSupermarkets(
  recipe: Recipe,
  ingredientMap: Record<string, Ingredient>,
): Supermarket[] {
  return ALL_STORES.filter((store) =>
    recipe.ingredients.every((ri) => {
      const ing = ingredientMap[ri.ingredientId];
      return ing ? ing.listings.some((l) => l.supermarket === store) : false;
    }),
  );
}

export function estimateRecipeCostCents(
  recipe: Recipe,
  ingredientMap: Record<string, Ingredient>,
  preferredSupermarket: Supermarket | null = null,
): number {
  const total = recipe.ingredients.reduce((sum, ri) => {
    const ing = ingredientMap[ri.ingredientId];
    if (!ing || ing.listings.length === 0) return sum;
    const listing = pickBestListing(ing, preferredSupermarket);
    const ratio = computeUsedRatio(ri.measure, listing.packMeasure);
    return sum + listing.priceCents * ratio;
  }, 0);
  return Math.round(total);
}

export type RecipeSortBy = 'time' | 'name' | 'cost_per_serving';
export type SortDirection = 'asc' | 'desc';

export function estimateCostPerServingCents(
  recipe: Recipe,
  ingredientMap: Record<string, Ingredient>,
  preferredSupermarket: Supermarket | null = null,
): number {
  const total = estimateRecipeCostCents(recipe, ingredientMap, preferredSupermarket);
  return recipe.servings > 0 ? Math.round(total / recipe.servings) : total;
}

export function sortRecipes(
  recipes: Recipe[],
  ingredientMap: Record<string, Ingredient>,
  sortBy: RecipeSortBy,
  direction: SortDirection = 'asc',
  preferredSupermarket: Supermarket | null = null,
): Recipe[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...recipes].sort((a, b) => {
    let cmp = 0;
    if (sortBy === 'time') {
      cmp = a.prepMinutes + a.cookMinutes - (b.prepMinutes + b.cookMinutes);
    } else if (sortBy === 'cost_per_serving') {
      cmp =
        estimateCostPerServingCents(a, ingredientMap, preferredSupermarket) -
        estimateCostPerServingCents(b, ingredientMap, preferredSupermarket);
    } else {
      cmp = a.title.localeCompare(b.title);
    }
    if (cmp !== 0) return cmp * factor;
    return a.title.localeCompare(b.title);
  });
}

export interface RecipeFilterOptions {
  query: string;
  supermarket: Supermarket | null;
  diet: DietaryTag | null;
  maxTimeMinutes: number | null;
}

export function filterRecipes(
  recipes: Recipe[],
  ingredientMap: Record<string, Ingredient>,
  filters: RecipeFilterOptions,
): Recipe[] {
  const q = filters.query.trim().toLowerCase();
  return recipes.filter((recipe) => {
    if (q) {
      const matchesText =
        recipe.title.toLowerCase().includes(q) ||
        recipe.summary.toLowerCase().includes(q) ||
        recipe.ingredients.some((ri) =>
          ingredientMap[ri.ingredientId]?.name.toLowerCase().includes(q),
        );
      if (!matchesText) return false;
    }

    if (filters.supermarket) {
      const stores = getRecipeSupermarkets(recipe, ingredientMap);
      if (!stores.includes(filters.supermarket)) return false;
    }

    if (filters.diet && !recipe.dietaryTags.includes(filters.diet)) {
      return false;
    }

    if (
      filters.maxTimeMinutes !== null &&
      recipe.prepMinutes + recipe.cookMinutes > filters.maxTimeMinutes
    ) {
      return false;
    }

    return true;
  });
}

export function matchPantry(
  recipes: Recipe[],
  ingredientMap: Record<string, Ingredient>,
  ownedIngredientIds: Set<string>,
): PantryMatch[] {
  return recipes
    .map((recipe) => {
      const totalIngredients = recipe.ingredients.length;
      const missingIngredients: Ingredient[] = [];
      let matchedCount = 0;

      for (const ri of recipe.ingredients) {
        if (ownedIngredientIds.has(ri.ingredientId)) {
          matchedCount += 1;
        } else {
          const ing = ingredientMap[ri.ingredientId];
          if (ing) missingIngredients.push(ing);
        }
      }

      const coveragePercent =
        totalIngredients > 0 ? Math.round((matchedCount / totalIngredients) * 100) : 0;

      const oneStopSupermarkets = ALL_STORES.filter((store) =>
        missingIngredients.every((ing) => ing.listings.some((l) => l.supermarket === store)),
      );

      return {
        recipe,
        matchedCount,
        totalIngredients,
        missingIngredients,
        coveragePercent,
        oneStopSupermarkets,
      };
    })
    .sort((a, b) => {
      if (b.coveragePercent !== a.coveragePercent) {
        return b.coveragePercent - a.coveragePercent;
      }
      return a.missingIngredients.length - b.missingIngredients.length;
    });
}

export function buildShoppingList(
  selections: ShoppingSelection[],
  recipes: Recipe[],
  ingredientMap: Record<string, Ingredient>,
  preferredSupermarket: Supermarket | null = null,
): ShoppingList {
  const recipeMap = new Map(recipes.map((r) => [r.id, r]));
  const aggregated = new Map<string, { ingredient: Ingredient; totalMeasure: Measure }>();

  for (const sel of selections) {
    if (sel.servings <= 0) continue;
    const recipe = recipeMap.get(sel.recipeId);
    if (!recipe) continue;

    for (const ri of recipe.ingredients) {
      const ing = ingredientMap[ri.ingredientId];
      if (!ing) continue;
      const scaled = scaleMeasure(ri.measure, recipe.servings, sel.servings);
      const existing = aggregated.get(ing.id);
      if (existing) {
        existing.totalMeasure = addMeasures(existing.totalMeasure, scaled);
      } else {
        aggregated.set(ing.id, { ingredient: ing, totalMeasure: scaled });
      }
    }
  }

  const itemsByAisle = new Map<string, ShoppingListItem[]>();
  let estimatedTotalCents = 0;
  let itemCount = 0;

  for (const { ingredient, totalMeasure } of aggregated.values()) {
    if (ingredient.listings.length === 0) continue;
    const chosenListing = pickBestListing(ingredient, preferredSupermarket);
    const packCount = computePackCount(totalMeasure, chosenListing.packMeasure);
    const estimatedCents = chosenListing.priceCents * packCount;

    estimatedTotalCents += estimatedCents;
    itemCount += 1;

    const item: ShoppingListItem = {
      ingredient,
      aisle: ingredient.defaultAisle,
      totalMeasure,
      chosenListing,
      packCount,
      estimatedCents,
    };

    const list = itemsByAisle.get(ingredient.defaultAisle) ?? [];
    list.push(item);
    itemsByAisle.set(ingredient.defaultAisle, list);
  }

  const groups = AISLE_ORDER.filter((aisle) => (itemsByAisle.get(aisle)?.length ?? 0) > 0).map(
    (aisle) => ({
      aisle,
      label: AISLE_LABELS[aisle],
      items: (itemsByAisle.get(aisle) ?? []).sort((a, b) =>
        a.ingredient.name.localeCompare(b.ingredient.name),
      ),
    }),
  );

  return {
    groups,
    estimatedTotalCents,
    itemCount,
  };
}
