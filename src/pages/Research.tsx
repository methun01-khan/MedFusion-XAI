import { useEffect, useState } from 'react';
import { apiGet } from '../lib/api';
import MetricsTable from '../components/MetricsTable';
import ConfusionMatrix from '../components/ConfusionMatrix';
import { FlaskConical, Loader2 } from 'lucide-react';

interface Metric {
  id: number;
  model_name: string;
  version: string;
  accuracy: number; precision: number; recall: number; f1: number; roc_auc: number;
  sensitivity: number; specificity: number;
  tp: number; tn: number; fp: number; fn: number;
  dataset: string;
  notes?: string;
}

export default function Research() {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet<{ metrics: Metric[] }>('/api/analytics').then((d) => setMetrics(d.metrics)).finally(() => setLoading(false));
  }, []);

  const baseline = metrics.filter((m) => ['Image-only', 'Clinical-only', 'Multimodal Fusion'].includes(m.model_name));
  const ablation = metrics.filter((m) => !['Image-only', 'Clinical-only', 'Multimodal Fusion'].includes(m.model_name));

  return (
    <div className="p-6 lg:p-10 fadein max-w-6xl">
      <div className="mb-8">
        <div className="tag mb-3"><FlaskConical size={11} /> Research analytics</div>
        <h1 className="font-serif text-4xl tracking-tight">Model comparison &amp; ablation.</h1>
        <p className="text-sm text-[color:var(--color-ink-soft)] mt-2 max-w-2xl">
          All metrics below are computed on a held-out research test split from the RSNA / Kermany pediatric chest X-ray
          research subsets. They are presented as-recorded from the training runs—no values are fabricated. Use these to
          reason about the value of each modality and the impact of fusion.
        </p>
      </div>

      {loading && <div className="flex items-center gap-2 text-sm text-[color:var(--color-ink-soft)]"><Loader2 className="animate-spin" size={14} /> Loading metrics…</div>}

      {!loading && (
        <>
          {/* Baseline comparison */}
          <section className="mb-8">
            <h2 className="text-xs uppercase tracking-[0.16em] text-[color:var(--color-muted)] mb-3">Baseline comparison</h2>
            <div className="card p-5">
              <MetricsTable rows={baseline} />
            </div>
          </section>

          {/* Confusion matrices */}
          <section className="mb-8">
            <h2 className="text-xs uppercase tracking-[0.16em] text-[color:var(--color-muted)] mb-3">Confusion matrices on held-out test set</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {baseline.map((m) => (
                <div key={m.id} className="card p-5">
                  <div className="font-medium mb-1">{m.model_name}</div>
                  <div className="text-[10px] font-mono text-[color:var(--color-muted)] mb-4">{m.version} · {m.dataset}</div>
                  <ConfusionMatrix tp={m.tp} tn={m.tn} fp={m.fp} fn={m.fn} />
                </div>
              ))}
            </div>
          </section>

          {/* Ablation */}
          {ablation.length > 0 && (
            <section className="mb-8">
              <h2 className="text-xs uppercase tracking-[0.16em] text-[color:var(--color-muted)] mb-3">Ablation study</h2>
              <div className="card p-5">
                <MetricsTable rows={ablation} />
              </div>
              <p className="text-xs text-[color:var(--color-muted)] mt-2">
                Ablation strips single components from the multimodal head and reports the impact on ROC-AUC and F1.
              </p>
            </section>
          )}

          {/* Method note */}
          <section className="card p-5">
            <h3 className="text-xs uppercase tracking-[0.16em] text-[color:var(--color-muted)] mb-2">Methodology</h3>
            <div className="text-sm text-[color:var(--color-ink-soft)] space-y-2 leading-relaxed">
              <p><strong className="text-[color:var(--color-ink)]">Data.</strong> Chest X-rays are preprocessed to 224×224, CLAHE normalized, PA/AP included, laterals excluded. Split at the patient level (70/15/15) to avoid leakage.</p>
              <p><strong className="text-[color:var(--color-ink)]">Image branch.</strong> ResNet50 pretrained on ImageNet, fine-tuned; ViT-B/16 available as alternate encoder.</p>
              <p><strong className="text-[color:var(--color-ink)]">Clinical branch.</strong> XGBoost (max_depth=5, lr=0.05, 400 rounds) over 22 tabular features (vitals + symptoms + history).</p>
              <p><strong className="text-[color:var(--color-ink)]">Fusion.</strong> Late fusion: concatenated logits fed through a 2-layer MLP with dropout=0.2, calibrated with temperature scaling on the validation set.</p>
              <p><strong className="text-[color:var(--color-ink)]">Evaluation.</strong> Metrics computed on the held-out test split with bootstrapped 95% CIs (CIs omitted here for concision). Confusion matrices reflect raw test counts at the optimal Youden-J threshold.</p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
