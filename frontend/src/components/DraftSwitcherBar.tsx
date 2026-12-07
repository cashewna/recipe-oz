import { For } from 'solid-js';
import { LayersIcon } from '@/components/icons';
import type { DraftId } from '@/state/useAppState';

const DRAFTS: { id: DraftId; name: string; subtitle: string }[] = [
  { id: 'A', name: 'Editorial', subtitle: 'NYT Cooking' },
  { id: 'B', name: 'Swiss', subtitle: 'Linear Utility' },
  { id: 'C', name: 'Material 3', subtitle: 'Warm Expressive' },
  { id: 'D', name: 'Apple HIG', subtitle: 'Airy' },
];

export function DraftSwitcherBar(props: {
  activeDraft: DraftId;
  onSelect: (draft: DraftId) => void;
}) {
  return (
    <div
      class="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 max-w-[95vw]"
      role="navigation"
      aria-label="Design draft switcher"
    >
      <div class="flex items-center gap-1.5 rounded-full border border-white/15 bg-stone-950/90 px-2.5 py-1.5 text-white shadow-2xl backdrop-blur-xl">
        <div class="hidden items-center gap-1.5 pl-2 pr-1 text-[11px] font-medium tracking-wide text-stone-400 sm:flex">
          <LayersIcon class="h-3.5 w-3.5 text-amber-400" />
          <span>DESIGN REVIEW</span>
        </div>
        <div class="flex items-center gap-1">
          <For each={DRAFTS}>
            {(draft) => {
              const isActive = () => props.activeDraft === draft.id;
              return (
                <button
                  type="button"
                  onClick={() => props.onSelect(draft.id)}
                  class={{
                    'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all cursor-pointer whitespace-nowrap': true,
                    'bg-white text-stone-950 shadow-sm': isActive(),
                    'text-stone-300 hover:bg-white/10 hover:text-white': !isActive(),
                  }}
                >
                  <span
                    class={{
                      'inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold': true,
                      'bg-stone-900 text-white': isActive(),
                      'bg-white/15 text-stone-200': !isActive(),
                    }}
                  >
                    {draft.id}
                  </span>
                  <span>{draft.name}</span>
                  <span
                    class={{
                      'hidden md:inline text-[10px]': true,
                      'text-stone-500': isActive(),
                      'text-stone-400': !isActive(),
                    }}
                  >
                    · {draft.subtitle}
                  </span>
                </button>
              );
            }}
          </For>
        </div>
      </div>
    </div>
  );
}
