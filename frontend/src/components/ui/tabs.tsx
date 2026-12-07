import { Tabs as KobalteTabs } from '@kobalte/core/tabs';
import type { ComponentProps } from '@solidjs/web';
import { omit } from 'solid-js';
import { cn } from '@/lib/utils';

export const Tabs = KobalteTabs;

export function TabsList(props: ComponentProps<typeof KobalteTabs.List>) {
  const rest = omit(props, 'class');
  return (
    <KobalteTabs.List
      class={cn(
        'inline-flex h-10 items-center justify-center rounded-md bg-slate-100 p-1 text-slate-500',
        props.class,
      )}
      {...rest}
    />
  );
}

export function TabsTrigger(props: ComponentProps<typeof KobalteTabs.Trigger>) {
  const rest = omit(props, 'class');
  return (
    <KobalteTabs.Trigger
      class={cn(
        'inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium',
        'transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2',
        'disabled:pointer-events-none disabled:opacity-50',
        'data-[selected]:bg-white data-[selected]:text-slate-950 data-[selected]:shadow-sm',
        props.class,
      )}
      {...rest}
    />
  );
}

export function TabsContent(props: ComponentProps<typeof KobalteTabs.Content>) {
  const rest = omit(props, 'class');
  return (
    <KobalteTabs.Content
      class={cn(
        'mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2',
        props.class,
      )}
      {...rest}
    />
  );
}

export function TabsIndicator(props: ComponentProps<typeof KobalteTabs.Indicator>) {
  const rest = omit(props, 'class');
  return (
    <KobalteTabs.Indicator
      class={cn('absolute transition-all duration-200', props.class)}
      {...rest}
    />
  );
}
