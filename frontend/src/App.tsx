import { RecipeOzApp } from '@/components/RecipeOzApp';
import { createAppState } from '@/state/useAppState';

export default function App() {
  const state = createAppState();
  return <RecipeOzApp state={state} />;
}
