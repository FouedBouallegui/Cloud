import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CalendarDays, Mail, Users } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { getAcademic } from '../api/modules/academic';
import { PageHeader } from '../components/shared/PageHeader';
import { Card, CardContent } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';

export function ResourceDetailPage({ collection }: { collection: 'students' | 'teachers' | 'classes' }) {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const query = useQuery({ queryKey: [collection, id], queryFn: () => getAcademic(collection, id) });
  if (query.isLoading) return <Skeleton className="h-96" />;
  if (query.isError || !query.data) return <div className="rounded-xl bg-danger/10 p-5 text-danger">This record could not be found.</div>;
  const item = query.data;
  const details = item as typeof item & {
    class?: Record<string, unknown>;
    assessments?: Record<string, unknown>[];
    attendance?: Record<string, unknown>[];
    classes?: Record<string, unknown>[];
    students?: Record<string, unknown>[];
    subjects?: Record<string, unknown>[];
  };
  const name = String(item.name || item.id);
  return <div className="space-y-7">
    <Button variant="ghost" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</Button>
    <PageHeader eyebrow={`${collection.slice(0, -1)} profile`} title={name} description="A complete view of this record and its connected school data." action={<Badge variant="success">Active record</Badge>} />
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <Card><CardContent><div className="flex items-center gap-4"><Avatar name={name} size="lg" /><div><h2 className="font-display text-xl font-semibold">{name}</h2><p className="text-sm text-muted">{String(item.email || details.class?.name || 'Riverside Learning Academy')}</p></div></div><div className="mt-6 space-y-3 text-sm text-muted"><p className="flex items-center gap-2"><Mail size={15} />{String(item.email || 'No email recorded')}</p><p className="flex items-center gap-2"><CalendarDays size={15} />Updated {String(item.updatedAt || '').slice(0, 10)}</p><p className="flex items-center gap-2"><Users size={15} />School-scoped record</p></div></CardContent></Card>
      <Card><CardContent><h2 className="font-display text-lg font-semibold">Connected data</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{collection === 'students' && <><div className="rounded-xl bg-elevated p-4"><p className="text-xs text-muted">Class</p><p className="mt-1 font-semibold">{String(details.class?.name || item.classId)}</p></div><div className="rounded-xl bg-elevated p-4"><p className="text-xs text-muted">Grades</p><p className="mt-1 font-semibold">{details.assessments?.length || 0} assessments</p></div><div className="rounded-xl bg-elevated p-4"><p className="text-xs text-muted">Attendance</p><p className="mt-1 font-semibold">{details.attendance?.filter((entry) => entry.status === 'absent').length || 0} absences</p></div></>}{collection === 'teachers' && <div className="rounded-xl bg-elevated p-4"><p className="text-xs text-muted">Assigned classes</p><p className="mt-1 font-semibold">{details.classes?.length || 0}</p></div>}{collection === 'classes' && <><div className="rounded-xl bg-elevated p-4"><p className="text-xs text-muted">Students</p><p className="mt-1 font-semibold">{details.students?.length || 0} / {String(item.capacity)}</p></div><div className="rounded-xl bg-elevated p-4"><p className="text-xs text-muted">Subjects</p><p className="mt-1 font-semibold">{details.subjects?.length || 0}</p></div></>}</div></CardContent></Card>
    </div>
  </div>;
}
