import type { XAIShapEntry } from '../lib/aiEngine';

export default function SHAPChart({ shap }: { shap: XAIShapEntry[] }) {
  const maxAbs = Math.max(...shap.map((s) => Math.abs(s.value)), 0.5);
  return (
    <div className="space-y-2">
      {shap.map((s, i) => {
        const pct = (Math.abs(s.value) / maxAbs) * 100;
        const positive = s.value >= 0;
        return (
          <div key={i} className="grid grid-cols-12 gap-2 items-center text-xs">
            <div className="col-span-4 truncate text-[color:var(--color-ink-soft)]" title={s.feature}>
              {s.feature}
              <span className="ml-1 text-[10px] text-[color:var(--color-muted)] font-mono">({s.raw})</span>
            </div>
            <div className="col-span-6 relative h-5 bg-[color:var(--color-line)] rounded-sm overflow-hidden">
              <div className="absolute inset-y-0 left-1/2 w-px bg-[color:var(--color-ink-soft)]/40" />
              <div
                className={`absolute top-0 bottom-0 ${positive ? 'left-1/2 bg-[color:var(--color-accent)]/85' : 'right-1/2 bg-[color:var(--color-primary)]/85'}`}
                style={{ width: `${pct / 2}%` }}
              />
            </div>
            <div className="col-span-2 text-right font-mono text-[11px]">
              {positive ? '+' : ''}{s.value.toFixed(2)}
            </div>
          </div>
        );
      })}
      <div className="flex justify-between text-[10px] text-[color:var(--color-muted)] pt-2 border-t hairline">
        <span>← pushes toward Normal</span>
        <span>pushes toward Pneumonia →</span>
      </div>
    </div>
  );
}
