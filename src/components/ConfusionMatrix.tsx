interface Props {
  tp: number;
  tn: number;
  fp: number;
  fn: number;
  label?: string;
}

export default function ConfusionMatrix({ tp, tn, fp, fn, label }: Props) {
  const total = tp + tn + fp + fn || 1;
  const cell = (v: number, tone: 'good' | 'bad' | 'muted') => {
    const pct = (v / total) * 100;
    const bg =
      tone === 'good'
        ? `rgba(76, 139, 90, ${0.1 + pct / 100})`
        : tone === 'bad'
        ? `rgba(201, 74, 58, ${0.1 + pct / 100})`
        : 'rgba(15, 30, 38, 0.04)';
    return (
      <div style={{ background: bg }} className="aspect-square flex flex-col items-center justify-center rounded-md border hairline">
        <div className="text-2xl font-serif">{v}</div>
        <div className="text-[10px] text-[color:var(--color-muted)] font-mono">{pct.toFixed(1)}%</div>
      </div>
    );
  };
  return (
    <div>
      {label && <div className="text-xs text-[color:var(--color-ink-soft)] mb-2 font-medium">{label}</div>}
      <div className="grid grid-cols-[auto_1fr_1fr] gap-1 text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
        <div></div>
        <div className="text-center pb-1">Pred +</div>
        <div className="text-center pb-1">Pred −</div>
        <div className="flex items-center justify-end pr-1">Actual +</div>
        {cell(tp, 'good')}
        {cell(fn, 'bad')}
        <div className="flex items-center justify-end pr-1">Actual −</div>
        {cell(fp, 'bad')}
        {cell(tn, 'good')}
      </div>
    </div>
  );
}
