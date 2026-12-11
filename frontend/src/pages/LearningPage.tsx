import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, CheckCircle2, ClipboardList, Clock3, FilePlus2, Plus, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/auth';
import { getFormOptions } from '../api/modules/academic';
import { PageHeader } from '../components/shared/PageHeader';
import { DetailsModal } from '../components/shared/DetailsModal';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { getCalendarEvents, getEvaluations, getHomework, saveCalendarEvent, saveEvaluation, saveEvaluationGrades, saveHomework, submitHomework, type CalendarEvent, type Evaluation, type Homework } from '../api/modules/learning';

type Feature = 'homework' | 'evaluations' | 'calendar';
type Item = Homework | Evaluation | CalendarEvent;

const canManage = (role?: string) => ['School Admin', 'Director', 'Teacher'].includes(role || '');
const formatDate = (value: string) => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export function LearningPage({ feature }: { feature: Feature }) {
  const role = useAuthStore((state) => state.user?.role);
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<Item | null>(null);
  const [filter, setFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [classId, setClassId] = useState('class-1');
  const [subjectId, setSubjectId] = useState('');
  const [gradeInput, setGradeInput] = useState('');
  const [calendarView, setCalendarView] = useState<'agenda' | 'month' | 'week'>('agenda');
  const homework = useQuery({ queryKey: ['homework'], queryFn: getHomework, enabled: feature === 'homework' });
  const evaluations = useQuery({ queryKey: ['evaluations'], queryFn: getEvaluations, enabled: feature === 'evaluations' });
  const events = useQuery({ queryKey: ['calendar-events'], queryFn: getCalendarEvents, enabled: feature === 'calendar' });
  const options = useQuery({ queryKey: ['academic-options'], queryFn: getFormOptions });
  const mutation = useMutation({
    mutationFn: async () => {
      if (!title.trim() || !date) throw new Error('Title and date are required');
      if (feature === 'homework') return saveHomework({ title, dueDate: date, assignedDate: new Date().toISOString().slice(0, 10), description, classId, subjectId, status: 'active' });
      if (feature === 'evaluations') return saveEvaluation({ title, date, classId, subjectId, type: 'controle', status: 'scheduled', startTime: '09:00', duration: 60 });
      return saveCalendarEvent({ title, classId, subjectId, start: `${date}T09:00:00.000Z`, end: `${date}T10:00:00.000Z`, type: 'school-event', description });
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: [feature === 'calendar' ? 'calendar-events' : feature] }); setFormOpen(false); setTitle(''); setDate(''); setDescription(''); toast.success('Saved successfully'); },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Unable to save')
  });
  const submit = useMutation({
    mutationFn: (id: string) => submitHomework(id, { fileName: 'my-submission.pdf' }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['homework'] }); setSelected(null); toast.success('Submission marked as submitted'); },
    onError: () => toast.error('Unable to submit homework')
  });
  const grades = useMutation({
    mutationFn: ({ id, value }: { id: string; value: string }) => {
      const parsed = value.split(',').filter(Boolean).map((entry) => {
        const [studentId, score] = entry.split(':').map((part) => part.trim());
        if (!studentId || Number.isNaN(Number(score)) || Number(score) < 0 || Number(score) > 20) throw new Error('Use studentId:score pairs with scores from 0 to 20');
        return { studentId, score: Number(score) };
      });
      return saveEvaluationGrades(id, parsed);
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['evaluations'] }); setSelected(null); setGradeInput(''); toast.success('Grades saved'); },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Unable to save grades')
  });
  const filtered = useMemo(() => {
    const items = (feature === 'homework' ? homework.data : feature === 'evaluations' ? evaluations.data : events.data) || [];
    return items.filter((item) => {
    if (filter === 'all') return true;
    if (feature === 'homework') return (item as Homework).submissions?.[0]?.status === filter || (item as Homework).status === filter;
    if (feature === 'evaluations') return (item as Evaluation).status === filter;
    return (item as CalendarEvent).type === filter;
    });
  }, [feature, filter, homework.data, evaluations.data, events.data]);
  const titleText = feature === 'homework' ? 'Homework' : feature === 'evaluations' ? 'Tests & evaluations' : 'School calendar';
  const icon = feature === 'homework' ? ClipboardList : feature === 'evaluations' ? FilePlus2 : CalendarDays;
  const Icon = icon;
  const calendarItems = feature === 'calendar' ? filtered as CalendarEvent[] : [];
  const monthStart = new Date();
  monthStart.setDate(1);
  const monthDays = Array.from({ length: 42 }, (_, index) => {
    const day = new Date(monthStart);
    day.setDate(1 - monthStart.getDay() + index);
    return day;
  });
  const eventOnDay = (day: Date) => calendarItems.filter((item) => new Date(item.start).toDateString() === day.toDateString());
  return <div className="space-y-7">
    <PageHeader eyebrow={`${role || 'School'} workspace`} title={titleText} description={feature === 'calendar' ? 'One view of deadlines, evaluations, meetings, and school events.' : 'Keep learning work visible, actionable, and easy to follow.'} action={canManage(role) ? <Button variant="accent" onClick={() => setFormOpen(true)}><Plus size={16} /> Add {feature === 'homework' ? 'homework' : feature === 'evaluations' ? 'evaluation' : 'event'}</Button> : undefined} />
    <div className="flex flex-wrap gap-2">{(feature === 'homework' ? ['all', 'active', 'closed', 'submitted', 'late'] : feature === 'evaluations' ? ['all', 'scheduled', 'done', 'graded'] : ['all', 'homework', 'evaluation', 'meeting', 'holiday', 'school-event']).map((value) => <Button key={value} variant={filter === value ? 'primary' : 'outline'} size="sm" onClick={() => setFilter(value)}>{value.replace('-', ' ')}</Button>)}</div>
    {feature === 'calendar' && <div className="flex flex-wrap items-center gap-2"><span className="me-2 text-sm font-semibold">Calendar view</span>{(['agenda', 'month', 'week'] as const).map((view) => <Button key={view} size="sm" variant={calendarView === view ? 'primary' : 'outline'} onClick={() => setCalendarView(view)}>{view}</Button>)}</div>}
    {feature === 'calendar' && calendarView === 'month' && <div className="grid grid-cols-7 gap-px overflow-hidden rounded-2xl border border-line bg-line">{monthDays.map((day) => <div key={day.toISOString()} className={`min-h-24 bg-surface p-2 ${day.getMonth() === monthStart.getMonth() ? '' : 'opacity-50'}`}><p className="text-xs font-semibold text-muted">{day.getDate()}</p><div className="mt-2 space-y-1">{eventOnDay(day).slice(0, 2).map((item) => <button key={item.id} onClick={() => setSelected(item)} className="block w-full truncate rounded-md px-1.5 py-1 text-start text-[10px] font-semibold text-white" style={{ backgroundColor: item.color || '#5b4b8a' }}>{item.title}</button>)}</div></div>)}</div>}
    {feature === 'calendar' && calendarView === 'week' && <Card><CardContent className="grid gap-3 md:grid-cols-7">{Array.from({ length: 7 }, (_, index) => { const day = new Date(); day.setDate(day.getDate() - day.getDay() + index); return <div key={day.toISOString()} className="min-h-32 rounded-xl bg-elevated p-3"><p className="text-xs font-bold uppercase text-muted">{day.toLocaleDateString(undefined, { weekday: 'short' })} {day.getDate()}</p><div className="mt-3 space-y-2">{eventOnDay(day).map((item) => <button key={item.id} onClick={() => setSelected(item)} className="w-full rounded-lg p-2 text-start text-xs font-semibold text-white" style={{ backgroundColor: item.color || '#5b4b8a' }}>{item.title}</button>)}</div></div>; })}</CardContent></Card>}
    {(feature !== 'calendar' || calendarView === 'agenda') && <div className="grid gap-4 lg:grid-cols-3">{filtered.map((item) => {
      const homeworkItem = feature === 'homework' ? item as Homework : null;
      const evaluation = feature === 'evaluations' ? item as Evaluation : null;
      const event = feature === 'calendar' ? item as CalendarEvent : null;
      const itemDate = homeworkItem?.dueDate || evaluation?.date || event?.start || '';
      return <button key={item.id} onClick={() => setSelected(item)} className="text-start"><Card className="h-full transition-transform hover:-translate-y-0.5 hover:border-primary/40"><CardHeader className="flex-row items-start justify-between"><div className="flex items-center gap-3"><span className="rounded-xl bg-primary/10 p-2 text-primary"><Icon size={18} /></span><div><h2 className="font-semibold">{item.title}</h2><p className="text-xs text-muted">{formatDate(itemDate)}</p></div></div><Badge variant={homeworkItem?.status === 'active' || evaluation?.status === 'scheduled' ? 'warning' : 'success'}>{homeworkItem?.status || evaluation?.status || event?.type}</Badge></CardHeader><CardContent><p className="line-clamp-2 text-sm text-muted">{homeworkItem?.description || evaluation?.chapters || event?.description || 'Open for details and related actions.'}</p><div className="mt-4 flex items-center gap-2 text-xs text-muted"><Clock3 size={14} /> {evaluation ? `${evaluation.startTime || '09:00'} · ${evaluation.room || 'Room to be confirmed'}` : feature === 'calendar' ? 'Open event details' : `${homeworkItem?.submissions?.length || 0} submissions tracked`}</div></CardContent></Card></button>;
    })}</div>}
    {!filtered.length && <Card><CardContent className="py-12 text-center text-muted">No items match this filter.</CardContent></Card>}
    <DetailsModal open={Boolean(selected)} title={selected?.title || 'Details'} onClose={() => setSelected(null)}>
      {selected && <div className="space-y-4 text-sm">
        <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-elevated p-3"><p className="text-xs text-muted">Type</p><p className="mt-1 font-semibold">{(selected as Evaluation).type || (selected as CalendarEvent).type || 'Homework'}</p></div><div className="rounded-xl bg-elevated p-3"><p className="text-xs text-muted">Date</p><p className="mt-1 font-semibold">{formatDate((selected as Homework).dueDate || (selected as Evaluation).date || (selected as CalendarEvent).start)}</p></div></div>
        <p className="rounded-xl bg-elevated p-4 text-muted">{(selected as Homework).instructions || (selected as Evaluation).chapters || (selected as CalendarEvent).description || 'Review the details and complete the next action.'}</p>
        {feature === 'homework' && role === 'Student' && <Button variant="accent" onClick={() => submit.mutate(selected.id)} disabled={submit.isPending}><Send size={16} /> Submit work</Button>}
        {feature === 'homework' && role !== 'Student' && <div className="rounded-xl border border-line p-4"><p className="font-semibold">Submission tracker</p><p className="mt-1 text-sm text-muted">{(selected as Homework).submissions?.filter((entry) => entry.status === 'submitted' || entry.status === 'graded').length || 0} submitted or graded · {(selected as Homework).submissions?.filter((entry) => entry.status === 'late').length || 0} late</p></div>}
        {feature === 'evaluations' && role === 'Teacher' && <div className="space-y-2 rounded-xl border border-line p-4"><p className="font-semibold">Grade entry</p><p className="text-xs text-muted">Enter comma-separated pairs, for example student-001:15, student-002:13.</p><textarea value={gradeInput} onChange={(event) => setGradeInput(event.target.value)} className="min-h-20 w-full rounded-lg border border-line bg-surface p-2 text-sm" /><Button variant="accent" onClick={() => grades.mutate({ id: selected.id, value: gradeInput })} disabled={grades.isPending}>Save grades</Button></div>}
      </div>}
    </DetailsModal>
    <DetailsModal open={formOpen} title={`Add ${feature === 'homework' ? 'homework' : feature === 'evaluations' ? 'evaluation' : 'event'}`} onClose={() => setFormOpen(false)}>
      <div className="space-y-4"><label className="block text-sm font-medium">Title<input value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2" /></label><label className="block text-sm font-medium">Date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2" /></label>{feature !== 'calendar' && <><label className="block text-sm font-medium">Class<select value={classId} onChange={(event) => setClassId(event.target.value)} className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2">{(options.data?.classes || []).map((item) => <option key={item.id} value={item.id}>{String(item.name)}</option>)}</select></label><label className="block text-sm font-medium">Subject<select value={subjectId} onChange={(event) => setSubjectId(event.target.value)} className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2"><option value="">General</option>{(options.data?.subjects || []).map((item) => <option key={item.id} value={item.id}>{String(item.name)}</option>)}</select></label></>}<label className="block text-sm font-medium">Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1 min-h-24 w-full rounded-xl border border-line bg-surface px-3 py-2" /></label><Button variant="accent" onClick={() => mutation.mutate()} disabled={mutation.isPending}><CheckCircle2 size={16} /> Save</Button></div>
    </DetailsModal>
  </div>;
}
