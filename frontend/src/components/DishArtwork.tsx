import type { Recipe } from '@/types/domain';

const MOTIF_STYLES: Record<
  Recipe['motif'],
  { bg: string; accent: string; secondary: string; label: string }
> = {
  pasta: {
    bg: 'from-amber-100 via-orange-50 to-rose-100',
    accent: '#C84B31',
    secondary: '#EC9B3B',
    label: 'PASTA',
  },
  curry: {
    bg: 'from-yellow-100 via-amber-50 to-orange-100',
    accent: '#B45309',
    secondary: '#D97706',
    label: 'SIMMERED',
  },
  salmon: {
    bg: 'from-rose-100 via-orange-50 to-emerald-50',
    accent: '#BE123C',
    secondary: '#047857',
    label: 'PAN-SEARED',
  },
  bowl: {
    bg: 'from-emerald-100 via-lime-50 to-stone-100',
    accent: '#15803D',
    secondary: '#854D0E',
    label: 'BOWL',
  },
  traybake: {
    bg: 'from-orange-100 via-amber-50 to-stone-100',
    accent: '#9A3412',
    secondary: '#4D7C0F',
    label: 'ROASTED',
  },
  toast: {
    bg: 'from-lime-100 via-emerald-50 to-amber-50',
    accent: '#3F6212',
    secondary: '#CA8A04',
    label: 'BRUNCH',
  },
  risotto: {
    bg: 'from-stone-200 via-amber-50 to-emerald-50',
    accent: '#57534E',
    secondary: '#15803D',
    label: 'RISOTTO',
  },
  stirfry: {
    bg: 'from-teal-100 via-emerald-50 to-amber-50',
    accent: '#0F766E',
    secondary: '#B45309',
    label: 'WOK',
  },
};

export function DishArtwork(props: { recipe: Recipe; class?: string }) {
  const style = () => MOTIF_STYLES[props.recipe.motif];

  return (
    <div
      class={`relative overflow-hidden bg-gradient-to-br ${style().bg} ${props.class ?? ''}`}
      aria-hidden="true"
    >
      <svg
        class="h-full w-full opacity-90"
        viewBox="0 0 320 200"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="245" cy="40" r="64" fill={style().secondary} fill-opacity="0.14" />
        <circle cx="70" cy="175" r="76" fill={style().accent} fill-opacity="0.12" />
        {/* Stylized ceramic plate */}
        <circle cx="160" cy="104" r="64" fill="#FFFFFF" fill-opacity="0.88" />
        <circle
          cx="160"
          cy="104"
          r="54"
          stroke={style().accent}
          stroke-opacity="0.18"
          stroke-width="2"
        />
        {/* Abstract culinary garnish */}
        <ellipse cx="152" cy="100" rx="28" ry="20" fill={style().accent} fill-opacity="0.78" />
        <ellipse cx="176" cy="112" rx="22" ry="15" fill={style().secondary} fill-opacity="0.75" />
        <circle cx="144" cy="118" r="9" fill="#15803D" fill-opacity="0.6" />
        <circle cx="182" cy="90" r="6" fill="#FFFFFF" fill-opacity="0.75" />
      </svg>
      <span class="absolute bottom-2.5 left-3 rounded-full bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold tracking-widest text-stone-700 backdrop-blur-sm">
        {style().label}
      </span>
    </div>
  );
}
