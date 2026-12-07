import { For, Show, createMemo, createSignal } from 'solid-js';
import { DishArtwork } from '@/components/DishArtwork';
import {
  CheckIcon,
  ClockIcon,
  MinusIcon,
  PlusIcon,
  SearchIcon,
  ShoppingBagIcon,
  SparklesIcon,
  XIcon,
} from '@/components/icons';
import { ALL_SUPERMARKETS } from '@/data/fixtures';
import {
  estimateRecipeCostCents,
  formatAud,
  formatMeasure,
  getRecipeSupermarkets,
  pickBestListing,
  scaleMeasure,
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

export function DraftD(props: { state: AppState }) {
  const [addedFeedback, setAddedFeedback] = createSignal(false);

  const ingredientsByAisle = createMemo(() => {
    return AISLE_ORDER.map((aisle) => ({
      aisle,
      label: AISLE_LABELS[aisle],
      items: props.state.ingredients.filter((i) => i.defaultAisle === aisle),
    })).filter((g) => g.items.length > 0);
  });

  function handleAdd(recipe: Recipe) {
    props.state.addToShoppingList(recipe.id, props.state.getRecipeServings(recipe));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  return (
    <div class="font-hig min-h-screen bg-[#F5F5F7] text-[#1D1D1F] pb-28">
      {/* Translucent Frosted Top Navigation */}
      <header class="sticky top-0 z-30 border-b border-black/8 bg-white/80 backdrop-blur-xl">
        <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div class="flex items-center gap-3">
            <span class="text-lg font-semibold tracking-tight text-[#1D1D1F]">Recipe Oz</span>
            <span class="hidden rounded-full bg-black/5 px-2.5 py-0.5 text-[11px] font-medium text-[#6E6E73] sm:inline">
              Coles · Woolworths · ALDI
            </span>
          </div>

          {/* Apple HIG Segmented Control */}
          <div class="inline-flex rounded-xl bg-black/[0.06] p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                props.state.setSelectedRecipeId(null);
                props.state.setActiveView('browse');
              }}
              class={{
                'rounded-lg px-4 py-1.5 transition cursor-pointer': true,
                'bg-white text-[#1D1D1F] shadow-xs': props.state.activeView() === 'browse',
                'text-[#6E6E73] hover:text-[#1D1D1F]': props.state.activeView() !== 'browse',
              }}
            >
              Discover
            </button>
            <button
              type="button"
              onClick={() => {
                props.state.setSelectedRecipeId(null);
                props.state.setActiveView('pantry');
              }}
              class={{
                'rounded-lg px-4 py-1.5 transition cursor-pointer': true,
                'bg-white text-[#1D1D1F] shadow-xs': props.state.activeView() === 'pantry',
                'text-[#6E6E73] hover:text-[#1D1D1F]': props.state.activeView() !== 'pantry',
              }}
            >
              Pantry
            </button>
            <button
              type="button"
              onClick={() => {
                props.state.setSelectedRecipeId(null);
                props.state.setActiveView('shopping');
              }}
              class={{
                'rounded-lg px-4 py-1.5 transition flex items-center gap-1.5 cursor-pointer': true,
                'bg-white text-[#1D1D1F] shadow-xs': props.state.activeView() === 'shopping',
                'text-[#6E6E73] hover:text-[#1D1D1F]': props.state.activeView() !== 'shopping',
              }}
            >
              <ShoppingBagIcon class="h-3.5 w-3.5 text-[#007AFF]" />
              <span>List ({props.state.shoppingList().itemCount})</span>
            </button>
          </div>
        </div>
      </header>

      <main class="mx-auto max-w-6xl px-5 py-8">
        {/* BROWSE & FILTER */}
        <Show when={props.state.activeView() === 'browse'}>
          <div class="space-y-8">
            <div class="space-y-4">
              <h1 class="text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
                Tonight&apos;s Dinner
              </h1>
              <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div class="relative flex-1 max-w-md">
                  <SearchIcon class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86868B]" />
                  <input
                    type="text"
                    value={props.state.searchQuery()}
                    onInput={(e) => props.state.setSearchQuery(e.currentTarget.value)}
                    placeholder="Search recipes or ingredients"
                    class="w-full rounded-xl bg-white py-2.5 pl-10 pr-4 text-sm text-[#1D1D1F] shadow-xs ring-1 ring-black/6 placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
                  />
                </div>

                <div class="inline-flex rounded-xl bg-black/[0.06] p-1 text-xs font-medium self-start">
                  <button
                    type="button"
                    onClick={() => props.state.setSelectedSupermarket(null)}
                    class={{
                      'rounded-lg px-3 py-1.5 transition cursor-pointer': true,
                      'bg-white text-[#1D1D1F] shadow-xs':
                        props.state.selectedSupermarket() === null,
                      'text-[#6E6E73]': props.state.selectedSupermarket() !== null,
                    }}
                  >
                    All
                  </button>
                  <For each={ALL_SUPERMARKETS}>
                    {(store) => (
                      <button
                        type="button"
                        onClick={() => props.state.setSelectedSupermarket(store)}
                        class={{
                          'rounded-lg px-3 py-1.5 transition cursor-pointer': true,
                          'bg-white text-[#1D1D1F] shadow-xs':
                            props.state.selectedSupermarket() === store,
                          'text-[#6E6E73]': props.state.selectedSupermarket() !== store,
                        }}
                      >
                        {SUPERMARKET_META[store].short}
                      </button>
                    )}
                  </For>
                </div>
              </div>

              <div class="flex flex-wrap gap-2">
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
                        'rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer': true,
                        'bg-[#007AFF] text-white': props.state.selectedDiet() === tag,
                        'bg-white text-[#1D1D1F] ring-1 ring-black/8 hover:bg-black/[0.02]':
                          props.state.selectedDiet() !== tag,
                      }}
                    >
                      {DIETARY_LABELS[tag]}
                    </button>
                  )}
                </For>
              </div>
            </div>

            <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <For each={props.state.filteredRecipes()}>
                {(recipe) => {
                  const perServe = () =>
                    Math.round(
                      estimateRecipeCostCents(recipe, props.state.ingredientMap) / recipe.servings,
                    );
                  const stores = () => getRecipeSupermarkets(recipe, props.state.ingredientMap);
                  return (
                    <div
                      onClick={() => props.state.openRecipe(recipe.id)}
                      class="group cursor-pointer overflow-hidden rounded-2xl bg-white shadow-xs ring-1 ring-black/5 transition hover:shadow-md flex flex-col justify-between"
                    >
                      <div>
                        <DishArtwork recipe={recipe} class="aspect-[16/10] w-full" />
                        <div class="p-5 space-y-2">
                          <div class="flex items-center justify-between text-xs text-[#6E6E73]">
                            <span class="flex items-center gap-1">
                              <ClockIcon class="h-3.5 w-3.5" />
                              {recipe.prepMinutes + recipe.cookMinutes} min
                            </span>
                            <span class="font-medium text-[#1D1D1F]">
                              {formatAud(perServe())}/serve
                            </span>
                          </div>
                          <h3 class="text-base font-semibold leading-snug text-[#1D1D1F] group-hover:text-[#007AFF] transition-colors">
                            {recipe.title}
                          </h3>
                          <p class="text-xs leading-relaxed text-[#6E6E73] line-clamp-2">
                            {recipe.summary}
                          </p>
                        </div>
                      </div>
                      <div class="flex items-center gap-1.5 px-5 pb-4 text-[11px] text-[#86868B]">
                        <For each={stores()}>
                          {(s) => (
                            <span class="rounded-md bg-[#F5F5F7] px-2 py-0.5 font-medium text-[#1D1D1F]">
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
          </div>
        </Show>

        {/* FLOATING HIG SHEET FOR RECIPE DETAIL */}
        <Show when={props.state.activeView() === 'browse' && props.state.selectedRecipe()}>
          {(recAccessor) => {
            const recipe = () => recAccessor();
            const servings = () => props.state.getRecipeServings(recipe());
            const totalCost = () =>
              Math.round(
                (estimateRecipeCostCents(recipe(), props.state.ingredientMap) * servings()) /
                  recipe().servings,
              );
            return (
              <div
                class="fixed inset-0 z-40 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm"
                onClick={() => props.state.setSelectedRecipeId(null)}
              >
                <div
                  class="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#F5F5F7] shadow-2xl ring-1 ring-black/10"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div class="sticky top-0 z-10 flex items-center justify-between border-b border-black/8 bg-white/85 px-6 py-4 backdrop-blur-xl">
                    <span class="text-sm font-semibold truncate pr-4">{recipe().title}</span>
                    <button
                      type="button"
                      onClick={() => props.state.setSelectedRecipeId(null)}
                      class="flex h-8 w-8 items-center justify-center rounded-full bg-black/6 text-[#1D1D1F] hover:bg-black/10 cursor-pointer"
                    >
                      <XIcon class="h-4 w-4" />
                    </button>
                  </div>

                  <div class="p-6 space-y-6">
                    <div class="overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
                      <DishArtwork recipe={recipe()} class="h-52 w-full" />
                      <div class="p-5 space-y-4">
                        <p class="text-sm leading-relaxed text-[#6E6E73]">{recipe().summary}</p>
                        <div class="flex flex-wrap items-center justify-between gap-4 border-t border-black/6 pt-4">
                          <div class="flex items-center gap-3">
                            <span class="text-xs font-medium text-[#6E6E73]">Servings</span>
                            <div class="inline-flex items-center rounded-xl bg-[#F5F5F7] p-1">
                              <button
                                type="button"
                                onClick={() =>
                                  props.state.setRecipeServings(recipe().id, servings() - 1)
                                }
                                class="flex h-7 w-7 items-center justify-center rounded-lg bg-white shadow-xs cursor-pointer"
                              >
                                <MinusIcon class="h-3.5 w-3.5" />
                              </button>
                              <span class="w-8 text-center text-sm font-semibold">
                                {servings()}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  props.state.setRecipeServings(recipe().id, servings() + 1)
                                }
                                class="flex h-7 w-7 items-center justify-center rounded-lg bg-white shadow-xs cursor-pointer"
                              >
                                <PlusIcon class="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAdd(recipe())}
                            class="rounded-full bg-[#007AFF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0066D6] cursor-pointer"
                          >
                            {addedFeedback()
                              ? 'Added to List'
                              : `Add to List · ${formatAud(totalCost())}`}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Inset Grouped Ingredients */}
                    <div class="space-y-2">
                      <h3 class="px-2 text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                        Ingredients
                      </h3>
                      <div class="divide-y divide-black/6 overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
                        <For each={recipe().ingredients}>
                          {(ri) => {
                            const ing = () => props.state.ingredientMap[ri.ingredientId];
                            const scaled = () =>
                              scaleMeasure(ri.measure, recipe().servings, servings());
                            const best = () =>
                              ing() ? pickBestListing(ing(), null) : undefined;
                            return (
                              <div class="flex items-center justify-between px-4 py-3 text-sm">
                                <span>
                                  <strong class="font-semibold">{formatMeasure(scaled())}</strong>{' '}
                                  {ing()?.name}
                                </span>
                                <Show when={best()}>
                                  {(b) => (
                                    <span class="text-xs text-[#86868B]">
                                      {SUPERMARKET_META[b().supermarket].short}{' '}
                                      {formatAud(b().priceCents)}
                                    </span>
                                  )}
                                </Show>
                              </div>
                            );
                          }}
                        </For>
                      </div>
                    </div>

                    {/* Inset Grouped Steps */}
                    <div class="space-y-2">
                      <h3 class="px-2 text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                        Instructions
                      </h3>
                      <div class="divide-y divide-black/6 overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
                        <For each={recipe().steps}>
                          {(step) => (
                            <div class="flex gap-3.5 px-4 py-3.5 text-sm leading-relaxed">
                              <span class="font-semibold text-[#007AFF]">{step.position}</span>
                              <span>{step.instruction}</span>
                            </div>
                          )}
                        </For>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          }}
        </Show>

        {/* PANTRY */}
        <Show when={props.state.activeView() === 'pantry'}>
          <div class="grid gap-8 lg:grid-cols-12">
            <div class="lg:col-span-5 space-y-3">
              <h2 class="px-1 text-lg font-semibold">My Pantry</h2>
              <div class="space-y-4 max-h-[68vh] overflow-y-auto pr-1">
                <For each={ingredientsByAisle()}>
                  {(group) => (
                    <div class="space-y-1.5">
                      <div class="px-2 text-xs font-medium text-[#6E6E73]">{group.label}</div>
                      <div class="divide-y divide-black/6 overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
                        <For each={group.items}>
                          {(ing) => {
                            const owned = () => props.state.ownedIngredientIds().has(ing.id);
                            return (
                              <button
                                type="button"
                                onClick={() => props.state.toggleOwnedIngredient(ing.id)}
                                class="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-black/[0.02] cursor-pointer"
                              >
                                <span>{ing.name}</span>
                                <span
                                  class={{
                                    'flex h-5 w-5 items-center justify-center rounded-full': true,
                                    'bg-[#007AFF] text-white': owned(),
                                    'border border-black/20': !owned(),
                                  }}
                                >
                                  <Show when={owned()}>
                                    <CheckIcon class="h-3 w-3" />
                                  </Show>
                                </span>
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
              <h2 class="px-1 text-lg font-semibold">Suggested Recipes</h2>
              <div class="divide-y divide-black/6 overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
                <For each={props.state.pantryMatches()}>
                  {(match) => (
                    <div class="flex items-center justify-between gap-4 px-5 py-4">
                      <div class="space-y-0.5">
                        <button
                          type="button"
                          onClick={() => props.state.openRecipe(match.recipe.id)}
                          class="text-sm font-semibold hover:text-[#007AFF] cursor-pointer text-left"
                        >
                          {match.recipe.title}
                        </button>
                        <p class="text-xs text-[#6E6E73]">
                          {match.missingIngredients.length === 0
                            ? 'All ingredients ready'
                            : `Need ${match.missingIngredients.map((m) => m.name).join(', ')}`}
                        </p>
                      </div>
                      <div class="flex items-center gap-2 shrink-0">
                        <Show when={match.oneStopSupermarkets.length > 0}>
                          <span class="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#F5F5F7] px-2.5 py-1 text-[11px] font-medium text-[#6E6E73]">
                            <SparklesIcon class="h-3 w-3 text-[#007AFF]" />
                            {match.oneStopSupermarkets
                              .map((s) => SUPERMARKET_META[s].short)
                              .join('/')}
                          </span>
                        </Show>
                        <span class="rounded-full bg-[#007AFF]/10 px-2.5 py-1 text-xs font-semibold text-[#007AFF]">
                          {match.coveragePercent}%
                        </span>
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </div>
        </Show>

        {/* SHOPPING LIST */}
        <Show when={props.state.activeView() === 'shopping'}>
          <div class="grid gap-8 lg:grid-cols-12">
            <div class="lg:col-span-4 space-y-5">
              <div class="rounded-2xl bg-white p-5 ring-1 ring-black/5 space-y-4">
                <div>
                  <span class="text-xs font-medium text-[#6E6E73]">Estimated Basket</span>
                  <div class="text-3xl font-semibold tracking-tight">
                    {formatAud(props.state.shoppingList().estimatedTotalCents)}
                  </div>
                </div>
                <div class="grid grid-cols-4 rounded-xl bg-[#F5F5F7] p-1 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => props.state.setPreferredSupermarket(null)}
                    class={{
                      'rounded-lg py-1.5 cursor-pointer': true,
                      'bg-white shadow-xs': props.state.preferredSupermarket() === null,
                      'text-[#6E6E73]': props.state.preferredSupermarket() !== null,
                    }}
                  >
                    Best
                  </button>
                  <For each={ALL_SUPERMARKETS}>
                    {(s) => (
                      <button
                        type="button"
                        onClick={() => props.state.setPreferredSupermarket(s)}
                        class={{
                          'rounded-lg py-1.5 cursor-pointer': true,
                          'bg-white shadow-xs': props.state.preferredSupermarket() === s,
                          'text-[#6E6E73]': props.state.preferredSupermarket() !== s,
                        }}
                      >
                        {SUPERMARKET_META[s].short}
                      </button>
                    )}
                  </For>
                </div>
              </div>

              <div class="divide-y divide-black/6 overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
                <For each={props.state.shoppingSelections()}>
                  {(sel) => {
                    const rec = () =>
                      props.state.allRecipes.find((r) => r.id === sel.recipeId);
                    return (
                      <Show when={rec()}>
                        {(r) => (
                          <div class="flex items-center justify-between px-4 py-3 text-xs">
                            <span class="font-medium truncate pr-2">{r().title}</span>
                            <div class="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  props.state.updateShoppingServings(
                                    sel.recipeId,
                                    sel.servings - 1,
                                  )
                                }
                                class="h-6 w-6 rounded-md bg-[#F5F5F7] cursor-pointer"
                              >
                                -
                              </button>
                              <span class="w-5 text-center font-semibold">{sel.servings}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  props.state.updateShoppingServings(
                                    sel.recipeId,
                                    sel.servings + 1,
                                  )
                                }
                                class="h-6 w-6 rounded-md bg-[#F5F5F7] cursor-pointer"
                              >
                                +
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

            <div class="lg:col-span-8 space-y-5">
              <For each={props.state.shoppingList().groups}>
                {(group) => (
                  <div class="space-y-1.5">
                    <div class="px-2 text-xs font-medium text-[#6E6E73]">{group.label}</div>
                    <div class="divide-y divide-black/6 overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
                      <For each={group.items}>
                        {(item) => {
                          const checked = () =>
                            props.state.checkedShoppingIds().has(item.ingredient.id);
                          return (
                            <button
                              type="button"
                              onClick={() => props.state.toggleCheckedItem(item.ingredient.id)}
                              class="flex w-full items-center justify-between px-4 py-3 text-left text-sm hover:bg-black/[0.02] cursor-pointer"
                            >
                              <div class="flex items-center gap-3">
                                <span
                                  class={{
                                    'flex h-5 w-5 items-center justify-center rounded-full': true,
                                    'bg-[#007AFF] text-white': checked(),
                                    'border border-black/20': !checked(),
                                  }}
                                >
                                  <Show when={checked()}>
                                    <CheckIcon class="h-3 w-3" />
                                  </Show>
                                </span>
                                <span
                                  class={{
                                    'font-medium': true,
                                    'line-through text-[#86868B]': checked(),
                                  }}
                                >
                                  {item.ingredient.name}
                                </span>
                                <span class="text-xs text-[#86868B]">
                                  {formatMeasure(item.totalMeasure)}
                                </span>
                              </div>
                              <div class="flex items-center gap-2 shrink-0 text-xs">
                                <span class="text-[#6E6E73]">
                                  {SUPERMARKET_META[item.chosenListing.supermarket].short}
                                </span>
                                <span class="font-semibold">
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
    </div>
  );
}
