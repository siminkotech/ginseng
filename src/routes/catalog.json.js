import {reglages,fusion,avecVariantes} from './_lib.js';
export async function onRequestGet({request,env}){
 const c=await (await env.ASSETS.fetch(request)).json();
 for(const p of avecVariantes(fusion(await reglages(env)))){if(!p.actif){delete c.items[p.id];continue}
  if(p.parent){const m=c.items[p.parent];if(m)c.items[p.id]={...m,n:p.nom,p:p.prix,a:p.dispo?1:0};continue}const i=p.ajout?(c.items[p.id]={t:'p',n:p.nom,c:p.categorie,k:p.categorie,o:'',u:'produit?id='+p.id,pr:'',g:'',i:p.photo||'assets/logo.webp',iw:400,ih:400}):c.items[p.id];if(i){i.p=p.prix;i.a=p.dispo?1:0;if(p.photo&&!p.ajout){i.i=p.photo;i.iw=i.ih=400}if(p.description)i.d=p.description}}
 const wa=(await reglages(env)).contenu.site?.whatsapp;if(wa)c.wa=wa;
 return Response.json(c,{headers:{'cache-control':'no-store'}});
}
