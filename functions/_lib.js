import DATA from './_data.js';
export const json=(o,status=200)=>Response.json(o,{status,headers:{'cache-control':'no-store'}});
let pret=false;
export async function base(env){
 if(pret)return;
 await env.DB.batch(['commandes(ref TEXT PRIMARY KEY,cree TEXT DEFAULT CURRENT_TIMESTAMP,nom TEXT,tel TEXT,ville TEXT,lignes TEXT,total INTEGER,statut TEXT DEFAULT \'nouvelle\',note TEXT DEFAULT \'\')','stock(id TEXT PRIMARY KEY,qte INTEGER NOT NULL CHECK(qte>=0),seuil INTEGER DEFAULT 5)','journal(t TEXT DEFAULT CURRENT_TIMESTAMP,action TEXT)','hits(k TEXT,t INTEGER)','reglages(k TEXT PRIMARY KEY,v TEXT)','images(id TEXT PRIMARY KEY,type TEXT,data TEXT)','abonnes(email TEXT PRIMARY KEY,cree TEXT DEFAULT CURRENT_TIMESTAMP)'].map(t=>env.DB.prepare('CREATE TABLE IF NOT EXISTS '+t)));
 pret=true;
}
const lire=async(env,k,d)=>{const r=await env.DB.prepare('SELECT v FROM reglages WHERE k=?').bind(k).first();return r?JSON.parse(r.v):d};
export const VIDE={produits:[],articles:[],faq:[],codes:[]};
export async function reglages(env){
 if(!env.DB)return{produits:{},vendeur:{},contenu:VIDE};
 await base(env);
 return{...await lire(env,'site',{produits:{},vendeur:{}}),contenu:await lire(env,'contenu',VIDE)};
}
export const jour=()=>new Date().toISOString().slice(0,10);
export function fusion(r){
 return[...DATA,...(r.contenu||VIDE).produits.map(p=>({...p,ajout:true}))].map(p=>{const o=r.produits[p.id]||{},normal=o.prix||p.prix,promo=o.promo>0&&o.promo<normal&&(!o.fin||o.fin>=jour());
  return{...p,...o,normal,prix:promo?o.promo:normal,enPromo:promo,dispo:o.dispo!==false}});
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
