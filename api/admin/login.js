import {setCors,makeSession,setSession,jsonError} from '../_admin.js';
import crypto from 'node:crypto';
export default async function handler(req,res){
  setCors(req,res);
  if(req.method!=='POST') return jsonError(res,405,'Méthode non autorisée.');
  const {ADMIN_PASSWORD,ADMIN_SESSION_SECRET}=process.env;
  if(!ADMIN_PASSWORD||!ADMIN_SESSION_SECRET) return jsonError(res,503,'Configurez ADMIN_PASSWORD et ADMIN_SESSION_SECRET dans Vercel.');
  const supplied=String(req.body?.password||'');
  const a=Buffer.from(supplied),b=Buffer.from(ADMIN_PASSWORD);
  if(a.length!==b.length||!crypto.timingSafeEqual(a,b)) return jsonError(res,401,'Mot de passe incorrect.');
  setSession(res,makeSession());
  return res.status(200).json({ok:true});
}
