import {setCors,clearSession} from '../_admin.js';
export default async function handler(req,res){setCors(req,res);if(req.method!=='POST')return res.status(405).json({error:'Méthode non autorisée.'});clearSession(res);return res.status(200).json({ok:true});}
