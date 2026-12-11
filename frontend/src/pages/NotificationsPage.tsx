import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCheck, CircleAlert, MessageSquare, WalletCards } from 'lucide-react';
import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { listNotifications, markAllNotificationsRead, markNotificationRead } from '../api/modules/notifications';
import { PageHeader } from '../components/shared/PageHeader';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export function NotificationsPage() {
  const [unread, setUnread] = useState(false);
  const navigate = useNavigate();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['notifications', unread], queryFn: () => listNotifications(unread) });
  const markAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: () => { client.invalidateQueries({ queryKey: ['notifications'] }); client.invalidateQueries({ queryKey: ['notifications-count'] }); } });
  const markOne = useMutation({ mutationFn: markNotificationRead, onSuccess: () => { client.invalidateQueries({ queryKey: ['notifications'] }); client.invalidateQueries({ queryKey: ['notifications-count'] }); } });
  return <div className="space-y-7"><PageHeader eyebrow="Inbox" title="Notifications" description="Stay close to the signals that matter." action={<Button variant="outline" onClick={() => markAll.mutate()}><CheckCheck size={16} /> Mark all as read</Button>} /><div className="flex gap-2"><Button variant={!unread ? 'primary' : 'outline'} size="sm" onClick={() => setUnread(false)}>All</Button><Button variant={unread ? 'primary' : 'outline'} size="sm" onClick={() => setUnread(true)}>Unread</Button></div><Card><CardContent className="p-2">{(query.data?.data || []).map((item) => { const Icon = item.type === 'payment' ? WalletCards : item.type === 'message' ? MessageSquare : CircleAlert; return <button key={item.id} className="flex w-full gap-4 rounded-xl p-4 text-start hover:bg-elevated" onClick={() => { if (!item.readAt) markOne.mutate(item.id); navigate(item.relatedPath || '/dashboard'); }}><span className="rounded-xl bg-primary/10 p-3 text-primary"><Icon size={18} /></span><span className="flex-1"><span className="flex items-center gap-2 font-semibold">{item.title}{!item.readAt && <Badge variant="primary">New</Badge>}</span><span className="mt-1 block text-sm text-muted">{item.text}</span><span className="mt-2 block text-xs text-muted">{formatDistanceToNow(new Date(item.sentAt), { addSuffix: true })}</span></span></button>; })}</CardContent></Card></div>;
}
