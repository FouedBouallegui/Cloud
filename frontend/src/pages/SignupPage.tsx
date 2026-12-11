import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { registerSchool } from '../api/modules/auth';
import { Button } from '../components/ui/Button';
import { useAuthStore } from '../store/auth';

export function SignupPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const [schoolName, setSchoolName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      const session = await registerSchool({ schoolName, name, email, password });
      setSession(session.accessToken, session.user);
      toast.success('Your school workspace is ready');
      navigate('/dashboard');
    } catch {
      toast.error('Unable to create your account. Check your details or try another email.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">Start your workspace</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">Create your school account</h1>
        <p className="mt-2 text-sm text-muted">Your school starts with a clean workspace. Add students, teachers, and parents whenever you are ready.</p>
      </div>
      <label className="block text-sm font-semibold">School name
        <input className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm shadow-sm focus:border-primary" value={schoolName} onChange={(event) => setSchoolName(event.target.value)} autoComplete="organization" minLength={2} maxLength={120} required />
      </label>
      <label className="block text-sm font-semibold">Your full name
        <input className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm shadow-sm focus:border-primary" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" minLength={2} maxLength={120} required />
      </label>
      <label className="block text-sm font-semibold">Work email
        <input className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm shadow-sm focus:border-primary" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={254} placeholder="you@school.org" required />
      </label>
      <label className="block text-sm font-semibold">Password
        <input className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm shadow-sm focus:border-primary" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={8} maxLength={128} required />
        <span className="mt-1 block text-xs font-normal text-muted">Use at least 8 characters.</span>
      </label>
      <Button disabled={loading} className="w-full" type="submit">{loading ? 'Creating workspace...' : <>Create school account <ArrowRight size={17} /></>}</Button>
      <div className="flex items-center justify-center gap-2 text-xs text-muted"><ShieldCheck size={14} className="text-success" /> Your workspace is protected with secure access</div>
      <p className="text-center text-sm text-muted">Already have an account? <Link className="font-semibold text-primary hover:underline" to="/login">Sign in</Link></p>
    </form>
  );
}
