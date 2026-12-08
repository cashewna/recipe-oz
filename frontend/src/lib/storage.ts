import type { ShoppingSelection, Supermarket } from '@/types/domain';

export type RecipesViewMode = 'grid' | 'list';

export interface PersistedState {
  ownedIngredientIds: string[];
  shoppingSelections: ShoppingSelection[];
  checkedShoppingIds: string[];
  preferredSupermarket: Supermarket | null;
  recipesViewMode: RecipesViewMode;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const STORAGE_KEY = 'recipe-oz:v1:state';

export const DEFAULT_PERSISTED_STATE: PersistedState = {
  ownedIngredientIds: ['ing-01', 'ing-02', 'ing-35', 'ing-41', 'ing-31', 'ing-22'],
  shoppingSelections: [
    { recipeId: 'rec-01', servings: 4 },
    { recipeId: 'rec-02', servings: 4 },
  ],
  checkedShoppingIds: [],
  preferredSupermarket: null,
  recipesViewMode: 'grid',
};

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Ignore restricted storage access (private mode / SSR)
  }
  return null;
}

function isSupermarket(value: unknown): value is Supermarket {
  return value === 'coles' || value === 'woolworths' || value === 'aldi';
}

function sanitizeStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  return value.filter((item): item is string => typeof item === 'string');
}

function sanitizeSelections(value: unknown, fallback: ShoppingSelection[]): ShoppingSelection[] {
  if (!Array.isArray(value)) return [...fallback];
  return value.filter(
    (item): item is ShoppingSelection =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as ShoppingSelection).recipeId === 'string' &&
      typeof (item as ShoppingSelection).servings === 'number' &&
      Number.isFinite((item as ShoppingSelection).servings) &&
      (item as ShoppingSelection).servings > 0,
  );
}

export function loadPersistedState(
  storage: StorageLike | null = getDefaultStorage(),
): { hasSavedState: boolean; state: PersistedState } {
  if (!storage) {
    return { hasSavedState: false, state: { ...DEFAULT_PERSISTED_STATE } };
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return { hasSavedState: false, state: { ...DEFAULT_PERSISTED_STATE } };
    }
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (typeof parsed !== 'object' || parsed === null) {
      return { hasSavedState: false, state: { ...DEFAULT_PERSISTED_STATE } };
    }

    return {
      hasSavedState: true,
      state: {
        ownedIngredientIds: sanitizeStringArray(parsed.ownedIngredientIds, []),
        shoppingSelections: sanitizeSelections(parsed.shoppingSelections, []),
        checkedShoppingIds: sanitizeStringArray(parsed.checkedShoppingIds, []),
        preferredSupermarket: isSupermarket(parsed.preferredSupermarket)
          ? parsed.preferredSupermarket
          : null,
        recipesViewMode: parsed.recipesViewMode === 'list' ? 'list' : 'grid',
      },
    };
  } catch {
    return { hasSavedState: false, state: { ...DEFAULT_PERSISTED_STATE } };
  }
}

export function savePersistedState(
  state: PersistedState,
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or private mode errors
  }
}
