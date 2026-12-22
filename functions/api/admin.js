import {json,limite,base,reglages,fusion} from '../_lib.js';
import DATA from '../_data.js';
const STATUTS=['nouvelle','confirmée','expédiée','livrée','annulée'],PRIS=['confirmée','expédiée','livrée'];
const imageValide=(type,data)=>/^image\/(webp|jpeg|png)$/.test(type)&&typeof data==='string'&&data.length<=700000&&/^[A-Za-z0-9+/=]+$/.test(data);
function propre(r){
 const t=v=>String(v??'').replace(/[<>]/g,'').trim().slice(0,600),n=v=>Number.isInteger(v)&&v>0&&v<1e9?v:0,o={produits:{},vendeur:{}};
 for(const p of DATA){const x=r?.produits?.[p.id]||{};o.produits[p.id]={prix:n(x.prix),promo:n(x.promo),fin:/^\d{4}-\d\d-\d\d$/.test(x.fin)?x.fin:'',dispo:x.dispo!==false,description:t(x.description),composition:t(x.composition),preparation:t(x.preparation)}}
 for(const k of ['nom','forme','rccm','nif','email','responsable'])o.vendeur[k]=t(r?.vendeur?.[k]);
 return o;
}
function contenu(c){
 const t=(v,n=600)=>String(v??'').replace(/[<>]/g,'').trim().slice(0,n),l=v=>Array.isArray(v)?v.slice(0,100):[],photo=v=>/^img\/[a-z0-9-]+$/.test(v)?v:'';
 return{produits:l(c?.produits).map(p=>({id:t(p.id,40).replace(/[^a-z0-9-]/g,''),nom:t(p.nom,80),categorie:t(p.categorie,40),description:t(p.description),composition:t(p.composition),prix:Number.isInteger(p.prix)&&p.prix>0?p.prix:0,photo:photo(p.photo)})).filter(p=>p.id&&p.nom&&p.prix&&!DATA.some(d=>d.id===p.id||d.nom===p.nom)),
  articles:l(c?.articles).map(a=>({titre:t(a.titre,120),texte:t(a.texte,4000),photo:photo(a.photo)})).filter(a=>a.titre),
  faq:l(c?.faq).map(q=>({q:t(q.q,200),r:t(q.r,1500)})).filter(q=>q.q&&q.r),
  codes:l(c?.codes).map(x=>({code:t(x.code,20).toUpperCase(),pct:Number(x.pct),fin:t(x.fin,10)})).filter(x=>x.code&&x.pct>0&&x.pct<=90)};
}
async function acces(request,env){
 if(!env.DB||!env.ADMIN_TOKEN||env.ADMIN_TOKEN.length<20)return json({erreur:'configuration'},503);
 const h=request.headers.get('authorization');
 if(env.GESTION_TOKEN?.length>=20&&h==='Bearer '+env.GESTION_TOKEN)return;
 if(h!=='Bearer '+env.ADMIN_TOKEN)
  return await limite(env,request,'adm',10)?json({erreur:'accès refusé'},401):json({erreur:'trop de demandes'},429);
}
export async function onRequestGet({request,env}){
 const non=await acces(request,env);if(non)return non;
 await base(env);
 const all=async s=>(await env.DB.prepare(s).all()).results;
 if(new URL(request.url).searchParams.has('sauvegarde')){
  if(request.headers.get('authorization')!=='Bearer '+env.ADMIN_TOKEN)return json({erreur:'réservé au propriétaire'},403);
  return json({date:new Date().toISOString(),commandes:await all('SELECT * FROM commandes'),stock:await all('SELECT * FROM stock'),journal:await all('SELECT * FROM journal'),reglages:await reglages(env),abonnes:await all('SELECT * FROM abonnes'),images:await all('SELECT * FROM images')});
 }
 const R=await reglages(env);
 return json({reglages:R,produits:fusion(R),abonnes:await all('SELECT * FROM abonnes'),statuts:STATUTS,commandes:await all('SELECT * FROM commandes ORDER BY cree DESC LIMIT 200'),stock:await all('SELECT * FROM stock'),journal:await all('SELECT * FROM journal ORDER BY rowid DESC LIMIT 30')});
}
export async function onRequestPost({request,env}){
 const non=await acces(request,env);if(non)return non;
 await base(env);
 let b;try{b=await request.json()}catch{return json({erreur:'format'},400)}
 const sql=(s,...v)=>env.DB.prepare(s).bind(...v),log=a=>sql('INSERT INTO journal(action) VALUES(?)',a);

 if(b.action==='reglages'||b.action==='restaurer'){
  if(request.headers.get('authorization')!=='Bearer '+env.ADMIN_TOKEN)return json({erreur:'réservé au propriétaire'},403);
  const garder=r=>sql('INSERT INTO reglages VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v','site',JSON.stringify(propre(r)));
  if(b.action==='reglages'){await env.DB.batch([garder(b.reglages),log('réglages modifiés')]);return json({ok:true})}
  const d=b.donnees,T={commandes:['ref','cree','nom','tel','ville','lignes','total','statut','note'],stock:['id','qte','seuil'],journal:['t','action']};
  if(!d||!Object.keys(T).every(t=>Array.isArray(d[t])&&d[t].length<=5000))return json({erreur:'sauvegarde invalide'},400);
  const ops=[];for(const [t,c] of Object.entries(T)){ops.push(sql('DELETE FROM '+t));for(const l of d[t])ops.push(sql(`INSERT INTO ${t}(${c}) VALUES(${c.map(()=>'?')})`,...c.map(k=>l[k]??null)))}
  // Les anciennes sauvegardes n'ont ni abonnés ni photos : on garde alors ceux de la base
  if(Array.isArray(d.abonnes)){ops.push(sql('DELETE FROM abonnes'));for(const a of d.abonnes)ops.push(sql('INSERT OR IGNORE INTO abonnes(email,cree) VALUES(?,?)',String(a?.email??''),a?.cree??null))}
  if(Array.isArray(d.images))for(const i of d.images){
   if(!/^[a-z0-9-]+$/.test(i?.id)||!imageValide(i.type,i.data))return json({erreur:'sauvegarde invalide'},400);
   ops.push(sql('INSERT OR REPLACE INTO images VALUES(?,?,?)',i.id,i.type,i.data));
  }
  try{await env.DB.batch([...ops,garder(d.reglages),sql('INSERT INTO reglages VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v','contenu',JSON.stringify(contenu(d.reglages?.contenu))),log('sauvegarde restaurée')])}catch{return json({erreur:'sauvegarde refusée'},400)}
  return json({ok:true});
 }
 if(['contenu','image','desabonner'].includes(b.action)){
  if(request.headers.get('authorization')!=='Bearer '+env.ADMIN_TOKEN)return json({erreur:'réservé au propriétaire'},403);
  if(b.action==='image'){
   if(!imageValide(b.type,b.data))return json({erreur:'image trop lourde ou invalide'},400);
   const id=crypto.randomUUID();await sql('INSERT INTO images VALUES(?,?,?)',id,b.type,b.data).run();return json({photo:'img/'+id});
  }
  if(b.action==='desabonner')await sql('DELETE FROM abonnes WHERE email=?',String(b.email)).run();
  else await env.DB.batch([sql('INSERT INTO reglages VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v','contenu',JSON.stringify(contenu(b.contenu))),log('contenu modifié')]);
  return json({ok:true});
 }
 if(b.action==='stock'){
  if(!fusion(await reglages(env)).some(p=>p.id===b.id)||!Number.isInteger(b.qte)||b.qte<0)return json({erreur:'valeur'},400);
  await env.DB.batch([sql('INSERT INTO stock(id,qte) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET qte=excluded.qte',b.id,b.qte),log(`stock ${b.id} = ${b.qte}`)]);
  return json({ok:true});
 }
 if(b.action==='statut'&&STATUTS.includes(b.statut)){
  const c=await sql('SELECT * FROM commandes WHERE ref=?',b.ref||'').first();
  if(!c)return json({erreur:'introuvable'},404);
  const sens=PRIS.includes(c.statut)===PRIS.includes(b.statut)?0:PRIS.includes(b.statut)?-1:1;
  const ops=sens?JSON.parse(c.lignes).map(l=>sql('UPDATE stock SET qte=qte+? WHERE id=?',sens*l.q,l.id)):[];
  try{await env.DB.batch([...ops,sql('UPDATE commandes SET statut=? WHERE ref=?',b.statut,c.ref),log(`${c.ref} : ${b.statut}`)])}
  catch{return json({erreur:'stock insuffisant'},409)}
  return json({ok:true});
 }
 return json({erreur:'action'},400);
}
