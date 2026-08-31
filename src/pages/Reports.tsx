import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { FileText, Loader2, ChevronRight } from 'lucide-react';

interface Analysis {
  id: number;
  prediction: string;
  confidence: number;
  risk_score: number;
  model_version: string;
  status: string;
  created_at: string;
  patient_id: number;
}

export default function Reports() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'Pneumonia' | 'Normal'>('all');

  useEffect(() => {
    const scope = profile?.role === 'patient' ? '' : '?scope=all';
    apiGet<Analysis[]>(`/api/analyses${scope}`).then(setRows).finally(() => setLoading(false));
  }, [profile]);

  const filtered = filter === 'all' ? rows : rows.filter((r) => r.prediction === filter);

  return (
    <div className="p-6 lg:p-10 fadein">
      <div className="mb-8 flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="tag mb-3"><FileText size={11} /> Reports</div>
          <h1 className="font-serif text-4xl tracking-tight">Analysis history</h1>
        </div>
        <div className="flex gap-1 p-1 bg-white rounded-lg border hairline text-sm">
          {(['all', 'Pneumonia', 'Normal'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-md ${filter === f ? 'bg-[color:var(--color-ink)] text-white' : 'text-[color:var(--color-ink-soft)]'}`}>{f}</button>
          ))}
        </div>
      </div>

      {loading && <div className="flex items-center gap-2 text-sm text-[color:var(--color-ink-soft)]"><Loader2 className="animate-spin" size={14} /> Loading reports…</div>}
      {!loading && filtered.length === 0 && (
        <div className="card p-10 text-center">
          <div className="font-serif text-2xl">No reports match this filter.</div>
        </div>
      )}
      {!loading && filtered.length > 0 && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-muted)] border-b hairline">
                  <th className="text-left py-3 px-4 font-medium">ID</th>
                  <th className="text-left py-3 px-4 font-medium">Date</th>
                  <th className="text-left py-3 px-4 font-medium">Prediction</th>
                  <th className="text-right py-3 px-4 font-medium">Confidence</th>
                  <th className="text-right py-3 px-4 font-medium">Risk</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-b hairline last:border-b-0 hover:bg-[color:var(--color-background)]">
                    <td className="py-3 px-4 font-mono text-xs">#{r.id}</td>
                    <td className="py-3 px-4 text-xs text-[color:var(--color-ink-soft)]">{new Date(r.created_at).toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs ${r.prediction === 'Pneumonia' ? 'bg-[color:var(--color-accent)]/15 text-[color:var(--color-accent)]' : 'bg-[color:var(--color-good)]/15 text-[color:var(--color-good)]'}`}>
                        {r.prediction}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">{(Number(r.confidence) * 100).toFixed(1)}%</td>
                    <td className="py-3 px-4 text-right font-mono">{r.risk_score}</td>
                    <td className="py-3 px-4 text-xs text-[color:var(--color-ink-soft)] capitalize">{r.status?.replace('_', ' ')}</td>
                    <td className="py-3 px-4 text-right">
                      <Link to={`/app/reports/${r.id}`} className="inline-flex items-center gap-1 text-xs text-[color:var(--color-primary)]">Open <ChevronRight size={12} /></Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
