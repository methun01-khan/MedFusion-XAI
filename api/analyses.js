import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    let userId = null;
    let role = 'patient';
    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token);
      userId = user?.id || null;
      if (userId) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', userId).maybeSingle();
        role = profile?.role || 'patient';
      }
    }

    if (req.method === 'GET') {
      const { id, patient_id, scope } = req.query;
      if (id) {
        const { data, error } = await supabase.from('analyses').select('*').eq('id', id).single();
        if (error) throw error;
        return res.status(200).json(data);
      }
      let query = supabase.from('analyses').select('*').order('created_at', { ascending: false });
      if (patient_id) query = query.eq('patient_id', patient_id);
      else if (scope === 'all' && (role === 'doctor' || role === 'admin')) {
        // return all for doctor/admin
      } else if (userId) {
        query = query.eq('user_id', userId);
      }
      const { data, error } = await query.limit(200);
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const body = req.body;
      const payload = { ...body, user_id: userId || body.user_id };
      const { data, error } = await supabase.from('analyses').insert(payload).select().single();
      if (error) throw error;
      await supabase.from('audit_logs').insert({ user_id: userId, action: 'analysis.create', entity: 'analysis', entity_id: String(data.id), meta: { prediction: data.prediction, confidence: data.confidence } });
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, ...updates } = req.body;
      const { data, error } = await supabase.from('analyses').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('analyses API error:', err);
    res.status(500).json({ error: err.message });
  }
}
