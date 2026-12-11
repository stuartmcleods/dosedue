// Vercel serverless function: POST /api/waitlist
// Saves an email to the Supabase "waitlist" table (see web/supabase/waitlist.sql).
// Env vars (Vercel > Project > Settings > Environment Variables):
//   SUPABASE_URL                e.g. https://xxxx.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY   server-only key, never exposed to the browser
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }

  // Honeypot: bots fill the hidden "company" field. Pretend success.
  if (body.company) return res.status(200).json({ ok: true });

  const email = String(body.email || '').trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const source = String(body.source || 'site').slice(0, 40);

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(503).json({ error: 'The waitlist opens very soon. Please try again later.' });

  try {
    const r = await fetch(`${url}/rest/v1/waitlist?on_conflict=email`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=ignore-duplicates,return=minimal',
      },
      body: JSON.stringify({
        email,
        source,
        country: req.headers['x-vercel-ip-country'] || null,
        user_agent: String(req.headers['user-agent'] || '').slice(0, 300),
      }),
    });
    if (!r.ok && r.status !== 409) {
      console.error('Supabase insert failed', r.status, await r.text());
      return res.status(502).json({ error: 'Something went wrong. Please try again.' });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(502).json({ error: 'Something went wrong. Please try again.' });
  }
};
