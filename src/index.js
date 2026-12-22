// Point d'entrée du Worker : remplace le routage automatique de Cloudflare Pages
import {onRequest as habiller} from './routes/_middleware.js';
import * as catalogue from './routes/catalog.json.js';
import * as fiche from './routes/produit.js';
import * as robots from './routes/robots.txt.js';
import * as sitemap from './routes/sitemap.xml.js';
import * as admin from './routes/api/admin.js';
import * as assistant from './routes/api/assistant.js';
import * as code from './routes/api/code.js';
import * as newsletter from './routes/api/newsletter.js';
import * as orders from './routes/api/orders.js';
import * as image from './routes/img/[id].js';

const ROUTES={'/catalog.json':catalogue,'/produit':fiche,'/robots.txt':robots,'/sitemap.xml':sitemap,'/api/admin':admin,'/api/assistant':assistant,'/api/code':code,'/api/newsletter':newsletter,'/api/orders':orders};

export default{
 fetch(request,env){
  const {pathname}=new URL(request.url),img=pathname.match(/^\/img\/([^/]+)$/);
  const route=img?image:ROUTES[pathname],params=img?{id:img[1]}:{};
  const next=async()=>{
   const m=request.method==='HEAD'?'GET':request.method;
   const f=route&&(route.onRequest||route['onRequest'+m[0]+m.slice(1).toLowerCase()]);
   return f?f({request,env,params}):env.ASSETS.fetch(request);
  };
  return habiller({request,env,next});
 }
};
