import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Logo from '../components/Logo';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';

export default function Login() {
  const loc = useLocation();
  const nav = useNavigate();
  const initialSignup = new URLSearchParams(loc.search).get('signup') === '1';
  const [mode, setMode] = useState<'signin' | 'signup'>(initialSignup ? 'signup' : 'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'patient' | 'doctor' | 'admin'>('patient');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const { signIn, signUp, user } = useAuth();

  useEffect(() => {
    if (user) nav('/app');
  }, [user, nav]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        if (fullName.trim().length < 2) throw new Error('Please enter your full name.');
        if (password.length < 6) throw new Error('Password must be at least 6 characters.');
        await signUp(email, password, fullName, role);
        await signIn(email, password);
      }
      nav('/app');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Authentication failed';
      setErr(msg);
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (r: 'patient' | 'doctor' | 'admin') => {
    setMode('signin');
    setEmail(`${r}@medfusion.demo`);
    setPassword('medfusion-demo');
  };

  return (
    <div className="min-h-screen paper-grain flex">
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-10 border-r hairline bg-white/40">
        <Link to="/"><Logo /></Link>
        <div>
          <div className="tag mb-4">Research prototype</div>
          <h1 className="font-serif text-5xl leading-[1.05] tracking-tight max-w-md">
            Every prediction, <em className="italic text-[color:var(--color-primary)]">explained.</em>
          </h1>
          <p className="mt-4 text-sm text-[color:var(--color-ink-soft)] max-w-md">
            Sign in as a patient, doctor or admin. Role-based access, audit trails and
            explainability are enabled by default.
          </p>
          <div className="mt-8 space-y-2">
            <div className="text-[10px] uppercase tracking-[0.16em] text-[color:var(--color-muted)] mb-2">Demo accounts</div>
            {[
              { r: 'patient' as const, l: 'Patient view', d: 'Upload X-ray, run analysis, view reports.' },
              { r: 'doctor' as const, l: 'Doctor view', d: 'Review queue, override, sign-off.' },
              { r: 'admin' as const, l: 'Admin view', d: 'Metrics, ablation, audit log.' },
            ].map((d) => (
              <button key={d.r} onClick={() => fillDemo(d.r)} className="w-full text-left p-3 rounded-lg border hairline hover:bg-white transition text-sm flex items-center justify-between">
                <div>
                  <div className="font-medium">{d.l}</div>
                  <div className="text-xs text-[color:var(--color-ink-soft)]">{d.d}</div>
                </div>
                <ArrowRight size={14} />
              </button>
            ))}
          </div>
        </div>
        <div className="text-[10px] text-[color:var(--color-muted)] font-mono">
          v0.4.2 · not a medical device
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex justify-center"><Link to="/"><Logo /></Link></div>
          <div className="card p-8">
            <div className="flex gap-1 mb-6 p-1 bg-[color:var(--color-background)] rounded-lg text-sm">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`flex-1 py-2 rounded-md font-medium ${mode === 'signin' ? 'bg-white shadow-sm' : 'text-[color:var(--color-ink-soft)]'}`}
              >Sign in</button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`flex-1 py-2 rounded-md font-medium ${mode === 'signup' ? 'bg-white shadow-sm' : 'text-[color:var(--color-ink-soft)]'}`}
              >Create account</button>
            </div>

            <form onSubmit={submit} className="space-y-4">
              {mode === 'signup' && (
                <>
                  <div>
                    <label className="label">Full name</label>
                    <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">I am a…</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['patient', 'doctor', 'admin'] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRole(r)}
                          className={`py-2 rounded-md border text-sm capitalize transition ${role === r ? 'border-[color:var(--color-ink)] bg-[color:var(--color-ink)] text-white' : 'hairline-strong text-[color:var(--color-ink-soft)] hover:border-[color:var(--color-ink)]'}`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
              <div>
                <label className="label">Email</label>
                <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div>
                <label className="label">Password</label>
                <input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
              </div>

              {err && (
                <div className="flex items-start gap-2 text-sm bg-[color:var(--color-accent)]/10 text-[color:var(--color-accent)] p-3 rounded-md">
                  <AlertCircle size={14} className="mt-0.5 flex-shrink-0" /> {err}
                </div>
              )}

              <button type="submit" disabled={busy} className="btn-primary w-full justify-center">
                {busy ? <Loader2 size={14} className="animate-spin" /> : null}
                {mode === 'signin' ? 'Sign in' : 'Create account'}
              </button>

              <p className="text-[11px] text-center text-[color:var(--color-muted)]">
                By continuing you agree that MedFusion-XAI is a research prototype and outputs must be reviewed by a qualified clinician.
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
