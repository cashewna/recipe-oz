import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PERSISTED_STATE,
  STORAGE_KEY,
  loadPersistedState,
  savePersistedState,
  type PersistedState,
  type StorageLike,
} from './storage';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key) {
      return map.get(key) ?? null;
    },
    setItem(key, value) {
      map.set(key, value);
    },
  };
}

describe('localStorage persistence helper', () => {
  it('returns defaults when storage is empty or contains corrupt JSON', () => {
    const empty = loadPersistedState(createMemoryStorage());
    expect(empty.hasSavedState).toBe(false);
    expect(empty.state).toEqual(DEFAULT_PERSISTED_STATE);

    const corrupt = loadPersistedState(
      createMemoryStorage({ [STORAGE_KEY]: '{not-valid-json' }),
    );
    expect(corrupt.hasSavedState).toBe(false);
    expect(corrupt.state).toEqual(DEFAULT_PERSISTED_STATE);
  });

  it('round-trips pantry, shopping selections, checked items, preferred supermarket, and view mode', () => {
    const storage = createMemoryStorage();
    const state: PersistedState = {
      ownedIngredientIds: ['ing-01', 'ing-35'],
      shoppingSelections: [{ recipeId: 'rec-03', servings: 6 }],
      checkedShoppingIds: ['ing-01'],
      preferredSupermarket: 'aldi',
      recipesViewMode: 'list',
    };

    savePersistedState(state, storage);
    const loaded = loadPersistedState(storage);

    expect(loaded.hasSavedState).toBe(true);
    expect(loaded.state).toEqual(state);
  });

  it('sanitizes invalid recipesViewMode or preferredSupermarket values back to safe defaults', () => {
    const storage = createMemoryStorage({
      [STORAGE_KEY]: JSON.stringify({
        ownedIngredientIds: ['ing-02', 42],
        shoppingSelections: [
          { recipeId: 'rec-01', servings: 4 },
          { recipeId: 'bad', servings: 0 },
        ],
        checkedShoppingIds: 'not-an-array',
        preferredSupermarket: 'iga',
        recipesViewMode: 'kanban',
      }),
    });

    const loaded = loadPersistedState(storage);
    expect(loaded.hasSavedState).toBe(true);
    expect(loaded.state).toEqual({
      ownedIngredientIds: ['ing-02'],
      shoppingSelections: [{ recipeId: 'rec-01', servings: 4 }],
      checkedShoppingIds: [],
      preferredSupermarket: null,
      recipesViewMode: 'grid',
    });
  });
});
