import DATA from './_data.js';
import {reglages} from './_lib.js';
export async function onRequest({request,env}){
 let ajouts=[],pages=[];try{({produits:ajouts,pages}=(await reglages(env)).contenu)}catch{}
 const o=new URL(request.url).origin;
 const u=['','boutique','blog','faq','contact','a-propos',...DATA.map(p=>'produit-'+p.id),...pages.map(p=>'p-'+p.slug),...ajouts.map(p=>'produit?id='+p.id)];
 return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+u.map(x=>`<url><loc>${o}/${x}</loc></url>`).join('')+'</urlset>',{headers:{'content-type':'application/xml'}});
}
