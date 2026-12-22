import {json,limite,reglages,jour} from '../_lib.js';
// Compte les arrivées depuis un lien de campagne, sans donnée personnelle enregistrée avec la visite
export async function onRequestPost({request,env}){
 if(!env.DB)return json({erreur:'base absente'},503);
 if(!await limite(env,request,'visite',20))return json({erreur:'trop de demandes'},429);
 let b;try{b=await request.json()}catch{return json({erreur:'format'},400)}
 if(!(await reglages(env)).contenu.campagnes.some(x=>x.id===b?.c))return json({erreur:'campagne'},404);
 await env.DB.prepare('INSERT INTO visites VALUES(?,?,1) ON CONFLICT(c,jour) DO UPDATE SET n=n+1').bind(b.c,jour()).run();
 return json({ok:true});
}
