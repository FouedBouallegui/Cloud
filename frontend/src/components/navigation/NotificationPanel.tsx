import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, CircleAlert, MessageSquare, WalletCards } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { listNotifications, markAllNotificationsRead, markNotificationRead } from '../../api/modules/notifications';
import { Button } from '../ui/Button';

export function NotificationPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const client = useQueryClient();
  const notifications = useQuery({ queryKey: ['notifications'], queryFn: () => listNotifications(false), enabled: open, refetchInterval: 45_000 });
  const markAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: () => { client.invalidateQueries({ queryKey: ['notifications'] }); client.invalidateQueries({ queryKey: ['notifications-count'] }); } });
  const markOne = useMutation({ mutationFn: markNotificationRead, onSuccess: () => { client.invalidateQueries({ queryKey: ['notifications'] }); client.invalidateQueries({ queryKey: ['notifications-count'] }); } });
  if (!open) return null;
  return <div className="absolute end-0 top-12 z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
    <div className="flex items-center justify-between border-b border-line p-4"><div><h3 className="font-display font-semibold">Notifications</h3><p className="text-xs text-muted">Your latest school signals</p></div><Button variant="ghost" size="sm" onClick={() => markAll.mutate()}> <CheckCheck size={14} /> Mark all read</Button></div>
    <div className="max-h-96 overflow-y-auto p-2">{notifications.isLoading ? <p className="p-5 text-sm text-muted">Loading notifications...</p> : (notifications.data?.data || []).slice(0, 8).map((notification) => { const Icon = notification.type === 'payment' ? WalletCards : notification.type === 'message' ? MessageSquare : CircleAlert; return <button key={notification.id} className="flex w-full gap-3 rounded-xl p-3 text-start hover:bg-elevated" onClick={() => { if (!notification.readAt) markOne.mutate(notification.id); navigate(notification.relatedPath || '/dashboard'); onClose(); }}><span className="mt-0.5 rounded-lg bg-primary/10 p-2 text-primary"><Icon size={15} /></span><span className="min-w-0 flex-1"><span className="flex items-center gap-2 text-sm font-semibold">{notification.title}{!notification.readAt && <i className="h-1.5 w-1.5 rounded-full bg-accent" />}</span><span className="mt-1 block truncate text-xs text-muted">{notification.text}</span><span className="mt-1 block text-[10px] text-muted">{formatDistanceToNow(new Date(notification.sentAt), { addSuffix: true })}</span></span></button>; })}</div>
    <button className="flex w-full items-center justify-center border-t border-line p-3 text-xs font-semibold text-primary hover:bg-elevated" onClick={() => { navigate('/notifications'); onClose(); }}><Bell size={14} className="me-2" /> View all notifications</button>
  </div>;
}
