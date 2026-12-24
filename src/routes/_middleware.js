import {personnaliser,numero} from './_site.js';
import {reglages,fusion,vignettes,boutonsVariantes} from './_lib.js';
const f=n=>n.toLocaleString('fr-FR');
export async function onRequest({request,next,env}){
 const res=await next();
 const u=new URL(request.url),type=res.headers.get('content-type')||'';
 // Page d'origine, lue par l'éditeur de l'administration
 if(u.searchParams.has('original')||u.pathname==='/demande')return res;
 // L'assistant écrit aussi le numéro WhatsApp
 if(u.pathname==='/assistant.js'||u.pathname==='/api/assistant'){let s={};try{s=(await reglages(env)).contenu.site||{}}catch{}
  if(!s.whatsapp)return res;const h=new Headers(res.headers);h.delete('etag');h.delete('content-length');return new Response(numero(await res.text(),s),{status:res.status,headers:h})}
 if(!type.includes('text/html')||u.pathname.startsWith('/admin'))return res;
 let r={produits:{},vendeur:{}};
 try{r=await reglages(env)}catch{}
 const cache=fusion(r).find(p=>!p.ajout&&!p.actif&&u.pathname.replace(/\.html$/,'')==='/produit-'+p.id);
 if(cache)return Response.redirect(u.origin+'/boutique',302);
 const h=new HTMLRewriter()
  .on('body',{element(e){e.append('<script src="/demande.js" defer></script>',{html:true})}})
  .on('head',{element(e){e.append(`<link rel="canonical" href="${u.origin}${u.pathname.replace(/"/g,'')}${u.pathname==='/produit'?'?id='+encodeURIComponent(u.searchParams.get('id')||''):''}">`,{html:true})}})
  .on('meta[property="og:image"]',{element(e){e.setAttribute('content',u.origin+'/assets/affiche.webp')}})
  .on('[data-v]',{element(e){const v=r.vendeur[e.getAttribute('data-v')];if(v)e.setInnerContent(v)}});
 const x=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),P=fusion(r),C=r.contenu||{articles:[],faq:[]};
 const carte=p=>`<article class="pc" data-id="${p.id}" data-col="${x(p.categorie)}" data-price="${p.prix}"><div class="pi"><img src="${x(p.photo||'assets/logo.webp')}" alt="${x(p.nom)}"></div><div class="pb"><span class="k">${x(p.categorie)}</span><h3><a href="produit?id=${p.id}">${x(p.nom)}</a></h3><p>${x(p.description)}</p><div class="price">${f(p.prix)} GNF</div><div class="ac"><button class="btn b-line sm" type="button" data-act="add" data-id="${p.id}"${p.dispo?'':' disabled'}>${p.dispo?'Ajouter au panier':'Indisponible'}</button>${boutonsVariantes(p)}</div></div></article>`;
 const badge='<small style="position:absolute;top:8px;left:8px;background:#f2c14e;color:#1d2b1f;padding:2px 8px;border-radius:9px">★ Mis en avant</small>';
 const enAvant=p=>p.vedette?carte(p).replace('<div class="pi">','<div class="pi" style="position:relative">'+badge):carte(p);
 // Accueil : 10 emplacements, remplis par les articles ajoutés dans l'administration (mis en avant d'abord)
 const accueil=['/','/index','/index.html'].includes(u.pathname);
 if(!u.pathname.startsWith('/produit'))h.on('.pgrid',{element(e){const A=P.filter(p=>p.ajout&&p.actif),T=[...A.filter(p=>p.vedette).map(enAvant),...A.filter(p=>!p.vedette).map(carte)];
  if(!accueil)return e.append(T.join(''),{html:true});
  const vide='<article class="pc"><div class="pi"><img src="assets/logo.webp" alt=""></div><div class="pb"><h3>Article à venir</h3></div></article>';
  e.append(T.slice(0,10).join('')+vide.repeat(Math.max(0,10-T.length)),{html:true})}});
 h.on('[data-liste="articles"]',{element(e){e.append(C.articles.map(a=>`<article>${a.photo?`<img src="${x(a.photo)}" alt="${x(a.titre)}" style="width:100%">`:''}<h2>${x(a.titre)}</h2><p>${x(a.texte)}</p></article>`).join(''),{html:true})}})
  .on('[data-liste="faq"]',{element(e){e.append(C.faq.map(q=>`<details style="padding:14px 0"><summary>${x(q.q)}</summary><p>${x(q.r)}</p></details>`).join(''),{html:true})}});
 // Une vraie fiche activée remplace la carte « sur demande »
 // Cartes retirées dans l'admin : supprimées, ou fiche avec prix décochée
 const caches=new Set([...(C.retires||[]),...P.filter(p=>p.ajout&&(p.actif||p.normal>0)).map(p=>p.id)]);
 for(const id of caches)h.on(`article[data-vitrine="${id}"]`,{element(e){e.remove()}});
 for(const p of P){if(p.ajout)continue;
  const l=`[data-compare="${p.id}"]`;
  if(!p.actif){h.on(l,{element(e){e.remove()}}).on(`article.pc[data-id="${p.id}"]`,{element(e){e.remove()}});continue}
  h.on(l+' [data-prix]',{element(e){e.setInnerContent(f(p.prix)+' GNF')}});
  if(p.composition)h.on(l+' [data-compo]',{element(e){e.setInnerContent(p.composition)}});
  const a=`article.pc[data-id="${p.id}"]`;
  h.on(a,{element(e){e.setAttribute('data-price',p.prix)}})
   .on(a+' .price',{element(e){e.setInnerContent(p.enPromo?`<s>${f(p.normal)}</s> ${f(p.prix)} GNF`:`${f(p.prix)} GNF`,{html:true})}})
   .on(a+' [data-act="add"]',{element(e){if(!p.dispo){e.setAttribute('disabled','');e.setInnerContent('Indisponible')}}});
  if(p.photo){h.on(a+' .pi img',{element(e){e.setAttribute('src',p.photo)}});
   if(u.pathname.startsWith('/produit-'))h.on(a+' .pi',{element(e){e.after(vignettes(p),{html:true})}})}
  if(p.categorie){h.on(a,{element(e){e.setAttribute('data-col',p.categorie)}}).on(a+' .k',{element(e){e.setInnerContent(p.categorie)}})}
  if(p.vedette)h.on(a+' .pi',{element(e){e.setAttribute('style','position:relative');e.prepend(badge,{html:true})}});
  if(p.variantes.length)h.on(a+' .ac',{element(e){e.append(boutonsVariantes(p),{html:true})}});
  for(const c of ['composition','preparation'])if(p[c])h.on(`[data-champ="${c}-${p.id}"]`,{element(e){e.setInnerContent(p[c])}});
 }
 const menu=(C.pages||[]).filter(p=>p.menu).map(p=>`<li><a href="p-${p.slug}">${x(p.titre)}</a></li>`).join('');
 if(menu)h.on('nav ul',{element(e){e.append(menu,{html:true})}});
 if(C.livraisons?.length)h.on('#ville',{element(e){e.setInnerContent(C.livraisons.map((z,i)=>`<option value="${i}" data-fee="${z.frais}" data-free="${z.gratuit}" data-delai="${x(z.delai)}" data-gn="1">${x(z.zone)}</option>`).join(''),{html:true})}});
 const page=h.transform(res),sortie=new Response(personnaliser(await page.text(),{...r.contenu?.site,temoignages:r.contenu?.temoignages},u.pathname),page);
 sortie.headers.delete('content-length');
 sortie.headers.delete('etag');sortie.headers.set('cache-control','no-cache');
 return sortie;
}
