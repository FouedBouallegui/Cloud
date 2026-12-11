import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreHorizontal, Search, SlidersHorizontal, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { getResources } from '../api/modules/dashboard';
import { getFormOptions, listAcademic, removeAcademic, saveAcademic, type RecordData } from '../api/modules/academic';
import { PageHeader } from '../components/shared/PageHeader';
import { Card, CardContent } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/shared/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { ConfirmDialog } from '../components/shared/ConfirmDialog';
import { DetailsModal } from '../components/shared/DetailsModal';
import { ResourceFormModal } from '../components/shared/ResourceFormModal';

const titles: Record<string, string> = { students: 'Students', teachers: 'Teachers', classes: 'Classes', attendance: 'Attendance', payments: 'Payments', messages: 'Communication' };
const academicCollections = ['students', 'teachers', 'classes'] as const;
type AcademicCollection = typeof academicCollections[number];
type UIRecord = RecordData;

export function ResourcePage({ collection }: { collection: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isAcademic = academicCollections.includes(collection as AcademicCollection);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<UIRecord | null>(null);
  const [deleting, setDeleting] = useState<UIRecord | null>(null);
  const [details, setDetails] = useState<UIRecord | null>(null);
  const options = useQuery({ queryKey: ['form-options'], queryFn: getFormOptions, enabled: isAcademic });
  const query = useQuery({
    queryKey: [collection, search, page],
    queryFn: async () => {
      if (isAcademic) return (await listAcademic(collection as AcademicCollection, { search, page, limit: 15 })).data as UIRecord[];
      return (await getResources(collection)).data as UIRecord[];
    }
  });
  const save = useMutation({
    mutationFn: (data: Record<string, unknown>) => saveAcademic(collection as AcademicCollection, data, editing?.id),
    onSuccess: () => {
      toast.success(`${titles[collection]} saved`);
      setFormOpen(false);
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: [collection] });
      queryClient.invalidateQueries({ queryKey: ['overview'] });
      queryClient.invalidateQueries({ queryKey: ['role-dashboard'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Unable to save record')
  });
  const remove = useMutation({
    mutationFn: (id: string) => removeAcademic(collection as AcademicCollection, id),
    onSuccess: () => { toast.success('Record deleted'); setDeleting(null); queryClient.invalidateQueries({ queryKey: [collection] }); },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Unable to delete record')
  });
  const records = (query.data || []).filter((record) => JSON.stringify(record).toLowerCase().includes(search.toLowerCase()));
  const canEdit = isAcademic;
  const openCreate = () => {
    if (isAcademic) { setEditing(null); setFormOpen(true); }
    else if (records[0]) setDetails(records[0]);
  };
  return (
    <div className="space-y-7">
      <PageHeader eyebrow="Workspace" title={titles[collection] || collection} description={`Keep your ${collection} organized and moving forward.`} action={<Button variant="accent" onClick={openCreate}><UserPlus size={17} /> {isAcademic ? `Add ${collection.slice(0, -1)}` : 'View latest'}</Button>} />
      <Card><CardContent className="p-0">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-line bg-elevated/50 px-3 py-2.5"><Search size={16} className="text-muted" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder={`Search ${collection}...`} className="w-full bg-transparent text-sm outline-none placeholder:text-muted" /></div>
          <Button variant="outline" size="sm" onClick={() => { setSearch(''); setPage(1); toast.success('Filters reset'); }}><SlidersHorizontal size={15} /> Reset filters</Button>
          <span className="text-xs text-muted">{records.length} records</span>
        </div>
        {query.isLoading ? <div className="space-y-3 p-5">{[1, 2, 3, 4].map((item) => <Skeleton className="h-14" key={item} />)}</div> : query.isError ? <p className="p-6 text-sm text-danger">Unable to load this module.</p> : records.length === 0 ? <div className="p-5"><EmptyState title="Nothing here yet" description={`No ${collection} match your current search.`} action={isAcademic ? `Add ${collection.slice(0, -1)}` : undefined} onAction={openCreate} /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-start text-sm"><thead className="sticky top-0 bg-elevated/80 text-xs uppercase tracking-wider text-muted backdrop-blur"><tr><th className="px-5 py-4 font-semibold">Profile</th><th className="px-5 py-4 font-semibold">Status</th><th className="px-5 py-4 font-semibold">Details</th><th className="px-5 py-4 text-end font-semibold">Actions</th></tr></thead>
              <tbody>{records.slice(0, 50).map((record) => { const name = String(record.name || record.title || record.id); const status = String(record.status || (record.active === false ? 'Inactive' : 'Active')); return <tr className="group cursor-pointer border-t border-line transition-colors hover:bg-elevated/40" key={record.id} onClick={() => isAcademic ? navigate(`/${collection}/${record.id}`) : setDetails(record)}><td className="px-5 py-4"><div className="flex items-center gap-3"><Avatar name={name} size="sm" /><div><p className="font-semibold">{name}</p><p className="max-w-[260px] truncate text-xs text-muted">{String(record.email || record.id)}</p></div></div></td><td className="px-5 py-4"><Badge variant={status.toLowerCase().includes('overdue') || status.toLowerCase().includes('inactive') ? 'danger' : status.toLowerCase().includes('pending') ? 'warning' : 'success'}>{status}</Badge></td><td className="px-5 py-4 text-muted">{collection === 'classes' ? `${String(record.studentCount ?? 0)} / ${String(record.capacity ?? 0)} students` : String(record.updatedAt || '').slice(0, 10) || '—'}</td><td className="px-5 py-4 text-end" onClick={(event) => event.stopPropagation()}><div className="inline-flex gap-1"><Button variant="ghost" size="sm" onClick={() => isAcademic ? navigate(`/${collection}/${record.id}`) : setDetails(record)}>View</Button>{canEdit && <Button variant="ghost" size="icon" aria-label="More actions" onClick={() => { setEditing(record); setFormOpen(true); }}><MoreHorizontal size={16} /></Button>}{canEdit && <Button variant="ghost" size="sm" className="text-danger" onClick={() => setDeleting(record)}>Delete</Button>}</div></td></tr>; })}</tbody>
            </table>
          </div>
        )}
        {isAcademic && <div className="flex items-center justify-between border-t border-line px-5 py-4 text-sm text-muted"><span>Page {page}</span><div className="flex gap-2"><Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((value) => value - 1)}>Previous</Button><Button variant="outline" size="sm" disabled={records.length < 15} onClick={() => setPage((value) => value + 1)}>Next</Button></div></div>}
      </CardContent></Card>
      {isAcademic && <ResourceFormModal open={formOpen} collection={collection as AcademicCollection} initial={editing} options={options.data} loading={save.isPending} onClose={() => { setFormOpen(false); setEditing(null); }} onSubmit={(data) => save.mutate(data)} />}
      <ConfirmDialog open={Boolean(deleting)} title="Delete record?" message="This action is protected by relationship checks. Records with dependents cannot be deleted." loading={remove.isPending} onClose={() => setDeleting(null)} onConfirm={() => deleting && remove.mutate(deleting.id)} />
      <DetailsModal open={Boolean(details)} title={String(details?.name || details?.title || 'Record details')} onClose={() => setDetails(null)}><pre className="whitespace-pre-wrap rounded-xl bg-elevated p-4 text-xs text-muted">{JSON.stringify(details, null, 2)}</pre></DetailsModal>
    </div>
  );
}
