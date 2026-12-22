import {json,limite} from '../_lib.js';
export async function onRequestPost({request,env}){
 if(!env.DB||!await limite(env,request,'news',5))return json({erreur:'indisponible'},429);
 let b;try{b=await request.json()}catch{return json({},400)}
 const m=String(b?.email||'').trim().toLowerCase();
 if(b?.accord!==true||m.length>120||!/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(m))return json({erreur:'champs'},400);
 await env.DB.prepare('INSERT OR IGNORE INTO abonnes(email) VALUES(?)').bind(m).run();return json({ok:true},201);
}
