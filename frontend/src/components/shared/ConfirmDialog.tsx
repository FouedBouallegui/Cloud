import { AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button';
import { DetailsModal } from './DetailsModal';

export function ConfirmDialog({ open, title, message, loading, onConfirm, onClose }: { open: boolean; title: string; message: string; loading?: boolean; onConfirm: () => void; onClose: () => void }) {
  return <DetailsModal open={open} title={title} onClose={onClose}><div className="text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger"><AlertTriangle size={22} /></div><p className="mt-4 text-sm text-muted">{message}</p><div className="mt-6 flex justify-center gap-3"><Button variant="outline" onClick={onClose}>Cancel</Button><Button className="bg-danger hover:bg-danger/90" disabled={loading} onClick={onConfirm}>{loading ? 'Deleting...' : 'Delete'}</Button></div></div></DetailsModal>;
}
