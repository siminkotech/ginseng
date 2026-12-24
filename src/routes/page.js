import {reglages} from './_lib.js';
const x=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
// Pages créées dans Admin > Paramètres, habillées comme la page À propos
export async function onRequestGet({request,env,params}){
 const u=new URL(request.url),p=((await reglages(env)).contenu.pages||[]).find(p=>p.slug===params.id);
 if(!p)return new Response('Page introuvable',{status:404});
 const corps=p.texte.split('\n').filter(l=>l.trim()).map(l=>l.startsWith('## ')?'<h2>'+x(l.slice(3))+'</h2>':'<p>'+x(l)+'</p>').join('');
 const gabarit=await env.ASSETS.fetch(new URL('/a-propos',u));
 return new HTMLRewriter().on('title',{element(e){e.setInnerContent(p.titre+' | GINSENG')}})
  .on('meta[name="description"],meta[property="og:description"],meta[property="og:title"]',{element(e){e.setAttribute('content',p.titre)}})
  .on('main .wrap',{element(e){e.setInnerContent('<h1>'+x(p.titre)+'</h1>'+(p.photo?`<img src="${x(p.photo)}" alt="${x(p.titre)}" style="max-width:100%;border-radius:14px">`:'')+corps,{html:true})}}).transform(gabarit);
}
