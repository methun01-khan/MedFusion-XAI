import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiGet, apiPost } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import GradCAM from '../components/GradCAM';
import SHAPChart from '../components/SHAPChart';
import { AlertTriangle, CheckCircle2, Loader2, Printer, Stethoscope, User } from 'lucide-react';
import type { XAIShapEntry } from '../lib/aiEngine';

interface Analysis {
  id: number;
  patient_id: number;
  user_id: string;
  image_url: string;
  clinical_data: {
    age: number; gender: string; spo2: number; systolic: number; diastolic: number;
    temperature: number; heart_rate: number; respiratory_rate: number; wbc?: number; crp?: number;
  };
  symptoms: Record<string, boolean>;
  medical_history_snapshot: Record<string, boolean>;
  prediction: string;
  confidence: number;
  risk_score: number;
  image_only_confidence: number;
  clinical_only_confidence: number;
  fusion_confidence: number;
  model_version: string;
  xai_data: {
    gradcam_focus: { x: number; y: number; intensity: number };
    seed: number;
    shap: XAIShapEntry[];
    notes: string[];
  };
  status: string;
  created_at: string;
}

interface Review {
  id: number;
  analysis_id: number;
  doctor_id: string;
  notes: string;
  verdict: string;
  created_at: string;
}

interface Patient {
  id: number; full_name: string; dob: string; gender: string; blood_type: string;
  medical_history: string; allergies: string;
}

