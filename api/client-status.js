// Public demo-only dossier lookup. Returns tracking metadata only, never the message body.
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST') return res.status(405).json({error:'Méthode non autorisée.'});
  const ref=String(req.body?.ref||'').trim().toUpperCase();
  const email=String(req.body?.email||'').trim().toLowerCase();
  if(!/^MF-\d{4}-[A-Z0-9]{6}$/.test(ref)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({error:'Référence ou email invalide.'});
  const {SUPABASE_URL,SUPABASE_SECRET_KEY}=process.env;
  if(!SUPABASE_URL||!SUPABASE_SECRET_KEY) return res.status(503).json({error:'Service de suivi indisponible.'});
  try{
    const url=SUPABASE_URL.replace(/\/$/,'');
    const q=`${url}/rest/v1/contact_requests?select=ref,name,email,topic,status,created_at&ref=eq.${encodeURIComponent(ref)}&email=eq.${encodeURIComponent(email)}&limit=1`;
    const r=await fetch(q,{headers:{apikey:SUPABASE_SECRET_KEY,Authorization:`Bearer ${SUPABASE_SECRET_KEY}`}});
    if(!r.ok) return res.status(502).json({error:'Impossible de consulter le dossier.'});
    const rows=await r.json();
    if(!rows.length) return res.status(404).json({error:'Aucun dossier ne correspond à cette référence et à cette adresse email.'});
    const d=rows[0];
    const stages=[{id:'recu',label:'Demande reçue',done:true},{id:'analyse',label:'Analyse par le service client',done:['en_cours','traite','refuse'].includes(d.status)},{id:'retour',label:'Retour du service client',done:['traite','refuse'].includes(d.status)},{id:'cloture',label:'Dossier clôturé',done:['traite','refuse'].includes(d.status)}];
    return res.status(200).json({ok:true,dossier:{ref:d.ref,name:d.name,topic:d.topic,status:d.status||'nouveau',created_at:d.created_at,stages}});
  }catch(e){console.error('Client status lookup failed',e);return res.status(500).json({error:'Erreur lors de la consultation.'});}
}
