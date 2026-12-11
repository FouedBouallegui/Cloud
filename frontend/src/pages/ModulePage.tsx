import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, FileText, Info } from 'lucide-react';
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getResources } from '../api/modules/dashboard';
import { PageHeader } from '../components/shared/PageHeader';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { DetailsModal } from '../components/shared/DetailsModal';

const collectionMap: Record<string, string> = { users: 'users', grades: 'assessments', absences: 'attendance', 'fee-plans': 'payments', receipts: 'payments', 'my-children': 'students', 'report-cards': 'assessments', 'my-classes': 'classes', staff: 'teachers', 'early-warning': 'alerts', reports: 'messages', analytics: 'assessments', timetable: 'timetable', strategic: 'students', settings: 'schools', 'school-settings': 'schools', 'academic-years': 'academicYears', 'audit-log': 'auditLogs', announcements: 'messages', complaints: 'complaints', expenses: 'expenses', 'financial-reports': 'payments', profile: 'students' };
const allowedRoles: Record<string, string[]> = { users: ['School Admin'], analytics: ['Director'], 'early-warning': ['Director'], reports: ['Director', 'Accountant'], staff: ['Director'], 'my-classes': ['Teacher'], grades: ['Teacher', 'Student'], timetable: ['School Admin', 'Teacher', 'Student'], attendance: ['Teacher'], 'fee-plans': ['Accountant'], receipts: ['Accountant'], 'my-children': ['Parent'], messages: ['Teacher', 'Parent'], 'report-cards': ['Parent', 'Student'], absences: ['Student'], 'school-settings': ['School Admin'], 'academic-years': ['School Admin'], 'audit-log': ['School Admin'], announcements: ['School Admin', 'Director', 'Teacher', 'Parent', 'Student'], complaints: ['Parent'], expenses: ['Accountant'], 'financial-reports': ['Accountant'], profile: ['Student'] };

export function ModulePage({ module }: { module: string }) {
  const role = localStorage.getItem('authUser') ? JSON.parse(localStorage.getItem('authUser') || '{}').role as string : '';
  const [detail, setDetail] = useState<Record<string, unknown> | null>(null);
  const collection = collectionMap[module] || module;
  const allowed = !allowedRoles[module] || allowedRoles[module].includes(role);
  const query = useQuery({ queryKey: ['module', module], queryFn: () => getResources(collection), retry: false, enabled: allowed });
  const title = module.replace('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
  const records = query.data?.data || [];
  if (!allowed) return <Navigate to="/forbidden" replace />;
  return <div className="space-y-7"><PageHeader eyebrow="Workspace module" title={title} description="A focused view of the information available to your role." action={<Button variant="accent" onClick={() => setDetail({ title, summary: `${records.length} records available`, collection })}><Info size={16} /> View summary</Button>} /><Card><CardContent><div className="grid gap-4 md:grid-cols-3">{[{ label: 'Records available', value: records.length }, { label: 'Data source', value: 'Local demo data' }, { label: 'Status', value: 'Synced' }].map((item) => <div className="rounded-2xl bg-elevated p-5" key={item.label}><p className="text-sm text-muted">{item.label}</p><p className="mt-2 font-display text-2xl font-semibold">{item.value}</p></div>)}</div><div className="mt-6 space-y-2">{records.slice(0, 12).map((record) => <button key={String(record.id)} onClick={() => setDetail(record)} className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-start hover:bg-elevated"><span className="rounded-lg bg-primary/10 p-2 text-primary">{module.includes('report') ? <FileText size={16} /> : <CheckCircle2 size={16} />}</span><span className="flex-1"><span className="block text-sm font-semibold">{String(record.name || record.title || record.subject || record.id)}</span><span className="block text-xs text-muted">{String(record.status || record.updatedAt || 'Available')}</span></span></button>)}</div></CardContent></Card><DetailsModal open={Boolean(detail)} title={String(detail?.title || detail?.name || 'Details')} onClose={() => setDetail(null)}><pre className="whitespace-pre-wrap rounded-xl bg-elevated p-4 text-xs text-muted">{JSON.stringify(detail, null, 2)}</pre></DetailsModal></div>;
}
