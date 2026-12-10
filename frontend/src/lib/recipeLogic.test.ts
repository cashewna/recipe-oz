import { describe, expect, it } from 'vitest';
import { INGREDIENT_MAP, RECIPES } from '@/data/fixtures';
import {
  buildShoppingList,
  estimateCostPerServingCents,
  estimateRecipeCostCents,
  filterRecipes,
  formatAud,
  formatMeasure,
  getRecipeSupermarkets,
  matchPantry,
  scaleMeasure,
  sortRecipes,
} from '@/lib/recipeLogic';

describe('formatAud', () => {
  it('formats cents as Australian dollars', () => {
    expect(formatAud(450)).toBe('$4.50');
    expect(formatAud(1200)).toBe('$12.00');
    expect(formatAud(0)).toBe('$0.00');
  });
});

describe('scaleMeasure', () => {
  it('scales quantities proportionally and normalizes g->kg and ml->L at >=1000', () => {
    expect(scaleMeasure({ quantity: 200, unit: 'g' }, 4, 6)).toEqual({
      quantity: 300,
      unit: 'g',
    });
    expect(scaleMeasure({ quantity: 600, unit: 'g' }, 2, 4)).toEqual({
      quantity: 1.2,
      unit: 'kg',
    });
    expect(scaleMeasure({ quantity: 600, unit: 'ml' }, 2, 4)).toEqual({
      quantity: 1.2,
      unit: 'L',
    });
  });

  it('formats measures cleanly', () => {
    expect(formatMeasure({ quantity: 300, unit: 'g' })).toBe('300 g');
    expect(formatMeasure({ quantity: 1.5, unit: 'kg' })).toBe('1.5 kg');
  });
});

describe('filterRecipes', () => {
  it('filters by search query, supermarket availability, dietary tag, and max time', () => {
    const dhal = filterRecipes(RECIPES, INGREDIENT_MAP, {
      query: 'dhal',
      supermarket: null,
      diet: null,
      maxTimeMinutes: null,
    });
    expect(dhal.map((r) => r.slug)).toEqual(['aldi-budget-red-lentil-dhal']);

    // Aldi does not stock Basil Pesto Dip or White Miso Paste
    const aldiRecipes = filterRecipes(RECIPES, INGREDIENT_MAP, {
      query: '',
      supermarket: 'aldi',
      diet: null,
      maxTimeMinutes: null,
    });
    const aldiSlugs = aldiRecipes.map((r) => r.slug);
    expect(aldiSlugs).not.toContain('coles-roast-chook-pesto-pasta');
    expect(aldiSlugs).not.toContain('miso-glazed-tofu-stir-fry');
    expect(aldiSlugs).toContain('aldi-budget-red-lentil-dhal');

    const veganQuick = filterRecipes(RECIPES, INGREDIENT_MAP, {
      query: '',
      supermarket: null,
      diet: 'vegan',
      maxTimeMinutes: 30,
    });
    expect(veganQuick.map((r) => r.slug)).toEqual(['miso-glazed-tofu-stir-fry']);
  });

  it('derives available supermarkets and estimated recipe cost', () => {
    const chook = RECIPES.find((r) => r.slug === 'coles-roast-chook-pesto-pasta')!;
    expect(getRecipeSupermarkets(chook, INGREDIENT_MAP)).toEqual(['coles', 'woolworths']);
    expect(estimateRecipeCostCents(chook, INGREDIENT_MAP, 'coles')).toBeGreaterThan(0);
  });

  it('estimates pro-rata used-portion cost so DIY compares accurately against jar sauces while shopping list keeps full-pack totals', () => {
    const bulgogiJar = RECIPES.find((r) => r.slug === 'korean-beef-bulgogi-jar')!;
    const bulgogiDiy = RECIPES.find((r) => r.slug === 'korean-beef-bulgogi-diy')!;
    const butterChickenDiy = RECIPES.find((r) => r.slug === 'butter-chicken-diy-scratch')!;

    // Pro-rata DIY bulgogi (~$2.72/serve) is cheaper per serve than jar (~$2.87/serve)
    const jarPerServe = estimateCostPerServingCents(bulgogiJar, INGREDIENT_MAP);
    const diyPerServe = estimateCostPerServingCents(bulgogiDiy, INGREDIENT_MAP);
    expect(diyPerServe).toBeLessThan(jarPerServe);
    expect(diyPerServe).toBeLessThan(350);

    // Butter Chicken DIY uses tsp spices (garam masala, cumin) pro-rata, not full-pack spice jars
    const butterDiyPerServe = estimateCostPerServingCents(butterChickenDiy, INGREDIENT_MAP);
    expect(butterDiyPerServe).toBeLessThan(400);

    // Shopping list checkout total must still use full-pack counts
    const checkoutList = buildShoppingList(
      [{ recipeId: bulgogiDiy.id, servings: bulgogiDiy.servings }],
      RECIPES,
      INGREDIENT_MAP,
      'aldi',
    );
    expect(checkoutList.estimatedTotalCents).toBeGreaterThan(
      estimateRecipeCostCents(bulgogiDiy, INGREDIENT_MAP, 'aldi'),
    );
  });
});

