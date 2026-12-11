import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '../ui/Button';

export function DetailsModal({ open, title, children, onClose }: { open: boolean; title: string; children: ReactNode; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-surface shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line p-5"><h2 className="font-display text-xl font-semibold">{title}</h2><Button variant="ghost" size="icon" aria-label="Close dialog" onClick={onClose}><X size={18} /></Button></div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
