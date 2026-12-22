import DATA from './_data.js';
export function onRequest({request}){
 const o=new URL(request.url).origin;
 const u=['','boutique','collections','comparateur','blog','faq','contact',...DATA.map(p=>'produit-'+p.id)];
 return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+u.map(x=>`<url><loc>${o}/${x}</loc></url>`).join('')+'</urlset>',{headers:{'content-type':'application/xml'}});
}
