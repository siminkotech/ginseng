const J=(d,s=200)=>Response.json(d,{status:s,headers:{'cache-control':'no-store'}});
const gh=async(env,path,o={})=>{const r=await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}${o.method?'':'?ref='+env.GITHUB_BRANCH}`,{...o,headers:{authorization:'Bearer '+env.GITHUB_TOKEN,accept:'application/vnd.github+json','user-agent':'ginseng-admin'}});if(!r.ok)throw Object.assign(Error('github'),{status:r.status});return r.json()};
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const commit=(env,path,bytes,sha,message)=>gh(env,path,{method:'PUT',body:JSON.stringify({message,content:b64(bytes),branch:env.GITHUB_BRANCH,sha})});
export default{async fetch(req,env){
const u=new URL(req.url),p=u.pathname,m=req.method;
const content=async()=>(await env.ASSETS.fetch(new URL('/content.json',u))).json();
const admin=()=>env.ADMIN_PASSWORD&&req.headers.get('authorization')==='Bearer '+env.ADMIN_PASSWORD;
try{
if(p==='/api/content'&&m==='GET')return J(await content());
if(p==='/api/order'&&m==='POST'){const b=await req.json(),c=await content();
 const t=k=>String(b[k]||'').trim().slice(0,200);if(!t('nom')||!t('telephone')||!t('adresse')||!Array.isArray(b.articles))return J({erreur:'Formulaire incomplet'},400);
 const articles=[];for(const a of b.articles.slice(0,30)){const x=c.produits.find(x=>x.id===a.id),q=Math.floor(a.q);if(!x||!x.disponible||!(q>0&&q<100))return J({erreur:'Article indisponible'},400);articles.push({nom:x.nom,q,prix:x.prix})}
 if(!articles.length)return J({erreur:'Panier vide'},400);
 const id='GS-'+crypto.randomUUID().slice(0,8).toUpperCase(),total=articles.reduce((s,a)=>s+a.q*a.prix,0);
 await env.DB.put('order:'+id,JSON.stringify({id,date:new Date().toISOString(),statut:'Nouvelle',nom:t('nom'),telephone:t('telephone'),adresse:t('adresse'),articles,total}));return J({id,total,articles})}
if(!p.startsWith('/api/'))return env.ASSETS.fetch(req);
if(!admin())return J({erreur:'Mot de passe incorrect'},401);
if(p==='/api/admin/content'&&m==='GET'){const f=await gh(env,'public/content.json');return J({sha:f.sha,content:JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\n/g,'')),x=>x.charCodeAt(0))))})}
if(p==='/api/content'&&m==='PUT'){const{content:c,sha}=await req.json();if(!c?.marque||!Array.isArray(c.produits)||!sha)return J({erreur:'Contenu invalide'},400);const r=await commit(env,'public/content.json',new TextEncoder().encode(JSON.stringify(c,null,1)),sha,'Admin : mise à jour du contenu');return J({sha:r.content.sha})}
if(p==='/api/upload'&&m==='POST'){const type=req.headers.get('content-type'),d=new Uint8Array(await req.arrayBuffer());if(!/^image\/(jpeg|png|webp)$/.test(type)||d.length>2e6)return J({erreur:'JPG, PNG ou WebP, 2 Mo maximum'},400);const n=crypto.randomUUID()+'.'+type.slice(6);await commit(env,'public/assets/'+n,d,undefined,'Admin : nouvelle image');return J({url:'/assets/'+n})}
if(p==='/api/orders'&&m==='GET'){const l=await env.DB.list({prefix:'order:'});const o=await Promise.all(l.keys.map(k=>env.DB.get(k.name,'json')));return J(o.sort((a,b)=>b.date.localeCompare(a.date)))}
if(p==='/api/orders'&&m==='PUT'){const{id,statut}=await req.json(),o=await env.DB.get('order:'+id,'json');if(!o)return J({},404);o.statut=String(statut).slice(0,30);await env.DB.put('order:'+id,JSON.stringify(o));return J({ok:true})}
return J({},404)}catch(e){return J({erreur:e.status===409?'Le contenu a changé sur GitHub. Rechargez la page.':e.message==='github'?'GitHub refuse la demande ('+e.status+'). Vérifiez le jeton et le dépôt.':'Erreur serveur'},e.status===409?409:500)}}}
