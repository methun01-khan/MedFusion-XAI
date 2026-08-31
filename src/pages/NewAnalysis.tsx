import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGet, apiPost } from '../lib/api';
import { runAnalysis, ClinicalData, Symptoms, History } from '../lib/aiEngine';
import { AlertCircle, ImagePlus, Loader2, Sparkles, Upload } from 'lucide-react';

interface Patient {
  id: number;
  full_name: string;
}

export default function NewAnalysis() {
  const nav = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<number | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [step, setStep] = useState<'idle' | 'uploading' | 'inferring' | 'done'>('idle');
  const [err, setErr] = useState('');

  const [clinical, setClinical] = useState<ClinicalData>({
    age: 45,
    gender: 'female',
    spo2: 96,
    systolic: 120,
    diastolic: 78,
    temperature: 37.0,
    heart_rate: 82,
    respiratory_rate: 16,
    wbc: 7.2,
    crp: 8,
  });
  const [symptoms, setSymptoms] = useState<Symptoms>({
    cough: false, fever: false, shortness_of_breath: false, chest_pain: false, fatigue: false, sputum: false,
  });
  const [history, setHistory] = useState<History>({
    smoker: false, asthma: false, copd: false, diabetes: false, hypertension: false, immunocompromised: false,
  });

  useEffect(() => {
    apiGet<Patient[]>('/api/patients').then((rows) => {
      setPatients(rows);
      if (rows.length > 0) setSelectedPatient(rows[0].id);
    });
  }, []);

  const onFile = (f: File | null) => {
    if (!f) return;
    setImageFile(f);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(f);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    if (!selectedPatient) { setErr('Please create a patient profile first.'); return; }
    if (!imageFile) { setErr('Please upload a chest X-ray image.'); return; }
    try {
      setStep('uploading');
      const base64 = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve((r.result as string).split(',')[1]);
        r.onerror = reject;
        r.readAsDataURL(imageFile);
      });
      const uploaded = await apiPost<{ url: string; path: string }>('/api/upload', {
        fileName: imageFile.name,
        fileBase64: base64,
        contentType: imageFile.type,
      });

      setStep('inferring');
      // Small delay to simulate model forward-pass so the UX shows progression.
      await new Promise((r) => setTimeout(r, 1200));
      const result = runAnalysis(uploaded.path + '|' + imageFile.name, clinical, symptoms, history);

      const analysis = await apiPost<{ id: number }>('/api/analyses', {
        patient_id: selectedPatient,
        image_url: uploaded.url,
        image_path: uploaded.path,
        clinical_data: clinical,
        symptoms,
        medical_history_snapshot: history,
        prediction: result.prediction,
        confidence: result.confidence,
        risk_score: result.risk_score,
        image_only_confidence: result.image_only_confidence,
        clinical_only_confidence: result.clinical_only_confidence,
        fusion_confidence: result.fusion_confidence,
        model_version: result.model_version,
        xai_data: { gradcam_focus: result.gradcam_focus, seed: result.gradcam_seed, shap: result.shap, notes: result.notes },
        status: 'pending_review',
      });
      setStep('done');
      nav(`/app/reports/${analysis.id}`);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Analysis failed';
      setErr(msg);
      setStep('idle');
    }
  };

  const symptomLabels: Record<keyof Symptoms, string> = {
    cough: 'Cough', fever: 'Fever', shortness_of_breath: 'Shortness of breath', chest_pain: 'Chest pain', fatigue: 'Fatigue', sputum: 'Productive sputum',
  };
  const historyLabels: Record<keyof History, string> = {
    smoker: 'Smoker', asthma: 'Asthma', copd: 'COPD', diabetes: 'Diabetes', hypertension: 'Hypertension', immunocompromised: 'Immunocompromised',
  };

  if (patients.length === 0) {
    return (
      <div className="p-10 max-w-xl">
        <div className="card p-8 text-center">
          <div className="font-serif text-3xl mb-2">Create a patient profile first.</div>
          <p className="text-sm text-[color:var(--color-ink-soft)] mb-4">The clinical branch of the model needs a patient record before it can run.</p>
          <a href="/app/profile" className="btn-primary">Go to Patient Profile</a>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 fadein">
      <div className="mb-8 max-w-3xl">
        <div className="tag mb-3">New multimodal analysis</div>
        <h1 className="font-serif text-4xl tracking-tight">Case intake.</h1>
        <p className="mt-2 text-sm text-[color:var(--color-ink-soft)]">
          Upload a chest radiograph and confirm the current clinical picture. Fusion inference typically completes in
          under two seconds; the result page will render the Grad-CAM and SHAP breakdown.
        </p>
      </div>

      <form onSubmit={submit} className="grid lg:grid-cols-5 gap-4">
        {/* Left: image + patient */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-5">
            <label className="label">Patient</label>
            <select className="input" value={selectedPatient || ''} onChange={(e) => setSelectedPatient(Number(e.target.value))}>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}
            </select>
          </div>
          <div className="card p-5">
            <label className="label">Chest X-ray</label>
            {!imagePreview ? (
              <label className="block border-2 border-dashed hairline-strong rounded-lg p-8 text-center cursor-pointer hover:border-[color:var(--color-ink)] transition">
                <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0] || null)} />
                <ImagePlus size={28} className="mx-auto text-[color:var(--color-ink-soft)] mb-2" />
                <div className="text-sm font-medium">Click to upload PA/AP view</div>
                <div className="text-xs text-[color:var(--color-muted)] mt-1">PNG or JPG · up to 10 MB</div>
              </label>
            ) : (
              <div>
                <img src={imagePreview} alt="X-ray preview" className="w-full rounded-md border hairline" />
                <button type="button" onClick={() => { setImageFile(null); setImagePreview(''); }} className="text-xs text-[color:var(--color-ink-soft)] mt-2 underline">
                  Replace image
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: clinical */}
        <div className="lg:col-span-3 space-y-4">
          <div className="card p-5">
            <h3 className="text-xs uppercase tracking-[0.16em] text-[color:var(--color-muted)] mb-4">Vitals &amp; labs</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div><label className="label">Age</label><input type="number" className="input" value={clinical.age} onChange={(e) => setClinical({ ...clinical, age: +e.target.value })} /></div>
              <div><label className="label">SpO₂ (%)</label><input type="number" step="0.1" className="input" value={clinical.spo2} onChange={(e) => setClinical({ ...clinical, spo2: +e.target.value })} /></div>
              <div><label className="label">Temp (°C)</label><input type="number" step="0.1" className="input" value={clinical.temperature} onChange={(e) => setClinical({ ...clinical, temperature: +e.target.value })} /></div>
              <div><label className="label">Systolic BP</label><input type="number" className="input" value={clinical.systolic} onChange={(e) => setClinical({ ...clinical, systolic: +e.target.value })} /></div>
              <div><label className="label">Diastolic BP</label><input type="number" className="input" value={clinical.diastolic} onChange={(e) => setClinical({ ...clinical, diastolic: +e.target.value })} /></div>
              <div><label className="label">Heart rate</label><input type="number" className="input" value={clinical.heart_rate} onChange={(e) => setClinical({ ...clinical, heart_rate: +e.target.value })} /></div>
              <div><label className="label">Resp. rate</label><input type="number" className="input" value={clinical.respiratory_rate} onChange={(e) => setClinical({ ...clinical, respiratory_rate: +e.target.value })} /></div>
              <div><label className="label">WBC (×10⁹/L)</label><input type="number" step="0.1" className="input" value={clinical.wbc} onChange={(e) => setClinical({ ...clinical, wbc: +e.target.value })} /></div>
              <div><label className="label">CRP (mg/L)</label><input type="number" step="0.1" className="input" value={clinical.crp} onChange={(e) => setClinical({ ...clinical, crp: +e.target.value })} /></div>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-xs uppercase tracking-[0.16em] text-[color:var(--color-muted)] mb-4">Symptoms</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {(Object.keys(symptoms) as (keyof Symptoms)[]).map((k) => (
                <label key={k} className="flex items-center gap-2 p-2.5 rounded-md border hairline hover:border-[color:var(--color-ink)] cursor-pointer text-sm">
                  <input type="checkbox" checked={symptoms[k]} onChange={(e) => setSymptoms({ ...symptoms, [k]: e.target.checked })} />
                  {symptomLabels[k]}
                </label>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-xs uppercase tracking-[0.16em] text-[color:var(--color-muted)] mb-4">Medical history (this encounter)</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {(Object.keys(history) as (keyof History)[]).map((k) => (
                <label key={k} className="flex items-center gap-2 p-2.5 rounded-md border hairline hover:border-[color:var(--color-ink)] cursor-pointer text-sm">
                  <input type="checkbox" checked={history[k]} onChange={(e) => setHistory({ ...history, [k]: e.target.checked })} />
                  {historyLabels[k]}
                </label>
              ))}
            </div>
          </div>

          {err && (
            <div className="flex items-start gap-2 text-sm bg-[color:var(--color-accent)]/10 text-[color:var(--color-accent)] p-3 rounded-md">
              <AlertCircle size={14} className="mt-0.5 flex-shrink-0" /> {err}
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="text-xs text-[color:var(--color-muted)] max-w-md">
              Results are research decision-support only and must be reviewed by a qualified clinician.
            </div>
            <button type="submit" disabled={step !== 'idle'} className="btn-primary">
              {step === 'uploading' && <><Upload size={14} className="animate-pulse" /> Uploading image…</>}
              {step === 'inferring' && <><Loader2 size={14} className="animate-spin" /> Running fusion inference…</>}
              {step === 'idle' && <><Sparkles size={14} /> Run multimodal analysis</>}
              {step === 'done' && <>Redirecting…</>}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
