const OWNER_EMAIL = 'meridian.financecontacte@gmail.com';
function base64Url(input) { return Buffer.from(input,'utf8').toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,''); }
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST') return res.status(405).json({error:'Méthode non autorisée.'});
  const {name,email,topic,message,ref,consent}=req.body||{};
  if(!consent||!name||!email||!topic||!message||!ref) return res.status(400).json({error:'Champs requis manquants.'});
  if(String(name).length>80||String(email).length>120||String(message).length>2000||String(topic).length>100||String(ref).length>40) return res.status(400).json({error:'Longueur de champ invalide.'});
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({error:'Adresse email invalide.'});
  const {GOOGLE_CLIENT_ID,GOOGLE_CLIENT_SECRET,GOOGLE_REFRESH_TOKEN}=process.env;
  if(!GOOGLE_CLIENT_ID||!GOOGLE_CLIENT_SECRET||!GOOGLE_REFRESH_TOKEN) return res.status(503).json({error:'Gmail n’est pas encore connecté. Terminez la configuration Gmail dans Vercel.'});
  const clean=v=>String(v).replace(/[\r\n]/g,' ').replace(/[<>]/g,'').trim();
  try {
    const tr=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:GOOGLE_CLIENT_ID,client_secret:GOOGLE_CLIENT_SECRET,refresh_token:GOOGLE_REFRESH_TOKEN,grant_type:'refresh_token'})});
    const td=await tr.json(); if(!tr.ok||!td.access_token) return res.status(502).json({error:'Gmail ne peut pas renouveler son autorisation. Reconnectez le compte Google.'});
    const subject=`[MERIDIAN DEMO] ${clean(topic)} — ${clean(ref)}`;
    const text=`DEMANDE DE DÉMONSTRATION\nRéférence : ${clean(ref)}\nNom : ${clean(name)}\nEmail : ${clean(email)}\nSujet : ${clean(topic)}\n\nMessage :\n${String(message).replace(/[<>]/g,'')}\n\nPrototype fictif. Ne pas traiter comme demande de financement réelle.`;
    const mime=[`To: ${OWNER_EMAIL}`,`From: MERIDIAN FINANCE Demo <${OWNER_EMAIL}>`,`Reply-To: ${clean(email)}`,`Subject: ${subject}`,'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',Buffer.from(text,'utf8').toString('base64').replace(/(.{76})/g,'$1\r\n')].join('\r\n');
    const sr=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:`Bearer ${td.access_token}`,'Content-Type':'application/json'},body:JSON.stringify({raw:base64Url(mime)})});
    if(!sr.ok) return res.status(502).json({error:'Gmail a refusé l’envoi. Vérifiez la connexion Gmail.'});
    return res.status(200).json({ok:true,ref});
  } catch { return res.status(502).json({error:'Erreur lors de la transmission par Gmail.'}); }
}
