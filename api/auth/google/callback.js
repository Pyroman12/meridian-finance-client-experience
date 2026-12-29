import crypto from 'node:crypto';
const SITE_URL = 'https://meridian-finance-client-experience-nine.vercel.app';
const REDIRECT_URI = `${SITE_URL}/api/auth/google/callback`;
const OWNER_EMAIL = 'meridian.financecontacte@gmail.com';
function page(title, body, status = 200) { return { status, html: `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>${title}</title><style>body{font:16px system-ui;background:#f3f5f8;color:#15233b;margin:0;padding:32px}.card{max-width:720px;margin:6vh auto;background:white;padding:32px;border-radius:16px;box-shadow:0 8px 30px #10204018}h1{font-size:25px}p{line-height:1.6}.token{display:block;width:100%;box-sizing:border-box;padding:14px;border:1px solid #ccd3df;border-radius:8px;overflow-wrap:anywhere}button{padding:12px 18px;background:#b89454;color:#101d32;border:0;border-radius:8px;font-weight:700;margin-top:12px}small{color:#5b6677}</style><main class="card"><h1>${title}</h1>${body}</main></html>` }; }
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0'); res.setHeader('Referrer-Policy', 'no-referrer'); res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'GET') return res.status(405).send('Méthode non autorisée.');
  const { code, state, error } = req.query || {};
  if (error) { const p=page('Autorisation annulée','<p>Google n’a pas accordé l’autorisation. Vous pouvez fermer cette page.</p>',400); return res.status(p.status).setHeader('Content-Type','text/html; charset=utf-8').send(p.html); }
  const parts=String(state||'').split('.'), secret=process.env.OAUTH_STATE_SECRET;
  if (!code || parts.length!==2 || !secret) return res.status(400).send('Requête OAuth invalide.');
  const expected=crypto.createHmac('sha256',secret).update(parts[0]).digest(); let supplied;
  try { supplied=Buffer.from(parts[1],'base64url'); } catch { return res.status(400).send('État OAuth invalide.'); }
  if (expected.length!==supplied.length || !crypto.timingSafeEqual(expected,supplied)) return res.status(400).send('Vérification de sécurité échouée.');
  let payload; try { payload=JSON.parse(Buffer.from(parts[0],'base64url').toString('utf8')); } catch { return res.status(400).send('État OAuth invalide.'); }
  if (!payload.t || Date.now()-payload.t>600000 || Date.now()<payload.t) return res.status(400).send('Cette autorisation a expiré. Recommencez la configuration.');
  try {
    const tokenResponse=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code:String(code),client_id:process.env.GOOGLE_CLIENT_ID,client_secret:process.env.GOOGLE_CLIENT_SECRET,redirect_uri:REDIRECT_URI,grant_type:'authorization_code'})});
    const tokens=await tokenResponse.json(); if(!tokenResponse.ok||!tokens.access_token) throw new Error('Google n’a pas retourné de jeton valide.');
    const profileResponse=await fetch('https://www.googleapis.com/oauth2/v2/userinfo',{headers:{Authorization:`Bearer ${tokens.access_token}`}}); const profile=await profileResponse.json();
    if(!profileResponse.ok||String(profile.email||'').toLowerCase()!==OWNER_EMAIL||!profile.verified_email) throw new Error(`Connectez le compte ${OWNER_EMAIL} et recommencez.`);
    if(!tokens.refresh_token) throw new Error('Aucun jeton d’actualisation reçu. Relancez la configuration avec le consentement Google.');
    const safe=String(tokens.refresh_token).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    const body=`<p>Le compte <b>${OWNER_EMAIL}</b> a été autorisé pour l’envoi d’emails uniquement. Copiez ce jeton et ajoutez-le dans Vercel comme variable <code>GOOGLE_REFRESH_TOKEN</code>.</p><textarea class="token" id="tok" rows="4" readonly>${safe}</textarea><button onclick="navigator.clipboard.writeText(document.getElementById('tok').value).then(()=>this.textContent='Copié')">Copier le jeton</button><p><b>Important :</b> ce jeton est un secret. Ne le partagez pas, ne le mettez pas dans GitHub et ne l’envoyez à personne. Fermez cette page après l’avoir copié.</p><small>Le projet Google étant en mode Test, Google indique que l’autorisation et le jeton peuvent expirer après 7 jours pour ce type de portée. Ce branchement est adapté aux essais, pas encore à un fonctionnement permanent.</small>`;
    const p=page('Gmail est autorisé',body); return res.status(p.status).setHeader('Content-Type','text/html; charset=utf-8').send(p.html);
  } catch(err) { const msg=String(err.message||'Erreur OAuth').replace(/[<>]/g,''); const p=page('Configuration non terminée',`<p>${msg}</p><p>Revenez à la page de configuration et recommencez.</p>`,400); return res.status(p.status).setHeader('Content-Type','text/html; charset=utf-8').send(p.html); }
}
