import { For, Show, createSignal } from 'solid-js';
import type { RecipeInput } from '@/api/client';
import { PlusIcon, SendIcon, TrashIcon, XIcon } from '@/components/icons';
import {
  ALL_DIETARY_TAGS,
  ALL_UNITS,
  DIETARY_LABELS,
  type DietaryTag,
  type Ingredient,
  type Recipe,
  type Unit,
} from '@/types/domain';

interface EditableIngredientRow {
  ingredientId: string;
  quantity: number;
  unit: Unit;
  note: string;
}

export function RecipeEditorModal(props: {
  recipe: Recipe | null;
  ingredients: Ingredient[];
  onClose: () => void;
  onSave: (input: RecipeInput, publishNow: boolean) => Promise<void>;
}) {
  const initialRecipe = props.recipe;
  const fallbackIngredientId = props.ingredients[0]?.id ?? '';

  const [title, setTitle] = createSignal(initialRecipe?.title ?? '');
  const [summary, setSummary] = createSignal(initialRecipe?.summary ?? '');
  const [servings, setServings] = createSignal(initialRecipe?.servings ?? 4);
  const [prepMinutes, setPrepMinutes] = createSignal(initialRecipe?.prepMinutes ?? 10);
  const [cookMinutes, setCookMinutes] = createSignal(initialRecipe?.cookMinutes ?? 20);
  const [dietaryTags, setDietaryTags] = createSignal<DietaryTag[]>(
    initialRecipe ? [...initialRecipe.dietaryTags] : [],
  );
  const [rows, setRows] = createSignal<EditableIngredientRow[]>(
    initialRecipe && initialRecipe.ingredients.length > 0
      ? initialRecipe.ingredients.map((i) => ({
          ingredientId: i.ingredientId,
          quantity: i.measure.quantity,
          unit: i.measure.unit,
          note: i.note ?? '',
        }))
      : fallbackIngredientId
        ? [{ ingredientId: fallbackIngredientId, quantity: 200, unit: 'g', note: '' }]
        : [],
  );
  const [steps, setSteps] = createSignal<string[]>(
    initialRecipe && initialRecipe.steps.length > 0
      ? initialRecipe.steps.map((s) => s.instruction)
      : [''],
  );
  const [error, setError] = createSignal<string | null>(null);
  const [saving, setSaving] = createSignal(false);

  function toggleTag(tag: DietaryTag) {
    setDietaryTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  function addIngredientRow() {
    if (!fallbackIngredientId) return;
    setRows((prev) => [
      ...prev,
      { ingredientId: fallbackIngredientId, quantity: 100, unit: 'g', note: '' },
    ]);
  }

  function updateRow(index: number, patch: Partial<EditableIngredientRow>) {
    setRows((prev) => prev.map((row, idx) => (idx === index ? { ...row, ...patch } : row)));
  }

  function removeRow(index: number) {
    setRows((prev) => prev.filter((_, idx) => idx !== index));
  }

  function addStep() {
    setSteps((prev) => [...prev, '']);
  }

  function updateStep(index: number, value: string) {
    setSteps((prev) => prev.map((s, idx) => (idx === index ? value : s)));
  }

  function removeStep(index: number) {
    setSteps((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function submit(publishNow: boolean) {
    setError(null);
    const trimmedTitle = title().trim();
    if (!trimmedTitle) {
      setError('Recipe title is required.');
      return;
    }

    const parsedServings = Number(servings());
    if (!Number.isFinite(parsedServings) || parsedServings < 1 || parsedServings > 24) {
      setError('Servings must be between 1 and 24.');
      return;
    }

    const validIngredients = rows()
      .filter((r) => r.ingredientId && Number.isFinite(r.quantity) && r.quantity > 0)
      .map((r) => ({
        ingredientId: r.ingredientId,
        measure: { quantity: Number(r.quantity), unit: r.unit },
        ...(r.note.trim() ? { note: r.note.trim() } : {}),
      }));

    const validSteps = steps()
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .map((instruction, idx) => ({ position: idx + 1, instruction }));

    if (publishNow && validIngredients.length === 0) {
      setError('Add at least one ingredient with a positive quantity before publishing.');
      return;
    }
    if (publishNow && validSteps.length === 0) {
      setError('Add at least one cooking step before publishing.');
      return;
    }

    setSaving(true);
    try {
      await props.onSave(
        {
          title: trimmedTitle,
          summary: summary().trim(),
          servings: Math.round(parsedServings),
          prepMinutes: Math.max(0, Math.round(Number(prepMinutes()) || 0)),
          cookMinutes: Math.max(0, Math.round(Number(cookMinutes()) || 0)),
          dietaryTags: dietaryTags(),
          ingredients: validIngredients,
          steps: validSteps,
        },
        publishNow,
      );
      props.onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save recipe.');
    } finally {
      setSaving(false);
    }
  }

  const isEditingPublished = () => props.recipe?.status === 'published';

  return (
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={props.recipe ? 'Edit Recipe' : 'Create Recipe'}
    >
      <div class="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#D5C9B6] bg-[#FFFBF5] text-[#1D241E] shadow-2xl">
        {/* Header */}
        <div class="flex items-center justify-between border-b border-[#E5DCCD] bg-[#EAE1D3] px-6 py-4">
          <div>
            <h2 class="text-lg font-extrabold">
              {props.recipe ? 'Edit Recipe' : 'Create New Recipe'}
            </h2>
            <p class="text-xs text-[#526055]">
              Save as a draft anytime, or publish once ingredients and steps are ready.
            </p>
          </div>
          <button
            type="button"
            onClick={() => props.onClose()}
            class="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFBF5] text-[#3D4B40] hover:bg-[#DED4C4] cursor-pointer"
            aria-label="Close editor"
          >
            <XIcon class="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div class="flex-1 overflow-y-auto p-6 space-y-6">
          <Show when={error()}>
            {(msg) => (
              <div class="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800">
                {msg()}
              </div>
            )}
          </Show>

          <div class="grid gap-4 sm:grid-cols-2">
            <label class="sm:col-span-2 space-y-1.5">
              <span class="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                Title *
              </span>
              <input
                type="text"
                value={title()}
                onInput={(e) => setTitle(e.currentTarget.value)}
                placeholder="e.g. Coles Roast Chook & Pesto Pasta"
                class="w-full rounded-2xl border border-[#D5C9B6] bg-[#F4EFE6] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A43]"
              />
            </label>

            <label class="sm:col-span-2 space-y-1.5">
              <span class="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                Summary
              </span>
              <textarea
                rows={2}
                value={summary()}
                onInput={(e) => setSummary(e.currentTarget.value)}
                placeholder="Short description of why this AU weeknight dish works..."
                class="w-full rounded-2xl border border-[#D5C9B6] bg-[#F4EFE6] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A43]"
              />
            </label>

            <div class="grid grid-cols-3 gap-3 sm:col-span-2">
              <label class="space-y-1">
                <span class="text-xs font-bold text-[#526055]">Servings</span>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={servings()}
                  onInput={(e) => setServings(Number(e.currentTarget.value))}
                  class="w-full rounded-2xl border border-[#D5C9B6] bg-[#F4EFE6] px-3 py-2 text-sm font-semibold"
                />
              </label>
              <label class="space-y-1">
                <span class="text-xs font-bold text-[#526055]">Prep (mins)</span>
                <input
                  type="number"
                  min={0}
                  value={prepMinutes()}
                  onInput={(e) => setPrepMinutes(Number(e.currentTarget.value))}
                  class="w-full rounded-2xl border border-[#D5C9B6] bg-[#F4EFE6] px-3 py-2 text-sm font-semibold"
                />
              </label>
              <label class="space-y-1">
                <span class="text-xs font-bold text-[#526055]">Cook (mins)</span>
                <input
                  type="number"
                  min={0}
                  value={cookMinutes()}
                  onInput={(e) => setCookMinutes(Number(e.currentTarget.value))}
                  class="w-full rounded-2xl border border-[#D5C9B6] bg-[#F4EFE6] px-3 py-2 text-sm font-semibold"
                />
              </label>
            </div>
          </div>

          {/* Dietary Tags */}
          <div class="space-y-2">
            <span class="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
              Dietary Tags
            </span>
            <div class="flex flex-wrap gap-2">
              <For each={ALL_DIETARY_TAGS}>
                {(tag) => {
                  const active = () => dietaryTags().includes(tag);
                  return (
                    <button
                      type="button"
                      onClick={() => toggleTag(tag)}
                      class={{
                        'rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer': true,
                        'bg-[#C45E32] text-white': active(),
                        'bg-[#F4EFE6] text-[#4F5B51] hover:bg-[#EAE1D3]': !active(),
                      }}
                    >
                      {DIETARY_LABELS[tag]}
                    </button>
                  );
                }}
              </For>
            </div>
          </div>

          {/* Ingredients Builder */}
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                Ingredients
              </span>
              <button
                type="button"
                onClick={addIngredientRow}
                class="inline-flex items-center gap-1 rounded-full bg-[#E3EDE6] px-3 py-1 text-xs font-bold text-[#2D5A43] hover:bg-[#D2E3D8] cursor-pointer"
              >
                <PlusIcon class="h-3.5 w-3.5" />
                Add Ingredient
              </button>
            </div>

            <div class="space-y-2">
              <For each={rows()}>
                {(row, idx) => (
                  <div class="grid grid-cols-12 items-center gap-2 rounded-2xl bg-[#F4EFE6] p-2.5">
                    <select
                      value={row.ingredientId}
                      onChange={(e) => updateRow(idx(), { ingredientId: e.currentTarget.value })}
                      class="col-span-12 sm:col-span-5 rounded-xl border border-[#D5C9B6] bg-white px-2.5 py-1.5 text-xs font-medium"
                    >
                      <For each={props.ingredients}>
                        {(ing) => <option value={ing.id}>{ing.name}</option>}
                      </For>
                    </select>
                    <input
                      type="number"
                      min={0.1}
                      step="any"
                      value={row.quantity}
                      onInput={(e) =>
                        updateRow(idx(), { quantity: Number(e.currentTarget.value) })
                      }
                      class="col-span-4 sm:col-span-2 rounded-xl border border-[#D5C9B6] bg-white px-2.5 py-1.5 text-xs font-semibold"
                    />
                    <select
                      value={row.unit}
                      onChange={(e) => updateRow(idx(), { unit: e.currentTarget.value as Unit })}
                      class="col-span-4 sm:col-span-2 rounded-xl border border-[#D5C9B6] bg-white px-2 py-1.5 text-xs font-semibold"
                    >
                      <For each={ALL_UNITS}>
                        {(u) => <option value={u}>{u}</option>}
                      </For>
                    </select>
                    <input
                      type="text"
                      value={row.note}
                      onInput={(e) => updateRow(idx(), { note: e.currentTarget.value })}
                      placeholder="note (opt)"
                      class="col-span-3 sm:col-span-2 rounded-xl border border-[#D5C9B6] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => removeRow(idx())}
                      class="col-span-1 flex h-8 w-8 items-center justify-center rounded-full text-[#7B877D] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      aria-label="Remove ingredient"
                    >
                      <TrashIcon class="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </For>
            </div>
          </div>

          {/* Steps Builder */}
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                Steps
              </span>
              <button
                type="button"
                onClick={addStep}
                class="inline-flex items-center gap-1 rounded-full bg-[#E3EDE6] px-3 py-1 text-xs font-bold text-[#2D5A43] hover:bg-[#D2E3D8] cursor-pointer"
              >
                <PlusIcon class="h-3.5 w-3.5" />
                Add Step
              </button>
            </div>

            <div class="space-y-2">
              <For each={steps()}>
                {(instruction, idx) => (
                  <div class="flex items-start gap-2 rounded-2xl bg-[#F4EFE6] p-2.5">
                    <span class="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2D5A43] text-[11px] font-bold text-white">
                      {idx() + 1}
                    </span>
                    <textarea
                      rows={2}
                      value={instruction}
                      onInput={(e) => updateStep(idx(), e.currentTarget.value)}
                      placeholder={`Step ${idx() + 1} instruction...`}
                      class="flex-1 rounded-xl border border-[#D5C9B6] bg-white px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => removeStep(idx())}
                      class="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#7B877D] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      aria-label="Remove step"
                    >
                      <TrashIcon class="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </For>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div class="flex flex-wrap items-center justify-end gap-3 border-t border-[#E5DCCD] bg-[#EAE1D3] px-6 py-4">
          <button
            type="button"
            disabled={saving()}
            onClick={() => props.onClose()}
            class="rounded-full bg-[#FFFBF5] px-5 py-2.5 text-xs font-bold text-[#3D4B40] hover:bg-[#DED4C4] cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving()}
            onClick={() => void submit(false)}
            class="rounded-full bg-[#2D5A43] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#244936] cursor-pointer disabled:opacity-50"
          >
            {isEditingPublished() ? 'Save Changes' : 'Save Draft'}
          </button>
          <Show when={!isEditingPublished()}>
            <button
              type="button"
              disabled={saving()}
              onClick={() => void submit(true)}
              class="inline-flex items-center gap-1.5 rounded-full bg-[#C45E32] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#AD4F27] cursor-pointer disabled:opacity-50"
            >
              <SendIcon class="h-3.5 w-3.5" />
              Save &amp; Publish
            </button>
          </Show>
        </div>
      </div>
    </div>
  );
}
