import {setCors,isAdmin,supabase,jsonError} from '../_admin.js';
export default async function handler(req,res){
 setCors(req,res);if(req.method!=='GET')return jsonError(res,405,'Méthode non autorisée.');if(!isAdmin(req))return jsonError(res,401,'Connexion administrateur requise.');
 try{const {url,key,headers}=supabase();const r=await fetch(`${url}/rest/v1/contact_requests?select=id,ref,name,email,topic,message,consent,status,email_status,created_at&order=created_at.desc&limit=500`,{headers:{...headers,Prefer:'count=exact'}});const body=await r.text();if(!r.ok){console.error('Admin list failed',r.status,body.slice(0,300));return jsonError(res,502,'Impossible de charger les demandes.');}return res.status(200).json({ok:true,requests:JSON.parse(body)});}catch(e){console.error(e);return jsonError(res,500,'Erreur de chargement.');}
}
