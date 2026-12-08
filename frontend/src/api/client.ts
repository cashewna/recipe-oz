import {
  AISLE_LABELS,
  type Aisle,
  type DietaryTag,
  type Ingredient,
  type PantryMatch,
  type Recipe,
  type RecipeIngredient,
  type RecipeMotif,
  type RecipeStatus,
  type RecipeStep,
  type ShoppingList,
  type ShoppingListItem,
  type ShoppingSelection,
  type StoreListing,
  type Supermarket,
  type Unit,
} from '@/types/domain';

export interface ApiMeasure {
  quantity: number;
  unit: Unit;
}

export interface ApiStoreListing {
  supermarket: Supermarket;
  pack_measure: ApiMeasure;
  price_aud: number;
  is_staple: boolean;
}

export interface ApiIngredient {
  id: string;
  name: string;
  default_aisle: Aisle;
  dietary_flags: DietaryTag[];
  listings: ApiStoreListing[];
}

export interface ApiRecipeIngredient {
  ingredient_id: string;
  measure: ApiMeasure;
  note?: string | null;
}

export interface ApiRecipe {
  id: string;
  slug: string;
  title: string;
  summary: string;
  servings: number;
  prep_minutes: number;
  cook_minutes: number;
  status: RecipeStatus;
  dietary_tags: DietaryTag[];
  ingredients: ApiRecipeIngredient[];
  steps: RecipeStep[];
}

export interface ApiPantryMatch {
  recipe_id: string;
  slug: string;
  title: string;
  prep_minutes: number;
  matched_count: number;
  total_ingredients: number;
  coverage_percent: number;
  missing_ingredient_ids: string[];
  one_stop_supermarkets: Supermarket[];
}

export interface ApiShoppingListItem {
  ingredient_id: string;
  ingredient_name: string;
  aisle: Aisle;
  needed_measure: ApiMeasure;
  chosen_supermarket: Supermarket | null;
  estimated_packs: number;
  estimated_cost_aud: number;
}

export interface ApiAisleGroup {
  aisle: Aisle;
  items: ApiShoppingListItem[];
}

export interface ApiShoppingList {
  groups: ApiAisleGroup[];
  estimated_total_aud: number;
}

export interface RecipeIngredientPayload {
  ingredient_id: string;
  quantity: number;
  unit: Unit;
  note?: string;
}

export interface CreateRecipePayload {
  title: string;
  summary: string;
  servings: number;
  prep_minutes: number;
  cook_minutes: number;
  dietary_tags: DietaryTag[];
  ingredients: RecipeIngredientPayload[];
  steps: RecipeStep[];
}

export type UpdateRecipePayload = Partial<CreateRecipePayload>;

export interface RecipeInput {
  title: string;
  summary: string;
  servings: number;
  prepMinutes: number;
  cookMinutes: number;
  dietaryTags: DietaryTag[];
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
}

export interface ListRecipesParams {
  q?: string;
  supermarket?: Supermarket;
  diet?: DietaryTag;
  maxPrepMins?: number;
  includeDrafts?: boolean;
}

export interface ListIngredientsParams {
  q?: string;
  aisle?: Aisle;
  supermarket?: Supermarket;
}

export type FetchLike = typeof fetch;

export function inferRecipeMotif(slug: string, title: string): RecipeMotif {
  const hay = `${slug} ${title}`.toLowerCase();
  if (hay.includes('salmon')) return 'salmon';
  if (hay.includes('pasta') || hay.includes('spaghetti') || hay.includes('mornay') || hay.includes('penne')) {
    return 'pasta';
  }
  if (hay.includes('curry') || hay.includes('dhal')) return 'curry';
  if (hay.includes('risotto')) return 'risotto';
  if (hay.includes('stir-fry') || hay.includes('stirfry') || hay.includes('tofu')) return 'stirfry';
  if (hay.includes('toast') || hay.includes('sourdough') || hay.includes('avo')) return 'toast';
  if (hay.includes('traybake') || hay.includes('sheet')) return 'traybake';
  return 'bowl';
}

export function apiIngredientToDomain(dto: ApiIngredient): Ingredient {
  return {
    id: dto.id,
    name: dto.name,
    defaultAisle: dto.default_aisle,
    dietaryFlags: [...dto.dietary_flags],
    listings: dto.listings.map((l): StoreListing => ({
      supermarket: l.supermarket,
      packMeasure: { quantity: l.pack_measure.quantity, unit: l.pack_measure.unit },
      priceCents: l.price_aud,
      isStaple: l.is_staple,
    })),
  };
}

