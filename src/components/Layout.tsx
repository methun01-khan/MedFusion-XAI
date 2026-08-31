import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Logo from './Logo';
import {
  LayoutDashboard,
  Stethoscope,
  FileText,
  UserCircle,
  Activity,
  ShieldCheck,
  ClipboardList,
  LogOut,
  FlaskConical,
} from 'lucide-react';

export default function Layout({ children }: { children: ReactNode }) {
  const { profile, signOut } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();

  const patientLinks = [
    { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/app/profile', label: 'Patient Profile', icon: UserCircle },
    { to: '/app/new', label: 'New Analysis', icon: Stethoscope },
    { to: '/app/reports', label: 'My Reports', icon: FileText },
    { to: '/app/research', label: 'Research Metrics', icon: FlaskConical },
  ];
  const doctorLinks = [
    { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/app/doctor', label: 'Review Queue', icon: ClipboardList },
    { to: '/app/reports', label: 'All Reports', icon: FileText },
    { to: '/app/research', label: 'Research Metrics', icon: FlaskConical },
  ];
  const adminLinks = [
    { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/app/admin', label: 'Admin Console', icon: ShieldCheck },
    { to: '/app/reports', label: 'All Reports', icon: FileText },
    { to: '/app/research', label: 'Research Metrics', icon: FlaskConical },
    { to: '/app/doctor', label: 'Review Queue', icon: ClipboardList },
  ];

  const links =
    profile?.role === 'admin' ? adminLinks : profile?.role === 'doctor' ? doctorLinks : patientLinks;

  return (
    <div className="min-h-screen flex paper-grain">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r hairline bg-white/60 backdrop-blur-sm">
        <div className="px-5 py-5 border-b hairline">
          <Link to="/"><Logo /></Link>
        </div>
        <nav className="flex-1 px-3 py-5 space-y-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                  isActive
                    ? 'bg-[color:var(--color-ink)] text-[color:var(--color-background)]'
                    : 'text-[color:var(--color-ink-soft)] hover:bg-white hover:text-[color:var(--color-ink)]'
                }`
              }
            >
              <l.icon size={16} />
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-4 border-t hairline">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-9 w-9 rounded-full bg-[color:var(--color-primary-soft)] flex items-center justify-center text-[color:var(--color-primary)] font-medium text-sm">
              {(profile?.full_name || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{profile?.full_name || 'User'}</div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-[color:var(--color-muted)]">{profile?.role}</div>
            </div>
          </div>
          <button
            onClick={async () => { await signOut(); nav('/'); }}
            className="w-full text-xs text-[color:var(--color-ink-soft)] hover:text-[color:var(--color-accent)] flex items-center gap-2 justify-center py-2 rounded-md border hairline"
          >
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b hairline bg-white/70 backdrop-blur-sm">
          <Link to="/"><Logo size={22} /></Link>
          <button onClick={async () => { await signOut(); nav('/'); }} className="text-xs text-[color:var(--color-ink-soft)]"><LogOut size={16} /></button>
        </div>
        <div className="lg:hidden overflow-x-auto border-b hairline bg-white/50">
          <div className="flex gap-1 px-3 py-2 min-w-max">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs whitespace-nowrap ${
                    isActive ? 'bg-[color:var(--color-ink)] text-[color:var(--color-background)]' : 'text-[color:var(--color-ink-soft)]'
                  }`
                }
              >
                <l.icon size={13} /> {l.label}
              </NavLink>
            ))}
          </div>
        </div>

        <header className="hidden lg:flex items-center justify-between px-8 py-4 border-b hairline bg-white/40 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-xs text-[color:var(--color-ink-soft)]">
            <Activity size={13} className="text-[color:var(--color-primary)]" />
            <span className="font-mono">/{loc.pathname.split('/').filter(Boolean).join('/') || 'app'}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="tag">Research Prototype</span>
            <span className="text-xs text-[color:var(--color-ink-soft)]">v0.4.2</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>

        <footer className="px-6 py-3 text-[11px] text-[color:var(--color-muted)] border-t hairline bg-white/40 backdrop-blur-sm no-print">
          <span className="font-mono">MedFusion-XAI · Research decision-support system.</span>
          <span className="ml-2">AI outputs must be reviewed by a qualified clinician. Not for autonomous clinical use.</span>
        </footer>
      </div>
    </div>
  );
}
