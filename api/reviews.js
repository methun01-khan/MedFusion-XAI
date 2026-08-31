import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    let userId = null;
    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token);
      userId = user?.id || null;
    }

    if (req.method === 'GET') {
      const { analysis_id } = req.query;
      let query = supabase.from('doctor_reviews').select('*').order('created_at', { ascending: false });
      if (analysis_id) query = query.eq('analysis_id', analysis_id);
      const { data, error } = await query.limit(100);
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const body = { ...req.body, doctor_id: userId || req.body.doctor_id };
      const { data, error } = await supabase.from('doctor_reviews').insert(body).select().single();
      if (error) throw error;
      await supabase.from('analyses').update({ status: 'reviewed' }).eq('id', body.analysis_id);
      await supabase.from('audit_logs').insert({ user_id: userId, action: 'review.create', entity: 'analysis', entity_id: String(body.analysis_id), meta: { verdict: body.verdict } });
      return res.status(201).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('reviews API error:', err);
    res.status(500).json({ error: err.message });
  }
}
