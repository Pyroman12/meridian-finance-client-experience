const OWNER_EMAIL = 'meridian.financecontacte@gmail.com';
function base64Url(input) { return Buffer.from(input,'utf8').toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,''); }
const clean = v => String(v).replace(/[\r\n]/g,' ').replace(/[<>]/g,'').trim();

async function updateEmailStatus(url, key, ref, status) {
  const endpoint = `${url.replace(/\/$/,'')}/rest/v1/contact_requests?ref=eq.${encodeURIComponent(ref)}`;
  return fetch(endpoint, {
    method: 'PATCH',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ email_status: status })
  });
}

export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST') return res.status(405).json({error:'Méthode non autorisée.'});
  const {name,email,topic,message,ref,consent}=req.body||{};
  if(!consent||!name||!email||!topic||!message||!ref) return res.status(400).json({error:'Champs requis manquants.'});
  if(String(name).length>80||String(email).length>120||String(message).length>2000||String(topic).length>100||String(ref).length>40) return res.status(400).json({error:'Longueur de champ invalide.'});
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({error:'Adresse email invalide.'});

  const {SUPABASE_URL,SUPABASE_SECRET_KEY,GOOGLE_CLIENT_ID,GOOGLE_CLIENT_SECRET,GOOGLE_REFRESH_TOKEN}=process.env;
  if(!SUPABASE_URL||!SUPABASE_SECRET_KEY) return res.status(503).json({error:'La base de données n’est pas encore configurée dans Vercel.'});
  const supabaseUrl=SUPABASE_URL.replace(/\/$/,'');

  try {
    // Save centrally first: a Gmail issue must never erase a submitted request.
    const dbResponse=await fetch(`${supabaseUrl}/rest/v1/contact_requests`,{
      method:'POST',
      headers:{apikey:SUPABASE_SECRET_KEY,Authorization:`Bearer ${SUPABASE_SECRET_KEY}`,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify({ref:clean(ref),name:clean(name),email:clean(email),topic:clean(topic),message:String(message).replace(/[<>]/g,''),consent:true,status:'nouveau',email_status:'en_attente'})
    });
    if(!dbResponse.ok){
      const detail=await dbResponse.text().catch(()=> '');
      console.error('Supabase insert failed:',dbResponse.status,detail.slice(0,500));
      return res.status(502).json({error:'La demande n’a pas pu être enregistrée. Vérifiez la configuration de la base de données.'});
    }

    if(!GOOGLE_CLIENT_ID||!GOOGLE_CLIENT_SECRET||!GOOGLE_REFRESH_TOKEN){
      return res.status(200).json({ok:true,stored:true,emailSent:false,ref,message:'Demande enregistrée. L’envoi email est momentanément indisponible.'});
    }

    try {
      const tr=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:GOOGLE_CLIENT_ID,client_secret:GOOGLE_CLIENT_SECRET,refresh_token:GOOGLE_REFRESH_TOKEN,grant_type:'refresh_token'})});
      const td=await tr.json();
      if(!tr.ok||!td.access_token){
        await updateEmailStatus(supabaseUrl,SUPABASE_SECRET_KEY,ref,'erreur').catch(()=>{});
        return res.status(200).json({ok:true,stored:true,emailSent:false,ref,message:'Demande enregistrée, mais Gmail doit être reconnecté.'});
      }
      const subject=`[MERIDIAN DEMO] ${clean(topic)} — ${clean(ref)}`;
      const text=`DEMANDE DE DÉMONSTRATION\nRéférence : ${clean(ref)}\nNom : ${clean(name)}\nEmail : ${clean(email)}\nSujet : ${clean(topic)}\n\nMessage :\n${String(message).replace(/[<>]/g,'')}\n\nPrototype fictif. Ne pas traiter comme demande de financement réelle.`;
      const mime=[`To: ${OWNER_EMAIL}`,`From: MERIDIAN FINANCE Demo <${OWNER_EMAIL}>`,`Reply-To: ${clean(email)}`,`Subject: ${subject}`,'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',Buffer.from(text,'utf8').toString('base64').replace(/(.{76})/g,'$1\r\n')].join('\r\n');
      const sr=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:`Bearer ${td.access_token}`,'Content-Type':'application/json'},body:JSON.stringify({raw:base64Url(mime)})});
      if(!sr.ok){
        await updateEmailStatus(supabaseUrl,SUPABASE_SECRET_KEY,ref,'erreur').catch(()=>{});
        return res.status(200).json({ok:true,stored:true,emailSent:false,ref,message:'Demande enregistrée, mais Gmail n’a pas accepté l’envoi.'});
      }
      const update=await updateEmailStatus(supabaseUrl,SUPABASE_SECRET_KEY,ref,'envoye');
      if(!update.ok) console.error('Supabase email status update failed:',update.status);
      return res.status(200).json({ok:true,stored:true,emailSent:true,ref});
    } catch(emailError) {
      console.error('Gmail send failed:',emailError);
      await updateEmailStatus(supabaseUrl,SUPABASE_SECRET_KEY,ref,'erreur').catch(()=>{});
      return res.status(200).json({ok:true,stored:true,emailSent:false,ref,message:'Demande enregistrée, mais l’envoi email a échoué.'});
    }
  } catch(error) {
    console.error('Contact processing failed:',error);
    return res.status(502).json({error:'Une erreur est survenue pendant l’enregistrement de la demande.'});
  }
}
