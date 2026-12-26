import crypto from 'node:crypto';

const cookieName = 'mf_admin_session';
const b64 = v => Buffer.from(v).toString('base64url');
const sign = value => crypto.createHmac('sha256', process.env.ADMIN_SESSION_SECRET || '').update(value).digest('base64url');

export function setCors(req,res){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Vary','Cookie');
  res.setHeader('X-Content-Type-Options','nosniff');
}
export function makeSession(){
  const payload=b64(JSON.stringify({role:'admin',exp:Date.now()+8*60*60*1000}));
  return `${payload}.${sign(payload)}`;
}
export function setSession(res,token){
  res.setHeader('Set-Cookie',`${cookieName}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=28800`);
}
export function clearSession(res){res.setHeader('Set-Cookie',`${cookieName}=; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=0`);}
export function isAdmin(req){
  if(!process.env.ADMIN_SESSION_SECRET) return false;
  const raw=req.headers.cookie||'';
  const token=raw.split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1);
  if(!token) return false;
  const [payload,signature]=token.split('.');
  if(!payload||!signature) return false;
  const expected=sign(payload);
  const a=Buffer.from(signature),b=Buffer.from(expected);
  if(a.length!==b.length||!crypto.timingSafeEqual(a,b)) return false;
  try{const data=JSON.parse(Buffer.from(payload,'base64url').toString());return data.role==='admin'&&data.exp>Date.now();}catch{return false;}
}
export function supabase(){
  const url=process.env.SUPABASE_URL?.replace(/\/$/,'');
  const key=process.env.SUPABASE_SECRET_KEY;
  if(!url||!key) throw new Error('Configuration Supabase manquante');
  return {url,key,headers:{apikey:key,Authorization:`Bearer ${key}`,'Content-Type':'application/json'}};
}
export function jsonError(res,status,error){return res.status(status).json({ok:false,error});}
