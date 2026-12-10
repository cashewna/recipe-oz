import { For, Show, createMemo, createSignal } from 'solid-js';
import type { RecipeInput } from '@/api/client';
import { DishArtwork } from '@/components/DishArtwork';
import { RecipeEditorModal } from '@/components/RecipeEditorModal';
import {
  ArrowLeftIcon,
  CheckIcon,
  ChefHatIcon,
  ClockIcon,
  LayoutGridIcon,
  ListIcon,
  MinusIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  ShoppingBagIcon,
  SparklesIcon,
  TrashIcon,
} from '@/components/icons';
import { ALL_SUPERMARKETS } from '@/data/fixtures';
import {
  estimateCostPerServingCents,
  estimateRecipeCostCents,
  formatAud,
  formatMeasure,
  getRecipeSupermarkets,
  pickBestListing,
  scaleMeasure,
  type RecipeSortBy,
} from '@/lib/recipeLogic';
import type { AppState } from '@/state/useAppState';
import {
  AISLE_LABELS,
  AISLE_ORDER,
  DIETARY_LABELS,
  SUPERMARKET_META,
  type DietaryTag,
  type Recipe,
} from '@/types/domain';

const DIET_OPTIONS: DietaryTag[] = [
  'quick_under30_min',
  'budget_friendly',
  'vegetarian',
  'vegan',
  'gluten_free',
  'dairy_free',
];

const SORT_OPTIONS: { field: RecipeSortBy; label: string }[] = [
  { field: 'time', label: 'Time' },
  { field: 'name', label: 'Name' },
  { field: 'cost_per_serving', label: '$/serving' },
];

