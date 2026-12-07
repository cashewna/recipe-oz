import { Checkbox as KobalteCheckbox } from '@kobalte/core/checkbox';
import type { ComponentProps } from '@solidjs/web';
import { Show, omit } from 'solid-js';
import { cn } from '@/lib/utils';

export type CheckboxProps = ComponentProps<typeof KobalteCheckbox> & {
  label?: string;
  class?: string;
};

export function Checkbox(props: CheckboxProps) {
  const rest = omit(props, 'class', 'label');

  return (
    <KobalteCheckbox class={cn('flex items-center gap-2', props.class)} {...rest}>
      <KobalteCheckbox.Input class="sr-only" />
      <KobalteCheckbox.Control
        class={cn(
          'peer h-4 w-4 shrink-0 rounded-sm border border-slate-900',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2',
          'disabled:cursor-not-allowed disabled:opacity-50',
          'data-[checked]:bg-slate-900 data-[checked]:text-white',
        )}
      >
        <KobalteCheckbox.Indicator class="flex items-center justify-center text-current">
          <svg
            class="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </KobalteCheckbox.Indicator>
      </KobalteCheckbox.Control>
      <Show when={props.label}>
        <KobalteCheckbox.Label class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          {props.label}
        </KobalteCheckbox.Label>
      </Show>
    </KobalteCheckbox>
  );
}
