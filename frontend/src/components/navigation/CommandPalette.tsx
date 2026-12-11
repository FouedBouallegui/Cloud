import { useEffect, useState } from 'react';
import { Command } from 'cmdk';
import { useNavigate } from 'react-router-dom';
import { BarChart3, BookOpen, GraduationCap, LayoutDashboard, Search, Users } from 'lucide-react';

const commands = [
  { label: 'Open dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'View students', path: '/students', icon: GraduationCap },
  { label: 'View teachers', path: '/teachers', icon: Users },
  { label: 'View classes', path: '/classes', icon: BookOpen },
  { label: 'View analytics', path: '/dashboard', icon: BarChart3 }
];

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/30 px-4 pt-[15vh] backdrop-blur-sm" onClick={() => onOpenChange(false)}>
      <Command className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={18} className="text-muted" />
          <Command.Input value={query} onValueChange={setQuery} placeholder="Jump to a page..." className="h-14 w-full bg-transparent text-sm outline-none placeholder:text-muted" autoFocus />
          <kbd className="rounded-md bg-elevated px-2 py-1 text-[10px] text-muted">ESC</kbd>
        </div>
        <Command.List className="max-h-72 overflow-y-auto p-2">
          <Command.Empty className="p-6 text-center text-sm text-muted">No destinations found.</Command.Empty>
          <Command.Group heading="Navigate" className="px-2 py-2 text-xs font-semibold uppercase tracking-wider text-muted">
            {commands.map(({ label, path, icon: Icon }) => (
              <Command.Item
                key={path + label}
                value={label}
                onSelect={() => { navigate(path); onOpenChange(false); }}
                className="mt-1 flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm text-ink aria-selected:bg-primary/10 aria-selected:text-primary"
              >
                <Icon size={17} /> {label}
              </Command.Item>
            ))}
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}
