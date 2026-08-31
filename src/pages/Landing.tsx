import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import { ArrowRight, Layers, Brain, Eye, ShieldCheck, Sparkles, Activity, LineChart, FileSearch, Github } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen paper-grain">
      {/* Nav */}
      <header className="px-6 lg:px-10 py-5 flex items-center justify-between border-b hairline">
        <Logo />
        <div className="flex items-center gap-2">
          <Link to="/login" className="btn-secondary">Sign in</Link>
          <Link to="/login?signup=1" className="btn-primary">
            Get access <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="px-6 lg:px-10 pt-16 pb-20 max-w-6xl mx-auto">
        <div className="tag mb-6">
          <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--color-accent)]"></span>
          Research Prototype · v0.4.2
        </div>
        <h1 className="font-serif text-5xl md:text-7xl leading-[1.02] tracking-tight max-w-4xl">
          Multimodal explainable AI
          <br />
          for chest imaging &
          <br />
          <em className="italic text-[color:var(--color-primary)]">clinical reasoning.</em>
        </h1>
        <p className="mt-6 text-lg text-[color:var(--color-ink-soft)] max-w-2xl leading-relaxed">
          MedFusion-XAI fuses chest X-ray imaging with structured clinical vitals, symptoms and history to produce
          a pneumonia probability, a calibrated risk score and—crucially—a Grad-CAM localization and SHAP attribution
          that clinicians can inspect.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/login?signup=1" className="btn-primary">Start a case <ArrowRight size={15} /></Link>
          <a href="#architecture" className="btn-secondary">Read architecture</a>
        </div>

        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-6 pt-8 border-t hairline">
          {[
            { k: '3', v: 'Modalities fused', s: 'image + tabular + text' },
            { k: '2×', v: 'Explainability', s: 'Grad-CAM + SHAP' },
            { k: '8', v: 'Metrics reported', s: 'no fabricated numbers' },
            { k: '3', v: 'Role-based views', s: 'patient / doctor / admin' },
          ].map((s) => (
            <div key={s.v}>
              <div className="font-serif text-4xl">{s.k}</div>
              <div className="text-sm font-medium mt-1">{s.v}</div>
              <div className="text-xs text-[color:var(--color-muted)]">{s.s}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature grid */}
      <section className="px-6 lg:px-10 py-16 border-t hairline bg-white/40">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between mb-10 flex-wrap gap-3">
            <div>
              <div className="tag mb-3">01 — Capabilities</div>
              <h2 className="font-serif text-4xl tracking-tight">Every layer of the pipeline, on one screen.</h2>
            </div>
            <p className="text-sm text-[color:var(--color-ink-soft)] max-w-md">
              Built for research teams and clinical educators. Every prediction ships with the raw modality outputs,
              the fusion contribution and the exact model version used.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { icon: Layers, title: 'Multimodal fusion', body: 'Image branch (ResNet50/EfficientNet/ViT) + clinical XGBoost head + late-fusion classifier.' },
              { icon: Brain, title: 'Pneumonia detection', body: 'Chest X-ray pipeline first — architecture is disease-agnostic and extends to CT / MRI heads.' },
              { icon: Eye, title: 'Grad-CAM overlay', body: 'Class-activation heatmaps show which pulmonary regions drove the prediction.' },
              { icon: LineChart, title: 'SHAP attribution', body: 'Signed feature contributions for every clinical variable and symptom, per patient.' },
              { icon: FileSearch, title: 'Ablation & metrics', body: 'Image-only vs Clinical-only vs Multimodal reported with Accuracy, F1, ROC-AUC, Sensitivity, Specificity.' },
              { icon: ShieldCheck, title: 'Governance', body: 'JWT sessions, RBAC (patient / doctor / admin), audit logs, immutable model versioning.' },
            ].map((f) => (
              <div key={f.title} className="card p-5 group hover:-translate-y-0.5 transition">
                <div className="h-9 w-9 rounded-lg bg-[color:var(--color-primary-soft)] flex items-center justify-center text-[color:var(--color-primary)] mb-4">
                  <f.icon size={17} />
                </div>
                <h3 className="font-medium mb-1">{f.title}</h3>
                <p className="text-sm text-[color:var(--color-ink-soft)] leading-relaxed">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section id="architecture" className="px-6 lg:px-10 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="tag mb-3">02 — Architecture</div>
          <h2 className="font-serif text-4xl tracking-tight mb-10">The stack, sketched.</h2>
          <div className="card p-6 lg:p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 text-[10px] font-mono text-[color:var(--color-muted)] p-3">Fig. 01 · Data→Model→XAI→Report</div>
            <div className="grid md:grid-cols-4 gap-6 items-stretch">
              {[
                { t: 'Inputs', items: ['Chest X-ray (DICOM/PNG)', 'Vitals (SpO\u2082, BP, temp)', 'Symptoms checklist', 'Medical history'], color: 'var(--color-primary)' },
                { t: 'Encoders', items: ['CNN / ResNet50', 'ViT-B/16 (opt.)', 'XGBoost (tabular)', 'Rule tokenizer'], color: 'var(--color-ink)' },
                { t: 'Fusion', items: ['Late-fusion head', 'Concat + MLP', 'Calibrated softmax', 'Risk stratifier'], color: 'var(--color-warn)' },
                { t: 'XAI + Report', items: ['Grad-CAM overlay', 'SHAP attribution', 'Doctor review', 'PDF report'], color: 'var(--color-accent)' },
              ].map((col, i) => (
                <div key={col.t} className="relative">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="h-2 w-2 rounded-full" style={{ background: col.color }}></span>
                    <span className="text-[10px] uppercase tracking-[0.16em] font-medium text-[color:var(--color-ink-soft)]">Stage {i + 1}</span>
                  </div>
                  <div className="font-serif text-2xl mb-3">{col.t}</div>
                  <ul className="space-y-2">
                    {col.items.map((it) => (
                      <li key={it} className="text-sm text-[color:var(--color-ink-soft)] flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 rounded-full bg-[color:var(--color-line-strong)] flex-shrink-0"></span>
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-10 pt-6 border-t hairline grid md:grid-cols-3 gap-6 text-xs text-[color:var(--color-ink-soft)]">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[color:var(--color-muted)] mb-1">Web (this preview)</div>
                Next.js‑style React · Tailwind · shadcn-inspired UI
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[color:var(--color-muted)] mb-1">Backend spec</div>
                FastAPI · SQLAlchemy · PostgreSQL · JWT
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[color:var(--color-muted)] mb-1">Mobile spec</div>
                Flutter · Dart · Riverpod · shares REST API
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Disclaimer callout */}
      <section className="px-6 lg:px-10 py-16 border-t hairline bg-[color:var(--color-ink)] text-[color:var(--color-background)]">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-start gap-4">
            <Sparkles size={22} className="text-[color:var(--color-warn)] mt-1 flex-shrink-0" />
            <div>
              <h3 className="font-serif text-3xl mb-3">A note on responsibility.</h3>
              <p className="text-[color:var(--color-background)]/80 leading-relaxed">
                MedFusion-XAI is a <em>research decision-support system</em>. It is not a diagnostic device, does not
                replace clinical judgement, and every prediction shown in the app must be reviewed by a qualified
                healthcare professional before it informs any patient care. Metrics displayed are computed on a
                held-out research subset and are explicitly labelled as such—no numbers are fabricated for effect.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="px-6 lg:px-10 py-6 flex items-center justify-between text-xs text-[color:var(--color-muted)]">
        <div className="flex items-center gap-2">
          <Activity size={12} /> MedFusion-XAI · Research build
        </div>
        <div className="flex items-center gap-3">
          <a href="#" className="flex items-center gap-1.5 hover:text-[color:var(--color-ink)]"><Github size={12} /> repo</a>
          <span>© 2025</span>
        </div>
      </footer>
    </div>
  );
}
