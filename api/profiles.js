import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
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
      const { id } = req.query;
      const targetId = id || userId;
      if (!targetId) return res.status(200).json(null);
      const { data, error } = await supabase.from('profiles').select('*').eq('id', targetId).maybeSingle();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { id, email, full_name, role } = req.body;
      const targetId = id || userId;
      const payload = { id: targetId, email, full_name, role: role || 'patient' };
      const { data, error } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, ...updates } = req.body;
      const { data, error } = await supabase.from('profiles').update(updates).eq('id', id || userId).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('profiles API error:', err);
    res.status(500).json({ error: err.message });
  }
}
