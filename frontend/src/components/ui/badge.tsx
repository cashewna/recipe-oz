import { type VariantProps, cva } from 'class-variance-authority';
import type { JSX } from '@solidjs/web';
import { omit } from 'solid-js';
import { cn } from '@/lib/utils';

export const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-slate-900 text-white',
        secondary: 'border-transparent bg-slate-100 text-slate-900',
        destructive: 'border-transparent bg-red-600 text-white',
        outline: 'border-slate-200 text-slate-900',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type BadgeProps = JSX.HTMLAttributes<HTMLDivElement> & VariantProps<typeof badgeVariants>;

export function Badge(props: BadgeProps) {
  const rest = omit(props, 'class', 'variant');
  return <div class={cn(badgeVariants({ variant: props.variant }), props.class)} {...rest} />;
}
