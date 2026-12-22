// Personnalisation réglée depuis l'administration ; un champ vide garde le site d'origine
const WA='224610640982',AFFICHE='+224 610 64 09 82';
const x=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const numero=(t,s)=>s.whatsapp?t.replaceAll(WA,s.whatsapp):t;
export function personnaliser(html,s,chemin){
 const p=chemin.replace(/\.html$/,'').replace(/^\/index$/,'/'),nom=p.slice(1)||'accueil';
 const entre=(re,v)=>{if(v)html=html.replace(re,(m,a,b)=>a+v+b)};
 if(p==='/'){const t=s.textes||{};
  entre(/(<section class="h2r"><div><h1>)[\s\S]*?(<\/h1>)/,x(t.titre));
  entre(/(<p class="slogan">[\s\S]*?<\/p><p>)[\s\S]*?(<\/p>)/,x(t.intro));
  entre(/(<p class="slogan">)[\s\S]*?(<\/p>)/,x(t.slogan));
  entre(/(<ul class="rassure">)[\s\S]*?(<\/ul>)/,(t.rassure||'').split('\n').filter(l=>l.trim()).map(l=>'<li>✓ '+x(l.trim())+'</li>').join(''));
  entre(/(id="selection"><div class="wrap"><h2>)[\s\S]*?(<\/h2>)/,x(t.selection));
  entre(/(<\/div><img src=")assets\/g-hero\.webp(")/,s.banniere);
 }
 // Aperçu pour la relecture : avis fictifs, toujours signalés comme exemples
 const demo=[['La commande sur WhatsApp a été simple et rapide.','Exemple 1'],['J’ai apprécié le goût, je le prends à ma pause.','Exemple 2'],['Livraison reçue comme convenu.','Exemple 3'],['Une jolie boîte, agréable à offrir.','Exemple 4']].map(([texte,nom])=>({texte,nom,note:5,publie:true}));
 const avis=s.apercu?demo:(s.temoignages||[]).filter(a=>a.publie&&a.nom&&a.texte);
 if(p==='/'&&avis.length){const bloc='<section class="sec" id="temoignages"><div class="wrap"><h2>'+(s.apercu?'Témoignages (exemples fictifs, pour l’aperçu)':'Témoignages de nos clients')+'</h2><div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">'+avis.map(a=>'<figure style="margin:0;padding:18px;border:1px solid var(--line);border-radius:16px">'+(a.note?`<div role="img" aria-label="${a.note} sur 5">${'★'.repeat(a.note)+'☆'.repeat(5-a.note)}</div>`:'')+`<blockquote style="margin:8px 0">${x(a.texte)}</blockquote><figcaption>${x([a.nom,a.ville].filter(Boolean).join(', '))}</figcaption></figure>`).join('')+'</div></div></section>';
  html=html.replace('</main>',()=>bloc+'</main>');
  if(s.apercu)html=html.replace('</head>',()=>'<meta name="robots" content="noindex"></head>')}
 const page=s.pages?.[nom];
 if(page){const titre=html.match(/<h1>[\s\S]*?<\/h1>/)?.[0]||'';
  entre(/(<main id="main"><section class="sec page"><div class="wrap">)[\s\S]*?(<\/div><\/section><\/main>)/,titre+page.split('\n').filter(l=>l.trim()).map(l=>l.startsWith('## ')?'<h2>'+x(l.slice(3))+'</h2>':'<p>'+x(l)+'</p>').join(''))}
 if(s.logo)html=html.replace(/assets\/logo-(clair|fonce)\.png/g,()=>s.logo);
 const seo=s.seo?.[nom]||{};
 if(seo.titre){entre(/(<title>)[\s\S]*?(<\/title>)/,x(seo.titre));entre(/(<meta property="og:title" content=")[^"]*(")/,x(seo.titre))}
 if(seo.description){if(/<meta name="description"/.test(html))entre(/(<meta name="description" content=")[^"]*(")/,x(seo.description));else html=html.replace('</head>',()=>`<meta name="description" content="${x(seo.description)}"></head>`)}
 if(s.telephone)html=html.replaceAll('tel:+'+WA,'tel:+'+s.telephone.replace(/\D/g,''));
 if(s.telephone||s.whatsapp)html=html.replaceAll(AFFICHE,()=>x(s.telephone||'+'+s.whatsapp));
 html=numero(html,s);
 if(s.adresse)html=html.replaceAll('Conakry, Guinée',()=>x(s.adresse));
 const pied=[s.email&&`<a href="mailto:${x(s.email)}">${x(s.email)}</a>`,x(s.pied)].filter(Boolean);
 if(pied.length)html=html.replace('</div></footer>',()=>pied.map(v=>'<p>'+v+'</p>').join('')+'</div></footer>');
 const c=[s.principale&&`--forest:${s.principale};--deep:${s.principale}`,s.accent&&`--gold:${s.accent}`].filter(Boolean).join(';');
 if(c)html=html.replace('</head>',()=>`<style>:root:root{${c}}</style></head>`);
 return html;
}
