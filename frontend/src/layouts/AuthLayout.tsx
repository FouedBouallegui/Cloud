import { Outlet } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-canvas text-ink lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -end-24 -top-24 h-80 w-80 rounded-full bg-accent/30 blur-3xl" />
        <div className="absolute -bottom-32 -start-20 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="relative">
          <p className="font-display text-2xl font-semibold">Edu<span className="text-accent">Pulse</span></p>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-primary-foreground/60">School intelligence platform</p>
        </div>
        <div className="relative max-w-lg">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-accent"><Sparkles size={24} /></div>
          <h1 className="font-display text-5xl font-semibold leading-[1.08]">Make every learner visible.</h1>
          <p className="mt-6 text-lg leading-relaxed text-primary-foreground/70">A calmer, clearer way to turn your school&apos;s everyday signals into meaningful decisions.</p>
          <div className="mt-10 flex gap-2"><span className="h-1.5 w-12 rounded-full bg-accent" /><span className="h-1.5 w-6 rounded-full bg-white/30" /><span className="h-1.5 w-3 rounded-full bg-white/30" /></div>
        </div>
        <p className="relative text-xs text-primary-foreground/50">Trusted by teams who put students first.</p>
      </div>
      <div className="flex min-h-screen items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md animate-fade-up">
          <div className="mb-10 lg:hidden"><p className="font-display text-2xl font-semibold text-primary">Edu<span className="text-accent">Pulse</span></p></div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
