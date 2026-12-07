import { For, Show, createMemo, createSignal } from 'solid-js';
import { DishArtwork } from '@/components/DishArtwork';
import {
  ArrowLeftIcon,
  CheckIcon,
  ClockIcon,
  MinusIcon,
  PlusIcon,
  SearchIcon,
  ShoppingBagIcon,
  SparklesIcon,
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

export function DraftA(props: { state: AppState }) {
  const [checkedPrepIngredients, setCheckedPrepIngredients] = createSignal<Set<string>>(new Set());
  const [addedFeedback, setAddedFeedback] = createSignal(false);

  const featuredRecipe = createMemo<Recipe | null>(() => {
    const list = props.state.filteredRecipes();
    return list.length > 0 ? list[0] : null;
  });

  const restRecipes = createMemo<Recipe[]>(() => props.state.filteredRecipes().slice(1));

  const ingredientsByAisle = createMemo(() => {
    return AISLE_ORDER.map((aisle) => ({
      aisle,
      label: AISLE_LABELS[aisle],
      items: props.state.ingredients.filter((i) => i.defaultAisle === aisle),
    })).filter((g) => g.items.length > 0);
  });

  function togglePrepCheck(ingId: string) {
    setCheckedPrepIngredients((prev) => {
      const next = new Set(prev);
      if (next.has(ingId)) next.delete(ingId);
      else next.add(ingId);
      return next;
    });
  }

  function handleAddToShopping(recipe: Recipe) {
    props.state.addToShoppingList(recipe.id, props.state.getRecipeServings(recipe));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  return (
    <div class="min-h-screen bg-[#FAF8F5] text-[#1A1816] pb-28">
      {/* Editorial Masthead */}
      <header class="border-b-2 border-[#1A1816] bg-[#FAF8F5]">
        <div class="mx-auto max-w-6xl px-4 sm:px-8">
          <div class="flex flex-col gap-4 border-b border-[#1A1816]/15 py-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B84A27]">
                Australian Home Kitchen · Coles, Woolworths &amp; ALDI
              </p>
              <button
                type="button"
                onClick={() => {
                  props.state.setSelectedRecipeId(null);
                  props.state.setActiveView('browse');
                }}
                class="font-editorial text-4xl font-bold tracking-tight text-[#1A1816] cursor-pointer text-left sm:text-5xl"
              >
                Recipe Oz
              </button>
            </div>

            <nav class="flex items-center gap-6 text-sm font-medium">
              <button
                type="button"
                onClick={() => {
                  props.state.setSelectedRecipeId(null);
                  props.state.setActiveView('browse');
                }}
                class={{
                  'pb-1 transition-colors cursor-pointer': true,
                  'border-b-2 border-[#B84A27] text-[#B84A27] font-semibold':
                    props.state.activeView() === 'browse',
                  'text-[#5A544E] hover:text-[#1A1816]': props.state.activeView() !== 'browse',
                }}
              >
                The Collection
              </button>
              <button
                type="button"
                onClick={() => {
                  props.state.setSelectedRecipeId(null);
                  props.state.setActiveView('pantry');
                }}
                class={{
                  'pb-1 transition-colors cursor-pointer': true,
                  'border-b-2 border-[#B84A27] text-[#B84A27] font-semibold':
                    props.state.activeView() === 'pantry',
                  'text-[#5A544E] hover:text-[#1A1816]': props.state.activeView() !== 'pantry',
                }}
              >
                In Your Larder ({props.state.ownedIngredientIds().size})
              </button>
              <button
                type="button"
                onClick={() => {
                  props.state.setSelectedRecipeId(null);
                  props.state.setActiveView('shopping');
                }}
                class={{
                  'pb-1 flex items-center gap-1.5 transition-colors cursor-pointer': true,
                  'border-b-2 border-[#B84A27] text-[#B84A27] font-semibold':
                    props.state.activeView() === 'shopping',
                  'text-[#5A544E] hover:text-[#1A1816]': props.state.activeView() !== 'shopping',
                }}
              >
                <ShoppingBagIcon class="h-4 w-4" />
                <span>Market List ({props.state.shoppingList().itemCount})</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main class="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        {/* RECIPE DETAIL VIEW */}
        <Show when={props.state.activeView() === 'browse' && props.state.selectedRecipe()}>
          {(recipeAccessor) => {
            const recipe = () => recipeAccessor();
            const servings = () => props.state.getRecipeServings(recipe());
            const stores = () => getRecipeSupermarkets(recipe(), props.state.ingredientMap);
            const totalCost = () =>
              Math.round(
                (estimateRecipeCostCents(recipe(), props.state.ingredientMap) * servings()) /
                  recipe().servings,
              );

            return (
              <article class="space-y-8">
                <button
                  type="button"
                  onClick={() => props.state.setSelectedRecipeId(null)}
                  class="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#B84A27] hover:underline cursor-pointer"
                >
                  <ArrowLeftIcon class="h-3.5 w-3.5" />
                  Back to The Collection
                </button>

                <div class="grid gap-8 border-b border-[#1A1816]/15 pb-8 lg:grid-cols-12 lg:items-center">
                  <div class="space-y-4 lg:col-span-7">
                    <div class="flex flex-wrap items-center gap-2">
                      <For each={stores()}>
                        {(store) => (
                          <span class="border border-[#1A1816]/20 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#5A544E]">
                            {SUPERMARKET_META[store].name}
                          </span>
                        )}
                      </For>
                      <For each={recipe().dietaryTags}>
                        {(tag) => (
                          <span class="bg-[#EFEAE1] px-2.5 py-0.5 text-[11px] font-medium text-[#5A544E]">
                            {DIETARY_LABELS[tag]}
                          </span>
                        )}
                      </For>
                    </div>

                    <h1 class="font-editorial text-4xl font-bold leading-tight text-[#1A1816] sm:text-5xl">
                      {recipe().title}
                    </h1>
                    <p class="font-editorial text-xl italic leading-relaxed text-[#4E4740]">
                      {recipe().summary}
                    </p>

                    <div class="flex flex-wrap items-center gap-6 pt-2 text-sm text-[#4E4740]">
                      <div>
                        <span class="block text-[10px] font-semibold uppercase tracking-widest text-[#8A8178]">
                          Total Time
                        </span>
                        <span class="font-semibold text-[#1A1816]">
                          {recipe().prepMinutes + recipe().cookMinutes} mins
                        </span>
                      </div>
                      <div>
                        <span class="block text-[10px] font-semibold uppercase tracking-widest text-[#8A8178]">
                          Est. Basket
                        </span>
                        <span class="font-semibold text-[#1A1816]">
                          {formatAud(totalCost())} ({formatAud(Math.round(totalCost() / servings()))}
                          /serve)
                        </span>
                      </div>
                      <div class="flex items-center gap-3">
                        <div>
                          <span class="block text-[10px] font-semibold uppercase tracking-widest text-[#8A8178]">
                            Yield
                          </span>
                          <span class="font-semibold text-[#1A1816]">{servings()} serves</span>
                        </div>
                        <div class="flex items-center border border-[#1A1816]/25 bg-white">
                          <button
                            type="button"
                            aria-label="Decrease servings"
                            onClick={() => props.state.setRecipeServings(recipe().id, servings() - 1)}
                            class="px-2.5 py-1.5 hover:bg-[#EFEAE1] cursor-pointer"
                          >
                            <MinusIcon class="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Increase servings"
                            onClick={() => props.state.setRecipeServings(recipe().id, servings() + 1)}
                            class="px-2.5 py-1.5 hover:bg-[#EFEAE1] cursor-pointer border-l border-[#1A1816]/20"
                          >
                            <PlusIcon class="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div class="pt-2">
                      <button
                        type="button"
                        onClick={() => handleAddToShopping(recipe())}
                        class="inline-flex items-center gap-2 bg-[#B84A27] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9C3C1E] cursor-pointer"
                      >
                        <ShoppingBagIcon class="h-4 w-4" />
                        {addedFeedback()
                          ? 'Added to Market List'
                          : `Add ${servings()} Serves to Market List`}
                      </button>
                    </div>
                  </div>

                  <div class="lg:col-span-5">
                    <DishArtwork
                      recipe={recipe()}
                      class="aspect-[4/3] w-full border border-[#1A1816]/15"
                    />
                  </div>
                </div>

                {/* 2-Column Magazine Layout */}
                <div class="grid gap-12 lg:grid-cols-12">
                  <section class="lg:col-span-5 space-y-4">
                    <h2 class="font-editorial text-2xl font-bold border-b border-[#1A1816]/20 pb-2">
                      Ingredients
                    </h2>
                    <p class="text-xs text-[#6B635B]">
                      Click an item to cross it off as you prep.
                    </p>
                    <ul class="divide-y divide-[#1A1816]/10">
                      <For each={recipe().ingredients}>
                        {(ri) => {
                          const ing = () => props.state.ingredientMap[ri.ingredientId];
                          const scaled = () => scaleMeasure(ri.measure, recipe().servings, servings());
                          const best = () =>
                            ing() ? pickBestListing(ing(), null) : undefined;
                          const done = () => checkedPrepIngredients().has(ri.ingredientId);
                          return (
                            <li class="py-3">
                              <button
                                type="button"
                                onClick={() => togglePrepCheck(ri.ingredientId)}
                                class="flex w-full items-start justify-between gap-3 text-left cursor-pointer"
                              >
                                <div class="flex items-start gap-2.5">
                                  <span
                                    class={{
                                      'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border border-[#1A1816]/40': true,
                                      'bg-[#B84A27] border-[#B84A27] text-white': done(),
                                    }}
                                  >
                                    <Show when={done()}>
                                      <CheckIcon class="h-3 w-3" />
                                    </Show>
                                  </span>
                                  <span
                                    class={{
                                      'text-sm leading-snug': true,
                                      'line-through text-[#8A8178]': done(),
                                      'text-[#1A1816]': !done(),
                                    }}
                                  >
                                    <strong class="font-semibold">{formatMeasure(scaled())}</strong>{' '}
                                    {ing()?.name}
                                    <Show when={ri.note}>
                                      <span class="italic text-[#6B635B]">, {ri.note}</span>
                                    </Show>
                                  </span>
                                </div>
                                <Show when={best()}>
                                  {(b) => (
                                    <span class="shrink-0 text-[11px] text-[#6B635B]">
                                      {SUPERMARKET_META[b().supermarket].short} {formatAud(b().priceCents)}
                                    </span>
                                  )}
                                </Show>
                              </button>
                            </li>
                          );
                        }}
                      </For>
                    </ul>
                  </section>

                  <section class="lg:col-span-7 space-y-6">
                    <h2 class="font-editorial text-2xl font-bold border-b border-[#1A1816]/20 pb-2">
                      Preparation
                    </h2>
                    <ol class="space-y-6">
                      <For each={recipe().steps}>
                        {(step) => (
                          <li class="flex gap-5">
                            <span class="font-editorial text-2xl font-bold text-[#B84A27]">
                              {step.position}.
                            </span>
                            <p class="text-base leading-relaxed text-[#2C2824] pt-1">
                              {step.instruction}
                            </p>
                          </li>
                        )}
                      </For>
                    </ol>
                  </section>
                </div>
              </article>
            );
          }}
        </Show>

        {/* BROWSE & FILTER VIEW */}
        <Show when={props.state.activeView() === 'browse' && !props.state.selectedRecipe()}>
          <div class="space-y-8">
            {/* Editorial Filter Ribbon */}
            <section class="space-y-4 border-b border-[#1A1816]/15 pb-6">
              <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div class="relative flex-1 max-w-md">
                  <SearchIcon class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A7168]" />
                  <input
                    type="text"
                    value={props.state.searchQuery()}
                    onInput={(e) => props.state.setSearchQuery(e.currentTarget.value)}
                    placeholder="Search recipes or ingredients (e.g. dhal, salmon)..."
                    class="w-full border border-[#1A1816]/25 bg-white py-2 pl-9 pr-3 text-sm text-[#1A1816] placeholder:text-[#8A8178] focus:border-[#B84A27] focus:outline-none"
                  />
                </div>

                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-[11px] font-semibold uppercase tracking-widest text-[#7A7168] mr-1">
                    Shop:
                  </span>
                  <button
                    type="button"
                    onClick={() => props.state.setSelectedSupermarket(null)}
                    class={{
                      'px-3 py-1 text-xs font-medium border cursor-pointer': true,
                      'bg-[#1A1816] text-white border-[#1A1816]':
                        props.state.selectedSupermarket() === null,
                      'bg-white text-[#4E4740] border-[#1A1816]/20 hover:border-[#1A1816]':
                        props.state.selectedSupermarket() !== null,
                    }}
                  >
                    All Stores
                  </button>
                  <For each={ALL_SUPERMARKETS}>
                    {(store) => (
                      <button
                        type="button"
                        onClick={() =>
                          props.state.setSelectedSupermarket(
                            props.state.selectedSupermarket() === store ? null : store,
                          )
                        }
                        class={{
                          'px-3 py-1 text-xs font-medium border cursor-pointer': true,
                          'bg-[#1A1816] text-white border-[#1A1816]':
                            props.state.selectedSupermarket() === store,
                          'bg-white text-[#4E4740] border-[#1A1816]/20 hover:border-[#1A1816]':
                            props.state.selectedSupermarket() !== store,
                        }}
                      >
                        {SUPERMARKET_META[store].name}
                      </button>
                    )}
                  </For>
                </div>
              </div>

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
                        'px-2.5 py-1 text-xs transition-colors cursor-pointer': true,
                        'bg-[#B84A27] text-white font-medium': props.state.selectedDiet() === tag,
                        'bg-[#EFEAE1] text-[#4E4740] hover:bg-[#E4DDD0]':
                          props.state.selectedDiet() !== tag,
                      }}
                    >
                      {DIETARY_LABELS[tag]}
                    </button>
                  )}
                </For>
                <Show
                  when={
                    props.state.searchQuery() ||
                    props.state.selectedSupermarket() ||
                    props.state.selectedDiet()
                  }
                >
                  <button
                    type="button"
                    onClick={() => props.state.clearFilters()}
                    class="ml-auto text-xs font-semibold text-[#B84A27] hover:underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                </Show>
              </div>
            </section>

            {/* Featured Hero Recipe */}
            <Show
              when={featuredRecipe()}
              fallback={
                <div class="border border-[#1A1816]/20 bg-white p-12 text-center">
                  <p class="font-editorial text-2xl">No recipes match those filters.</p>
                  <button
                    type="button"
                    onClick={() => props.state.clearFilters()}
                    class="mt-4 bg-[#B84A27] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white cursor-pointer"
                  >
                    Show All Recipes
                  </button>
                </div>
              }
            >
              {(hero) => {
                const costPerServe = () =>
                  Math.round(
                    estimateRecipeCostCents(hero(), props.state.ingredientMap) / hero().servings,
                  );
                return (
                  <section
                    onClick={() => props.state.openRecipe(hero().id)}
                    class="grid gap-6 border-b border-[#1A1816]/15 pb-8 cursor-pointer group lg:grid-cols-12 lg:items-center"
                  >
                    <div class="lg:col-span-7 overflow-hidden border border-[#1A1816]/15">
                      <DishArtwork
                        recipe={hero()}
                        class="aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    </div>
                    <div class="space-y-3 lg:col-span-5">
                      <span class="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B84A27]">
                        Editor&apos;s Pick · {hero().prepMinutes + hero().cookMinutes} Mins
                      </span>
                      <h2 class="font-editorial text-3xl font-bold leading-tight group-hover:text-[#B84A27] transition-colors sm:text-4xl">
                        {hero().title}
                      </h2>
                      <p class="font-editorial text-lg text-[#4E4740] leading-relaxed">
                        {hero().summary}
                      </p>
                      <div class="flex items-center gap-4 pt-2 text-xs font-medium text-[#6B635B]">
                        <span>{hero().servings} serves</span>
                        <span>·</span>
                        <span>~{formatAud(costPerServe())}/serve</span>
                        <span>·</span>
                        <span>
                          {getRecipeSupermarkets(hero(), props.state.ingredientMap)
                            .map((s) => SUPERMARKET_META[s].short)
                            .join(' / ')}
                        </span>
                      </div>
                    </div>
                  </section>
                );
              }}
            </Show>

            {/* Editorial Grid */}
            <section class="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              <For each={restRecipes()}>
                {(recipe) => {
                  const costPerServe = () =>
                    Math.round(
                      estimateRecipeCostCents(recipe, props.state.ingredientMap) / recipe.servings,
                    );
                  const stores = () => getRecipeSupermarkets(recipe, props.state.ingredientMap);
                  return (
                    <article
                      onClick={() => props.state.openRecipe(recipe.id)}
                      class="group cursor-pointer flex flex-col justify-between space-y-3 border-b border-[#1A1816]/10 pb-5"
                    >
                      <div class="space-y-3">
                        <div class="overflow-hidden border border-[#1A1816]/15">
                          <DishArtwork
                            recipe={recipe}
                            class="aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                        <div class="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#7A7168]">
                          <span class="flex items-center gap-1">
                            <ClockIcon class="h-3 w-3" />
                            {recipe.prepMinutes + recipe.cookMinutes}m
                          </span>
                          <span>~{formatAud(costPerServe())}/serve</span>
                        </div>
                        <h3 class="font-editorial text-xl font-bold leading-snug group-hover:text-[#B84A27] transition-colors">
                          {recipe.title}
                        </h3>
                        <p class="text-sm leading-relaxed text-[#5A544E] line-clamp-2">
                          {recipe.summary}
                        </p>
                      </div>
                      <div class="flex flex-wrap gap-1.5 pt-1">
                        <For each={stores()}>
                          {(s) => (
                            <span class="border border-[#1A1816]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#5A544E]">
                              {SUPERMARKET_META[s].short}
                            </span>
                          )}
                        </For>
                      </div>
                    </article>
                  );
                }}
              </For>
            </section>
          </div>
        </Show>

        {/* PANTRY MATCHER VIEW */}
        <Show when={props.state.activeView() === 'pantry'}>
          <div class="grid gap-10 lg:grid-cols-12">
            <section class="lg:col-span-5 space-y-5">
              <div class="border-b border-[#1A1816]/20 pb-3">
                <h2 class="font-editorial text-2xl font-bold">In Your Larder</h2>
                <p class="text-sm text-[#5A544E]">
                  Tick ingredients you already have at home to rank recipes you can cook tonight.
                </p>
              </div>
              <div class="space-y-5 max-h-[68vh] overflow-y-auto pr-2">
                <For each={ingredientsByAisle()}>
                  {(group) => (
                    <div class="space-y-2">
                      <h3 class="text-[11px] font-semibold uppercase tracking-widest text-[#B84A27]">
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
                                  'px-2.5 py-1 text-xs border transition-colors cursor-pointer': true,
                                  'bg-[#1A1816] text-white border-[#1A1816]': owned(),
                                  'bg-white text-[#4E4740] border-[#1A1816]/20 hover:border-[#1A1816]':
                                    !owned(),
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
            </section>

            <section class="lg:col-span-7 space-y-5">
              <div class="border-b border-[#1A1816]/20 pb-3 flex items-baseline justify-between">
                <h2 class="font-editorial text-2xl font-bold">Best Matches</h2>
                <span class="text-xs text-[#6B635B]">
                  {props.state.ownedIngredientIds().size} staples selected
                </span>
              </div>
              <div class="divide-y divide-[#1A1816]/15">
                <For each={props.state.pantryMatches()}>
                  {(match) => (
                    <div class="py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div class="space-y-1">
                        <div class="flex items-center gap-2.5">
                          <span class="bg-[#EFEAE1] px-2 py-0.5 text-xs font-bold text-[#B84A27]">
                            {match.coveragePercent}% match
                          </span>
                          <button
                            type="button"
                            onClick={() => props.state.openRecipe(match.recipe.id)}
                            class="font-editorial text-xl font-bold hover:text-[#B84A27] cursor-pointer text-left"
                          >
                            {match.recipe.title}
                          </button>
                        </div>
                        <p class="text-xs text-[#5A544E]">
                          {match.matchedCount}/{match.totalIngredients} ingredients on hand
                          <Show when={match.missingIngredients.length > 0}>
                            {' '}
                            · Need:{' '}
                            <span class="font-medium text-[#1A1816]">
                              {match.missingIngredients.map((m) => m.name).join(', ')}
                            </span>
                          </Show>
                        </p>
                      </div>
                      <div class="flex items-center gap-2 shrink-0">
                        <Show when={match.oneStopSupermarkets.length > 0}>
                          <span class="inline-flex items-center gap-1 border border-[#1A1816]/20 px-2 py-1 text-[11px] font-medium text-[#4E4740]">
                            <SparklesIcon class="h-3 w-3 text-[#B84A27]" />
                            1-stop:{' '}
                            {match.oneStopSupermarkets
                              .map((s) => SUPERMARKET_META[s].short)
                              .join('/')}
                          </span>
                        </Show>
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </section>
          </div>
        </Show>

        {/* SHOPPING LIST VIEW */}
        <Show when={props.state.activeView() === 'shopping'}>
          <div class="space-y-8">
            <div class="flex flex-col gap-4 border-b border-[#1A1816]/20 pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 class="font-editorial text-3xl font-bold">Market List</h2>
                <p class="text-sm text-[#5A544E]">
                  Grouped by Australian supermarket aisle with indicative pack estimates.
                </p>
              </div>
              <div class="text-left sm:text-right">
                <span class="block text-[11px] font-semibold uppercase tracking-widest text-[#7A7168]">
                  Estimated Basket
                </span>
                <span class="font-editorial text-3xl font-bold text-[#B84A27]">
                  {formatAud(props.state.shoppingList().estimatedTotalCents)}
                </span>
              </div>
            </div>

            {/* Preferred Store & Selected Recipes */}
            <div class="grid gap-6 lg:grid-cols-12">
              <div class="lg:col-span-4 space-y-5">
                <div class="border border-[#1A1816]/20 bg-white p-4 space-y-3">
                  <h3 class="text-xs font-semibold uppercase tracking-widest text-[#7A7168]">
                    Preferred Supermarket
                  </h3>
                  <div class="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => props.state.setPreferredSupermarket(null)}
                      class={{
                        'px-3 py-2 text-xs font-medium border cursor-pointer': true,
                        'bg-[#1A1816] text-white border-[#1A1816]':
                          props.state.preferredSupermarket() === null,
                        'bg-[#FAF8F5] text-[#4E4740] border-[#1A1816]/20':
                          props.state.preferredSupermarket() !== null,
                      }}
                    >
                      Cheapest Mix
                    </button>
                    <For each={ALL_SUPERMARKETS}>
                      {(store) => (
                        <button
                          type="button"
                          onClick={() => props.state.setPreferredSupermarket(store)}
                          class={{
                            'px-3 py-2 text-xs font-medium border cursor-pointer': true,
                            'bg-[#1A1816] text-white border-[#1A1816]':
                              props.state.preferredSupermarket() === store,
                            'bg-[#FAF8F5] text-[#4E4740] border-[#1A1816]/20':
                              props.state.preferredSupermarket() !== store,
                          }}
                        >
                          {SUPERMARKET_META[store].name}
                        </button>
                      )}
                    </For>
                  </div>
                </div>

                <div class="border border-[#1A1816]/20 bg-white p-4 space-y-3">
                  <h3 class="text-xs font-semibold uppercase tracking-widest text-[#7A7168]">
                    Planned Meals ({props.state.shoppingSelections().length})
                  </h3>
                  <Show
                    when={props.state.shoppingSelections().length > 0}
                    fallback={<p class="text-xs text-[#6B635B]">No recipes selected yet.</p>}
                  >
                    <ul class="divide-y divide-[#1A1816]/10">
                      <For each={props.state.shoppingSelections()}>
                        {(sel) => {
                          const rec = () =>
                            props.state.allRecipes.find((r) => r.id === sel.recipeId);
                          return (
                            <Show when={rec()}>
                              {(r) => (
                                <li class="py-2.5 flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => props.state.openRecipe(r().id)}
                                    class="text-sm font-medium text-left hover:text-[#B84A27] cursor-pointer"
                                  >
                                    {r().title}
                                  </button>
                                  <div class="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        props.state.updateShoppingServings(
                                          sel.recipeId,
                                          sel.servings - 1,
                                        )
                                      }
                                      class="border border-[#1A1816]/20 px-1.5 py-0.5 text-xs cursor-pointer"
                                    >
                                      -
                                    </button>
                                    <span class="text-xs font-semibold w-8 text-center">
                                      {sel.servings}s
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        props.state.updateShoppingServings(
                                          sel.recipeId,
                                          sel.servings + 1,
                                        )
                                      }
                                      class="border border-[#1A1816]/20 px-1.5 py-0.5 text-xs cursor-pointer"
                                    >
                                      +
                                    </button>
                                  </div>
                                </li>
                              )}
                            </Show>
                          );
                        }}
                      </For>
                    </ul>
                  </Show>
                </div>
              </div>

              <div class="lg:col-span-8 space-y-6">
                <For each={props.state.shoppingList().groups}>
                  {(group) => (
                    <div class="border border-[#1A1816]/20 bg-white p-5 space-y-3">
                      <h3 class="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A27] border-b border-[#1A1816]/10 pb-2">
                        {group.label}
                      </h3>
                      <ul class="divide-y divide-[#1A1816]/10">
                        <For each={group.items}>
                          {(item) => {
                            const checked = () =>
                              props.state.checkedShoppingIds().has(item.ingredient.id);
                            return (
                              <li class="py-2.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    props.state.toggleCheckedItem(item.ingredient.id)
                                  }
                                  class="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                                >
                                  <div class="flex items-center gap-3">
                                    <span
                                      class={{
                                        'flex h-4 w-4 items-center justify-center border border-[#1A1816]/40': true,
                                        'bg-[#1A1816] text-white border-[#1A1816]': checked(),
                                      }}
                                    >
                                      <Show when={checked()}>
                                        <CheckIcon class="h-3 w-3" />
                                      </Show>
                                    </span>
                                    <div>
                                      <span
                                        class={{
                                          'text-sm font-medium': true,
                                          'line-through text-[#8A8178]': checked(),
                                        }}
                                      >
                                        {item.ingredient.name}
                                      </span>
                                      <span class="ml-2 text-xs text-[#6B635B]">
                                        ({formatMeasure(item.totalMeasure)} · {item.packCount}x pack)
                                      </span>
                                    </div>
                                  </div>
                                  <div class="flex items-center gap-3 shrink-0 text-xs">
                                    <span class="text-[#6B635B]">
                                      {SUPERMARKET_META[item.chosenListing.supermarket].short}
                                    </span>
                                    <span class="font-semibold text-[#1A1816]">
                                      {formatAud(item.estimatedCents)}
                                    </span>
                                  </div>
                                </button>
                              </li>
                            );
                          }}
                        </For>
                      </ul>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </div>
        </Show>
      </main>
    </div>
  );
}
