import { describe, expect, it, vi } from 'vitest';
import {
  apiIngredientToDomain,
  apiPantryMatchToDomain,
  apiRecipeToDomain,
  apiShoppingListToDomain,
  buildShoppingListApi,
  createRecipe,
  domainToCreateRecipePayload,
  getRecipeBySlug,
  inferRecipeMotif,
  listIngredients,
  listRecipes,
  matchPantryApi,
  publishRecipe,
  updateRecipe,
  type ApiIngredient,
  type ApiPantryMatch,
  type ApiRecipe,
  type ApiShoppingList,
} from './client';
import type { Ingredient, Recipe } from '@/types/domain';

const SAMPLE_API_INGREDIENT: ApiIngredient = {
  id: '10000000-0000-0000-0000-000000000001',
  name: 'Brown Onion',
  default_aisle: 'produce',
  dietary_flags: ['vegetarian', 'vegan', 'gluten_free'],
  listings: [
    {
      supermarket: 'coles',
      pack_measure: { quantity: 1000, unit: 'g' },
      price_aud: 290,
      is_staple: true,
    },
    {
      supermarket: 'aldi',
      pack_measure: { quantity: 1000, unit: 'g' },
      price_aud: 229,
      is_staple: true,
    },
  ],
};

const SAMPLE_API_RECIPE: ApiRecipe = {
  id: '20000000-0000-0000-0000-000000000002',
  slug: 'aldi-budget-red-lentil-dhal',
  title: 'Aldi Budget Red Lentil Dhal',
  summary: 'Warming red lentil dhal.',
  servings: 4,
  prep_minutes: 10,
  cook_minutes: 25,
  status: 'draft',
  dietary_tags: ['vegan', 'budget_friendly'],
  ingredients: [
    {
      ingredient_id: '10000000-0000-0000-0000-000000000001',
      measure: { quantity: 150, unit: 'g' },
      note: 'diced',
    },
    {
      ingredient_id: '10000000-0000-0000-0000-000000000002',
      measure: { quantity: 300, unit: 'g' },
      note: null,
    },
  ],
  steps: [
    { position: 1, instruction: 'Saute diced onion.' },
    { position: 2, instruction: 'Simmer lentils.' },
  ],
};

function mockJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('DTO mappers', () => {
  it('maps ApiIngredient snake_case fields and MoneyAud cents to domain Ingredient', () => {
    const ing = apiIngredientToDomain(SAMPLE_API_INGREDIENT);
    expect(ing).toEqual({
      id: '10000000-0000-0000-0000-000000000001',
      name: 'Brown Onion',
      defaultAisle: 'produce',
      dietaryFlags: ['vegetarian', 'vegan', 'gluten_free'],
      listings: [
        {
          supermarket: 'coles',
          packMeasure: { quantity: 1000, unit: 'g' },
          priceCents: 290,
          isStaple: true,
        },
        {
          supermarket: 'aldi',
          packMeasure: { quantity: 1000, unit: 'g' },
          priceCents: 229,
          isStaple: true,
        },
      ],
    });
  });

  it('maps ApiRecipe to domain Recipe and infers motif deterministically', () => {
    const recipe = apiRecipeToDomain(SAMPLE_API_RECIPE);
    expect(recipe).toEqual({
      id: '20000000-0000-0000-0000-000000000002',
      slug: 'aldi-budget-red-lentil-dhal',
      title: 'Aldi Budget Red Lentil Dhal',
      summary: 'Warming red lentil dhal.',
      servings: 4,
      prepMinutes: 10,
      cookMinutes: 25,
      status: 'draft',
      dietaryTags: ['vegan', 'budget_friendly'],
      ingredients: [
        {
          ingredientId: '10000000-0000-0000-0000-000000000001',
          measure: { quantity: 150, unit: 'g' },
          note: 'diced',
        },
        {
          ingredientId: '10000000-0000-0000-0000-000000000002',
          measure: { quantity: 300, unit: 'g' },
          note: undefined,
        },
      ],
      steps: [
        { position: 1, instruction: 'Saute diced onion.' },
        { position: 2, instruction: 'Simmer lentils.' },
      ],
      motif: 'curry',
    });

    expect(inferRecipeMotif('honey-soy-salmon-bowl', 'Honey Soy Salmon')).toBe('salmon');
    expect(inferRecipeMotif('spaghetti-bolognese', 'Spaghetti Bolognese')).toBe('pasta');
    expect(inferRecipeMotif('smashed-avo-toast', 'Smashed Avo Toast')).toBe('toast');
  });

  it('maps domain recipe input to flat backend CreateRecipePayload', () => {
    const payload = domainToCreateRecipePayload({
      title: 'Quick Tuna Pasta',
      summary: 'Simple midweek meal',
      servings: 2,
      prepMinutes: 5,
      cookMinutes: 12,
      dietaryTags: ['quick_under30_min'],
      ingredients: [
        {
          ingredientId: '10000000-0000-0000-0000-000000000001',
          measure: { quantity: 250, unit: 'g' },
          note: 'drained',
        },
      ],
      steps: [{ position: 1, instruction: 'Boil pasta.' }],
    });

    expect(payload).toEqual({
      title: 'Quick Tuna Pasta',
      summary: 'Simple midweek meal',
      servings: 2,
      prep_minutes: 5,
      cook_minutes: 12,
      dietary_tags: ['quick_under30_min'],
      ingredients: [
        {
          ingredient_id: '10000000-0000-0000-0000-000000000001',
          quantity: 250,
          unit: 'g',
          note: 'drained',
        },
      ],
      steps: [{ position: 1, instruction: 'Boil pasta.' }],
    });
  });

  it('maps ApiPantryMatch and ApiShoppingList to frontend domain structures', () => {
    const ing1 = apiIngredientToDomain(SAMPLE_API_INGREDIENT);
    const ing2: Ingredient = {
      id: '10000000-0000-0000-0000-000000000002',
      name: 'Red Split Lentils',
      defaultAisle: 'pantry',
      dietaryFlags: ['vegan'],
      listings: [
        {
          supermarket: 'aldi',
          packMeasure: { quantity: 500, unit: 'g' },
          priceCents: 219,
          isStaple: false,
        },
      ],
    };
    const recipe: Recipe = apiRecipeToDomain(SAMPLE_API_RECIPE);

    const apiMatch: ApiPantryMatch = {
      recipe_id: recipe.id,
      slug: recipe.slug,
      title: recipe.title,
      prep_minutes: 10,
      matched_count: 1,
      total_ingredients: 2,
      coverage_percent: 50,
      missing_ingredient_ids: [ing2.id],
      one_stop_supermarkets: ['aldi'],
    };

    const mappedMatch = apiPantryMatchToDomain(
      apiMatch,
      { [recipe.id]: recipe },
      { [ing1.id]: ing1, [ing2.id]: ing2 },
    );
    expect(mappedMatch).toEqual({
      recipe,
      matchedCount: 1,
      totalIngredients: 2,
      coveragePercent: 50,
      missingIngredients: [ing2],
      oneStopSupermarkets: ['aldi'],
    });

    const apiList: ApiShoppingList = {
      groups: [
        {
          aisle: 'pantry',
          items: [
            {
              ingredient_id: ing2.id,
              ingredient_name: ing2.name,
              aisle: 'pantry',
              needed_measure: { quantity: 300, unit: 'g' },
              chosen_supermarket: 'aldi',
              estimated_packs: 1,
              estimated_cost_aud: 219,
            },
          ],
        },
      ],
      estimated_total_aud: 219,
    };

    const mappedList = apiShoppingListToDomain(apiList, { [ing2.id]: ing2 });
    expect(mappedList).toEqual({
      groups: [
        {
          aisle: 'pantry',
          label: 'Pantry & Grains',
          items: [
            {
              ingredient: ing2,
              aisle: 'pantry',
              totalMeasure: { quantity: 300, unit: 'g' },
              chosenListing: ing2.listings[0],
              packCount: 1,
              estimatedCents: 219,
            },
          ],
        },
      ],
      estimatedTotalCents: 219,
      itemCount: 1,
    });
  });
});

