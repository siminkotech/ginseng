import {json,limite,base,reglages,fusion,avecVariantes} from '../_lib.js';
import DATA from '../_data.js';
import {compte,session,jetonDe} from '../_compte.js';
const STATUTS=['nouvelle','en attente de confirmation','confirmée','en préparation','expédiée','livrée','annulée'],PRIS=['confirmée','en préparation','expédiée','livrée'];
const imageValide=(type,data)=>/^image\/(webp|jpeg|png)$/.test(type)&&typeof data==='string'&&data.length<=700000&&/^[A-Za-z0-9+/=]+$/.test(data);
function propre(r){
 const t=v=>String(v??'').replace(/[<>]/g,'').trim().slice(0,600),n=v=>Number.isInteger(v)&&v>0&&v<1e9?v:0,o={produits:{},vendeur:{}};
 for(const p of DATA){const x=r?.produits?.[p.id]||{};o.produits[p.id]={prix:n(x.prix),promo:n(x.promo),fin:/^\d{4}-\d\d-\d\d$/.test(x.fin)?x.fin:'',dispo:x.dispo!==false,description:t(x.description),composition:t(x.composition),preparation:t(x.preparation)}}
 for(const k of ['nom','forme','rccm','nif','email','responsable'])o.vendeur[k]=t(r?.vendeur?.[k]);
 return o;
}
function contenu(c){
 const t=(v,n=600)=>String(v??'').replace(/[<>]/g,'').trim().slice(0,n),l=v=>Array.isArray(v)?v.slice(0,100):[],photo=v=>/^img\/[a-z0-9-]+$/.test(v)?v:'';
 const chemin=v=>/^(img\/[a-z0-9-]+|assets\/galerie\/[a-z0-9-]+\.webp)$/.test(v),ids=[...DATA,...l(c?.produits)].map(p=>p.id);
 const cats=v=>[...new Set(l(v).map(x=>t(x,40)).filter(Boolean))];
 const options=Object.fromEntries(ids.filter(id=>c?.options?.[id]).map(id=>{const o=c.options[id];return[id,{actif:o.actif!==false,vedette:!!o.vedette,categorie:t(o.categorie,40),promo:Number.isInteger(o.promo)&&o.promo>0?o.promo:0,fin:/^\d{4}-\d\d-\d\d$/.test(o.fin)?o.fin:'',variantes:l(o.variantes).slice(0,12).map(v=>({nom:t(v.nom,40),prix:v.prix})).filter((v,i,a)=>v.nom&&Number.isInteger(v.prix)&&v.prix>0&&a.findIndex(w=>w.nom.toLowerCase()===v.nom.toLowerCase())===i)}]}));
 const S=c?.site||{},img=v=>/^img\/[a-z0-9-]+$/.test(v)?v:'',coul=v=>/^#[0-9a-f]{6}$/i.test(v)?v:'',groupe=(o,cles,n)=>Object.fromEntries(cles.map(k=>[k,t(o?.[k],n)])),wa=String(S.whatsapp??'').replace(/\D/g,'');
 const web=v=>/^https?:\/\/\S+$/i.test(v||'')?String(v).slice(0,300):'';
 const paires=(o,ok)=>Object.fromEntries(Object.entries(o||{}).slice(0,400).map(([k,v])=>[k,String(v).slice(0,3000)]).filter(([,v])=>v&&ok(v)));
 const edits=Object.fromEntries(Object.entries(S.edits||{}).slice(0,60).map(([p,e])=>[p,{t:paires(e?.t,()=>true),i:paires(e?.i,img),l:paires(e?.l,v=>/^(https?:|mailto:|tel:)/i.test(v)||/^[\w\/#?.=&%-]+$/.test(v))}]));
 const site={edits,facebook:web(S.facebook),instagram:web(S.instagram),tiktok:web(S.tiktok),logo:img(S.logo),banniere:img(S.banniere),principale:coul(S.principale),accent:coul(S.accent),whatsapp:/^\d{8,15}$/.test(wa)?wa:'',...groupe(S,['telephone','email','adresse','pied'],200),textes:groupe(S.textes,['titre','slogan','intro','selection','rassure'],500),pages:groupe(S.pages,['a-propos','mentions-legales','cgv','confidentialite'],12000),seo:Object.fromEntries(['accueil','boutique','contact','faq','blog'].map(k=>[k,groupe(S.seo?.[k],['titre','description'],200)]))};
 const temoignages=l(c?.temoignages).map(a=>({nom:t(a.nom,60),ville:t(a.ville,60),note:[1,2,3,4,5].includes(a.note)?a.note:0,texte:t(a.texte,600),publie:a.publie===true})).filter(a=>a.nom||a.texte);
 const nb=v=>Number.isInteger(v)&&v>0&&v<1e12?v:0,campagnes=l(c?.campagnes).map(x=>({id:/^c[a-z0-9]{1,20}$/.test(x.id)?x.id:'',nom:t(x.nom,60),canal:['whatsapp','instagram','facebook','tiktok'].includes(x.canal)?x.canal:'',cible:ids.includes(x.cible)?x.cible:'',budget:nb(x.budget),couverture:nb(x.couverture),cmdWa:nb(x.cmdWa),ventesWa:nb(x.ventesWa)})).filter(x=>x.id&&x.nom&&x.canal);
 return{pages:l(c?.pages).slice(0,30).map(p=>({slug:/^[a-z0-9-]{1,40}$/.test(p.slug)?p.slug:'',titre:t(p.titre,80),texte:t(p.texte,12000),photo:photo(p.photo),menu:p.menu!==false})).filter((p,i,a)=>p.slug&&p.titre&&a.findIndex(q=>q.slug===p.slug)===i),retires:[...new Set(l(c?.retires).map(x=>t(x,40)))].filter(x=>/^p-[a-z0-9-]+$/.test(x)),campagnes,temoignages,site,options,categories:cats(c?.categories),galeries:Object.fromEntries(ids.map(id=>[id,[...new Set(l(c?.galeries?.[id]).filter(chemin))].slice(0,8)]).filter(x=>x[1].length)),produits:l(c?.produits).map(p=>({id:t(p.id,40).replace(/[^a-z0-9-]/g,''),nom:t(p.nom,80),categorie:t(p.categorie,40),description:t(p.description),composition:t(p.composition),prix:Number.isInteger(p.prix)&&p.prix>0?p.prix:0,photo:chemin(p.photo)?p.photo:''})).filter(p=>p.id&&p.nom&&!DATA.some(d=>d.id===p.id||d.nom===p.nom)),
  articles:l(c?.articles).map(a=>({titre:t(a.titre,120),texte:t(a.texte,4000),photo:photo(a.photo)})).filter(a=>a.titre),
  faq:l(c?.faq).map(q=>({q:t(q.q,200),r:t(q.r,1500)})).filter(q=>q.q&&q.r),
  livraisons:l(c?.livraisons).map(z=>({zone:t(z.zone,60),frais:Math.max(0,Math.round(Number(z.frais))||0),delai:t(z.delai,60),gratuit:Math.max(0,Math.round(Number(z.gratuit))||0)})).filter(z=>z.zone),
  codes:l(c?.codes).map(x=>({code:t(x.code,20).toUpperCase(),pct:Number(x.pct),fin:t(x.fin,10)})).filter(x=>x.code&&x.pct>0&&x.pct<=90)};
}
async function acces(request,env){
 if(!env.DB||!env.ADMIN_TOKEN||env.ADMIN_TOKEN.length<20)return json({erreur:'configuration'},503);
 await base(env);
 const j=jetonDe(request);
 // Seul le compte propriétaire ouvre l'administration, après changement du premier mot de passe
 const c=await compte(env);
 if(c&&await session(request,env))return c.temporaire?json({erreur:'changez d’abord votre mot de passe'},403):'proprio';
 return await limite(env,request,'adm',10)?json({erreur:'accès refusé'},401):json({erreur:'trop de demandes'},429);
}
export async function onRequestGet({request,env}){
 const role=await acces(request,env);if(typeof role!=='string')return role;
 await base(env);
 const all=async s=>(await env.DB.prepare(s).all()).results;
 if(new URL(request.url).searchParams.has('sauvegarde')){
  if(role!=='proprio')return json({erreur:'réservé au propriétaire'},403);
  return json({date:new Date().toISOString(),commandes:await all('SELECT * FROM commandes'),stock:await all('SELECT * FROM stock'),journal:await all('SELECT * FROM journal'),mouvements:await all('SELECT * FROM mouvements'),visites:await all('SELECT * FROM visites'),reglages:await reglages(env),messages:await all('SELECT * FROM messages'),abonnes:await all('SELECT * FROM abonnes'),images:await all('SELECT * FROM images')});
 }
 if(new URL(request.url).searchParams.has('images'))return json({images:(await all('SELECT id FROM images ORDER BY rowid DESC')).map(i=>'img/'+i.id)});
 const R=await reglages(env);
 return json({messages:await all('SELECT * FROM messages ORDER BY rowid DESC LIMIT 200'),reglages:R,produits:fusion(R),articles:avecVariantes(fusion(R)).filter(p=>p.prix>0),visites:Object.fromEntries((await all('SELECT c,SUM(n) n FROM visites GROUP BY c')).map(v=>[v.c,v.n])),mouvements:await all('SELECT * FROM mouvements ORDER BY rowid DESC LIMIT 100'),abonnes:await all('SELECT * FROM abonnes'),statuts:STATUTS,commandes:await all('SELECT * FROM commandes ORDER BY cree DESC LIMIT 5000'),stock:await all('SELECT * FROM stock'),journal:await all('SELECT * FROM journal ORDER BY rowid DESC LIMIT 30')});
}
export async function onRequestPost({request,env}){
 const role=await acces(request,env);if(typeof role!=='string')return role;
 await base(env);
 let b;try{b=await request.json()}catch{return json({erreur:'format'},400)}
 const sql=(s,...v)=>env.DB.prepare(s).bind(...v),log=a=>sql('INSERT INTO journal(action) VALUES(?)',a);

 if(b.action==='reglages'||b.action==='restaurer'){
  if(role!=='proprio')return json({erreur:'réservé au propriétaire'},403);
  const garder=r=>sql('INSERT INTO reglages VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v','site',JSON.stringify(propre(r)));
  if(b.action==='reglages'){await env.DB.batch([garder(b.reglages),log('réglages modifiés')]);return json({ok:true})}
  const d=b.donnees,T={commandes:['ref','cree','nom','tel','ville','lignes','total','statut','note','adresse','campagne'],stock:['id','qte','seuil'],journal:['t','action']};
  if(!d||!Object.keys(T).every(t=>Array.isArray(d[t])&&d[t].length<=5000))return json({erreur:'sauvegarde invalide'},400);
  const ops=[];for(const [t,c] of Object.entries(T)){ops.push(sql('DELETE FROM '+t));for(const l of d[t])ops.push(sql(`INSERT INTO ${t}(${c}) VALUES(${c.map(()=>'?')})`,...c.map(k=>l[k]??null)))}
  // Les anciennes sauvegardes n'ont ni abonnés ni photos : on garde alors ceux de la base
  if(Array.isArray(d.abonnes)){ops.push(sql('DELETE FROM abonnes'));for(const a of d.abonnes)ops.push(sql('INSERT OR IGNORE INTO abonnes(email,cree) VALUES(?,?)',String(a?.email??''),a?.cree??null))}
  if(Array.isArray(d.images))for(const i of d.images){
   if(!/^[a-z0-9-]+$/.test(i?.id)||!imageValide(i.type,i.data))return json({erreur:'sauvegarde invalide'},400);
   ops.push(sql('INSERT OR REPLACE INTO images VALUES(?,?,?)',i.id,i.type,i.data));
  }
  if(Array.isArray(d.visites)){ops.push(sql('DELETE FROM visites'));for(const v of d.visites.slice(-5000))ops.push(sql('INSERT OR REPLACE INTO visites VALUES(?,?,?)',String(v?.c??''),String(v?.jour??''),Number(v?.n)||0))}
  if(Array.isArray(d.mouvements)){ops.push(sql('DELETE FROM mouvements'));for(const m of d.mouvements.slice(-5000))ops.push(sql('INSERT INTO mouvements VALUES(?,?,?,?)',m?.t??null,m?.id??null,m?.delta??0,m?.motif??null))}
  try{await env.DB.batch([...ops,garder(d.reglages),sql('INSERT INTO reglages VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v','contenu',JSON.stringify(contenu(d.reglages?.contenu))),log('sauvegarde restaurée')])}catch{return json({erreur:'sauvegarde refusée'},400)}
  return json({ok:true});
 }
 if(['contenu','image','supprimer-image','desabonner'].includes(b.action)){
  if(role!=='proprio')return json({erreur:'réservé au propriétaire'},403);
  if(b.action==='image'){
   if(!imageValide(b.type,b.data))return json({erreur:'image trop lourde ou invalide'},400);
   const id=crypto.randomUUID();await sql('INSERT INTO images VALUES(?,?,?)',id,b.type,b.data).run();return json({photo:'img/'+id});
  }
  if(b.action==='supprimer-image'){
   const C=(await reglages(env)).contenu,photo=String(b.photo);
   if([...Object.values(C.galeries).flat(),...C.produits.map(p=>p.photo),...C.articles.map(a=>a.photo),...C.pages.map(p=>p.photo),C.site.logo,C.site.banniere,...Object.values(C.site.edits||{}).flatMap(e=>Object.values(e.i||{}))].includes(photo))return json({erreur:'image utilisée : retirez-la d’abord du produit ou de l’article'},409);
   await sql('DELETE FROM images WHERE id=?',photo.replace(/^img\//,'')).run();return json({ok:true});
  }
  if(b.action==='desabonner')await sql('DELETE FROM abonnes WHERE email=?',String(b.email)).run();
  else await env.DB.batch([sql('INSERT INTO reglages VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v','contenu',JSON.stringify(contenu(b.contenu))),log('contenu modifié')]);
  return json({ok:true});
 }
 if(b.action==='message-lu'||b.action==='message-supprimer'){
  await sql(b.action==='message-lu'?'UPDATE messages SET lu=1 WHERE id=?':'DELETE FROM messages WHERE id=?',String(b.id)).run();return json({ok:true});
 }
 if(b.action==='vente'){
  const P=avecVariantes(fusion(await reglages(env))),lignes=[];
  for(const l of Array.isArray(b.lignes)?b.lignes.slice(0,50):[]){const p=P.find(x=>x.id===l.id);if(!p||!Number.isInteger(l.q)||l.q<1||l.q>999)return json({erreur:'article'},400);lignes.push({id:p.id,nom:p.nom,q:l.q,prix:p.prix})}
  if(!lignes.length)return json({erreur:'indiquez une quantité'},400);
  const ref='GIN-V-'+Date.now().toString(36).toUpperCase(),t=v=>String(v??'').replace(/[<>]/g,'').trim().slice(0,80);
  try{await env.DB.batch([...lignes.map(l=>sql('INSERT INTO mouvements(id,delta,motif) SELECT id,?,? FROM stock WHERE id=?',-l.q,'vente directe '+ref,l.id)),...lignes.map(l=>sql('UPDATE stock SET qte=qte-? WHERE id=?',l.q,l.id)),sql("INSERT INTO commandes(ref,nom,tel,ville,lignes,total,statut) VALUES(?,?,?,?,?,?,'livrée')",ref,t(b.nom)||'Client comptoir',t(b.tel).replace(/\D/g,''),'Vente directe',JSON.stringify(lignes),lignes.reduce((s,l)=>s+l.q*l.prix,0)),log(ref+' : vente directe')])}
  catch{return json({erreur:'stock insuffisant'},409)}
  return json({ok:true,ref});
 }
 if(b.action==='stock'){
  if(!avecVariantes(fusion(await reglages(env))).some(p=>p.id===b.id)||!Number.isInteger(b.qte)||b.qte<0)return json({erreur:'valeur'},400);
  await env.DB.batch([sql('INSERT INTO mouvements(id,delta,motif) SELECT ?,?-COALESCE((SELECT qte FROM stock WHERE id=?),0),?',b.id,b.qte,b.id,'saisie manuelle'),sql('INSERT INTO stock(id,qte) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET qte=excluded.qte',b.id,b.qte),log(`stock ${b.id} = ${b.qte}`)]);
  return json({ok:true});
 }
 if(b.action==='seuil'){
  if(!Number.isInteger(b.seuil)||b.seuil<0)return json({erreur:'valeur'},400);
  await sql('UPDATE stock SET seuil=? WHERE id=?',b.seuil,String(b.id)).run();return json({ok:true});
 }
 // Prix convenu avec le client après une demande de prix
 if(b.action==='prix'){
  const c=await sql('SELECT lignes,statut FROM commandes WHERE ref=?',b.ref||'').first(),L=c&&JSON.parse(c.lignes);
  if(!L?.some(l=>l.demande))return json({erreur:'introuvable'},404);
  if(!Array.isArray(b.prix)||b.prix.length!==L.length||!b.prix.every(p=>Number.isInteger(p)&&p>=0&&p<1e9))return json({erreur:'valeur'},400);
  L.forEach((l,i)=>{if(l.demande)l.prix=b.prix[i]});
  await env.DB.batch([sql('UPDATE commandes SET lignes=?,total=? WHERE ref=?',JSON.stringify(L),Math.max(0,L.reduce((s,l)=>s+l.q*l.prix,0)+(L[0].frais||0)-(L[0].remise||0)),b.ref),log(b.ref+' : prix saisi')]);
  return json({ok:true});
 }
 if(b.action==='statut'&&STATUTS.includes(b.statut)){
  const c=await sql('SELECT * FROM commandes WHERE ref=?',b.ref||'').first();
  if(!c)return json({erreur:'introuvable'},404);
  const sens=PRIS.includes(c.statut)===PRIS.includes(b.statut)?0:PRIS.includes(b.statut)?-1:1;
  const ops=sens?JSON.parse(c.lignes).map(l=>sql('UPDATE stock SET qte=qte+? WHERE id=?',sens*l.q,l.id)):[];
  try{await env.DB.batch([...(sens?JSON.parse(c.lignes).map(l=>sql('INSERT INTO mouvements(id,delta,motif) SELECT id,?,? FROM stock WHERE id=?',sens*l.q,c.ref+' : '+b.statut,l.id)):[]),...ops,sql('UPDATE commandes SET statut=? WHERE ref=?',b.statut,c.ref),log(`${c.ref} : ${b.statut}`)])}
  catch{return json({erreur:'stock insuffisant'},409)}
  return json({ok:true});
 }
 return json({erreur:'action'},400);
}
