import {reglages} from './_lib.js';
// Les produits « Prix sur demande » sont lus dans boutique.html : une carte ajoutée là fonctionne sans autre réglage
export async function vitrine(env,origine){
 const html=await (await env.ASSETS.fetch(new Request(origine+'/boutique'))).text();
 let remplacees={};try{const e=(await reglages(env)).contenu.site?.edits||{};remplacees={...e.commun?.i,...e.boutique?.i}}catch{}
 return new Map([...html.matchAll(/<article[^>]*data-vitrine="([^"]+)"[\s\S]*?<img src="([^"]+)"[\s\S]*?<h3>([^<]+)<\/h3>/g)]
  .map(([,id,src,nom])=>[id,{id,nom,photo:remplacees[src]||src}]));
}
