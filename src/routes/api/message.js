import {json,limite} from '../_lib.js';
export async function onRequestPost({request,env}){
 if(!env.DB)return json({erreur:'base absente'},503);
 if(!await limite(env,request,'message',5))return json({erreur:'trop de demandes'},429);
 let b;try{b=await request.json()}catch{return json({erreur:'format'},400)}
 const t=(v,n)=>String(v??'').trim().slice(0,n),nom=t(b?.nom,80),tel=t(b?.tel,30).replace(/\D/g,''),texte=t(b?.texte,1000);
 if(!nom||tel.length<8||!texte)return json({erreur:'champs'},400);
 await env.DB.prepare('INSERT INTO messages(id,nom,tel,texte) VALUES(?,?,?,?)').bind(crypto.randomUUID(),nom,tel,texte).run();
 return json({ok:true},201);
}
