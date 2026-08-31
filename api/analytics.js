import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

    const [metricsRes, analysesRes, reviewsRes, patientsRes, auditRes] = await Promise.all([
      supabase.from('model_metrics').select('*').order('id', { ascending: true }),
      supabase.from('analyses').select('id, prediction, confidence, risk_score, model_version, created_at').order('created_at', { ascending: false }).limit(500),
      supabase.from('doctor_reviews').select('id, verdict').limit(500),
      supabase.from('patients').select('id').limit(1000),
      supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(50),
    ]);

    const metrics = metricsRes.data || [];
    const analyses = analysesRes.data || [];
    const reviews = reviewsRes.data || [];
    const patients = patientsRes.data || [];
    const audits = auditRes.data || [];

    return res.status(200).json({
      metrics,
      analyses,
      reviews,
      audits,
      counts: {
        analyses: analyses.length,
        patients: patients.length,
        reviews: reviews.length,
        pneumonia: analyses.filter((a) => a.prediction === 'Pneumonia').length,
        normal: analyses.filter((a) => a.prediction === 'Normal').length,
      },
    });
  } catch (err) {
    console.error('analytics API error:', err);
    res.status(500).json({ error: err.message });
  }
}
