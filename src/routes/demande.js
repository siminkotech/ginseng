import {vitrine} from './_demandes.js';
const x=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Page ouverte depuis le message WhatsApp : /demande?ref=…&p=p-coffret.2,p-tasse.1 (aucune donnée personnelle)
export async function onRequestGet({request,env}){
 const u=new URL(request.url),V=await vitrine(env,u.origin);
 const L=(u.searchParams.get('p')||'').split(',').slice(0,20).map(v=>{const [id,q]=v.split('.');return{...V.get(id),q:Math.min(99,Math.max(1,parseInt(q)||1))}}).filter(l=>l.id);
 if(!L.length)return new Response('Demande introuvable',{status:404});
 const ref=(u.searchParams.get('ref')||'').replace(/[^A-Z0-9-]/g,'').slice(0,30),abs=s=>new URL(s,u.origin+'/').href;
 const titre='Demande de prix : '+L.map(l=>l.nom+' x'+l.q).join(', ');
 return new Response(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${x(titre)}</title>
<meta property="og:title" content="${x(titre)}"><meta property="og:description" content="Réf. ${ref} · GINSENG"><meta property="og:image" content="${x(abs(L[0].photo))}">
<style>body{font-family:system-ui,sans-serif;max-width:480px;margin:auto;padding:20px}img{width:100%;border-radius:12px}figure{margin:0 0 24px}</style></head>
<body><h1>Demande de prix</h1><p>Réf. ${ref}</p>${L.map(l=>`<figure><img src="${x(abs(l.photo))}" alt="${x(l.nom)}"><figcaption><b>${x(l.nom)}</b><br>Quantité : ${l.q}</figcaption></figure>`).join('')}</body></html>`,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store'}});
}
