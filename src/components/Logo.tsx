export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        <rect x="1" y="1" width="38" height="38" rx="9" fill="#0f1e26" />
        <path d="M12 26 L12 14 L16 14 L20 22 L24 14 L28 14 L28 26" stroke="#f6f7f4" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" fill="none" />
        <circle cx="33" cy="9" r="3" fill="#c94a3a" />
      </svg>
      <div className="leading-tight">
        <div className="font-serif text-lg tracking-tight" style={{ letterSpacing: '-0.01em' }}>MedFusion<span style={{ color: '#c94a3a' }}>–</span>XAI</div>
        <div className="text-[10px] uppercase tracking-[0.18em] text-[color:var(--color-muted)]">Multimodal Explainable AI</div>
      </div>
    </div>
  );
}
