import crypto from 'node:crypto';

const SITE_URL = 'https://meridian-finance-client-experience-nine.vercel.app';
const REDIRECT_URI = `${SITE_URL}/api/auth/google/callback`;
const SCOPES = ['openid', 'email', 'https://www.googleapis.com/auth/gmail.send'];

function sign(value, secret) {
  return crypto.createHmac('sha256', secret).update(value).digest('base64url');
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' });
  const { setupKey } = req.body || {};
  const provided = Buffer.from(String(setupKey || ''));
  const expectedKey = Buffer.from(String(process.env.OAUTH_SETUP_KEY || ''));
  if (!expectedKey.length || provided.length !== expectedKey.length || !crypto.timingSafeEqual(provided, expectedKey)) {
    return res.status(403).json({ error: 'Clé de configuration incorrecte.' });
  }
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, OAUTH_STATE_SECRET } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !OAUTH_STATE_SECRET) {
    return res.status(503).json({ error: 'Variables Google OAuth manquantes dans Vercel.' });
  }
  const payload = Buffer.from(JSON.stringify({ t: Date.now(), n: crypto.randomBytes(24).toString('hex') })).toString('base64url');
  const state = `${payload}.${sign(payload, OAUTH_STATE_SECRET)}`;
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: SCOPES.join(' '),
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
    state
  }).toString();
  return res.status(200).json({ url: url.toString() });
}
