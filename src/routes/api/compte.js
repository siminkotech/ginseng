import {json,limite,base} from '../_lib.js';
import {hasard,empreinte,deriver,compte,session} from '../_compte.js';
export async function onRequestPost({request,env}){
 if(!env.DB||!(env.ADMIN_TOKEN?.length>=20))return json({erreur:'configuration'},503);
 await base(env);
 let b;try{b=await request.json()}catch{return json({erreur:'format'},400)}
 const sql=(s,...v)=>env.DB.prepare(s).bind(...v),mdp=String(b?.mdp??'');
 if(b.action==='deconnexion'){await sql('DELETE FROM sessions WHERE h=?',await empreinte((request.headers.get('authorization')||'').slice(7))).run();return json({ok:true})}
 if(!await limite(env,request,'compte',8))return json({erreur:'trop de demandes, attendez 10 minutes'},429);
 const c=await compte(env);
 if(b.action==='connexion'){
  if(!c||await deriver(mdp,c.sel,env)!==c.hash)return json({erreur:'accès refusé'},401);
  await sql('DELETE FROM hits WHERE k=?','compte:'+(request.headers.get('cf-connecting-ip')||'?')).run();
  const jeton=hasard();
  await env.DB.batch([sql('DELETE FROM sessions WHERE expire<?',Date.now()),sql('INSERT INTO sessions VALUES(?,?)',await empreinte(jeton),Date.now()+8*36e5)]);
  return json({jeton,changer:!!c.temporaire});
 }
 // Créer ou réinitialiser exige la clé secrète ; changer exige la session et l'ancien mot de passe
 if(b.action==='creer'){if(b.cle!==env.ADMIN_TOKEN)return json({erreur:'clé secrète incorrecte'},401)}
 else if(b.action!=='changer'||!c||!await session(request,env)||await deriver(String(b.ancien??''),c.sel,env)!==c.hash)return json({erreur:'mot de passe actuel incorrect'},401);
 if(mdp.length<10||mdp.length>200)return json({erreur:'10 caractères au minimum'},400);
 if(b.action==='changer'&&mdp===String(b.ancien))return json({erreur:'choisissez un mot de passe différent'},400);
 const sel=hasard();
 await env.DB.batch([sql("INSERT INTO reglages VALUES('proprio',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v",JSON.stringify({sel,hash:await deriver(mdp,sel,env),temporaire:b.action==='creer'})),sql('DELETE FROM sessions'),sql("INSERT INTO journal(action) VALUES('mot de passe propriétaire enregistré')")]);
 return json({ok:true});
}
