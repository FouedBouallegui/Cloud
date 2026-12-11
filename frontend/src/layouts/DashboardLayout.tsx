import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, Bell, BookOpen, CalendarDays, ChevronLeft, ChevronRight, ClipboardList, FileText, GraduationCap, LayoutDashboard, LogOut, Menu, Moon, Search, Settings2, Sun, Users, WalletCards } from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { CommandPalette } from '../components/navigation/CommandPalette';
import { NotificationPanel } from '../components/navigation/NotificationPanel';
import { useQuery } from '@tanstack/react-query';
import { getUnreadCount } from '../api/modules/notifications';
import { useTheme } from '../hooks/useTheme';

const links = [
  { to: '/dashboard', label: 'Overview', group: 'Workspace', icon: LayoutDashboard, roles: [] },
  { to: '/users', label: 'Users', group: 'Workspace', icon: Users, roles: ['School Admin'] },
  { to: '/students', label: 'Students', group: 'Workspace', icon: GraduationCap, roles: ['School Admin'] },
  { to: '/teachers', label: 'Teachers', group: 'Workspace', icon: Users, roles: ['School Admin'] },
  { to: '/classes', label: 'Classes', group: 'Workspace', icon: BookOpen, roles: ['School Admin'] },
  { to: '/timetable', label: 'Timetable', group: 'Workspace', icon: CalendarDays, roles: ['School Admin'] },
  { to: '/academic-years', label: 'Academic years', group: 'Workspace', icon: CalendarDays, roles: ['School Admin'] },
  { to: '/school-settings', label: 'School settings', group: 'Workspace', icon: Settings2, roles: ['School Admin'] },
  { to: '/audit-log', label: 'Audit log', group: 'Insights', icon: FileText, roles: ['School Admin'] },
  { to: '/analytics', label: 'Analytics', group: 'Insights', icon: BarChart3, roles: ['Director'] },
  { to: '/early-warning', label: 'Early Warning', group: 'Insights', icon: Settings2, roles: ['Director'] },
  { to: '/reports', label: 'Reports', group: 'Insights', icon: FileText, roles: ['Director', 'Accountant'] },
  { to: '/staff', label: 'Staff overview', group: 'Insights', icon: Users, roles: ['Director'] },
  { to: '/my-classes', label: 'My classes', group: 'Workspace', icon: BookOpen, roles: ['Teacher'] },
  { to: '/grades', label: 'Grades', group: 'Workspace', icon: GraduationCap, roles: ['Teacher', 'Student'] },
  { to: '/attendance', label: 'Attendance', group: 'Workspace', icon: CalendarDays, roles: ['Teacher'] },
  { to: '/timetable', label: 'Timetable', group: 'Workspace', icon: CalendarDays, roles: ['Teacher', 'Student'] },
  { to: '/homework', label: 'Homework', group: 'Learning', icon: ClipboardList, roles: ['School Admin', 'Director', 'Teacher', 'Parent', 'Student'] },
  { to: '/evaluations', label: 'Tests & exams', group: 'Learning', icon: FileText, roles: ['School Admin', 'Director', 'Teacher', 'Parent', 'Student'] },
  { to: '/calendar', label: 'School calendar', group: 'Learning', icon: CalendarDays, roles: ['School Admin', 'Director', 'Teacher', 'Parent', 'Student'] },
  { to: '/messages', label: 'Messages', group: 'Insights', icon: Bell, roles: ['Teacher', 'Parent'] },
  { to: '/payments', label: 'Payments', group: 'Workspace', icon: WalletCards, roles: ['Accountant', 'Parent'] },
  { to: '/fee-plans', label: 'Fee plans', group: 'Workspace', icon: FileText, roles: ['Accountant'] },
  { to: '/receipts', label: 'Receipts', group: 'Workspace', icon: FileText, roles: ['Accountant'] },
  { to: '/expenses', label: 'Expenses', group: 'Workspace', icon: WalletCards, roles: ['Accountant'] },
  { to: '/financial-reports', label: 'Financial reports', group: 'Insights', icon: FileText, roles: ['Accountant'] },
  { to: '/my-children', label: 'My children', group: 'Workspace', icon: Users, roles: ['Parent'] },
  { to: '/report-cards', label: 'Report cards', group: 'Insights', icon: FileText, roles: ['Parent', 'Student'] },
  { to: '/absences', label: 'Absences', group: 'Insights', icon: CalendarDays, roles: ['Student'] },
  { to: '/announcements', label: 'Announcements', group: 'Insights', icon: Bell, roles: ['School Admin', 'Director', 'Teacher', 'Parent', 'Student'] },
  { to: '/complaints', label: 'Requests', group: 'Insights', icon: FileText, roles: ['Parent'] },
  { to: '/profile', label: 'Profile', group: 'Workspace', icon: Users, roles: ['Student'] }
];