export function apiRecipeToDomain(dto: ApiRecipe): Recipe {
  return {
    id: dto.id,
    slug: dto.slug,
    title: dto.title,
    summary: dto.summary,
    servings: dto.servings,
    prepMinutes: dto.prep_minutes,
    cookMinutes: dto.cook_minutes,
    status: dto.status,
    dietaryTags: [...dto.dietary_tags],
    ingredients: dto.ingredients.map((i): RecipeIngredient => ({
      ingredientId: i.ingredient_id,
      measure: { quantity: i.measure.quantity, unit: i.measure.unit },
      note: i.note ?? undefined,
    })),
    steps: dto.steps.map((s) => ({ position: s.position, instruction: s.instruction })),
    motif: inferRecipeMotif(dto.slug, dto.title),
  };
}

export function domainToCreateRecipePayload(input: RecipeInput): CreateRecipePayload {
  return {
    title: input.title,
    summary: input.summary,
    servings: input.servings,
    prep_minutes: input.prepMinutes,
    cook_minutes: input.cookMinutes,
    dietary_tags: [...input.dietaryTags],
    ingredients: input.ingredients.map((ing) => ({
      ingredient_id: ing.ingredientId,
      quantity: ing.measure.quantity,
      unit: ing.measure.unit,
      ...(ing.note ? { note: ing.note } : {}),
    })),
    steps: input.steps.map((s, idx) => ({
      position: s.position || idx + 1,
      instruction: s.instruction,
    })),
  };
}

export function domainToUpdateRecipePayload(input: Partial<RecipeInput>): UpdateRecipePayload {
  const out: UpdateRecipePayload = {};
  if (input.title !== undefined) out.title = input.title;
  if (input.summary !== undefined) out.summary = input.summary;
  if (input.servings !== undefined) out.servings = input.servings;
  if (input.prepMinutes !== undefined) out.prep_minutes = input.prepMinutes;
  if (input.cookMinutes !== undefined) out.cook_minutes = input.cookMinutes;
  if (input.dietaryTags !== undefined) out.dietary_tags = [...input.dietaryTags];
  if (input.ingredients !== undefined) {
    out.ingredients = input.ingredients.map((ing) => ({
      ingredient_id: ing.ingredientId,
      quantity: ing.measure.quantity,
      unit: ing.measure.unit,
      ...(ing.note ? { note: ing.note } : {}),
    }));
  }
  if (input.steps !== undefined) {
    out.steps = input.steps.map((s, idx) => ({
      position: s.position || idx + 1,
      instruction: s.instruction,
    }));
  }
  return out;
}

export function apiPantryMatchToDomain(
  dto: ApiPantryMatch,
  recipeMap: Record<string, Recipe>,
  ingredientMap: Record<string, Ingredient>,
): PantryMatch | null {
  const recipe = recipeMap[dto.recipe_id];
  if (!recipe) return null;

  const missingIngredients = dto.missing_ingredient_ids
    .map((id) => ingredientMap[id])
    .filter((ing): ing is Ingredient => Boolean(ing));

  return {
    recipe,
    matchedCount: dto.matched_count,
    totalIngredients: dto.total_ingredients,
    missingIngredients,
    coveragePercent: dto.coverage_percent,
    oneStopSupermarkets: [...dto.one_stop_supermarkets],
  };
}

export function apiShoppingListToDomain(
  dto: ApiShoppingList,
  ingredientMap: Record<string, Ingredient>,
): ShoppingList {
  let itemCount = 0;
  const groups = dto.groups.map((g) => {
    const items: ShoppingListItem[] = g.items
      .map((item): ShoppingListItem | null => {
        const ingredient = ingredientMap[item.ingredient_id];
        if (!ingredient) return null;

        const chosenListing: StoreListing = (item.chosen_supermarket
          ? ingredient.listings.find((l) => l.supermarket === item.chosen_supermarket)
          : undefined) ??
          ingredient.listings[0] ?? {
            supermarket: item.chosen_supermarket ?? 'coles',
            packMeasure: item.needed_measure,
            priceCents: item.estimated_cost_aud,
            isStaple: false,
          };

        itemCount += 1;
        return {
          ingredient,
          aisle: item.aisle,
          totalMeasure: item.needed_measure,
          chosenListing,
          packCount: item.estimated_packs,
          estimatedCents: item.estimated_cost_aud,
        };
      })
      .filter((x): x is ShoppingListItem => x !== null);

    return {
      aisle: g.aisle,
      label: AISLE_LABELS[g.aisle] ?? g.aisle,
      items,
    };
  });

  return {
    groups,
    estimatedTotalCents: dto.estimated_total_aud,
    itemCount,
  };
}

