import { useEffect, useState } from 'react';
import { apiGet } from '../lib/api';
import { Activity, Loader2, ShieldCheck, Users } from 'lucide-react';

interface Audit {
  id: number; user_id: string; action: string; entity: string; entity_id: string;
  meta: Record<string, unknown>; created_at: string;
}
interface Counts {
  analyses: number; patients: number; reviews: number; pneumonia: number; normal: number;
}

export default function AdminDashboard() {
  const [data, setData] = useState<{ counts: Counts; audits: Audit[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet<{ counts: Counts; audits: Audit[] }>('/api/analytics').then(setData).finally(() => setLoading(false));
  }, []);

  if (loading || !data) return <div className="p-10 text-sm text-[color:var(--color-ink-soft)]"><Loader2 className="animate-spin inline mr-2" size={14} /> Loading analytics…</div>;

  return (
    <div className="p-6 lg:p-10 fadein">
      <div className="mb-8">
        <div className="tag mb-3"><ShieldCheck size={11} /> Admin console</div>
        <h1 className="font-serif text-4xl tracking-tight">Platform overview</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        <StatCard label="Patients" value={data.counts.patients} icon={Users} />
        <StatCard label="Analyses" value={data.counts.analyses} icon={Activity} />
        <StatCard label="Physician reviews" value={data.counts.reviews} icon={ShieldCheck} />
        <StatCard label="Pneumonia +" value={data.counts.pneumonia} tone="bad" />
        <StatCard label="Normal" value={data.counts.normal} tone="good" />
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs uppercase tracking-widest text-[color:var(--color-muted)]">Audit log · recent 50</h2>
          <span className="text-[10px] font-mono text-[color:var(--color-muted)]">immutable</span>
        </div>
        {data.audits.length === 0 && <div className="text-sm text-[color:var(--color-ink-soft)]">No activity yet.</div>}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-widest text-[color:var(--color-muted)] border-b hairline">
                <th className="text-left py-2 pr-3 font-medium">When</th>
                <th className="text-left py-2 pr-3 font-medium">Actor</th>
                <th className="text-left py-2 pr-3 font-medium">Action</th>
                <th className="text-left py-2 pr-3 font-medium">Entity</th>
                <th className="text-left py-2 pr-3 font-medium">Meta</th>
              </tr>
            </thead>
            <tbody>
              {data.audits.map((a) => (
                <tr key={a.id} className="border-b hairline last:border-b-0">
                  <td className="py-2 pr-3 text-[11px] font-mono text-[color:var(--color-ink-soft)]">{new Date(a.created_at).toLocaleString()}</td>
                  <td className="py-2 pr-3 text-[11px] font-mono">{a.user_id?.slice(0, 8) || 'system'}</td>
                  <td className="py-2 pr-3"><span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[color:var(--color-background)] border hairline">{a.action}</span></td>
                  <td className="py-2 pr-3 text-[11px] text-[color:var(--color-ink-soft)]">{a.entity} #{a.entity_id}</td>
                  <td className="py-2 pr-3 text-[11px] font-mono text-[color:var(--color-muted)] max-w-xs truncate">{JSON.stringify(a.meta)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, tone }: { label: string; value: number | string; icon?: React.ComponentType<{ size?: number; className?: string }>; tone?: 'good' | 'bad' }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-widest text-[color:var(--color-muted)]">{label}</div>
        {Icon && <Icon size={13} className="text-[color:var(--color-primary)]" />}
      </div>
      <div className={`font-serif text-3xl mt-2 ${tone === 'bad' ? 'text-[color:var(--color-accent)]' : tone === 'good' ? 'text-[color:var(--color-good)]' : ''}`}>{value}</div>
    </div>
  );
}
