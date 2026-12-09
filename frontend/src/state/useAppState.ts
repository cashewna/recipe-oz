import { createMemo, createSignal } from 'solid-js';
import {
  apiPantryMatchToDomain,
  apiShoppingListToDomain,
  buildShoppingListApi,
  createRecipe,
  inferRecipeMotif,
  listIngredients,
  listRecipes,
  matchPantryApi,
  publishRecipe,
  updateRecipe,
  type RecipeInput,
} from '@/api/client';
import { INGREDIENTS, RECIPES } from '@/data/fixtures';
import {
  buildShoppingList,
  filterRecipes,
  matchPantry,
  sortRecipes,
  type RecipeSortBy,
  type SortDirection,
} from '@/lib/recipeLogic';
import {
  loadPersistedState,
  savePersistedState,
  type RecipesViewMode,
} from '@/lib/storage';
import type {
  DietaryTag,
  Ingredient,
  PantryMatch,
  Recipe,
  ShoppingList,
  ShoppingSelection,
  Supermarket,
} from '@/types/domain';

export type AppView = 'browse' | 'pantry' | 'shopping';
export type DataSource = 'fixtures' | 'api';

function slugifyTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'custom-recipe'
  );
}

export function createAppState() {
  const initialPersisted = loadPersistedState().state;

  const [ingredients, setIngredients] = createSignal<Ingredient[]>(INGREDIENTS);
  const [allRecipes, setAllRecipes] = createSignal<Recipe[]>(RECIPES);
  const [dataSource, setDataSource] = createSignal<DataSource>('fixtures');
  const [isSyncing, setIsSyncing] = createSignal(false);
  const [apiError, setApiError] = createSignal<string | null>(null);

  const [activeView, setActiveView] = createSignal<AppView>('browse');
  const [selectedRecipeId, setSelectedRecipeId] = createSignal<string | null>(null);
  const [recipesViewMode, setRecipesViewModeSignal] = createSignal<RecipesViewMode>(
    initialPersisted.recipesViewMode,
  );

  const [searchQuery, setSearchQuery] = createSignal('');
  const [selectedSupermarket, setSelectedSupermarket] = createSignal<Supermarket | null>(null);
  const [selectedDiet, setSelectedDiet] = createSignal<DietaryTag | null>(null);
  const [maxTimeMinutes, setMaxTimeMinutes] = createSignal<number | null>(null);
  const [sortBy, setSortBy] = createSignal<RecipeSortBy>('name');
  const [sortDirection, setSortDirection] = createSignal<SortDirection>('asc');

  function toggleSort(field: RecipeSortBy) {
    if (sortBy() === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDirection('asc');
    }
  }

  const [servingOverrides, setServingOverrides] = createSignal<Record<string, number>>({});

  const [ownedIngredientIds, setOwnedIngredientIds] = createSignal<Set<string>>(
    new Set(initialPersisted.ownedIngredientIds),
  );
  const [shoppingSelections, setShoppingSelections] = createSignal<ShoppingSelection[]>(
    initialPersisted.shoppingSelections,
  );
  const [checkedShoppingIds, setCheckedShoppingIds] = createSignal<Set<string>>(
    new Set(initialPersisted.checkedShoppingIds),
  );
  const [preferredSupermarket, setPreferredSupermarketSignal] = createSignal<Supermarket | null>(
    initialPersisted.preferredSupermarket,
  );

  const [serverPantryMatches, setServerPantryMatches] = createSignal<PantryMatch[] | null>(null);
  const [serverShoppingList, setServerShoppingList] = createSignal<ShoppingList | null>(null);

  const ingredientMap = createMemo<Record<string, Ingredient>>(() =>
    Object.fromEntries(ingredients().map((item) => [item.id, item])),
  );

  const recipeMap = createMemo<Record<string, Recipe>>(() =>
    Object.fromEntries(allRecipes().map((item) => [item.id, item])),
  );

  function persistSnapshot() {
    savePersistedState({
      ownedIngredientIds: [...ownedIngredientIds()],
      shoppingSelections: shoppingSelections(),
      checkedShoppingIds: [...checkedShoppingIds()],
      preferredSupermarket: preferredSupermarket(),
      recipesViewMode: recipesViewMode(),
    });
  }

  async function refreshServerPantry(
    ownedIds: Set<string>,
    pref: Supermarket | null,
    rMap: Record<string, Recipe>,
    iMap: Record<string, Ingredient>,
  ) {
    if (dataSource() !== 'api') return;
    try {
      const apiRows = await matchPantryApi([...ownedIds], pref);
      const mapped = apiRows
        .map((row) => apiPantryMatchToDomain(row, rMap, iMap))
        .filter((x): x is PantryMatch => x !== null);
      setServerPantryMatches(mapped);
    } catch {
      // Keep local fallback memo active if server request fails
    }
  }

  async function refreshServerShoppingList(
    selections: ShoppingSelection[],
    pref: Supermarket | null,
    iMap: Record<string, Ingredient>,
  ) {
    if (dataSource() !== 'api') return;
    const valid = selections.filter((s) => Boolean(recipeMap()[s.recipeId]));
    if (valid.length === 0) {
      setServerShoppingList({ groups: [], estimatedTotalCents: 0, itemCount: 0 });
      return;
    }
    try {
      const apiList = await buildShoppingListApi(valid, pref);
      setServerShoppingList(apiShoppingListToDomain(apiList, iMap));
    } catch {
      // Keep local fallback memo active if server request fails
    }
  }

  async function syncFromBackend() {
    setIsSyncing(true);
    setApiError(null);
    try {
      const [apiIngredients, apiRecipes] = await Promise.all([
        listIngredients(),
        listRecipes({ includeDrafts: true }),
      ]);
      if (apiIngredients.length > 0 || apiRecipes.length > 0) {
        setIngredients(apiIngredients);
        setAllRecipes(apiRecipes);
        setDataSource('api');
        const nextRMap = Object.fromEntries(apiRecipes.map((r) => [r.id, r]));
        const nextIMap = Object.fromEntries(apiIngredients.map((i) => [i.id, i]));
        await Promise.all([
          refreshServerPantry(ownedIngredientIds(), preferredSupermarket(), nextRMap, nextIMap),
          refreshServerShoppingList(shoppingSelections(), preferredSupermarket(), nextIMap),
        ]);
      }
    } catch {
      setDataSource('fixtures');
    } finally {
      setIsSyncing(false);
    }
  }

  void syncFromBackend();

  const filteredRecipes = createMemo<Recipe[]>(() => {
    const filtered = filterRecipes(allRecipes(), ingredientMap(), {
      query: searchQuery(),
      supermarket: selectedSupermarket(),
      diet: selectedDiet(),
      maxTimeMinutes: maxTimeMinutes(),
    });
    return sortRecipes(
      filtered,
      ingredientMap(),
      sortBy(),
      sortDirection(),
      selectedSupermarket(),
    );
  });

  const selectedRecipe = createMemo<Recipe | null>(() => {
    const id = selectedRecipeId();
    return id ? recipeMap()[id] ?? null : null;
  });

  const localPantryMatches = createMemo<PantryMatch[]>(() =>
    matchPantry(
      allRecipes().filter((r) => r.status === 'published'),
      ingredientMap(),
      ownedIngredientIds(),
    ),
  );

  const pantryMatches = createMemo<PantryMatch[]>(() => {
    const remote = serverPantryMatches();
    return dataSource() === 'api' && remote !== null ? remote : localPantryMatches();
  });

  const localShoppingList = createMemo<ShoppingList>(() => {
    const validSelections = shoppingSelections().filter((s) => Boolean(recipeMap()[s.recipeId]));
    return buildShoppingList(
      validSelections,
      allRecipes(),
      ingredientMap(),
      preferredSupermarket(),
    );
  });

  const shoppingList = createMemo<ShoppingList>(() => {
    const remote = serverShoppingList();
    return dataSource() === 'api' && remote !== null ? remote : localShoppingList();
  });

  function setRecipesViewMode(mode: RecipesViewMode) {
    setRecipesViewModeSignal(mode);
    persistSnapshot();
  }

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
    persistSnapshot();
    void refreshServerPantry(
      ownedIngredientIds(),
      preferredSupermarket(),
      recipeMap(),
      ingredientMap(),
    );
  }

  function addToShoppingList(recipeId: string, servings: number) {
    setShoppingSelections((prev) => {
      const existing = prev.find((s) => s.recipeId === recipeId);
      if (existing) {
        return prev.map((s) => (s.recipeId === recipeId ? { ...s, servings } : s));
      }
      return [...prev, { recipeId, servings }];
    });
    persistSnapshot();
    void refreshServerShoppingList(
      shoppingSelections(),
      preferredSupermarket(),
      ingredientMap(),
    );
  }

  function updateShoppingServings(recipeId: string, servings: number) {
    if (servings <= 0) {
      removeFromShoppingList(recipeId);
      return;
    }
    setShoppingSelections((prev) =>
      prev.map((s) => (s.recipeId === recipeId ? { ...s, servings } : s)),
    );
    persistSnapshot();
    void refreshServerShoppingList(
      shoppingSelections(),
      preferredSupermarket(),
      ingredientMap(),
    );
  }

  function removeFromShoppingList(recipeId: string) {
    setShoppingSelections((prev) => prev.filter((s) => s.recipeId !== recipeId));
    persistSnapshot();
    void refreshServerShoppingList(
      shoppingSelections(),
      preferredSupermarket(),
      ingredientMap(),
    );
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
    persistSnapshot();
  }

  function setPreferredSupermarket(supermarket: Supermarket | null) {
    setPreferredSupermarketSignal(supermarket);
    persistSnapshot();
    void refreshServerPantry(
      ownedIngredientIds(),
      supermarket,
      recipeMap(),
      ingredientMap(),
    );
    void refreshServerShoppingList(shoppingSelections(), supermarket, ingredientMap());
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

  async function saveNewRecipe(input: RecipeInput, publishNow: boolean): Promise<Recipe> {
    setApiError(null);
    if (dataSource() === 'api') {
      let created = await createRecipe(input);
      if (publishNow) {
        created = await publishRecipe(created.id);
      }
      setAllRecipes((prev) => [created, ...prev]);
      setSelectedRecipeId(created.id);
      setActiveView('browse');
      return created;
    }

    const id = `rec-local-${Date.now()}`;
    const slug = slugifyTitle(input.title);
    const localRecipe: Recipe = {
      id,
      slug,
      title: input.title.trim(),
      summary: input.summary.trim(),
      servings: input.servings,
      prepMinutes: input.prepMinutes,
      cookMinutes: input.cookMinutes,
      status: publishNow ? 'published' : 'draft',
      dietaryTags: [...input.dietaryTags],
      ingredients: [...input.ingredients],
      steps: input.steps.map((s, idx) => ({
        position: idx + 1,
        instruction: s.instruction,
      })),
      motif: inferRecipeMotif(slug, input.title),
    };
    setAllRecipes((prev) => [localRecipe, ...prev]);
    setSelectedRecipeId(localRecipe.id);
    setActiveView('browse');
    return localRecipe;
  }

  async function saveEditedRecipe(
    id: string,
    input: RecipeInput,
    publishNow: boolean,
  ): Promise<Recipe> {
    setApiError(null);
    if (dataSource() === 'api') {
      let updated = await updateRecipe(id, input);
      if (publishNow && updated.status === 'draft') {
        updated = await publishRecipe(updated.id);
      }
      setAllRecipes((prev) => prev.map((r) => (r.id === id ? updated : r)));
      return updated;
    }

    const existing = recipeMap()[id];
    if (!existing) {
      throw new Error('Recipe not found');
    }
    const slug = slugifyTitle(input.title);
    const updated: Recipe = {
      ...existing,
      slug,
      title: input.title.trim(),
      summary: input.summary.trim(),
      servings: input.servings,
      prepMinutes: input.prepMinutes,
      cookMinutes: input.cookMinutes,
      status: publishNow ? 'published' : existing.status,
      dietaryTags: [...input.dietaryTags],
      ingredients: [...input.ingredients],
      steps: input.steps.map((s, idx) => ({
        position: idx + 1,
        instruction: s.instruction,
      })),
      motif: inferRecipeMotif(slug, input.title),
    };
    setAllRecipes((prev) => prev.map((r) => (r.id === id ? updated : r)));
    return updated;
  }

  async function publishDraftRecipe(id: string): Promise<Recipe> {
    setApiError(null);
    if (dataSource() === 'api') {
      const published = await publishRecipe(id);
      setAllRecipes((prev) => prev.map((r) => (r.id === id ? published : r)));
      return published;
    }

    const existing = recipeMap()[id];
    if (!existing) {
      throw new Error('Recipe not found');
    }
    if (existing.ingredients.length === 0) {
      throw new Error('Add at least one ingredient before publishing');
    }
    if (existing.steps.length === 0) {
      throw new Error('Add at least one step before publishing');
    }
    const published: Recipe = { ...existing, status: 'published' };
    setAllRecipes((prev) => prev.map((r) => (r.id === id ? published : r)));
    return published;
  }

  return {
    ingredients,
    ingredientMap,
    allRecipes,
    dataSource,
    isSyncing,
    apiError,
    syncFromBackend,
    activeView,
    setActiveView,
    selectedRecipeId,
    setSelectedRecipeId,
    selectedRecipe,
    openRecipe,
    recipesViewMode,
    setRecipesViewMode,
    searchQuery,
    setSearchQuery,
    selectedSupermarket,
    setSelectedSupermarket,
    selectedDiet,
    setSelectedDiet,
    maxTimeMinutes,
    setMaxTimeMinutes,
    sortBy,
    sortDirection,
    toggleSort,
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
    saveNewRecipe,
    saveEditedRecipe,
    publishDraftRecipe,
  };
}

export type AppState = ReturnType<typeof createAppState>;
