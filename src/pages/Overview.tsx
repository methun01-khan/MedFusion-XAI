import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apiGet } from '../lib/api';
import { Activity, ArrowRight, ChevronRight, FileText, Stethoscope, Users, ClipboardList, Loader2, AlertTriangle, Sparkles } from 'lucide-react';

interface Analysis {
  id: number;
  prediction: string;
  confidence: number;
  risk_score: number;
  model_version: string;
  created_at: string;
  patient_id: number;
}

export default function Overview() {
  const { profile } = useAuth();
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    const scope = profile?.role === 'patient' ? '' : '?scope=all';
    apiGet<Analysis[]>(`/api/analyses${scope}`).then(setAnalyses).catch((e) => setErr(e.message)).finally(() => setLoading(false));
  }, [profile]);

  const stats = [
    { label: 'Analyses', value: analyses.length, icon: Activity },
    { label: 'Pneumonia flagged', value: analyses.filter((a) => a.prediction === 'Pneumonia').length, icon: AlertTriangle },
    { label: 'Normal reads', value: analyses.filter((a) => a.prediction === 'Normal').length, icon: Sparkles },
    { label: 'Avg. confidence', value: analyses.length ? (analyses.reduce((s, a) => s + Number(a.confidence), 0) / analyses.length * 100).toFixed(1) + '%' : '—', icon: ClipboardList },
  ];

  return (
    <div className="p-6 lg:p-10 fadein">
      <div className="mb-8">
        <div className="tag mb-3">Welcome back</div>
        <h1 className="font-serif text-5xl tracking-tight">Good to see you, {profile?.full_name?.split(' ')[0] || 'friend'}.</h1>
        <p className="mt-2 text-[color:var(--color-ink-soft)] max-w-2xl">
          {profile?.role === 'patient' && 'Upload a chest X-ray and clinical vitals to run a new multimodal AI analysis. Every result includes Grad-CAM localization and SHAP attribution.'}
          {profile?.role === 'doctor' && 'Review pending AI analyses, annotate findings and sign-off reports for patients.'}
          {profile?.role === 'admin' && 'Monitor model performance across image-only, clinical-only and multimodal ablations, and audit user activity.'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="card p-4">
            <div className="flex items-center justify-between">
              <div className="text-[10px] uppercase tracking-[0.16em] text-[color:var(--color-muted)]">{s.label}</div>
              <s.icon size={14} className="text-[color:var(--color-primary)]" />
            </div>
            <div className="font-serif text-3xl mt-2">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Quick actions */}
        <div className="lg:col-span-1 space-y-3">
          <h2 className="text-xs uppercase tracking-[0.16em] text-[color:var(--color-muted)] mb-2">Quick actions</h2>
          {profile?.role === 'patient' && (
            <>
              <Link to="/app/new" className="card p-5 flex items-start gap-3 group hover:-translate-y-0.5 transition">
                <Stethoscope size={20} className="text-[color:var(--color-primary)] mt-1" />
                <div className="flex-1">
                  <div className="font-medium">New analysis</div>
                  <div className="text-xs text-[color:var(--color-ink-soft)]">Upload X-ray + vitals</div>
                </div>
                <ChevronRight size={16} className="group-hover:translate-x-1 transition" />
              </Link>
              <Link to="/app/profile" className="card p-5 flex items-start gap-3">
                <Users size={20} className="text-[color:var(--color-primary)] mt-1" />
                <div className="flex-1">
                  <div className="font-medium">Patient profile</div>
                  <div className="text-xs text-[color:var(--color-ink-soft)]">Medical history &amp; allergies</div>
                </div>
                <ChevronRight size={16} />
              </Link>
            </>
          )}
          {profile?.role === 'doctor' && (
            <Link to="/app/doctor" className="card p-5 flex items-start gap-3">
              <ClipboardList size={20} className="text-[color:var(--color-primary)] mt-1" />
              <div className="flex-1">
                <div className="font-medium">Review queue</div>
                <div className="text-xs text-[color:var(--color-ink-soft)]">Pending physician sign-off</div>
              </div>
              <ChevronRight size={16} />
            </Link>
          )}
          {profile?.role === 'admin' && (
            <Link to="/app/admin" className="card p-5 flex items-start gap-3">
              <Users size={20} className="text-[color:var(--color-primary)] mt-1" />
              <div className="flex-1">
                <div className="font-medium">Admin console</div>
                <div className="text-xs text-[color:var(--color-ink-soft)]">Audit + analytics</div>
              </div>
              <ChevronRight size={16} />
            </Link>
          )}
          <Link to="/app/reports" className="card p-5 flex items-start gap-3">
            <FileText size={20} className="text-[color:var(--color-primary)] mt-1" />
            <div className="flex-1">
              <div className="font-medium">Reports</div>
              <div className="text-xs text-[color:var(--color-ink-soft)]">PDF-ready summaries</div>
            </div>
            <ChevronRight size={16} />
          </Link>
        </div>

        {/* Recent */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs uppercase tracking-[0.16em] text-[color:var(--color-muted)]">Recent analyses</h2>
            <Link to="/app/reports" className="text-xs text-[color:var(--color-primary)] flex items-center gap-1">View all <ArrowRight size={11} /></Link>
          </div>
          {loading && <div className="py-12 flex items-center justify-center text-sm text-[color:var(--color-ink-soft)]"><Loader2 size={16} className="animate-spin mr-2" /> Loading…</div>}
          {err && <div className="py-4 text-sm text-[color:var(--color-accent)]">{err}</div>}
          {!loading && !err && analyses.length === 0 && (
            <div className="py-12 text-center">
              <div className="font-serif text-3xl mb-2">No analyses yet.</div>
              <p className="text-sm text-[color:var(--color-ink-soft)] mb-4">Run your first case to see it appear here.</p>
              {profile?.role === 'patient' && <Link to="/app/new" className="btn-primary">Start analysis <ArrowRight size={13} /></Link>}
            </div>
          )}
          {!loading && analyses.length > 0 && (
            <div className="space-y-1">
              {analyses.slice(0, 8).map((a) => (
                <Link key={a.id} to={`/app/reports/${a.id}`} className="flex items-center gap-3 p-3 rounded-md hover:bg-[color:var(--color-background)] transition">
                  <div className={`h-8 w-8 rounded-md flex items-center justify-center text-xs font-medium ${a.prediction === 'Pneumonia' ? 'bg-[color:var(--color-accent)]/15 text-[color:var(--color-accent)]' : 'bg-[color:var(--color-good)]/15 text-[color:var(--color-good)]'}`}>
                    #{a.id}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{a.prediction}</div>
                    <div className="text-[11px] text-[color:var(--color-muted)] font-mono truncate">{a.model_version}</div>
                  </div>
                  <div className="text-right hidden sm:block">
                    <div className="font-mono text-sm">{(Number(a.confidence) * 100).toFixed(1)}%</div>
                    <div className="text-[10px] text-[color:var(--color-muted)]">confidence</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-sm">{a.risk_score}</div>
                    <div className="text-[10px] text-[color:var(--color-muted)]">risk</div>
                  </div>
                  <ChevronRight size={14} className="text-[color:var(--color-muted)]" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
