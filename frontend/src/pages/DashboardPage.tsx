import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getOverview, getRisks } from '../api/modules/dashboard';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { KpiCard } from '../components/analytics/KpiCard';
import { PageHeader } from '../components/shared/PageHeader';
import { Skeleton } from '../components/ui/Skeleton';
import { Button } from '../components/ui/Button';
import { Activity, BarChart3, GraduationCap, Users, WalletCards } from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { RoleDashboardPage } from './RoleDashboardPage';
import { DetailsModal } from '../components/shared/DetailsModal';
import { formatTnd } from '../utils/currency';
import { useState } from 'react';

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const role = user?.role;
  const overview = useQuery({ queryKey: ['overview'], queryFn: getOverview, enabled: role === 'Director' });
  const risks = useQuery({ queryKey: ['risks'], queryFn: getRisks, enabled: role === 'Director' });
  const [drilldown, setDrilldown] = useState<{ title: string; body: string } | null>(null);
  if (role !== 'Director') return <RoleDashboardPage />;
  const data = overview.data;
  const chartData = data ? [
    { name: 'Students', value: data.counts.students },
    { name: 'Teachers', value: data.counts.teachers },
    { name: 'Classes', value: data.counts.classes }
  ] : [];
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening';
  const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

  if (overview.isLoading) return <div className="space-y-6"><Skeleton className="h-24 w-1/2" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map((item) => <Skeleton key={item} className="h-36" />)}</div></div>;
  if (overview.isError || !data) return <p className="rounded-xl bg-danger/10 p-4 text-sm text-danger">Unable to load dashboard data.</p>;

  return (
    <div className="space-y-7">
      <PageHeader eyebrow={today} title={`${greeting}, ${user?.name?.split(' ')[0] || 'Director'}`} description="Here is the pulse of your school today." action={<Button variant="accent" onClick={() => setDrilldown({ title: 'Director report', body: 'The current school snapshot includes attendance, collection, pedagogy, and early-warning signals.' })}><Activity size={17} /> View report</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard label="Total students" value={data.counts.students} icon={GraduationCap} tone="primary" onClick={() => setDrilldown({ title: 'Student population', body: `${data.counts.students} active students are currently enrolled across your classes.` })} />
        <KpiCard label="Teaching team" value={data.counts.teachers} icon={Users} tone="accent" onClick={() => setDrilldown({ title: 'Teaching team', body: `${data.counts.teachers} teachers are active in your school workspace.` })} />
        <KpiCard label="Parents" value={data.counts.parents} icon={Users} tone="warning" onClick={() => setDrilldown({ title: 'Parent accounts', body: `${data.counts.parents} parent accounts are active in your school workspace.` })} />
        <KpiCard label="Attendance rate" value={`${data.attendance.rate}%`} icon={Activity} tone="success" onClick={() => setDrilldown({ title: 'Attendance drill-down', body: `${data.attendance.present} of ${data.attendance.total} attendance records are marked present.` })} />
        <KpiCard label="Collected this term" value={formatTnd(data.finance.collected)} icon={WalletCards} tone="warning" onClick={() => setDrilldown({ title: 'Collection drill-down', body: `${data.finance.paymentCount} payments are recorded with ${formatTnd(data.finance.collected)} collected.` })} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <Card>
          <CardHeader><div><h2 className="font-display text-lg font-semibold">School capacity snapshot</h2><p className="mt-1 text-sm text-muted">A quick view of your active learning community.</p></div><Badge variant="success">Live data</Badge></CardHeader>
          <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <defs><linearGradient id="barGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="hsl(245 58% 45%)" /><stop offset="100%" stopColor="hsl(8 88% 68%)" /></linearGradient></defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'hsl(243 12% 48%)', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(243 12% 48%)', fontSize: 12 }} />
                <Tooltip cursor={{ fill: 'hsl(247 100% 97%)' }} contentStyle={{ borderRadius: 12, border: '1px solid hsl(243 20% 91%)', background: 'hsl(0 0% 100%)' }} />
                <Bar dataKey="value" fill="url(#barGradient)" radius={[8, 8, 2, 2]} barSize={42} onClick={(entry) => setDrilldown({ title: `${entry.name} details`, body: `${entry.value} ${String(entry.name).toLowerCase()} are represented in this chart.` })} cursor="pointer" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><div><h2 className="font-display text-lg font-semibold">Attendance health</h2><p className="mt-1 text-sm text-muted">Present students today</p></div><div className="rounded-xl bg-success/10 p-2 text-success"><Activity size={18} /></div></CardHeader>
          <CardContent>
            <div className="relative mx-auto h-52 w-52">
              <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={[{ value: data.attendance.rate }, { value: 100 - data.attendance.rate }]} innerRadius={66} outerRadius={84} startAngle={90} endAngle={-270} dataKey="value" stroke="none" cornerRadius={8} onClick={() => setDrilldown({ title: 'Attendance health', body: `${data.attendance.rate}% of attendance records are present. Open Attendance for the full student-level list.` })}><Cell fill="hsl(var(--success))" /><Cell fill="hsl(var(--success) / 0.12)" /></Pie></PieChart></ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="font-display text-4xl font-semibold">{data.attendance.rate}%</span><span className="text-xs text-muted">attendance</span></div>
            </div>
            <div className="flex items-center justify-center gap-5 text-xs text-muted"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-success" />Present</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-success/20" />Needs follow-up</span></div>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><div><h2 className="font-display text-lg font-semibold">Early warning system</h2><p className="mt-1 text-sm text-muted">Students who may benefit from a little more support.</p></div><Button variant="ghost" size="sm" onClick={() => setDrilldown({ title: 'Early warning system', body: 'Review each risk card below, then open the student profile to contact the parent or resolve the alert.' })}>View all <BarChart3 size={15} /></Button></CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {(risks.data || []).slice(0, 6).map((risk) => (
              <button className="w-full rounded-xl border border-line bg-elevated/45 p-4 text-start transition hover:-translate-y-0.5 hover:border-primary/30" key={risk.studentId} onClick={() => setDrilldown({ title: `${risk.studentName} risk profile`, body: `${risk.reasons.join('. ')}. Risk score: ${risk.score}/100. Recommended action: contact the parent and review attendance.` })}>
                <div className="flex items-center gap-3"><Avatar name={risk.studentName} /><div className="min-w-0"><p className="truncate text-sm font-semibold">{risk.studentName}</p><p className="truncate text-xs text-muted">{risk.reasons.join(' · ')}</p></div><Badge className="ms-auto" variant={risk.severity === 'high' ? 'danger' : risk.severity === 'medium' ? 'warning' : 'success'}>{risk.severity}</Badge></div>
                <div className="mt-4 flex items-center gap-3"><div className="h-2 flex-1 overflow-hidden rounded-full bg-line"><div className={`h-full rounded-full ${risk.severity === 'high' ? 'bg-danger' : risk.severity === 'medium' ? 'bg-warning' : 'bg-success'}`} style={{ width: `${risk.score}%` }} /></div><span className="text-xs font-bold text-muted">{risk.score}</span></div>
              </button>
            ))}
            {!risks.data?.length && <p className="col-span-full py-8 text-center text-sm text-muted">No active risks today. Great work.</p>}
        </CardContent>
      </Card>
      <DetailsModal open={Boolean(drilldown)} title={drilldown?.title || 'Details'} onClose={() => setDrilldown(null)}><p className="text-sm leading-7 text-muted">{drilldown?.body}</p><Button className="mt-5" onClick={() => setDrilldown(null)}>Close</Button></DetailsModal>
    </div>
  );
}
