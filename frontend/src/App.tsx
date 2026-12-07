import { Button } from '@/components/ui/button';

export default function App() {
  return (
    <main class="min-h-screen bg-slate-50 p-8">
      <div class="mx-auto max-w-2xl space-y-4">
        <h1 class="text-3xl font-bold tracking-tight text-slate-900">Recipe Oz</h1>
        <p class="text-slate-600">Coles, Woolworths &amp; Aldi recipe planner.</p>
        <Button>Browse Recipes</Button>
      </div>
    </main>
  );
}