describe('HTTP client functions', () => {
  it('calls listRecipes with query parameters and maps results', async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse([SAMPLE_API_RECIPE]));

    const result = await listRecipes(
      { q: 'dhal', supermarket: 'aldi', includeDrafts: true },
      fetchMock,
      'http://localhost:3000',
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:3000/api/v1/recipes?q=dhal&supermarket=aldi&include_drafts=true');
    expect(init?.method ?? 'GET').toBe('GET');
    expect(result).toHaveLength(1);
    expect(result[0].slug).toBe('aldi-budget-red-lentil-dhal');
  });

  it('calls getRecipeBySlug, listIngredients, createRecipe, updateRecipe, publishRecipe', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(mockJsonResponse(SAMPLE_API_RECIPE))
      .mockResolvedValueOnce(mockJsonResponse([SAMPLE_API_INGREDIENT]))
      .mockResolvedValueOnce(mockJsonResponse(SAMPLE_API_RECIPE, 201))
      .mockResolvedValueOnce(mockJsonResponse(SAMPLE_API_RECIPE))
      .mockResolvedValueOnce(
        mockJsonResponse({ ...SAMPLE_API_RECIPE, status: 'published' }),
      );

    const bySlug = await getRecipeBySlug('aldi-budget-red-lentil-dhal', fetchMock);
    expect(bySlug.id).toBe(SAMPLE_API_RECIPE.id);

    const ingredients = await listIngredients({}, fetchMock);
    expect(ingredients).toHaveLength(1);
    expect(ingredients[0].defaultAisle).toBe('produce');

    const created = await createRecipe(
      {
        title: 'Aldi Budget Red Lentil Dhal',
        summary: 'Warming red lentil dhal.',
        servings: 4,
        prepMinutes: 10,
        cookMinutes: 25,
        dietaryTags: ['vegan', 'budget_friendly'],
        ingredients: [],
        steps: [],
      },
      fetchMock,
    );
    expect(created.status).toBe('draft');
    expect(fetchMock.mock.calls[2][0]).toBe('/api/v1/recipes');
    expect(fetchMock.mock.calls[2][1]?.method).toBe('POST');

    const updated = await updateRecipe(
      SAMPLE_API_RECIPE.id,
      { title: 'Updated Dhal' },
      fetchMock,
    );
    expect(updated.id).toBe(SAMPLE_API_RECIPE.id);
    expect(fetchMock.mock.calls[3][0]).toBe(`/api/v1/recipes/${SAMPLE_API_RECIPE.id}`);
    expect(fetchMock.mock.calls[3][1]?.method).toBe('PATCH');

    const published = await publishRecipe(SAMPLE_API_RECIPE.id, fetchMock);
    expect(published.status).toBe('published');
    expect(fetchMock.mock.calls[4][0]).toBe(`/api/v1/recipes/${SAMPLE_API_RECIPE.id}/publish`);
    expect(fetchMock.mock.calls[4][1]?.method).toBe('POST');
  });

  it('calls matchPantryApi and buildShoppingListApi and throws on HTTP errors', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(mockJsonResponse([]))
      .mockResolvedValueOnce(mockJsonResponse({ groups: [], estimated_total_aud: 0 }))
      .mockResolvedValueOnce(mockJsonResponse({ message: 'missing ingredients' }, 422));

    await matchPantryApi(['10000000-0000-0000-0000-000000000001'], 'coles', fetchMock);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/pantry/match');
    expect(fetchMock.mock.calls[0][1]?.method).toBe('POST');

    await buildShoppingListApi(
      [{ recipeId: SAMPLE_API_RECIPE.id, servings: 4 }],
      'aldi',
      fetchMock,
    );
    expect(fetchMock.mock.calls[1][0]).toBe('/api/v1/shopping-list/build');
    expect(fetchMock.mock.calls[1][1]?.method).toBe('POST');

    await expect(publishRecipe(SAMPLE_API_RECIPE.id, fetchMock)).rejects.toThrow(
      'API error 422: missing ingredients',
    );
  });
});
