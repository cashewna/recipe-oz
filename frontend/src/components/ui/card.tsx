import type { JSX } from '@solidjs/web';
import { omit } from 'solid-js';
import { cn } from '@/lib/utils';

export function Card(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, 'class');
  return (
    <div
      class={cn('rounded-lg border border-slate-200 bg-white text-slate-950 shadow-sm', props.class)}
      {...rest}
    />
  );
}

export function CardHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, 'class');
  return <div class={cn('flex flex-col space-y-1.5 p-6', props.class)} {...rest} />;
}

export function CardTitle(props: JSX.HTMLAttributes<HTMLHeadingElement>) {
  const rest = omit(props, 'class');
  return (
    <h3 class={cn('text-2xl font-semibold leading-none tracking-tight', props.class)} {...rest} />
  );
}

export function CardDescription(props: JSX.HTMLAttributes<HTMLParagraphElement>) {
  const rest = omit(props, 'class');
  return <p class={cn('text-sm text-slate-500', props.class)} {...rest} />;
}

export function CardContent(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, 'class');
  return <div class={cn('p-6 pt-0', props.class)} {...rest} />;
}

export function CardFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, 'class');
  return <div class={cn('flex items-center p-6 pt-0', props.class)} {...rest} />;
}
