// Point d'entrée du Worker : remplace le routage automatique de Cloudflare Pages
import {onRequest as habiller} from './routes/_middleware.js';
import * as catalogue from './routes/catalog.json.js';
import * as fiche from './routes/produit.js';
import * as robots from './routes/robots.txt.js';
import * as sitemap from './routes/sitemap.xml.js';
import * as admin from './routes/api/admin.js';
import * as compte from './routes/api/compte.js';
import * as assistant from './routes/api/assistant.js';
import * as code from './routes/api/code.js';
import * as newsletter from './routes/api/newsletter.js';
import * as visite from './routes/api/visite.js';
import * as orders from './routes/api/orders.js';
import * as demande from './routes/demande.js';
import {reglages} from './routes/_lib.js';
import * as message from './routes/api/message.js';
import * as image from './routes/img/[id].js';

// Empreinte des réglages : les pages ouvertes se rechargent quand elle change
const version={async onRequestGet({env}){
 const h=await crypto.subtle.digest('SHA-1',new TextEncoder().encode(JSON.stringify(await reglages(env))));
 return Response.json({v:btoa(String.fromCharCode(...new Uint8Array(h)))},{headers:{'cache-control':'no-store'}});
}};

import * as libre from './routes/page.js';
const ROUTES={'/api/message':message,'/api/version':version,'/catalog.json':catalogue,'/produit':fiche,'/robots.txt':robots,'/sitemap.xml':sitemap,'/api/admin':admin,'/api/compte':compte,'/api/assistant':assistant,'/api/code':code,'/api/newsletter':newsletter,'/api/orders':orders,'/api/visite':visite,'/demande':demande};

export default{
 fetch(request,env){
  const {pathname}=new URL(request.url),img=pathname.match(/^\/img\/([^/]+)$/),pg=pathname.match(/^\/p-([a-z0-9-]+)$/);
  const route=img?image:pg?libre:ROUTES[pathname],params=img?{id:img[1]}:pg?{id:pg[1]}:{};
  const next=async()=>{
   const m=request.method==='HEAD'?'GET':request.method;
   const f=route&&(route.onRequest||route['onRequest'+m[0]+m.slice(1).toLowerCase()]);
   if(f)return f({request,env,params});
   // Les pages sont personnalisées à chaque visite : pas de réponse 304 sur une ancienne copie
   if(!(request.headers.get('accept')||'').includes('text/html'))return env.ASSETS.fetch(request);
   const h=new Headers(request.headers);h.delete('if-none-match');h.delete('if-modified-since');
   return env.ASSETS.fetch(new Request(request,{headers:h}));
  };
  return habiller({request,env,next});
 }
};
