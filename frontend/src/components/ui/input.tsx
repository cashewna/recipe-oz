import type { JSX } from '@solidjs/web';
import { omit } from 'solid-js';
import { cn } from '@/lib/utils';

export type InputProps = JSX.InputHTMLAttributes<HTMLInputElement>;

export function Input(props: InputProps) {
  const rest = omit(props, 'class', 'type');
  return (
    <input
      type={props.type ?? 'text'}
      class={cn(
        'flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm',
        'placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-50',
        props.class,
      )}
      {...rest}
    />
  );
}
