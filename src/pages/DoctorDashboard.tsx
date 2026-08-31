import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../lib/api';
import { ChevronRight, ClipboardList, Loader2 } from 'lucide-react';

interface Analysis {
  id: number;
  prediction: string;
  confidence: number;
  risk_score: number;
  model_version: string;
  status: string;
  created_at: string;
}

export default function DoctorDashboard() {
  const [rows, setRows] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet<Analysis[]>('/api/analyses?scope=all').then(setRows).finally(() => setLoading(false));
  }, []);

  const pending = rows.filter((r) => r.status === 'pending_review');
  const reviewed = rows.filter((r) => r.status === 'reviewed');

  return (
    <div className="p-6 lg:p-10 fadein">
      <div className="mb-8">
        <div className="tag mb-3"><ClipboardList size={11} /> Physician queue</div>
        <h1 className="font-serif text-4xl tracking-tight">Review queue</h1>
        <p className="text-sm text-[color:var(--color-ink-soft)] mt-2 max-w-xl">
          AI-generated analyses awaiting a physician sign-off. Every case must be either confirmed, overridden, or
          marked inconclusive before it can be released to the patient portal.
        </p>
      </div>

      {loading && <div className="flex items-center gap-2 text-sm text-[color:var(--color-ink-soft)]"><Loader2 className="animate-spin" size={14} /> Loading queue…</div>}

      <div className="grid lg:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs uppercase tracking-widest text-[color:var(--color-muted)]">Pending · {pending.length}</h2>
          </div>
          {pending.length === 0 && !loading && <div className="card p-6 text-sm text-[color:var(--color-ink-soft)]">The queue is clear.</div>}
          <div className="space-y-2">
            {pending.map((r) => (
              <Link to={`/app/reports/${r.id}`} key={r.id} className="card p-4 flex items-center gap-3 hover:-translate-y-0.5 transition">
                <div className={`h-10 w-10 rounded-md flex items-center justify-center text-xs font-medium ${r.prediction === 'Pneumonia' ? 'bg-[color:var(--color-accent)]/15 text-[color:var(--color-accent)]' : 'bg-[color:var(--color-good)]/15 text-[color:var(--color-good)]'}`}>
                  #{r.id}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium">{r.prediction} · conf {(Number(r.confidence) * 100).toFixed(1)}%</div>
                  <div className="text-xs text-[color:var(--color-muted)] font-mono truncate">{new Date(r.created_at).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sm">{r.risk_score}</div>
                  <div className="text-[10px] text-[color:var(--color-muted)]">risk</div>
                </div>
                <ChevronRight size={14} className="text-[color:var(--color-muted)]" />
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xs uppercase tracking-widest text-[color:var(--color-muted)] mb-3">Reviewed · {reviewed.length}</h2>
          <div className="space-y-2">
            {reviewed.slice(0, 20).map((r) => (
              <Link to={`/app/reports/${r.id}`} key={r.id} className="card p-4 flex items-center gap-3">
                <div className="h-8 w-8 rounded-md bg-[color:var(--color-primary)]/10 text-[color:var(--color-primary)] flex items-center justify-center text-xs font-medium">#{r.id}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm">{r.prediction}</div>
                  <div className="text-[11px] text-[color:var(--color-muted)] font-mono">{new Date(r.created_at).toLocaleString()}</div>
                </div>
                <span className="text-[10px] text-[color:var(--color-good)] uppercase tracking-widest">Signed</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
