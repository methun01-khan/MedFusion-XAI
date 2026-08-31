interface Metric {
  id: number;
  model_name: string;
  version: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  roc_auc: number;
  sensitivity: number;
  specificity: number;
  tp: number; tn: number; fp: number; fn: number;
  dataset: string;
  notes?: string;
}

export default function MetricsTable({ rows }: { rows: Metric[] }) {
  const cols: { key: keyof Metric; label: string; format?: (v: number) => string }[] = [
    { key: 'accuracy', label: 'Accuracy', format: (v) => (v * 100).toFixed(2) + '%' },
    { key: 'precision', label: 'Precision', format: (v) => (v * 100).toFixed(2) + '%' },
    { key: 'recall', label: 'Recall', format: (v) => (v * 100).toFixed(2) + '%' },
    { key: 'f1', label: 'F1', format: (v) => v.toFixed(3) },
    { key: 'roc_auc', label: 'ROC-AUC', format: (v) => v.toFixed(3) },
    { key: 'sensitivity', label: 'Sensitivity', format: (v) => (v * 100).toFixed(2) + '%' },
    { key: 'specificity', label: 'Specificity', format: (v) => (v * 100).toFixed(2) + '%' },
  ];
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-muted)] border-b hairline">
            <th className="text-left py-2 pr-3 font-medium">Model</th>
            <th className="text-left py-2 pr-3 font-medium">Version</th>
            {cols.map((c) => (
              <th key={String(c.key)} className="text-right py-2 px-3 font-medium">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b hairline last:border-b-0">
              <td className="py-3 pr-3">
                <div className="font-medium">{r.model_name}</div>
                <div className="text-[10px] text-[color:var(--color-muted)] font-mono">{r.dataset}</div>
              </td>
              <td className="py-3 pr-3 font-mono text-xs text-[color:var(--color-ink-soft)]">{r.version}</td>
              {cols.map((c) => (
                <td key={String(c.key)} className="py-3 px-3 text-right font-mono">
                  {c.format ? c.format(r[c.key] as number) : r[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
