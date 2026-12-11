import { Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';

export function EmptyState({ title, description, action, onAction }: { title: string; description: string; action?: string; onAction?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
      <span className="mb-4 rounded-2xl bg-accent/15 p-4 text-accent"><Sparkles size={24} /></span>
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted">{description}</p>
      {action && <Button className="mt-5" variant="accent" onClick={onAction}>{action}</Button>}
    </div>
  );
}
