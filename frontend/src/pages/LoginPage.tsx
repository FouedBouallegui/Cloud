import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { login } from '../api/modules/auth';
import { useAuthStore } from '../store/auth';
import { Button } from '../components/ui/Button';

export function LoginPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const [email, setEmail] = useState('director@demo-school.com');
  const [password, setPassword] = useState('Demo@2026');
  const [showPassword, setShowPassword] = useState(false);
  const demoAccounts = [
    ['School Admin', 'admin@demo-school.com'],
    ['Director', 'director@demo-school.com'],
    ['Teacher', 'teacher@demo-school.com'],
    ['Accountant', 'accountant@demo-school.com'],
    ['Parent', 'parent@demo-school.com'],
    ['Student', 'student@demo-school.com']
  ];
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      const session = await login(email, password);
      setSession(session.accessToken, session.user);
      navigate('/dashboard');
    } catch {
      toast.error('Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">Good to see you</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-sm text-muted">Sign in to your school workspace.</p>
      </div>
      <label className="block text-sm font-semibold">Work email
        <input className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3.5 text-sm shadow-sm transition placeholder:text-muted focus:border-primary" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@school.org" required />
      </label>
      <label className="block text-sm font-semibold">Password
        <span className="relative mt-2 block">
          <input className="w-full rounded-xl border border-line bg-surface px-4 py-3.5 pe-12 text-sm shadow-sm transition focus:border-primary" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} required />
          <button type="button" className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-ink" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
        </span>
      </label>
      <Button disabled={loading} className="w-full" type="submit">{loading ? 'Signing in...' : <>Sign in <ArrowRight size={17} /></>}</Button>
      <p className="text-center text-sm text-muted">New to EduPulse? <Link className="font-semibold text-primary hover:underline" to="/signup">Create your school account</Link></p>
      <div className="flex items-center justify-center gap-2 text-xs text-muted"><ShieldCheck size={14} className="text-success" /> Your workspace is protected with secure access</div>
      {import.meta.env.VITE_DEMO_MODE !== 'false' && <div className="rounded-xl bg-elevated p-3"><p className="mb-2 text-xs font-semibold text-muted">Demo accounts · click to autofill</p><div className="grid grid-cols-2 gap-1.5">{demoAccounts.map(([role, demoEmail]) => <button type="button" className="rounded-lg px-2 py-1.5 text-start text-xs text-muted hover:bg-surface hover:text-primary" key={role} onClick={() => { setEmail(demoEmail); setPassword('Demo@2026'); }}>{role}</button>)}</div></div>}
    </form>
  );
}
