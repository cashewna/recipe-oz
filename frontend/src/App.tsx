import { Match, Switch } from 'solid-js';
import { DraftSwitcherBar } from '@/components/DraftSwitcherBar';
import { DraftA } from '@/drafts/draftA/DraftA';
import { DraftB } from '@/drafts/draftB/DraftB';
import { DraftC } from '@/drafts/draftC/DraftC';
import { DraftD } from '@/drafts/draftD/DraftD';
import { createAppState } from '@/state/useAppState';

export default function App() {
  const state = createAppState();

  return (
    <>
      <Switch fallback={<DraftA state={state} />}>
        <Match when={state.activeDraft() === 'A'}>
          <DraftA state={state} />
        </Match>
        <Match when={state.activeDraft() === 'B'}>
          <DraftB state={state} />
        </Match>
        <Match when={state.activeDraft() === 'C'}>
          <DraftC state={state} />
        </Match>
        <Match when={state.activeDraft() === 'D'}>
          <DraftD state={state} />
        </Match>
      </Switch>

      <DraftSwitcherBar
        activeDraft={state.activeDraft()}
        onSelect={(draft) => state.setActiveDraft(draft)}
      />
    </>
  );
}
