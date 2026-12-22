import {reglages,fusion} from './_lib.js';
export async function onRequestGet({request,env}){
 const c=await (await env.ASSETS.fetch(request)).json();
 for(const p of fusion(await reglages(env))){const i=p.ajout?(c.items[p.id]={t:'p',n:p.nom,c:p.categorie,k:p.categorie,o:'',u:'produit?id='+p.id,pr:'',g:'',i:p.photo||'assets/logo.webp',iw:400,ih:400}):c.items[p.id];if(i){i.p=p.prix;i.a=p.dispo?1:0;if(p.description)i.d=p.description}}
 return Response.json(c,{headers:{'cache-control':'no-store'}});
}
