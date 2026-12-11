import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export function ForbiddenPage() {
  const navigate = useNavigate();
  return <div className="flex min-h-screen items-center justify-center bg-canvas p-6 text-center"><div><ShieldAlert className="mx-auto text-danger" size={48} /><h1 className="mt-5 font-display text-4xl font-semibold">403</h1><p className="mt-2 text-muted">You do not have permission to view this page.</p><Button className="mt-6" onClick={() => navigate('/dashboard')}><ArrowLeft size={16} /> Back to dashboard</Button></div></div>;
}

export function NotFoundPage() {
  const navigate = useNavigate();
  return <div className="flex min-h-screen items-center justify-center bg-canvas p-6 text-center"><div><p className="font-display text-6xl font-semibold text-primary">404</p><h1 className="mt-4 font-display text-2xl font-semibold">Page not found</h1><p className="mt-2 text-muted">The page you are looking for does not exist.</p><Button className="mt-6" onClick={() => navigate('/dashboard')}><ArrowLeft size={16} /> Back to dashboard</Button></div></div>;
}
