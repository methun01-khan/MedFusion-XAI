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
      const { userId: q } = req.query;
      let query = supabase.from('patients').select('*').order('created_at', { ascending: false });
      if (q) query = query.eq('user_id', q);
      else if (userId) query = query.eq('user_id', userId);
      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const body = req.body;
      const payload = { ...body, user_id: userId || body.user_id };
      const { data, error } = await supabase.from('patients').insert(payload).select().single();
      if (error) throw error;
      await supabase.from('audit_logs').insert({ user_id: userId, action: 'patient.create', entity: 'patient', entity_id: String(data.id), meta: { name: data.full_name } });
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, ...updates } = req.body;
      const { data, error } = await supabase.from('patients').update(updates).eq('id', id).select().single();
      if (error) throw error;
      await supabase.from('audit_logs').insert({ user_id: userId, action: 'patient.update', entity: 'patient', entity_id: String(id), meta: updates });
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('patients API error:', err);
    res.status(500).json({ error: err.message });
  }
}
