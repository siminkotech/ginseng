import {json,limite,reglages,fusion,avecVariantes,codeValide} from '../_lib.js';
import {vitrine} from '../_demandes.js';
const txt=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
export async function onRequestPost({request,env}){
 if(!env.DB)return json({erreur:'base absente'},503);
 if(!await limite(env,request,'cmd',5))return json({erreur:'trop de demandes'},429);
 let b;try{b=await request.json()}catch{return json({erreur:'format'},400)}
 const ref=txt(b?.ref,30),nom=txt(b?.nom,80),tel=txt(b?.tel,30).replace(/\D/g,'');
 if(!/^GIN-[A-Z0-9-]+$/.test(ref)||!nom||tel.length<8||!Array.isArray(b.lignes)||!b.lignes.length||b.lignes.length>50)return json({erreur:'champs'},400);
 const R=await reglages(env),DATA=avecVariantes(fusion(R)),lignes=[];let total=0;
 const V=b.lignes.some(l=>l?.demande||b.demande===true)?await vitrine(env,new URL(request.url).origin):null;
 for(const l of b.lignes){
  if(V&&(l?.demande||b.demande===true)){const n=Number(l?.q),a=DATA.find(x=>x.id===l?.id&&x.dispo&&x.prix>0);
   // Un prix fixé dans l'administration fait foi
   if(a&&Number.isInteger(n)&&n>0&&n<100){lignes.push({id:a.id,nom:a.nom,q:n,prix:a.prix});total+=a.prix*n;continue}
   const v=V.get(l?.id);if(!v||!Number.isInteger(n)||n<1||n>99)return json({erreur:'article'},400);lignes.push({id:v.id,nom:v.nom,q:n,prix:0,demande:true});continue}
  const p=DATA.find(x=>x.nom===l?.nom),q=Number(l?.q);
  if(!p||!p.dispo||!Number.isInteger(q)||q<1||q>99)return json({erreur:'article'},400);
  lignes.push({id:p.id,nom:p.nom,q,prix:p.prix});total+=p.prix*q;
 }
 const z=R.contenu.livraisons.find(z=>z.zone===txt(b.ville,80)),frais=z&&!(z.gratuit&&total>=z.gratuit)?z.frais:0;
 const c=codeValide(R,b.code);if(c){const avant=total;total=Math.round(total*(100-c.pct)/100);lignes[0].code=c.code;lignes[0].remise=avant-total}
 if(frais&&lignes.some(l=>!l.demande)){total+=frais;lignes[0].frais=frais}
 try{await env.DB.prepare('INSERT INTO commandes(ref,nom,tel,ville,lignes,total,adresse,note,campagne) VALUES(?,?,?,?,?,?,?,?,?)').bind(ref,nom,tel,txt(b.ville,80),JSON.stringify(lignes),total,txt(b.adresse,200),txt(b.note,500),R.contenu.campagnes.some(x=>x.id===b.campagne)?b.campagne:'').run()}
 catch{return json({erreur:'référence existante'},409)}
 return json({ref,total},201);
}
export async function onRequestGet({request,env}){
 if(!env.DB)return json({erreur:'base absente'},503);
 if(!await limite(env,request,'suivi',20))return json({erreur:'trop de demandes'},429);
 const u=new URL(request.url);
 const r=await env.DB.prepare('SELECT ref,cree,statut,total FROM commandes WHERE ref=? AND tel=?').bind(u.searchParams.get('ref')||'',(u.searchParams.get('tel')||'').replace(/\D/g,'')).first();
 return r?json(r):json({erreur:'introuvable'},404);
}
