import { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiGet, apiPost, apiPut } from '../lib/api';
import { Check, Loader2, User } from 'lucide-react';

interface Patient {
  id: number;
  user_id: string;
  full_name: string;
  dob: string;
  gender: string;
  blood_type: string;
  medical_history: string;
  allergies: string;
  created_at: string;
}

export default function PatientProfile() {
  const { profile } = useAuth();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    dob: '',
    gender: 'unspecified',
    blood_type: 'Unknown',
    medical_history: '',
    allergies: '',
  });

  useEffect(() => {
    apiGet<Patient[]>('/api/patients')
      .then((rows) => {
        if (rows.length > 0) {
          const p = rows[0];
          setPatient(p);
          setForm({
            full_name: p.full_name,
            dob: p.dob || '',
            gender: p.gender || 'unspecified',
            blood_type: p.blood_type || 'Unknown',
            medical_history: p.medical_history || '',
            allergies: p.allergies || '',
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      if (patient) {
        const updated = await apiPut<Patient>('/api/patients', { id: patient.id, ...form });
        setPatient(updated);
      } else {
        const created = await apiPost<Patient>('/api/patients', form);
        setPatient(created);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10 text-sm text-[color:var(--color-ink-soft)]"><Loader2 className="animate-spin inline mr-2" size={14} /> Loading profile…</div>;

  return (
    <div className="p-6 lg:p-10 max-w-4xl fadein">
      <div className="mb-8">
        <div className="tag mb-3"><User size={11} /> Patient record</div>
        <h1 className="font-serif text-4xl tracking-tight">Your medical profile</h1>
        <p className="mt-2 text-sm text-[color:var(--color-ink-soft)] max-w-xl">
          This information is used as input to the clinical branch of the model. Keep it accurate—it directly affects
          the risk score and SHAP attribution.
        </p>
      </div>

      <form onSubmit={submit} className="card p-6 lg:p-8 space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label">Full name</label>
            <input className="input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Date of birth</label>
            <input type="date" className="input" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
          </div>
          <div>
            <label className="label">Gender</label>
            <select className="input" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option value="unspecified">Prefer not to say</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="nonbinary">Non-binary</option>
            </select>
          </div>
          <div>
            <label className="label">Blood type</label>
            <select className="input" value={form.blood_type} onChange={(e) => setForm({ ...form, blood_type: e.target.value })}>
              {['Unknown', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Relevant medical history</label>
          <textarea className="input min-h-[100px]" value={form.medical_history} onChange={(e) => setForm({ ...form, medical_history: e.target.value })} placeholder="e.g. Asthma diagnosed 2018, prior COVID-19 pneumonia (2021), non-smoker" />
        </div>
        <div>
          <label className="label">Known allergies</label>
          <input className="input" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} placeholder="e.g. Penicillin" />
        </div>

        <div className="flex items-center justify-between pt-3 border-t hairline">
          <div className="text-xs text-[color:var(--color-muted)]">
            {patient ? `Last updated · ${new Date().toLocaleString()}` : 'Not yet saved'}
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Loader2 size={14} className="animate-spin" />}
            {saved && !saving && <Check size={14} />}
            {saved ? 'Saved' : patient ? 'Save changes' : 'Create profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