export default function ReportDetail() {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [verdict, setVerdict] = useState<'confirm' | 'override' | 'inconclusive'>('confirm');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    if (!id) return;
    try {
      const a = await apiGet<Analysis>(`/api/analyses?id=${id}`);
      setAnalysis(a);
      const [patients, revs] = await Promise.all([
        apiGet<Patient[]>(`/api/patients?userId=${a.user_id}`).catch(() => [] as Patient[]),
        apiGet<Review[]>(`/api/reviews?analysis_id=${id}`),
      ]);
      setPatient(patients.find((p) => p.id === a.patient_id) || patients[0] || null);
      setReviews(revs);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Load failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const submitReview = async () => {
    if (!analysis) return;
    setSaving(true);
    try {
      await apiPost('/api/reviews', {
        analysis_id: analysis.id,
        notes: reviewText,
        verdict,
      });
      setReviewText('');
      await load();
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10 text-sm text-[color:var(--color-ink-soft)]"><Loader2 className="animate-spin inline mr-2" size={14} /> Loading analysis…</div>;
  if (err) return <div className="p-10 text-sm text-[color:var(--color-accent)]">{err}</div>;
  if (!analysis) return null;

  const isPneumonia = analysis.prediction === 'Pneumonia';
  const symptomsList = Object.entries(analysis.symptoms || {}).filter(([, v]) => v).map(([k]) => k);
  const historyList = Object.entries(analysis.medical_history_snapshot || {}).filter(([, v]) => v).map(([k]) => k);

  return (
    <div className="p-6 lg:p-10 max-w-6xl fadein">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3 no-print">
        <div>
          <div className="tag mb-2">Analysis · #{analysis.id}</div>
          <h1 className="font-serif text-4xl tracking-tight">Multimodal report</h1>
          <p className="text-xs text-[color:var(--color-muted)] font-mono mt-1">{analysis.model_version}</p>
        </div>
        <button onClick={() => window.print()} className="btn-secondary">
          <Printer size={14} /> Export PDF
        </button>
      </div>

      {/* Print-only header */}
      <div className="hidden print:block mb-6">
        <div className="font-serif text-2xl">MedFusion-XAI · Medical Report</div>
        <div className="text-xs text-gray-600">Analysis #{analysis.id} · {new Date(analysis.created_at).toLocaleString()}</div>
      </div>

      {/* Verdict banner */}
      <div className={`card p-5 mb-4 border-l-4 ${isPneumonia ? 'border-l-[color:var(--color-accent)]' : 'border-l-[color:var(--color-good)]'}`}>
        <div className="flex items-start gap-4 flex-wrap">
          <div className={`h-12 w-12 rounded-full flex items-center justify-center ${isPneumonia ? 'bg-[color:var(--color-accent)]/15 text-[color:var(--color-accent)]' : 'bg-[color:var(--color-good)]/15 text-[color:var(--color-good)]'}`}>
            {isPneumonia ? <AlertTriangle size={22} /> : <CheckCircle2 size={22} />}
          </div>
          <div className="flex-1">
            <div className="text-xs uppercase tracking-widest text-[color:var(--color-muted)]">AI prediction</div>
            <div className="font-serif text-3xl">{analysis.prediction}</div>
            <div className="text-sm text-[color:var(--color-ink-soft)] mt-1">
              Confidence <span className="font-mono">{(Number(analysis.confidence) * 100).toFixed(1)}%</span> · Risk score <span className="font-mono">{analysis.risk_score}/100</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { l: 'Image-only', v: analysis.image_only_confidence },
              { l: 'Clinical-only', v: analysis.clinical_only_confidence },
              { l: 'Fusion', v: analysis.fusion_confidence },
            ].map((m) => (
              <div key={m.l}>
                <div className="text-[10px] uppercase tracking-widest text-[color:var(--color-muted)]">{m.l}</div>
                <div className="font-mono text-lg">{(Number(m.v) * 100).toFixed(1)}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Patient card */}
      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <div className="card p-5">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[color:var(--color-muted)] mb-3"><User size={12} /> Patient</div>
          <div className="font-serif text-2xl">{patient?.full_name || 'Patient'}</div>
          <div className="text-xs text-[color:var(--color-ink-soft)] mt-1">
            {patient?.gender || '—'} · DOB {patient?.dob || '—'} · {patient?.blood_type || 'Unknown'}
          </div>
          {patient?.allergies && <div className="text-xs mt-2"><span className="text-[color:var(--color-muted)]">Allergies:</span> {patient.allergies}</div>}
          {patient?.medical_history && <div className="text-xs mt-1"><span className="text-[color:var(--color-muted)]">History:</span> {patient.medical_history}</div>}
        </div>
        <div className="card p-5">
          <div className="text-xs uppercase tracking-widest text-[color:var(--color-muted)] mb-3">Vitals at intake</div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
            <div><span className="text-[color:var(--color-muted)] text-xs">Age</span> {analysis.clinical_data.age}</div>
            <div><span className="text-[color:var(--color-muted)] text-xs">SpO₂</span> {analysis.clinical_data.spo2}%</div>
            <div><span className="text-[color:var(--color-muted)] text-xs">Temp</span> {analysis.clinical_data.temperature}°C</div>
            <div><span className="text-[color:var(--color-muted)] text-xs">HR</span> {analysis.clinical_data.heart_rate} bpm</div>
            <div><span className="text-[color:var(--color-muted)] text-xs">RR</span> {analysis.clinical_data.respiratory_rate}/min</div>
            <div><span className="text-[color:var(--color-muted)] text-xs">BP</span> {analysis.clinical_data.systolic}/{analysis.clinical_data.diastolic}</div>
            {analysis.clinical_data.wbc ? <div><span className="text-[color:var(--color-muted)] text-xs">WBC</span> {analysis.clinical_data.wbc}</div> : null}
            {analysis.clinical_data.crp ? <div><span className="text-[color:var(--color-muted)] text-xs">CRP</span> {analysis.clinical_data.crp}</div> : null}
          </div>
        </div>
        <div className="card p-5">
          <div className="text-xs uppercase tracking-widest text-[color:var(--color-muted)] mb-3">Reported symptoms &amp; history</div>
          <div className="flex flex-wrap gap-1.5">
            {symptomsList.length === 0 && <span className="text-xs text-[color:var(--color-muted)]">None reported</span>}
            {symptomsList.map((s) => <span key={s} className="text-[11px] px-2 py-0.5 rounded-full bg-[color:var(--color-accent)]/10 text-[color:var(--color-accent)] capitalize">{s.replace(/_/g, ' ')}</span>)}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {historyList.map((s) => <span key={s} className="text-[11px] px-2 py-0.5 rounded-full bg-[color:var(--color-primary)]/10 text-[color:var(--color-primary)] capitalize">{s.replace(/_/g, ' ')}</span>)}
          </div>
        </div>
      </div>

      {/* XAI */}
      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs uppercase tracking-widest text-[color:var(--color-muted)]">Grad-CAM localization</h3>
            <span className="text-[10px] font-mono text-[color:var(--color-muted)]">Layer4 · target=Pneumonia</span>
          </div>
          <GradCAM
            imageUrl={analysis.image_url}
            focus={analysis.xai_data.gradcam_focus}
            seed={analysis.xai_data.seed}
          />
          <p className="text-xs text-[color:var(--color-ink-soft)] mt-3 leading-relaxed">
            Warm regions indicate higher class-activation contribution from the image encoder. This is a visual
            hint—not a segmentation mask—and should always be interpreted alongside the radiograph itself.
          </p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs uppercase tracking-widest text-[color:var(--color-muted)]">SHAP · clinical attribution</h3>
            <span className="text-[10px] font-mono text-[color:var(--color-muted)]">top 12 features</span>
          </div>
          <SHAPChart shap={analysis.xai_data.shap} />
        </div>
      </div>

      {/* Model notes */}
      {analysis.xai_data.notes?.length > 0 && (
        <div className="card p-5 mb-4">
          <div className="text-xs uppercase tracking-widest text-[color:var(--color-muted)] mb-2">Model observations</div>
          <ul className="space-y-1.5">
            {analysis.xai_data.notes.map((n, i) => (
              <li key={i} className="text-sm text-[color:var(--color-ink-soft)] flex gap-2">
                <span className="h-1 w-1 rounded-full bg-[color:var(--color-accent)] mt-2 flex-shrink-0"></span>{n}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Doctor reviews */}
      <div className="card p-5 mb-4">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[color:var(--color-muted)] mb-3"><Stethoscope size={12} /> Doctor review</div>
        {reviews.length === 0 && <div className="text-sm text-[color:var(--color-ink-soft)]">No physician review recorded yet.</div>}
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="p-3 rounded-md bg-[color:var(--color-background)] border hairline">
              <div className="flex items-center justify-between mb-1">
                <span className={`text-[11px] px-2 py-0.5 rounded-full capitalize ${r.verdict === 'confirm' ? 'bg-[color:var(--color-good)]/15 text-[color:var(--color-good)]' : r.verdict === 'override' ? 'bg-[color:var(--color-accent)]/15 text-[color:var(--color-accent)]' : 'bg-[color:var(--color-warn)]/15 text-[color:var(--color-warn)]'}`}>{r.verdict}</span>
                <span className="text-[10px] text-[color:var(--color-muted)]">{new Date(r.created_at).toLocaleString()}</span>
              </div>
              <div className="text-sm">{r.notes}</div>
            </div>
          ))}
        </div>

        {(profile?.role === 'doctor' || profile?.role === 'admin') && (
          <div className="mt-4 pt-4 border-t hairline no-print">
            <label className="label">Add review as physician</label>
            <textarea className="input min-h-[80px] mb-3" placeholder="Clinical impression, differential considerations, plan…" value={reviewText} onChange={(e) => setReviewText(e.target.value)} />
            <div className="flex items-center gap-3 justify-between">
              <div className="flex gap-1 p-1 bg-[color:var(--color-background)] rounded-lg text-xs">
                {(['confirm', 'override', 'inconclusive'] as const).map((v) => (
                  <button key={v} onClick={() => setVerdict(v)} className={`px-3 py-1.5 rounded-md capitalize ${verdict === v ? 'bg-white shadow-sm font-medium' : 'text-[color:var(--color-ink-soft)]'}`}>{v}</button>
                ))}
              </div>
              <button disabled={!reviewText.trim() || saving} onClick={submitReview} className="btn-primary">
                {saving && <Loader2 size={13} className="animate-spin" />} Submit review
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Disclaimer */}
      <div className="card p-5 border-l-4 border-l-[color:var(--color-warn)]">
        <div className="flex items-start gap-3">
          <AlertTriangle size={16} className="text-[color:var(--color-warn)] mt-0.5 flex-shrink-0" />
          <div className="text-xs text-[color:var(--color-ink-soft)] leading-relaxed">
            <strong className="text-[color:var(--color-ink)]">Medical disclaimer.</strong> MedFusion-XAI is a research decision-support system and
            is <em>not</em> a certified medical device. Predictions, confidence values, risk scores and explanations are provided
            to assist a qualified healthcare professional in their assessment. This report must not be used as the sole basis for
            any clinical decision. Model version: <span className="font-mono">{analysis.model_version}</span>.
          </div>
        </div>
      </div>
    </div>
  );
}
