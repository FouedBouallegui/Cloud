import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { cn } from '../../utils/cn';

export function KpiCard({
  label,
  value,
  trend,
  icon: Icon,
  tone = 'primary',
  onClick
}: {
  label: string;
  value: string | number;
  trend?: number;
  icon: LucideIcon;
  tone?: 'primary' | 'accent' | 'success' | 'warning';
  onClick?: () => void;
}) {
  const trendUp = (trend || 0) >= 0;
  return (
    <Card className={onClick ? 'cursor-pointer overflow-hidden transition-transform hover:-translate-y-0.5' : 'overflow-hidden'} onClick={onClick}>
      <CardContent className="relative">
        <div className={cn(
          'absolute -end-4 -top-5 h-24 w-24 rounded-full opacity-20 blur-2xl',
          tone === 'accent' && 'bg-accent',
          tone === 'success' && 'bg-success',
          tone === 'warning' && 'bg-warning',
          tone === 'primary' && 'bg-primary'
        )} />
        <div className="relative flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted">{label}</p>
            <p className="mt-3 font-display text-3xl font-semibold tracking-tight">{value}</p>
            {trend !== undefined && (
              <p className={cn('mt-2 inline-flex items-center gap-1 text-xs font-semibold', trendUp ? 'text-success' : 'text-danger')}>
                {trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {Math.abs(trend)}% vs last period
              </p>
            )}
          </div>
          <span className={cn('rounded-xl p-3', tone === 'accent' ? 'bg-accent/15 text-accent' : tone === 'success' ? 'bg-success/10 text-success' : tone === 'warning' ? 'bg-warning/15 text-warning' : 'bg-primary/10 text-primary')}>
            <Icon size={20} />
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