describe('matchPantry', () => {
  it('ranks recipes by pantry coverage and computes one-stop supermarkets', () => {
    const owned = new Set(['ing-33', 'ing-01', 'ing-02', 'ing-36', 'ing-38']);
    const matches = matchPantry(RECIPES, INGREDIENT_MAP, owned);
    expect(matches[0].recipe.slug).toBe('aldi-budget-red-lentil-dhal');
    expect(matches[0].matchedCount).toBe(5);
    expect(matches[0].missingIngredients.map((i) => i.id)).toEqual(['ing-43']);
    expect(matches[0].coveragePercent).toBe(83);
    expect(matches[0].oneStopSupermarkets).toContain('aldi');
  });
});

describe('buildShoppingList', () => {
  it('consolidates scaled ingredients across recipes and groups by aisle', () => {
    const list = buildShoppingList(
      [
        { recipeId: 'rec-02', servings: 4 },
        { recipeId: 'rec-11', servings: 4 },
      ],
      RECIPES,
      INGREDIENT_MAP,
      'aldi',
    );

    expect(list.itemCount).toBeGreaterThan(0);
    expect(list.estimatedTotalCents).toBeGreaterThan(0);

    // Brown Onion is in both rec-02 (150g) and rec-11 (150g) -> consolidated 300g
    const produceGroup = list.groups.find((g) => g.aisle === 'produce');
    expect(produceGroup).toBeDefined();
    const onionItem = produceGroup!.items.find((i) => i.ingredient.id === 'ing-01');
    expect(onionItem?.totalMeasure).toEqual({ quantity: 300, unit: 'g' });
    expect(onionItem?.chosenListing.supermarket).toBe('aldi');
    expect(onionItem?.packCount).toBe(1);
  });
});

describe('sortRecipes', () => {
  it('sorts recipes by cook time, name, and cost per serving without mutating input', () => {
    const subset = RECIPES.slice(0, 4);
    const originalIds = subset.map((r) => r.id);

    const byTimeAsc = sortRecipes(subset, INGREDIENT_MAP, 'time', 'asc');
    expect(byTimeAsc.map((r) => r.prepMinutes + r.cookMinutes)).toEqual([17, 22, 25, 35]);

    const byTimeDesc = sortRecipes(subset, INGREDIENT_MAP, 'time', 'desc');
    expect(byTimeDesc.map((r) => r.prepMinutes + r.cookMinutes)).toEqual([35, 25, 22, 17]);

    const byNameAsc = sortRecipes(subset, INGREDIENT_MAP, 'name', 'asc');
    expect(byNameAsc.map((r) => r.title)).toEqual([
      'Aldi Budget Red Lentil Dhal',
      'Coles Roast Chook & Pesto Pasta',
      'Honey Soy Salmon Rice Bowl',
      'Weeknight Beef Mince San Choy Bow',
    ]);

    const byCostAsc = sortRecipes(subset, INGREDIENT_MAP, 'cost_per_serving', 'asc');
    const costsAsc = byCostAsc.map((r) =>
      Math.round(estimateRecipeCostCents(r, INGREDIENT_MAP) / r.servings),
    );
    expect(costsAsc).toEqual([...costsAsc].sort((a, b) => a - b));

    const byCostDesc = sortRecipes(subset, INGREDIENT_MAP, 'cost_per_serving', 'desc');
    const costsDesc = byCostDesc.map((r) =>
      Math.round(estimateRecipeCostCents(r, INGREDIENT_MAP) / r.servings),
    );
    expect(costsDesc).toEqual([...costsDesc].sort((a, b) => b - a));

    expect(subset.map((r) => r.id)).toEqual(originalIds);
  });
});
