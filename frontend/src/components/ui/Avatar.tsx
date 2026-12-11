import { cn } from '../../utils/cn';

const colors = ['bg-primary/15 text-primary', 'bg-accent/20 text-accent-foreground', 'bg-success/15 text-success'];

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const initials = name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  const color = colors[name.length % colors.length];
  return (
    <span className={cn(
      'inline-flex shrink-0 items-center justify-center rounded-full font-display font-semibold',
      color,
      size === 'sm' && 'h-8 w-8 text-xs',
      size === 'md' && 'h-10 w-10 text-sm',
      size === 'lg' && 'h-14 w-14 text-lg'
    )} aria-label={name}>
      {initials}
    </span>
  );
}
