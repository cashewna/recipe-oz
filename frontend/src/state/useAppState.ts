import { createMemo, createSignal } from 'solid-js';
import { INGREDIENT_MAP, INGREDIENTS, RECIPES } from '@/data/fixtures';
import {
  buildShoppingList,
  filterRecipes,
  matchPantry,
} from '@/lib/recipeLogic';
import type {
  DietaryTag,
  PantryMatch,
  Recipe,
  ShoppingList,
  ShoppingSelection,
  Supermarket,
} from '@/types/domain';

export type DraftId = 'A' | 'B' | 'C' | 'D';
export type AppView = 'browse' | 'pantry' | 'shopping';

export function createAppState() {
  const [activeDraft, setActiveDraft] = createSignal<DraftId>('A');
  const [activeView, setActiveView] = createSignal<AppView>('browse');
  const [selectedRecipeId, setSelectedRecipeId] = createSignal<string | null>(null);

  const [searchQuery, setSearchQuery] = createSignal('');
  const [selectedSupermarket, setSelectedSupermarket] = createSignal<Supermarket | null>(null);
  const [selectedDiet, setSelectedDiet] = createSignal<DietaryTag | null>(null);
  const [maxTimeMinutes, setMaxTimeMinutes] = createSignal<number | null>(null);

  const [servingOverrides, setServingOverrides] = createSignal<Record<string, number>>({});

  // Pre-seed 6 common Aussie pantry staples
  const [ownedIngredientIds, setOwnedIngredientIds] = createSignal<Set<string>>(
    new Set(['ing-01', 'ing-02', 'ing-35', 'ing-41', 'ing-31', 'ing-22']),
  );

  // Pre-seed 2 recipes in shopping list so Shopping List view is rich right away
  const [shoppingSelections, setShoppingSelections] = createSignal<ShoppingSelection[]>([
    { recipeId: 'rec-01', servings: 4 },
    { recipeId: 'rec-02', servings: 4 },
  ]);

  const [checkedShoppingIds, setCheckedShoppingIds] = createSignal<Set<string>>(new Set());
  const [preferredSupermarket, setPreferredSupermarket] = createSignal<Supermarket | null>(null);

  const filteredRecipes = createMemo<Recipe[]>(() =>
    filterRecipes(RECIPES, INGREDIENT_MAP, {
      query: searchQuery(),
      supermarket: selectedSupermarket(),
      diet: selectedDiet(),
      maxTimeMinutes: maxTimeMinutes(),
    }),
  );

  const selectedRecipe = createMemo<Recipe | null>(() => {
    const id = selectedRecipeId();
    return id ? RECIPES.find((r) => r.id === id) ?? null : null;
  });

  const pantryMatches = createMemo<PantryMatch[]>(() =>
    matchPantry(RECIPES, INGREDIENT_MAP, ownedIngredientIds()),
  );

  const shoppingList = createMemo<ShoppingList>(() =>
    buildShoppingList(
      shoppingSelections(),
      RECIPES,
      INGREDIENT_MAP,
      preferredSupermarket(),
    ),
  );

  function getRecipeServings(recipe: Recipe): number {
    return servingOverrides()[recipe.id] ?? recipe.servings;
  }

  function setRecipeServings(recipeId: string, servings: number) {
    const clamped = Math.max(1, Math.min(24, servings));
    setServingOverrides((prev) => ({ ...prev, [recipeId]: clamped }));
  }

  function toggleOwnedIngredient(ingredientId: string) {
    setOwnedIngredientIds((prev) => {
      const next = new Set(prev);
      if (next.has(ingredientId)) {
        next.delete(ingredientId);
      } else {
        next.add(ingredientId);
      }
      return next;
    });
  }

  function addToShoppingList(recipeId: string, servings: number) {
    setShoppingSelections((prev) => {
      const existing = prev.find((s) => s.recipeId === recipeId);
      if (existing) {
        return prev.map((s) => (s.recipeId === recipeId ? { ...s, servings } : s));
      }
      return [...prev, { recipeId, servings }];
    });
  }

  function updateShoppingServings(recipeId: string, servings: number) {
    if (servings <= 0) {
      removeFromShoppingList(recipeId);
      return;
    }
    setShoppingSelections((prev) =>
      prev.map((s) => (s.recipeId === recipeId ? { ...s, servings } : s)),
    );
  }

  function removeFromShoppingList(recipeId: string) {
    setShoppingSelections((prev) => prev.filter((s) => s.recipeId !== recipeId));
  }

  function toggleCheckedItem(ingredientId: string) {
    setCheckedShoppingIds((prev) => {
      const next = new Set(prev);
      if (next.has(ingredientId)) {
        next.delete(ingredientId);
      } else {
        next.add(ingredientId);
      }
      return next;
    });
  }

  function clearFilters() {
    setSearchQuery('');
    setSelectedSupermarket(null);
    setSelectedDiet(null);
    setMaxTimeMinutes(null);
  }

  function openRecipe(recipeId: string) {
    setSelectedRecipeId(recipeId);
    setActiveView('browse');
  }

  return {
    ingredients: INGREDIENTS,
    ingredientMap: INGREDIENT_MAP,
    allRecipes: RECIPES,
    activeDraft,
    setActiveDraft,
    activeView,
    setActiveView,
    selectedRecipeId,
    setSelectedRecipeId,
    selectedRecipe,
    openRecipe,
    searchQuery,
    setSearchQuery,
    selectedSupermarket,
    setSelectedSupermarket,
    selectedDiet,
    setSelectedDiet,
    maxTimeMinutes,
    setMaxTimeMinutes,
    clearFilters,
    filteredRecipes,
    getRecipeServings,
    setRecipeServings,
    ownedIngredientIds,
    toggleOwnedIngredient,
    pantryMatches,
    shoppingSelections,
    addToShoppingList,
    updateShoppingServings,
    removeFromShoppingList,
    checkedShoppingIds,
    toggleCheckedItem,
    preferredSupermarket,
    setPreferredSupermarket,
    shoppingList,
  };
}

export type AppState = ReturnType<typeof createAppState>;