export function DashboardLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationCount = useQuery({ queryKey: ['notifications-count'], queryFn: getUnreadCount, refetchInterval: 45_000 });
  const visibleLinks = links.filter((link) => !link.roles.length || link.roles.includes(user?.role || ''));

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const groups = [...new Set(visibleLinks.map((link) => link.group))];
  const sidebar = (
    <aside className={`${collapsed ? 'w-[76px]' : 'w-64'} flex min-h-full shrink-0 flex-col border-e border-line bg-surface p-4 transition-[width] duration-300`}>
      <div className={`mb-8 flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-2`}>
        {!collapsed && <div><p className="font-display text-xl font-semibold tracking-tight text-primary">Edu<span className="text-accent">Pulse</span></p><p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">School intelligence</p></div>}
        <button aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed(!collapsed)} className="hidden rounded-lg p-2 text-muted hover:bg-elevated hover:text-ink md:block">
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
      </div>
      <nav className="flex-1 space-y-6">
        {groups.map((group) => (
          <div key={group}>
            {!collapsed && <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{group}</p>}
            <div className="space-y-1">
              {visibleLinks.filter((link) => link.group === group).map((link) => {
                const Icon = link.icon;
                return <NavLink key={link.to} to={link.to} title={collapsed ? link.label : undefined} onClick={() => setMobileOpen(false)} className={({ isActive }) => `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${collapsed ? 'justify-center' : ''} ${isActive ? 'bg-primary text-primary-foreground shadow-soft' : 'text-muted hover:bg-elevated hover:text-ink'}`}>
                  <Icon size={18} strokeWidth={link.to === location.pathname ? 2.4 : 1.8} /><span className={collapsed ? 'sr-only' : ''}>{link.label}</span>
                  {link.to === location.pathname && !collapsed && <span className="ms-auto h-1.5 w-1.5 rounded-full bg-accent" />}
                </NavLink>;
              })}
            </div>
          </div>
        ))}
      </nav>
      {!collapsed && <div className="rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-4 text-primary-foreground"><p className="text-xs font-semibold text-primary-foreground/70">Workspace health</p><p className="mt-1 font-display text-lg font-semibold">All systems go</p><div className="mt-3 h-1.5 rounded-full bg-white/20"><div className="h-full w-[92%] rounded-full bg-accent" /></div></div>}
    </aside>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="flex min-h-screen">
        <div className="hidden md:flex">{sidebar}</div>
        {mobileOpen && <div className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm md:hidden" onClick={() => setMobileOpen(false)}><div className="h-full w-72" onClick={(event) => event.stopPropagation()}>{sidebar}</div></div>}
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[73px] items-center justify-between border-b border-line bg-canvas/85 px-4 backdrop-blur-xl md:px-8">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={20} /></Button>
              <button onClick={() => setPaletteOpen(true)} className="hidden min-w-64 items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-muted shadow-sm sm:flex"><Search size={16} /><span>Search anything...</span><kbd className="ms-auto rounded-md bg-elevated px-1.5 py-0.5 text-[10px]">⌘ K</kbd></button>
              <span className="font-display text-lg font-semibold text-primary sm:hidden">Edu<span className="text-accent">Pulse</span></span>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" aria-label="Search" className="sm:hidden" onClick={() => setPaletteOpen(true)}><Search size={18} /></Button>
              <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggleTheme}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</Button>
              <div className="relative"><Button variant="ghost" size="icon" aria-label="Notifications" className="relative" onClick={() => setNotificationsOpen((value) => !value)}><Bell size={18} />{Boolean(notificationCount.data) && <span className="absolute -end-0.5 -top-0.5 min-w-4 rounded-full bg-accent px-1 text-[9px] font-bold leading-4 text-accent-foreground">{notificationCount.data}</span>}</Button><NotificationPanel open={notificationsOpen} onClose={() => setNotificationsOpen(false)} /></div>
              <div className="mx-2 hidden h-7 w-px bg-line sm:block" />
              <button className="flex items-center gap-2 rounded-xl p-1.5 text-start hover:bg-elevated" onClick={() => { logout(); navigate('/login'); }}>
                <Avatar name={user?.name || 'User'} size="sm" /><span className="hidden text-sm font-medium sm:block">{user?.name}</span><LogOut size={14} className="hidden text-muted lg:block" />
              </button>
            </div>
          </header>
          <div className="relative">
            <div className="page-grid pointer-events-none absolute inset-x-0 top-0 h-56 opacity-60" />
            <main className="relative mx-auto max-w-[1600px] p-4 md:p-8"><Outlet /></main>
          </div>
        </div>
      </div>
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}
