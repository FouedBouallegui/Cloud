import { useQuery } from '@tanstack/react-query';
import { CalendarDays, CheckCircle2, Clock3, GraduationCap, Receipt, Users, WalletCards } from 'lucide-react';
import { getRoleDashboard } from '../api/modules/dashboard';
import { useAuthStore } from '../store/auth';
import { PageHeader } from '../components/shared/PageHeader';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { KpiCard } from '../components/analytics/KpiCard';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { formatTnd } from '../utils/currency';

type DashboardData = Record<string, unknown>;

export function RoleDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const query = useQuery({ queryKey: ['role-dashboard', user?.role], queryFn: getRoleDashboard });
  if (query.isLoading) return <div className="space-y-5"><Skeleton className="h-24" /><Skeleton className="h-64" /></div>;
  const data = (query.data || {}) as DashboardData;
  const overview = (data.overview || {}) as DashboardData;
  const counts = (overview.counts || {}) as Record<string, number>;
  const children = (data.children || []) as DashboardData[];
  const students = (data.students || []) as DashboardData[];
  const finance = (data.finance || {}) as Record<string, number>;
  const role = user?.role || 'School Admin';
  const upcoming = (data.upcomingEvaluations as DashboardData[] || []).slice(0, 4);
  const homework = (data.homework as DashboardData[] || []).slice(0, 4);
  return <div className="space-y-7">
    <PageHeader eyebrow={`${role} workspace`} title={role === 'Parent' ? 'Your family overview' : role === 'Student' ? 'Your learning space' : `Good morning, ${user?.name?.split(' ')[0] || 'there'}`} description="A focused view of what deserves your attention today." />
    {role === 'Accountant' && <><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><KpiCard label="Expected" value={formatTnd(finance.expected || 0)} icon={Receipt} tone="primary" /><KpiCard label="Collected" value={formatTnd(finance.collected || 0)} icon={WalletCards} tone="success" /><KpiCard label="Overdue" value={formatTnd(finance.overdue || 0)} icon={Receipt} tone="warning" /><KpiCard label="Late payers" value={finance.latePayers || 0} icon={Users} tone="accent" /></div><Card><CardHeader><h2 className="font-display text-lg font-semibold">Collection follow-up</h2></CardHeader><CardContent><p className="text-sm text-muted">Open Payments to review balances, record a payment, or export receipts.</p></CardContent></Card></>}
    {role === 'Teacher' && <><div className="grid gap-4 sm:grid-cols-3"><KpiCard label="My classes" value={(data.classes as unknown[] || []).length} icon={GraduationCap} tone="primary" /><KpiCard label="My students" value={students.length} icon={Users} tone="accent" /><KpiCard label="Needs support" value={(data.support as unknown[] || []).length} icon={CheckCircle2} tone="warning" /></div><Card><CardHeader><h2 className="font-display text-lg font-semibold">My classes</h2></CardHeader><CardContent className="grid gap-3 md:grid-cols-2">{(data.classes as DashboardData[] || []).map((item) => <div className="rounded-xl bg-elevated p-4" key={String(item.id)}><p className="font-semibold">{String(item.name)}</p><p className="mt-1 text-sm text-muted">Capacity {String(item.capacity)}</p></div>)}</CardContent></Card></>}
    {role === 'Parent' && <><div className="grid gap-4 sm:grid-cols-3"><KpiCard label="Children" value={children.length} icon={Users} tone="primary" /><KpiCard label="Balance due" value={formatTnd(Number(data.balanceDue || 0))} icon={WalletCards} tone="warning" /><KpiCard label="Absences" value={(data.absences as unknown[] || []).length} icon={CalendarDays} tone="accent" /></div><Card><CardHeader><h2 className="font-display text-lg font-semibold">My children</h2></CardHeader><CardContent className="space-y-3">{children.map((child) => <div className="flex items-center gap-3 rounded-xl bg-elevated p-3" key={String(child.id)}><Avatar name={String(child.name)} /><span><p className="font-semibold">{String(child.name)}</p><p className="text-xs text-muted">Class {String(child.classId)}</p></span></div>)}</CardContent></Card></>}
    {role === 'Student' && <><div className="grid gap-4 sm:grid-cols-3"><KpiCard label="Assessments" value={(data.grades as unknown[] || []).length} icon={GraduationCap} tone="primary" /><KpiCard label="Absences" value={(data.attendance as unknown[] || []).filter((item) => (item as DashboardData).status === 'absent').length} icon={CalendarDays} tone="warning" /><KpiCard label="Status" value="On track" icon={CheckCircle2} tone="success" /></div><Card><CardHeader><h2 className="font-display text-lg font-semibold">Your next steps</h2></CardHeader><CardContent className="space-y-3"><div className="rounded-xl bg-success/10 p-4 text-sm text-success">Review your latest grades and attendance before the next evaluation.</div></CardContent></Card></>}
    {role === 'School Admin' && <><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><KpiCard label="Students" value={counts.students || 0} icon={GraduationCap} tone="primary" /><KpiCard label="Teachers" value={counts.teachers || 0} icon={Users} tone="accent" /><KpiCard label="Parents" value={counts.parents || 0} icon={Users} tone="warning" /><KpiCard label="Classes" value={counts.classes || 0} icon={Receipt} tone="success" /></div><Card><CardHeader><h2 className="font-display text-lg font-semibold">Onboarding checklist</h2></CardHeader><CardContent className="space-y-3">{(data.onboarding as DashboardData[] || []).map((item) => <div className="flex items-center gap-3 rounded-xl bg-elevated p-3" key={String(item.key)}><CheckCircle2 className={item.done ? 'text-success' : 'text-muted'} size={18} /><span className="text-sm">{String(item.label)}</span><Badge className="ms-auto" variant={item.done ? 'success' : 'warning'}>{item.done ? 'Done' : 'Next'}</Badge></div>)}</CardContent></Card></>}
    <div className="grid gap-5 lg:grid-cols-2">
      <Card><CardHeader><h2 className="font-display text-lg font-semibold">Upcoming evaluations</h2><p className="text-sm text-muted">Next dates that need attention.</p></CardHeader><CardContent className="space-y-2">{upcoming.length ? upcoming.map((item) => <button key={String(item.id)} onClick={() => window.location.assign('/evaluations')} className="flex w-full items-center gap-3 rounded-xl bg-elevated p-3 text-start hover:bg-primary/10"><CalendarDays size={17} className="text-primary" /><span className="flex-1"><span className="block text-sm font-semibold">{String(item.title)}</span><span className="text-xs text-muted">{String(item.date)} · {String(item.startTime || '09:00')}</span></span><Clock3 size={15} className="text-muted" /></button>) : <p className="text-sm text-muted">No upcoming evaluations.</p>}</CardContent></Card>
      <Card><CardHeader><h2 className="font-display text-lg font-semibold">Homework pulse</h2><p className="text-sm text-muted">Open assignments and deadlines.</p></CardHeader><CardContent className="space-y-2">{homework.length ? homework.map((item) => <button key={String(item.id)} onClick={() => window.location.assign('/homework')} className="flex w-full items-center gap-3 rounded-xl bg-elevated p-3 text-start hover:bg-primary/10"><CheckCircle2 size={17} className="text-accent" /><span className="flex-1"><span className="block text-sm font-semibold">{String(item.title)}</span><span className="text-xs text-muted">Due {String(item.dueDate)}</span></span><Badge variant="warning">{String(item.status || 'active')}</Badge></button>) : <p className="text-sm text-muted">No homework assigned.</p>}</CardContent></Card>
    </div>
  </div>;
}
