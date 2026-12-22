import DATA from './_data.js';
export const json=(o,status=200)=>Response.json(o,{status,headers:{'cache-control':'no-store'}});
let pret=false;
export async function base(env){
 if(pret)return;
 await env.DB.batch(['commandes(ref TEXT PRIMARY KEY,cree TEXT DEFAULT CURRENT_TIMESTAMP,nom TEXT,tel TEXT,ville TEXT,lignes TEXT,total INTEGER,statut TEXT DEFAULT \'nouvelle\',note TEXT DEFAULT \'\')','stock(id TEXT PRIMARY KEY,qte INTEGER NOT NULL CHECK(qte>=0),seuil INTEGER DEFAULT 5)','journal(t TEXT DEFAULT CURRENT_TIMESTAMP,action TEXT)','hits(k TEXT,t INTEGER)','sessions(h TEXT PRIMARY KEY,expire INTEGER)','reglages(k TEXT PRIMARY KEY,v TEXT)','images(id TEXT PRIMARY KEY,type TEXT,data TEXT)','mouvements(t TEXT DEFAULT CURRENT_TIMESTAMP,id TEXT,delta INTEGER,motif TEXT)','visites(c TEXT,jour TEXT,n INTEGER,PRIMARY KEY(c,jour))','abonnes(email TEXT PRIMARY KEY,cree TEXT DEFAULT CURRENT_TIMESTAMP)','messages(id TEXT PRIMARY KEY,cree TEXT DEFAULT CURRENT_TIMESTAMP,nom TEXT,tel TEXT,texte TEXT,lu INTEGER DEFAULT 0)'].map(t=>env.DB.prepare('CREATE TABLE IF NOT EXISTS '+t)));
 // Colonnes ajoutées après la première mise en ligne
 for(const c of ['note','adresse','campagne'])try{await env.DB.prepare(`ALTER TABLE commandes ADD COLUMN ${c} TEXT DEFAULT ''`).run()}catch(e){if(!/duplicate column/i.test(e.message))throw e}
 pret=true;
}
const lire=async(env,k,d)=>{const r=await env.DB.prepare('SELECT v FROM reglages WHERE k=?').bind(k).first();// L'ancien numéro encore enregistré dans la base est remplacé par le nouveau
 return r?JSON.parse(r.v.replace(/610([ .-]?)64([ .-]?)09([ .-]?)82/g,'661$166$274$388')):d};
export const VIDE={produits:[],articles:[],faq:[],codes:[],livraisons:[],galeries:{},options:{},categories:[],site:{},temoignages:[],campagnes:[]};
const echap=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
export const vignettes=p=>p.photos.length>1?`<div class="vignettes" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:8px">${p.photos.map((s,i)=>`<button type="button" aria-pressed="${!i}" aria-label="Photo ${i+1}" style="padding:2px;cursor:pointer"><img src="${echap(s)}" alt="" style="width:56px;height:56px;object-fit:contain;display:block"></button>`).join('')}</div><script src="galerie.js" defer></script>`:'';
// 20 tisanes ajoutées une seule fois dans la base : elles restent modifiables dans l'admin
const TISANES=Array.from({length:20},(_,i)=>{const g=i<10,n=i%10+1;return{id:(g?'tisane-ginseng-':'tisane-goji-')+n,nom:(g?'Tisane Ginseng Cinq Trésors n° ':'Tisane mûre, goji et chrysanthème n° ')+n,categorie:'Tisanes',description:'Tisane en sachets.',composition:'',prix:50000,photo:'assets/galerie/'+(g?'tisane-ginseng-tresors':'tisane-mure-goji')+'.webp'}});
let seme=false;
async function semer(env){
 if(seme)return;
 if(!await lire(env,'tisanes',null)){
  const c={...VIDE,...await lire(env,'contenu',VIDE)};
  c.produits=[...c.produits,...TISANES.filter(t=>!c.produits.some(p=>p.id===t.id))];
  const sql=(k,v)=>env.DB.prepare('INSERT INTO reglages VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(k,JSON.stringify(v));
  await env.DB.batch([sql('contenu',c),sql('tisanes',true)]);
 }
 // Mise à jour unique : boutique à 16 produits. Les n° 8 à 10 sont masqués, pas supprimés.
 if(!await lire(env,'tisanes16',null)){
  const c={...VIDE,...await lire(env,'contenu',VIDE)},options={...c.options};
  for(const g of['ginseng','goji'])for(const n of[8,9,10]){const id=`tisane-${g}-${n}`;options[id]={...options[id],actif:false}}
  const sql=(k,v)=>env.DB.prepare('INSERT INTO reglages VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(k,JSON.stringify(v));
  await env.DB.batch([sql('contenu',{...c,options}),sql('tisanes16',true)]);
 }
 seme=true;
}
export async function reglages(env){
 if(!env.DB)return{produits:{},vendeur:{},contenu:VIDE};
 await base(env);
 await semer(env);
 return{...await lire(env,'site',{produits:{},vendeur:{}}),contenu:{...VIDE,...await lire(env,'contenu',VIDE)}};
}
export const jour=()=>new Date().toISOString().slice(0,10);
export function fusion(r){
 return[...DATA,...(r.contenu||VIDE).produits.map(p=>({...p,ajout:true}))].map(p=>{const opt=r.contenu?.options?.[p.id]||{},o=r.produits[p.id]||(p.ajout?{promo:opt.promo,fin:opt.fin}:{}),actif=opt.actif!==false&&p.prix>0,normal=o.prix||p.prix,promo=o.promo>0&&o.promo<normal&&(!o.fin||o.fin>=jour());
  const g=r.contenu?.galeries?.[p.id]||[],photos=g.length?g:p.photo?[p.photo]:[];
  return{...p,...o,photos,photo:photos[0]||'',normal,prix:promo?o.promo:normal,enPromo:promo,dispo:actif&&o.dispo!==false,actif,vedette:!!opt.vedette,categorie:opt.categorie||p.categorie,variantes:opt.variantes||[]}});
}
export const codeValide=(r,c)=>(r.contenu||VIDE).codes.find(x=>x.code===String(c||'').toUpperCase()&&(!x.fin||x.fin>=jour()));
export async function limite(env,request,nom,max){
 await base(env);
 const k=nom+':'+(request.headers.get('cf-connecting-ip')||'?'),now=Math.floor(Date.now()/1000);
 await env.DB.prepare('DELETE FROM hits WHERE t<?').bind(now-600).run();
 const r=await env.DB.prepare('SELECT COUNT(*) n FROM hits WHERE k=?').bind(k).first();
 if(r.n>=max)return false;
 await env.DB.prepare('INSERT INTO hits VALUES(?,?)').bind(k,now).run();return true;
}

const slug=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// Chaque variante se vend comme un article à part, avec son prix et son stock
export const avecVariantes=P=>P.flatMap(p=>[p,...p.variantes.map(v=>({...p,id:p.id+'--'+slug(v.nom),nom:p.nom+' - '+v.nom,prix:v.prix,normal:v.prix,enPromo:false,parent:p.id,variantes:[]}))]);
export const boutonsVariantes=p=>avecVariantes([p]).slice(1).map((v,i)=>`<button class="btn b-line sm" type="button" data-act="add" data-id="${v.id}"${v.dispo?'':' disabled'}>${echap(p.variantes[i].nom)} : ${v.prix.toLocaleString('fr-FR')} GNF</button>`).join('');