async function requestJson<T>(
  path: string,
  init: RequestInit | undefined,
  fetchFn: FetchLike,
  baseUrl: string,
): Promise<T> {
  const res = await fetchFn(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const errBody = (await res.json()) as { message?: string; error?: string };
      detail = errBody.message ?? errBody.error ?? detail;
    } catch {
      // keep statusText when body is not JSON
    }
    throw new Error(`API error ${res.status}: ${detail}`);
  }

  return (await res.json()) as T;
}

export async function listRecipes(
  params: ListRecipesParams = {},
  fetchFn: FetchLike = fetch,
  baseUrl = '',
): Promise<Recipe[]> {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.supermarket) qs.set('supermarket', params.supermarket);
  if (params.diet) qs.set('diet', params.diet);
  if (params.maxPrepMins !== undefined) qs.set('max_prep_mins', String(params.maxPrepMins));
  if (params.includeDrafts) qs.set('include_drafts', 'true');

  const query = qs.toString();
  const path = query ? `/api/v1/recipes?${query}` : '/api/v1/recipes';
  const rows = await requestJson<ApiRecipe[]>(path, { method: 'GET' }, fetchFn, baseUrl);
  return rows.map(apiRecipeToDomain);
}

export async function getRecipeBySlug(
  slug: string,
  fetchFn: FetchLike = fetch,
  baseUrl = '',
): Promise<Recipe> {
  const row = await requestJson<ApiRecipe>(
    `/api/v1/recipes/${encodeURIComponent(slug)}`,
    { method: 'GET' },
    fetchFn,
    baseUrl,
  );
  return apiRecipeToDomain(row);
}

export async function createRecipe(
  input: RecipeInput,
  fetchFn: FetchLike = fetch,
  baseUrl = '',
): Promise<Recipe> {
  const payload = domainToCreateRecipePayload(input);
  const row = await requestJson<ApiRecipe>(
    '/api/v1/recipes',
    { method: 'POST', body: JSON.stringify(payload) },
    fetchFn,
    baseUrl,
  );
  return apiRecipeToDomain(row);
}

export async function updateRecipe(
  id: string,
  input: Partial<RecipeInput>,
  fetchFn: FetchLike = fetch,
  baseUrl = '',
): Promise<Recipe> {
  const payload = domainToUpdateRecipePayload(input);
  const row = await requestJson<ApiRecipe>(
    `/api/v1/recipes/${encodeURIComponent(id)}`,
    { method: 'PATCH', body: JSON.stringify(payload) },
    fetchFn,
    baseUrl,
  );
  return apiRecipeToDomain(row);
}

export async function publishRecipe(
  id: string,
  fetchFn: FetchLike = fetch,
  baseUrl = '',
): Promise<Recipe> {
  const row = await requestJson<ApiRecipe>(
    `/api/v1/recipes/${encodeURIComponent(id)}/publish`,
    { method: 'POST' },
    fetchFn,
    baseUrl,
  );
  return apiRecipeToDomain(row);
}

export async function listIngredients(
  params: ListIngredientsParams = {},
  fetchFn: FetchLike = fetch,
  baseUrl = '',
): Promise<Ingredient[]> {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.aisle) qs.set('aisle', params.aisle);
  if (params.supermarket) qs.set('supermarket', params.supermarket);

  const query = qs.toString();
  const path = query ? `/api/v1/ingredients?${query}` : '/api/v1/ingredients';
  const rows = await requestJson<ApiIngredient[]>(path, { method: 'GET' }, fetchFn, baseUrl);
  return rows.map(apiIngredientToDomain);
}

export async function matchPantryApi(
  ownedIngredientIds: string[],
  preferredSupermarket: Supermarket | null = null,
  fetchFn: FetchLike = fetch,
  baseUrl = '',
): Promise<ApiPantryMatch[]> {
  return requestJson<ApiPantryMatch[]>(
    '/api/v1/pantry/match',
    {
      method: 'POST',
      body: JSON.stringify({
        owned_ingredient_ids: ownedIngredientIds,
        preferred_supermarket: preferredSupermarket,
      }),
    },
    fetchFn,
    baseUrl,
  );
}

export async function buildShoppingListApi(
  selections: ShoppingSelection[],
  preferredSupermarket: Supermarket | null = null,
  fetchFn: FetchLike = fetch,
  baseUrl = '',
): Promise<ApiShoppingList> {
  return requestJson<ApiShoppingList>(
    '/api/v1/shopping-list/build',
    {
      method: 'POST',
      body: JSON.stringify({
        selections: selections.map((s) => ({
          recipe_id: s.recipeId,
          servings: s.servings,
        })),
        preferred_supermarket: preferredSupermarket,
      }),
    },
    fetchFn,
    baseUrl,
  );
}
