import { For, Show, createMemo, createSignal } from 'solid-js';
import {
  CheckIcon,
  MinusIcon,
  PlusIcon,
  SearchIcon,
  ShoppingBagIcon,
  SparklesIcon,
  TrashIcon,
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

export function DraftB(props: { state: AppState }) {
  const [addedFeedback, setAddedFeedback] = createSignal(false);

  const activeInspectorRecipe = createMemo<Recipe | null>(() => {
    return props.state.selectedRecipe() ?? props.state.filteredRecipes()[0] ?? null;
  });

  const ingredientsByAisle = createMemo(() => {
    return AISLE_ORDER.map((aisle) => ({
      aisle,
      label: AISLE_LABELS[aisle],
      items: props.state.ingredients.filter((i) => i.defaultAisle === aisle),
    })).filter((g) => g.items.length > 0);
  });

  function handleAddToList(recipe: Recipe) {
    props.state.addToShoppingList(recipe.id, props.state.getRecipeServings(recipe));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  }

  return (
    <div class="min-h-screen bg-[#F7F8FA] text-[#111317] pb-28">
      {/* Swiss Top Utility Bar */}
      <header class="sticky top-0 z-30 border-b border-[#E2E5E9] bg-white">
        <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div class="flex items-center gap-3">
            <div class="flex h-7 w-7 items-center justify-center rounded bg-[#111317] font-mono-tech text-xs font-bold text-white">
              OZ
            </div>
            <span class="text-sm font-semibold tracking-tight">RECIPE OZ</span>
            <span class="hidden text-xs text-[#6B7280] font-mono-tech sm:inline">
              / AU SUPERMARKET INDEX
            </span>
          </div>

          <div class="flex items-center gap-1 rounded-md border border-[#E2E5E9] bg-[#F7F8FA] p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => props.state.setActiveView('browse')}
              class={{
                'rounded px-3 py-1.5 transition cursor-pointer': true,
                'bg-white text-[#111317] shadow-xs': props.state.activeView() === 'browse',
                'text-[#6B7280] hover:text-[#111317]': props.state.activeView() !== 'browse',
              }}
            >
              Index ({props.state.filteredRecipes().length})
            </button>
            <button
              type="button"
              onClick={() => props.state.setActiveView('pantry')}
              class={{
                'rounded px-3 py-1.5 transition cursor-pointer': true,
                'bg-white text-[#111317] shadow-xs': props.state.activeView() === 'pantry',
                'text-[#6B7280] hover:text-[#111317]': props.state.activeView() !== 'pantry',
              }}
            >
              Pantry ({props.state.ownedIngredientIds().size})
            </button>
            <button
              type="button"
              onClick={() => props.state.setActiveView('shopping')}
              class={{
                'rounded px-3 py-1.5 transition flex items-center gap-1.5 cursor-pointer': true,
                'bg-white text-[#111317] shadow-xs': props.state.activeView() === 'shopping',
                'text-[#6B7280] hover:text-[#111317]': props.state.activeView() !== 'shopping',
              }}
            >
              <ShoppingBagIcon class="h-3.5 w-3.5" />
              <span>Basket</span>
              <span class="font-mono-tech text-[11px] text-[#4F46E5]">
                {formatAud(props.state.shoppingList().estimatedTotalCents)}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main class="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        {/* BROWSE & SPLIT-PANE INSPECTOR */}
        <Show when={props.state.activeView() === 'browse'}>
          <div class="space-y-4">
            {/* Command Filter Strip */}
            <div class="flex flex-wrap items-center gap-2 rounded-md border border-[#E2E5E9] bg-white p-2.5">
              <div class="relative flex-1 min-w-[220px]">
                <SearchIcon class="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
                <input
                  type="text"
                  value={props.state.searchQuery()}
                  onInput={(e) => props.state.setSearchQuery(e.currentTarget.value)}
                  placeholder="Filter by dish or ingredient..."
                  class="w-full rounded border border-[#E2E5E9] bg-[#F7F8FA] py-1.5 pl-8 pr-3 text-xs focus:border-[#4F46E5] focus:bg-white focus:outline-none"
                />
              </div>

              <div class="flex items-center gap-1 border-l border-[#E2E5E9] pl-2">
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
                          'flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium cursor-pointer': true,
                          'border-[#111317] bg-[#111317] text-white': active(),
                          'border-[#E2E5E9] bg-white text-[#374151] hover:bg-[#F7F8FA]': !active(),
                        }}
                      >
                        <span
                          class="h-2 w-2 rounded-full"
                          style={{ 'background-color': SUPERMARKET_META[store].hex }}
                        />
                        {SUPERMARKET_META[store].short}
                      </button>
                    );
                  }}
                </For>
              </div>

              <div class="flex flex-wrap items-center gap-1 border-l border-[#E2E5E9] pl-2">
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
                        'rounded px-2 py-1 text-[11px] font-medium cursor-pointer': true,
                        'bg-[#4F46E5] text-white': props.state.selectedDiet() === tag,
                        'bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB]':
                          props.state.selectedDiet() !== tag,
                      }}
                    >
                      {DIETARY_LABELS[tag]}
                    </button>
                  )}
                </For>
              </div>
            </div>

            {/* Split Pane: Dense Table + Live Inspector */}
            <div class="grid gap-4 lg:grid-cols-12">
              <div class="lg:col-span-7 overflow-hidden rounded-md border border-[#E2E5E9] bg-white">
                <div class="grid grid-cols-12 border-b border-[#E2E5E9] bg-[#F7F8FA] px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  <div class="col-span-6">Recipe</div>
                  <div class="col-span-2 text-center">Stores</div>
                  <div class="col-span-2 text-right">Time</div>
                  <div class="col-span-2 text-right">$/Serve</div>
                </div>

                <Show
                  when={props.state.filteredRecipes().length > 0}
                  fallback={
                    <div class="p-8 text-center text-xs text-[#6B7280]">
                      No matching recipes.{' '}
                      <button
                        type="button"
                        onClick={() => props.state.clearFilters()}
                        class="font-semibold text-[#4F46E5] hover:underline cursor-pointer"
                      >
                        Clear filters
                      </button>
                    </div>
                  }
                >
                  <div class="divide-y divide-[#E2E5E9]">
                    <For each={props.state.filteredRecipes()}>
                      {(recipe) => {
                        const isSelected = () => activeInspectorRecipe()?.id === recipe.id;
                        const stores = () =>
                          getRecipeSupermarkets(recipe, props.state.ingredientMap);
                        const perServe = () =>
                          Math.round(
                            estimateRecipeCostCents(recipe, props.state.ingredientMap) /
                              recipe.servings,
                          );
                        return (
                          <button
                            type="button"
                            onClick={() => props.state.setSelectedRecipeId(recipe.id)}
                            class={{
                              'grid w-full grid-cols-12 items-center px-3 py-3 text-left transition cursor-pointer': true,
                              'bg-[#EEF2FF]': isSelected(),
                              'hover:bg-[#F9FAFB]': !isSelected(),
                            }}
                          >
                            <div class="col-span-6 pr-2">
                              <div class="text-sm font-medium text-[#111317] truncate">
                                {recipe.title}
                              </div>
                              <div class="text-[11px] text-[#6B7280] truncate">
                                {recipe.ingredients.length} ingredients · {recipe.servings} serves
                              </div>
                            </div>
                            <div class="col-span-2 flex items-center justify-center gap-1.5">
                              <For each={ALL_SUPERMARKETS}>
                                {(s) => (
                                  <span
                                    title={SUPERMARKET_META[s].name}
                                    class="h-2.5 w-2.5 rounded-full border border-black/10"
                                    style={{
                                      'background-color': stores().includes(s)
                                        ? SUPERMARKET_META[s].hex
                                        : '#E5E7EB',
                                    }}
                                  />
                                )}
                              </For>
                            </div>
                            <div class="col-span-2 text-right font-mono-tech text-xs text-[#374151]">
                              {recipe.prepMinutes + recipe.cookMinutes}m
                            </div>
                            <div class="col-span-2 text-right font-mono-tech text-xs font-semibold text-[#111317]">
                              {formatAud(perServe())}
                            </div>
                          </button>
                        );
                      }}
                    </For>
                  </div>
                </Show>
              </div>

              {/* Right Inspector */}
              <div class="lg:col-span-5">
                <Show when={activeInspectorRecipe()}>
                  {(recAccessor) => {
                    const recipe = () => recAccessor();
                    const servings = () => props.state.getRecipeServings(recipe());
                    const totalCost = () =>
                      Math.round(
                        (estimateRecipeCostCents(recipe(), props.state.ingredientMap) *
                          servings()) /
                          recipe().servings,
                      );
                    return (
                      <div class="sticky top-16 rounded-md border border-[#E2E5E9] bg-white p-5 space-y-5">
                        <div class="space-y-2 border-b border-[#E2E5E9] pb-4">
                          <div class="flex items-start justify-between gap-3">
                            <h2 class="text-lg font-semibold leading-snug text-[#111317]">
                              {recipe().title}
                            </h2>
                            <span class="font-mono-tech text-xs font-semibold text-[#4F46E5] shrink-0">
                              {formatAud(totalCost())}
                            </span>
                          </div>
                          <p class="text-xs leading-relaxed text-[#4B5563]">
                            {recipe().summary}
                          </p>
                          <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
                            <div class="flex items-center gap-2">
                              <span class="text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
                                Servings
                              </span>
                              <div class="inline-flex items-center rounded border border-[#E2E5E9]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    props.state.setRecipeServings(recipe().id, servings() - 1)
                                  }
                                  class="px-2 py-1 hover:bg-[#F7F8FA] cursor-pointer"
                                >
                                  <MinusIcon class="h-3 w-3" />
                                </button>
                                <span class="px-2.5 font-mono-tech text-xs font-semibold">
                                  {servings()}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    props.state.setRecipeServings(recipe().id, servings() + 1)
                                  }
                                  class="px-2 py-1 hover:bg-[#F7F8FA] cursor-pointer"
                                >
                                  <PlusIcon class="h-3 w-3" />
                                </button>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleAddToList(recipe())}
                              class="rounded bg-[#111317] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#272B33] cursor-pointer"
                            >
                              {addedFeedback() ? '✓ Added' : '+ Add to Basket'}
                            </button>
                          </div>
                        </div>

                        <div class="space-y-2">
                          <h3 class="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                            Ingredients (Scaled)
                          </h3>
                          <div class="divide-y divide-[#F3F4F6] text-xs">
                            <For each={recipe().ingredients}>
                              {(ri) => {
                                const ing = () => props.state.ingredientMap[ri.ingredientId];
                                const scaled = () =>
                                  scaleMeasure(ri.measure, recipe().servings, servings());
                                const best = () =>
                                  ing() ? pickBestListing(ing(), null) : undefined;
                                return (
                                  <div class="flex items-center justify-between py-1.5">
                                    <div>
                                      <span class="font-mono-tech font-medium text-[#111317]">
                                        {formatMeasure(scaled())}
                                      </span>{' '}
                                      <span class="text-[#374151]">{ing()?.name}</span>
                                    </div>
                                    <Show when={best()}>
                                      {(b) => (
                                        <span class="font-mono-tech text-[11px] text-[#6B7280]">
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

                        <div class="space-y-2 border-t border-[#E2E5E9] pt-3">
                          <h3 class="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                            Method
                          </h3>
                          <ol class="space-y-2 text-xs leading-relaxed text-[#374151]">
                            <For each={recipe().steps}>
                              {(step) => (
                                <li class="flex gap-2.5">
                                  <span class="font-mono-tech text-[11px] font-semibold text-[#4F46E5]">
                                    0{step.position}
                                  </span>
                                  <span>{step.instruction}</span>
                                </li>
                              )}
                            </For>
                          </ol>
                        </div>
                      </div>
                    );
                  }}
                </Show>
              </div>
            </div>
          </div>
        </Show>

        {/* PANTRY MATCHER */}
        <Show when={props.state.activeView() === 'pantry'}>
          <div class="grid gap-4 lg:grid-cols-12">
            <div class="lg:col-span-5 rounded-md border border-[#E2E5E9] bg-white p-4 space-y-4">
              <div class="flex items-center justify-between border-b border-[#E2E5E9] pb-2">
                <h2 class="text-sm font-semibold">Pantry Inventory</h2>
                <span class="font-mono-tech text-xs text-[#6B7280]">
                  {props.state.ownedIngredientIds().size} active
                </span>
              </div>
              <div class="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
                <For each={ingredientsByAisle()}>
                  {(group) => (
                    <div class="space-y-1.5">
                      <div class="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                        {group.label}
                      </div>
                      <div class="flex flex-wrap gap-1">
                        <For each={group.items}>
                          {(ing) => {
                            const owned = () => props.state.ownedIngredientIds().has(ing.id);
                            return (
                              <button
                                type="button"
                                onClick={() => props.state.toggleOwnedIngredient(ing.id)}
                                class={{
                                  'rounded border px-2 py-1 text-[11px] font-medium cursor-pointer': true,
                                  'border-[#4F46E5] bg-[#EEF2FF] text-[#3730A3]': owned(),
                                  'border-[#E2E5E9] bg-white text-[#4B5563] hover:bg-[#F7F8FA]':
                                    !owned(),
                                }}
                              >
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

            <div class="lg:col-span-7 rounded-md border border-[#E2E5E9] bg-white overflow-hidden">
              <div class="border-b border-[#E2E5E9] bg-[#F7F8FA] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Coverage Ranking
              </div>
              <div class="divide-y divide-[#E2E5E9]">
                <For each={props.state.pantryMatches()}>
                  {(match) => (
                    <div class="p-4 space-y-2">
                      <div class="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => props.state.openRecipe(match.recipe.id)}
                          class="text-sm font-semibold hover:text-[#4F46E5] cursor-pointer text-left"
                        >
                          {match.recipe.title}
                        </button>
                        <span class="font-mono-tech text-xs font-semibold text-[#111317]">
                          {match.coveragePercent}%
                        </span>
                      </div>
                      <div class="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                        <div
                          class="h-full bg-[#4F46E5] transition-all"
                          style={{ width: `${match.coveragePercent}%` }}
                        />
                      </div>
                      <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B7280]">
                        <span>
                          Missing:{' '}
                          {match.missingIngredients.length === 0
                            ? 'None — ready to cook'
                            : match.missingIngredients.map((m) => m.name).join(', ')}
                        </span>
                        <Show when={match.oneStopSupermarkets.length > 0}>
                          <span class="inline-flex items-center gap-1 font-mono-tech text-[#111317]">
                            <SparklesIcon class="h-3 w-3 text-[#4F46E5]" />
                            {match.oneStopSupermarkets
                              .map((s) => SUPERMARKET_META[s].short)
                              .join(' · ')}
                          </span>
                        </Show>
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
          <div class="grid gap-4 lg:grid-cols-12">
            <div class="lg:col-span-4 space-y-4">
              <div class="rounded-md border border-[#E2E5E9] bg-white p-4 space-y-3">
                <div class="flex items-baseline justify-between">
                  <span class="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                    Total Estimate
                  </span>
                  <span class="font-mono-tech text-2xl font-bold text-[#111317]">
                    {formatAud(props.state.shoppingList().estimatedTotalCents)}
                  </span>
                </div>
                <div class="grid grid-cols-4 gap-1 pt-1">
                  <button
                    type="button"
                    onClick={() => props.state.setPreferredSupermarket(null)}
                    class={{
                      'rounded border py-1.5 text-[11px] font-medium cursor-pointer': true,
                      'border-[#111317] bg-[#111317] text-white':
                        props.state.preferredSupermarket() === null,
                      'border-[#E2E5E9] text-[#4B5563]':
                        props.state.preferredSupermarket() !== null,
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
                          'rounded border py-1.5 text-[11px] font-medium cursor-pointer': true,
                          'border-[#111317] bg-[#111317] text-white':
                            props.state.preferredSupermarket() === s,
                          'border-[#E2E5E9] text-[#4B5563]':
                            props.state.preferredSupermarket() !== s,
                        }}
                      >
                        {SUPERMARKET_META[s].short}
                      </button>
                    )}
                  </For>
                </div>
              </div>

              <div class="rounded-md border border-[#E2E5E9] bg-white p-4 space-y-2">
                <div class="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  Queued Recipes ({props.state.shoppingSelections().length})
                </div>
                <div class="divide-y divide-[#F3F4F6]">
                  <For each={props.state.shoppingSelections()}>
                    {(sel) => {
                      const rec = () =>
                        props.state.allRecipes.find((r) => r.id === sel.recipeId);
                      return (
                        <Show when={rec()}>
                          {(r) => (
                            <div class="flex items-center justify-between py-2 text-xs">
                              <span class="font-medium truncate pr-2">{r().title}</span>
                              <div class="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    props.state.updateShoppingServings(
                                      sel.recipeId,
                                      sel.servings - 1,
                                    )
                                  }
                                  class="rounded border border-[#E2E5E9] px-1.5 py-0.5 cursor-pointer"
                                >
                                  -
                                </button>
                                <span class="font-mono-tech w-6 text-center">{sel.servings}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    props.state.updateShoppingServings(
                                      sel.recipeId,
                                      sel.servings + 1,
                                    )
                                  }
                                  class="rounded border border-[#E2E5E9] px-1.5 py-0.5 cursor-pointer"
                                >
                                  +
                                </button>
                                <button
                                  type="button"
                                  onClick={() => props.state.removeFromShoppingList(sel.recipeId)}
                                  class="ml-1 text-[#9CA3AF] hover:text-red-600 cursor-pointer"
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
            </div>

            <div class="lg:col-span-8 rounded-md border border-[#E2E5E9] bg-white overflow-hidden">
              <div class="grid grid-cols-12 border-b border-[#E2E5E9] bg-[#F7F8FA] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                <div class="col-span-6">Item</div>
                <div class="col-span-2 text-right">Qty</div>
                <div class="col-span-2 text-center">Store</div>
                <div class="col-span-2 text-right">Est.</div>
              </div>
              <For each={props.state.shoppingList().groups}>
                {(group) => (
                  <div>
                    <div class="bg-[#F9FAFB] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#4F46E5] border-y border-[#E2E5E9]">
                      {group.label}
                    </div>
                    <div class="divide-y divide-[#F3F4F6]">
                      <For each={group.items}>
                        {(item) => {
                          const checked = () =>
                            props.state.checkedShoppingIds().has(item.ingredient.id);
                          return (
                            <button
                              type="button"
                              onClick={() => props.state.toggleCheckedItem(item.ingredient.id)}
                              class="grid w-full grid-cols-12 items-center px-4 py-2.5 text-left text-xs hover:bg-[#F9FAFB] cursor-pointer"
                            >
                              <div class="col-span-6 flex items-center gap-2.5">
                                <span
                                  class={{
                                    'flex h-3.5 w-3.5 items-center justify-center rounded border': true,
                                    'border-[#4F46E5] bg-[#4F46E5] text-white': checked(),
                                    'border-[#D1D5DB]': !checked(),
                                  }}
                                >
                                  <Show when={checked()}>
                                    <CheckIcon class="h-2.5 w-2.5" />
                                  </Show>
                                </span>
                                <span
                                  class={{
                                    'font-medium': true,
                                    'line-through text-[#9CA3AF]': checked(),
                                  }}
                                >
                                  {item.ingredient.name}
                                </span>
                              </div>
                              <div class="col-span-2 text-right font-mono-tech text-[#4B5563]">
                                {formatMeasure(item.totalMeasure)}
                              </div>
                              <div class="col-span-2 text-center font-mono-tech text-[11px]">
                                {SUPERMARKET_META[item.chosenListing.supermarket].short}
                              </div>
                              <div class="col-span-2 text-right font-mono-tech font-semibold">
                                {formatAud(item.estimatedCents)}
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