export function RecipeOzApp(props: { state: AppState }) {
  const [addedFeedback, setAddedFeedback] = createSignal(false);
  const [editorTarget, setEditorTarget] = createSignal<Recipe | null | undefined>(undefined);
  const [publishError, setPublishError] = createSignal<string | null>(null);

  const ingredientsByAisle = createMemo(() => {
    const items = props.state.ingredients();
    return AISLE_ORDER.map((aisle) => ({
      aisle,
      label: AISLE_LABELS[aisle],
      items: items.filter((i) => i.defaultAisle === aisle),
    })).filter((g) => g.items.length > 0);
  });

  const recipeLookup = createMemo<Record<string, Recipe>>(() =>
    Object.fromEntries(props.state.allRecipes().map((r) => [r.id, r])),
  );

  function handleAdd(recipe: Recipe) {
    props.state.addToShoppingList(recipe.id, props.state.getRecipeServings(recipe));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  async function handleEditorSave(input: RecipeInput, publishNow: boolean) {
    const target = editorTarget();
    if (target) {
      await props.state.saveEditedRecipe(target.id, input, publishNow);
    } else {
      await props.state.saveNewRecipe(input, publishNow);
    }
  }

  async function handlePublish(recipeId: string) {
    setPublishError(null);
    try {
      await props.state.publishDraftRecipe(recipeId);
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Failed to publish recipe.');
    }
  }

  return (
    <div class="font-expressive min-h-screen bg-[#F4EFE6] text-[#1D241E] pb-16">
      {/* Expressive M3 Tonal Header */}
      <header class="bg-[#EAE1D3] border-b border-[#D5C9B6]">
        <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div class="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                props.state.setSelectedRecipeId(null);
                props.state.setActiveView('browse');
              }}
              class="flex items-center gap-3 cursor-pointer text-left"
            >
              <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2D5A43] text-white shadow-sm">
                <ChefHatIcon class="h-6 w-6" />
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-xl font-extrabold tracking-tight text-[#1D241E]">
                    Recipe Oz
                  </span>
                  <span
                    class={{
                      'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider': true,
                      'bg-[#E3EDE6] text-[#2D5A43]': props.state.dataSource() === 'api',
                      'bg-[#DED4C4] text-[#526055]': props.state.dataSource() === 'fixtures',
                    }}
                  >
                    {props.state.dataSource() === 'api' ? 'Live API' : 'Demo Mode'}
                  </span>
                </div>
                <div class="text-xs font-medium text-[#526055]">
                  Eucalyptus &amp; Sandstone Kitchen
                </div>
              </div>
            </button>
          </div>

          {/* M3 Tonal Pill Navigation */}
          <nav class="flex items-center gap-2 rounded-full bg-[#DED4C4] p-1.5">
            <button
              type="button"
              onClick={() => {
                props.state.setSelectedRecipeId(null);
                props.state.setActiveView('browse');
              }}
              class={{
                'rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer': true,
                'bg-[#2D5A43] text-white shadow-sm': props.state.activeView() === 'browse',
                'text-[#3D4B40] hover:bg-[#D1C6B4]': props.state.activeView() !== 'browse',
              }}
            >
              Recipes
            </button>
            <button
              type="button"
              onClick={() => {
                props.state.setSelectedRecipeId(null);
                props.state.setActiveView('pantry');
              }}
              class={{
                'rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer': true,
                'bg-[#2D5A43] text-white shadow-sm': props.state.activeView() === 'pantry',
                'text-[#3D4B40] hover:bg-[#D1C6B4]': props.state.activeView() !== 'pantry',
              }}
            >
              Pantry ({props.state.ownedIngredientIds().size})
            </button>
            <button
              type="button"
              onClick={() => {
                props.state.setSelectedRecipeId(null);
                props.state.setActiveView('shopping');
              }}
              class={{
                'rounded-full px-4 py-2 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer': true,
                'bg-[#C45E32] text-white shadow-sm': props.state.activeView() === 'shopping',
                'text-[#3D4B40] hover:bg-[#D1C6B4]': props.state.activeView() !== 'shopping',
              }}
            >
              <ShoppingBagIcon class="h-3.5 w-3.5" />
              <span>Bag ({props.state.shoppingList().itemCount})</span>
            </button>
          </nav>
        </div>
      </header>

      <main class="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        {/* RECIPE DETAIL */}
        <Show when={props.state.activeView() === 'browse' && props.state.selectedRecipe()}>
          {(recAccessor) => {
            const recipe = () => recAccessor();
            const servings = () => props.state.getRecipeServings(recipe());
            const totalCost = () =>
              Math.round(
                (estimateRecipeCostCents(
                  recipe(),
                  props.state.ingredientMap(),
                  props.state.selectedSupermarket(),
                ) *
                  servings()) /
                  recipe().servings,
              );
            return (
              <div class="space-y-6">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPublishError(null);
                      props.state.setSelectedRecipeId(null);
                    }}
                    class="inline-flex items-center gap-2 rounded-full bg-[#EAE1D3] px-4 py-2 text-xs font-bold text-[#2D5A43] hover:bg-[#DED4C4] cursor-pointer"
                  >
                    <ArrowLeftIcon class="h-4 w-4" />
                    All Recipes
                  </button>

                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditorTarget(recipe())}
                      class="inline-flex items-center gap-1.5 rounded-full bg-[#EAE1D3] px-4 py-2 text-xs font-bold text-[#3D4B40] hover:bg-[#DED4C4] cursor-pointer"
                    >
                      <PencilIcon class="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <Show when={recipe().status === 'draft'}>
                      <button
                        type="button"
                        onClick={() => void handlePublish(recipe().id)}
                        class="inline-flex items-center gap-1.5 rounded-full bg-[#2D5A43] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#244936] cursor-pointer"
                      >
                        <SendIcon class="h-3.5 w-3.5" />
                        Publish Recipe
                      </button>
                    </Show>
                  </div>
                </div>

                <Show when={publishError()}>
                  {(msg) => (
                    <div class="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800">
                      {msg()}
                    </div>
                  )}
                </Show>

                <div class="overflow-hidden rounded-3xl bg-[#FFFBF5] shadow-md border border-[#E5DCCD]">
                  <div class="grid lg:grid-cols-12">
                    <div class="lg:col-span-5">
                      <DishArtwork recipe={recipe()} class="h-64 w-full lg:h-full" />
                    </div>
                    <div class="p-6 sm:p-8 lg:col-span-7 space-y-5">
                      <div class="flex flex-wrap gap-2">
                        <Show when={recipe().status === 'draft'}>
                          <span class="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 border border-amber-300">
                            Draft
                          </span>
                        </Show>
                        <For each={getRecipeSupermarkets(recipe(), props.state.ingredientMap())}>
                          {(s) => (
                            <span class="rounded-full bg-[#E3EDE6] px-3 py-1 text-xs font-bold text-[#2D5A43]">
                              {SUPERMARKET_META[s].name}
                            </span>
                          )}
                        </For>
                        <For each={recipe().dietaryTags}>
                          {(t) => (
                            <span class="rounded-full bg-[#F2E6DA] px-3 py-1 text-xs font-semibold text-[#8A3E1D]">
                              {DIETARY_LABELS[t]}
                            </span>
                          )}
                        </For>
                      </div>

                      <h1 class="text-3xl font-extrabold tracking-tight text-[#1D241E]">
                        {recipe().title}
                      </h1>
                      <p class="text-sm leading-relaxed text-[#4F5B51]">{recipe().summary}</p>

                      <div class="flex flex-wrap items-center gap-4 pt-1">
                        <div class="rounded-2xl bg-[#F4EFE6] px-4 py-2.5">
                          <span class="block text-[10px] font-bold uppercase tracking-wider text-[#6E7A70]">
                            Time
                          </span>
                          <span class="text-sm font-bold">
                            {recipe().prepMinutes + recipe().cookMinutes} mins
                          </span>
                        </div>
                        <div class="rounded-2xl bg-[#F4EFE6] px-4 py-2.5">
                          <span class="block text-[10px] font-bold uppercase tracking-wider text-[#6E7A70]">
                            Est. Cost
                          </span>
                          <span class="text-sm font-bold text-[#2D5A43]">
                            {formatAud(totalCost())}
                          </span>
                        </div>
                        <div class="flex items-center gap-2 rounded-2xl bg-[#F4EFE6] px-3 py-2">
                          <button
                            type="button"
                            onClick={() =>
                              props.state.setRecipeServings(recipe().id, servings() - 1)
                            }
                            class="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1D241E] shadow-xs cursor-pointer"
                          >
                            <MinusIcon class="h-3.5 w-3.5" />
                          </button>
                          <span class="px-2 text-sm font-bold">{servings()} serves</span>
                          <button
                            type="button"
                            onClick={() =>
                              props.state.setRecipeServings(recipe().id, servings() + 1)
                            }
                            class="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1D241E] shadow-xs cursor-pointer"
                          >
                            <PlusIcon class="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAdd(recipe())}
                        class="inline-flex items-center gap-2 rounded-full bg-[#C45E32] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#AD4F27] cursor-pointer"
                      >
                        <ShoppingBagIcon class="h-4 w-4" />
                        {addedFeedback() ? 'Added to Shopping Bag!' : 'Add to Shopping Bag'}
                      </button>
                    </div>
                  </div>
                </div>

                <div class="grid gap-6 lg:grid-cols-12">
                  <div class="lg:col-span-5 rounded-3xl bg-[#FFFBF5] p-6 border border-[#E5DCCD] space-y-4">
                    <h2 class="text-lg font-extrabold">Ingredients</h2>
                    <ul class="space-y-2.5">
                      <For each={recipe().ingredients}>
                        {(ri) => {
                          const ing = () => props.state.ingredientMap()[ri.ingredientId];
                          const scaled = () =>
                            scaleMeasure(ri.measure, recipe().servings, servings());
                          const best = () =>
                            ing() ? pickBestListing(ing(), null) : undefined;
                          return (
                            <li class="flex items-center justify-between rounded-2xl bg-[#F4EFE6] px-4 py-2.5 text-sm">
                              <div>
                                <strong class="text-[#2D5A43]">{formatMeasure(scaled())}</strong>{' '}
                                <span class="font-medium">{ing()?.name ?? 'Ingredient'}</span>
                                <Show when={ri.note}>
                                  <span class="text-xs text-[#6E7A70]"> ({ri.note})</span>
                                </Show>
                              </div>
                              <Show when={best()}>
                                {(b) => (
                                  <span class="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#526055]">
                                    {SUPERMARKET_META[b().supermarket].short}{' '}
                                    {formatAud(b().priceCents)}
                                  </span>
                                )}
                              </Show>
                            </li>
                          );
                        }}
                      </For>
                    </ul>
                  </div>

                  <div class="lg:col-span-7 rounded-3xl bg-[#FFFBF5] p-6 border border-[#E5DCCD] space-y-4">
                    <h2 class="text-lg font-extrabold">Steps</h2>
                    <ol class="space-y-3">
                      <For each={recipe().steps}>
                        {(step) => (
                          <li class="flex gap-4 rounded-2xl bg-[#F4EFE6] p-4">
                            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2D5A43] text-xs font-bold text-white">
                              {step.position}
                            </span>
                            <p class="text-sm leading-relaxed text-[#2C372E] pt-1">
                              {step.instruction}
                            </p>
                          </li>
                        )}
                      </For>
                    </ol>
                  </div>
                </div>
              </div>
            );
          }}
        </Show>

        {/* BROWSE & FILTER */}
        <Show when={props.state.activeView() === 'browse' && !props.state.selectedRecipe()}>
          <div class="space-y-6">
            <div class="rounded-3xl bg-[#FFFBF5] p-5 border border-[#E5DCCD] space-y-4 shadow-xs">
              <div class="flex flex-col gap-3 md:flex-row md:items-center">
                <div class="relative flex-1">
                  <SearchIcon class="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E7A70]" />
                  <input
                    type="text"
                    value={props.state.searchQuery()}
                    onInput={(e) => props.state.setSearchQuery(e.currentTarget.value)}
                    placeholder="Search Aussie weeknight meals..."
                    class="w-full rounded-full bg-[#F4EFE6] py-2.5 pl-11 pr-4 text-sm text-[#1D241E] placeholder:text-[#7B877D] focus:outline-none focus:ring-2 focus:ring-[#2D5A43]"
                  />
                </div>
                <div class="flex flex-wrap items-center gap-2">
                  <For each={ALL_SUPERMARKETS}>
                    {(store) => {
                      const active = () => props.state.selectedSupermarket() === store;
                      return (
                        <button
                          type="button"
                          onClick={() =>
                            props.state.setSelectedSupermarket(active() ? null : store)
                          }
                          class={{
                            'rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer': true,
                            'bg-[#2D5A43] text-white shadow-xs': active(),
                            'bg-[#EAE1D3] text-[#3D4B40] hover:bg-[#DED4C4]': !active(),
                          }}
                        >
                          {SUPERMARKET_META[store].name}
                        </button>
                      );
                    }}
                  </For>

                  {/* Card / List View Toggle */}
                  <div
                    role="group"
                    aria-label="Recipes view mode"
                    class="ml-auto flex items-center rounded-full bg-[#EAE1D3] p-1"
                  >
                    <button
                      type="button"
                      onClick={() => props.state.setRecipesViewMode('grid')}
                      class={{
                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition cursor-pointer': true,
                        'bg-[#2D5A43] text-white shadow-xs':
                          props.state.recipesViewMode() === 'grid',
                        'text-[#3D4B40] hover:text-[#1D241E]':
                          props.state.recipesViewMode() !== 'grid',
                      }}
                    >
                      <LayoutGridIcon class="h-3.5 w-3.5" />
                      <span>Cards</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => props.state.setRecipesViewMode('list')}
                      class={{
                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition cursor-pointer': true,
                        'bg-[#2D5A43] text-white shadow-xs':
                          props.state.recipesViewMode() === 'list',
                        'text-[#3D4B40] hover:text-[#1D241E]':
                          props.state.recipesViewMode() !== 'list',
                      }}
                    >
                      <ListIcon class="h-3.5 w-3.5" />
                      <span>List</span>
                    </button>
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap items-center gap-2">
                  <For each={DIET_OPTIONS}>
                    {(tag) => (
                      <button
                        type="button"
                        onClick={() =>
                          props.state.setSelectedDiet(
                            props.state.selectedDiet() === tag ? null : tag,
                          )
                        }
                        class={{
                          'rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer': true,
                          'bg-[#C45E32] text-white': props.state.selectedDiet() === tag,
                          'bg-[#F4EFE6] text-[#4F5B51] hover:bg-[#EAE1D3]':
                            props.state.selectedDiet() !== tag,
                        }}
                      >
                        {DIETARY_LABELS[tag]}
                      </button>
                    )}
                  </For>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                  <div
                    role="group"
                    aria-label="Sort recipes"
                    class="flex items-center gap-1 rounded-full bg-[#EAE1D3] p-1"
                  >
                    <span class="pl-2.5 pr-1 text-[11px] font-bold text-[#526055]">
                      Sort:
                    </span>
                    <For each={SORT_OPTIONS}>
                      {(opt) => {
                        const active = () => props.state.sortBy() === opt.field;
                        const arrow = () =>
                          props.state.sortDirection() === 'asc' ? '↑' : '↓';
                        return (
                          <button
                            type="button"
                            aria-pressed={active() ? 'true' : 'false'}
                            onClick={() => props.state.toggleSort(opt.field)}
                            class={{
                              'inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition cursor-pointer': true,
                              'bg-[#2D5A43] text-white shadow-xs': active(),
                              'text-[#3D4B40] hover:bg-[#DED4C4]': !active(),
                            }}
                          >
                            <span>{opt.label}</span>
                            <Show when={active()}>
                              <span aria-hidden="true">{arrow()}</span>
                            </Show>
                          </button>
                        );
                      }}
                    </For>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditorTarget(null)}
                    class="inline-flex items-center gap-1.5 rounded-full bg-[#2D5A43] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#244936] cursor-pointer"
                  >
                    <PlusIcon class="h-3.5 w-3.5" />
                    New Recipe
                  </button>
                </div>
              </div>
            </div>

            <Show
              when={props.state.recipesViewMode() === 'grid'}
              fallback={
                <div class="space-y-3">
                  <For each={props.state.filteredRecipes()}>
                    {(recipe) => {
                      const perServe = () =>
                        estimateCostPerServingCents(
                          recipe,
                          props.state.ingredientMap(),
                          props.state.selectedSupermarket(),
                        );
                      const stores = () =>
                        getRecipeSupermarkets(recipe, props.state.ingredientMap());
                      return (
                        <button
                          type="button"
                          onClick={() => props.state.openRecipe(recipe.id)}
                          class="group w-full text-left cursor-pointer rounded-2xl bg-[#FFFBF5] border border-[#E5DCCD] p-3.5 shadow-xs transition hover:border-[#2D5A43] hover:shadow-md flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div class="flex items-center gap-4 min-w-0">
                            <DishArtwork
                              recipe={recipe}
                              class="h-16 w-20 shrink-0 rounded-xl overflow-hidden"
                            />
                            <div class="min-w-0 space-y-1">
                              <div class="flex flex-wrap items-center gap-2">
                                <h3 class="text-base font-extrabold text-[#1D241E] group-hover:text-[#2D5A43] truncate">
                                  {recipe.title}
                                </h3>
                                <Show when={recipe.status === 'draft'}>
                                  <span class="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                                    Draft
                                  </span>
                                </Show>
                              </div>
                              <p class="text-xs text-[#526055] line-clamp-1">
                                {recipe.summary}
                              </p>
                              <div class="flex flex-wrap items-center gap-1.5 pt-0.5">
                                <For each={stores()}>
                                  {(s) => (
                                    <span class="rounded-full bg-[#F4EFE6] px-2 py-0.5 text-[11px] font-semibold text-[#3D4B40]">
                                      {SUPERMARKET_META[s].short}
                                    </span>
                                  )}
                                </For>
                                <For each={recipe.dietaryTags.slice(0, 2)}>
                                  {(tag) => (
                                    <span class="rounded-full bg-[#F2E6DA] px-2 py-0.5 text-[11px] font-semibold text-[#8A3E1D]">
                                      {DIETARY_LABELS[tag]}
                                    </span>
                                  )}
                                </For>
                              </div>
                            </div>
                          </div>

                          <div class="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            <span class="inline-flex items-center gap-1 rounded-full bg-[#E3EDE6] px-2.5 py-1 text-xs font-bold text-[#2D5A43]">
                              <ClockIcon class="h-3 w-3" />
                              {recipe.prepMinutes + recipe.cookMinutes}m
                            </span>
                            <span class="rounded-full bg-[#F2E6DA] px-2.5 py-1 text-xs font-bold text-[#8A3E1D]">
                              {formatAud(perServe())}/serve
                            </span>
                          </div>
                        </button>
                      );
                    }}
                  </For>
                </div>
              }
            >
              <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <For each={props.state.filteredRecipes()}>
                  {(recipe) => {
                    const perServe = () =>
                      estimateCostPerServingCents(
                        recipe,
                        props.state.ingredientMap(),
                        props.state.selectedSupermarket(),
                      );
                    const stores = () =>
                      getRecipeSupermarkets(recipe, props.state.ingredientMap());
                    return (
                      <div
                        onClick={() => props.state.openRecipe(recipe.id)}
                        class="group cursor-pointer overflow-hidden rounded-3xl bg-[#FFFBF5] border border-[#E5DCCD] shadow-xs transition hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between"
                      >
                        <div>
                          <DishArtwork recipe={recipe} class="aspect-[16/10] w-full" />
                          <div class="p-5 space-y-2.5">
                            <div class="flex items-center justify-between text-xs font-bold text-[#2D5A43]">
                              <span class="inline-flex items-center gap-1 rounded-full bg-[#E3EDE6] px-2.5 py-0.5">
                                <ClockIcon class="h-3 w-3" />
                                {recipe.prepMinutes + recipe.cookMinutes}m
                              </span>
                              <span class="rounded-full bg-[#F2E6DA] px-2.5 py-0.5 text-[#8A3E1D]">
                                {formatAud(perServe())}/serve
                              </span>
                            </div>
                            <div class="flex items-start justify-between gap-2">
                              <h3 class="text-lg font-extrabold leading-snug group-hover:text-[#2D5A43]">
                                {recipe.title}
                              </h3>
                              <Show when={recipe.status === 'draft'}>
                                <span class="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                                  Draft
                                </span>
                              </Show>
                            </div>
                            <p class="text-xs leading-relaxed text-[#526055] line-clamp-2">
                              {recipe.summary}
                            </p>
                          </div>
                        </div>
                        <div class="flex flex-wrap gap-1.5 px-5 pb-5">
                          <For each={stores()}>
                            {(s) => (
                              <span class="rounded-full bg-[#F4EFE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#3D4B40]">
                                {SUPERMARKET_META[s].short}
                              </span>
                            )}
                          </For>
                        </div>
                      </div>
                    );
                  }}
                </For>
              </div>
            </Show>
          </div>
        </Show>

        {/* PANTRY MATCHER */}
        <Show when={props.state.activeView() === 'pantry'}>
          <div class="grid gap-6 lg:grid-cols-12">
            <div class="lg:col-span-5 rounded-3xl bg-[#FFFBF5] p-6 border border-[#E5DCCD] space-y-4">
              <h2 class="text-xl font-extrabold">Your Pantry</h2>
              <div class="space-y-4 max-h-[64vh] overflow-y-auto pr-1">
                <For each={ingredientsByAisle()}>
                  {(group) => (
                    <div class="space-y-2">
                      <h3 class="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                        {group.label}
                      </h3>
                      <div class="flex flex-wrap gap-1.5">
                        <For each={group.items}>
                          {(ing) => {
                            const owned = () => props.state.ownedIngredientIds().has(ing.id);
                            return (
                              <button
                                type="button"
                                onClick={() => props.state.toggleOwnedIngredient(ing.id)}
                                class={{
                                  'rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer': true,
                                  'bg-[#2D5A43] text-white': owned(),
                                  'bg-[#F4EFE6] text-[#3D4B40] hover:bg-[#EAE1D3]': !owned(),
                                }}
                              >
                                {owned() ? '✓ ' : ''}
                                {ing.name}
                              </button>
                            );
                          }}
                        </For>
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </div>

            <div class="lg:col-span-7 space-y-3">
              <For each={props.state.pantryMatches()}>
                {(match) => (
                  <div class="rounded-3xl bg-[#FFFBF5] p-5 border border-[#E5DCCD] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div class="space-y-1">
                      <div class="flex items-center gap-2.5">
                        <span class="rounded-full bg-[#E3EDE6] px-3 py-0.5 text-xs font-extrabold text-[#2D5A43]">
                          {match.coveragePercent}%
                        </span>
                        <button
                          type="button"
                          onClick={() => props.state.openRecipe(match.recipe.id)}
                          class="text-base font-extrabold hover:text-[#2D5A43] cursor-pointer text-left"
                        >
                          {match.recipe.title}
                        </button>
                      </div>
                      <p class="text-xs text-[#526055]">
                        {match.missingIngredients.length === 0
                          ? 'Everything in your pantry!'
                          : `Missing: ${match.missingIngredients.map((m) => m.name).join(', ')}`}
                      </p>
                    </div>
                    <Show when={match.oneStopSupermarkets.length > 0}>
                      <span class="inline-flex items-center gap-1 rounded-full bg-[#F2E6DA] px-3 py-1 text-xs font-bold text-[#8A3E1D] shrink-0">
                        <SparklesIcon class="h-3.5 w-3.5" />
                        {match.oneStopSupermarkets
                          .map((s) => SUPERMARKET_META[s].short)
                          .join(' / ')}
                      </span>
                    </Show>
                  </div>
                )}
              </For>
            </div>
          </div>
        </Show>

        {/* SHOPPING BAG */}
        <Show when={props.state.activeView() === 'shopping'}>
          <div class="grid gap-6 lg:grid-cols-12">
            <div class="lg:col-span-4 space-y-4">
              <div class="rounded-3xl bg-[#2D5A43] p-6 text-white space-y-4 shadow-sm">
                <span class="text-xs font-bold uppercase tracking-wider text-emerald-100">
                  Estimated Basket
                </span>
                <div class="text-4xl font-extrabold">
                  {formatAud(props.state.shoppingList().estimatedTotalCents)}
                </div>
                <div class="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => props.state.setPreferredSupermarket(null)}
                    class={{
                      'rounded-full py-2 text-xs font-bold cursor-pointer': true,
                      'bg-white text-[#2D5A43]': props.state.preferredSupermarket() === null,
                      'bg-white/15 text-white': props.state.preferredSupermarket() !== null,
                    }}
                  >
                    Best Price
                  </button>
                  <For each={ALL_SUPERMARKETS}>
                    {(s) => (
                      <button
                        type="button"
                        onClick={() => props.state.setPreferredSupermarket(s)}
                        class={{
                          'rounded-full py-2 text-xs font-bold cursor-pointer': true,
                          'bg-white text-[#2D5A43]': props.state.preferredSupermarket() === s,
                          'bg-white/15 text-white': props.state.preferredSupermarket() !== s,
                        }}
                      >
                        {SUPERMARKET_META[s].short}
                      </button>
                    )}
                  </For>
                </div>
              </div>

              <div class="rounded-3xl bg-[#FFFBF5] p-5 border border-[#E5DCCD] space-y-3">
                <h3 class="text-sm font-extrabold">Planned Meals</h3>
                <For each={props.state.shoppingSelections()}>
                  {(sel) => {
                    const rec = () => recipeLookup()[sel.recipeId];
                    return (
                      <Show when={rec()}>
                        {(r) => (
                          <div class="flex items-center justify-between rounded-2xl bg-[#F4EFE6] px-3.5 py-2.5 text-xs">
                            <span class="font-bold truncate pr-2">{r().title}</span>
                            <div class="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  props.state.updateShoppingServings(
                                    sel.recipeId,
                                    sel.servings - 1,
                                  )
                                }
                                class="h-6 w-6 rounded-full bg-white font-bold cursor-pointer"
                              >
                                -
                              </button>
                              <span class="font-bold w-6 text-center">{sel.servings}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  props.state.updateShoppingServings(
                                    sel.recipeId,
                                    sel.servings + 1,
                                  )
                                }
                                class="h-6 w-6 rounded-full bg-white font-bold cursor-pointer"
                              >
                                +
                              </button>
                              <button
                                type="button"
                                onClick={() => props.state.removeFromShoppingList(sel.recipeId)}
                                class="ml-1 text-[#7B877D] hover:text-red-600 cursor-pointer"
                              >
                                <TrashIcon class="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </Show>
                    );
                  }}
                </For>
              </div>
            </div>

            <div class="lg:col-span-8 space-y-4">
              <For each={props.state.shoppingList().groups}>
                {(group) => (
                  <div class="rounded-3xl bg-[#FFFBF5] p-5 border border-[#E5DCCD] space-y-3">
                    <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#C45E32]">
                      {group.label}
                    </h3>
                    <div class="space-y-2">
                      <For each={group.items}>
                        {(item) => {
                          const checked = () =>
                            props.state.checkedShoppingIds().has(item.ingredient.id);
                          return (
                            <button
                              type="button"
                              onClick={() => props.state.toggleCheckedItem(item.ingredient.id)}
                              class="flex w-full items-center justify-between rounded-2xl bg-[#F4EFE6] px-4 py-3 text-left text-sm cursor-pointer"
                            >
                              <div class="flex items-center gap-3">
                                <span
                                  class={{
                                    'flex h-5 w-5 items-center justify-center rounded-full border-2': true,
                                    'border-[#2D5A43] bg-[#2D5A43] text-white': checked(),
                                    'border-[#9BA89D]': !checked(),
                                  }}
                                >
                                  <Show when={checked()}>
                                    <CheckIcon class="h-3 w-3" />
                                  </Show>
                                </span>
                                <span
                                  class={{
                                    'font-semibold': true,
                                    'line-through text-[#7B877D]': checked(),
                                  }}
                                >
                                  {item.ingredient.name}
                                </span>
                                <span class="text-xs text-[#526055]">
                                  {formatMeasure(item.totalMeasure)}
                                </span>
                              </div>
                              <div class="flex items-center gap-2 shrink-0">
                                <span class="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#2D5A43]">
                                  {SUPERMARKET_META[item.chosenListing.supermarket].short}
                                </span>
                                <span class="font-extrabold">
                                  {formatAud(item.estimatedCents)}
                                </span>
                              </div>
                            </button>
                          );
                        }}
                      </For>
                    </div>
                  </div>
                )}
              </For>
            </div>
          </div>
        </Show>
      </main>

      <Show when={editorTarget() !== undefined}>
        <RecipeEditorModal
          recipe={editorTarget() ?? null}
          ingredients={props.state.ingredients()}
          onClose={() => setEditorTarget(undefined)}
          onSave={handleEditorSave}
        />
      </Show>
    </div>
  );
}
