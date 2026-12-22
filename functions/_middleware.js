import {reglages,fusion} from './_lib.js';
const f=n=>n.toLocaleString('fr-FR');
export async function onRequest({request,next,env}){
 const res=await next();
 if(!(res.headers.get('content-type')||'').includes('text/html'))return res;
 const u=new URL(request.url);let r={produits:{},vendeur:{}};
 try{r=await reglages(env)}catch{}
 const h=new HTMLRewriter()
  .on('head',{element(e){e.append(`<link rel="canonical" href="${u.origin}${u.pathname.replace(/"/g,'')}${u.pathname==='/produit'?'?id='+encodeURIComponent(u.searchParams.get('id')||''):''}">`,{html:true})}})
  .on('meta[property="og:image"]',{element(e){e.setAttribute('content',u.origin+'/assets/affiche.webp')}})
  .on('[data-v]',{element(e){const v=r.vendeur[e.getAttribute('data-v')];if(v)e.setInnerContent(v)}});
 const x=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),P=fusion(r),C=r.contenu||{articles:[],faq:[]};
 const carte=p=>`<article class="pc" data-id="${p.id}" data-col="${x(p.categorie)}" data-price="${p.prix}"><div class="pi"><img src="${x(p.photo||'assets/logo.webp')}" alt="${x(p.nom)}"></div><div class="pb"><span class="k">${x(p.categorie)}</span><h3><a href="produit?id=${p.id}">${x(p.nom)}</a></h3><p>${x(p.description)}</p><div class="price">${f(p.prix)} GNF</div><div class="ac"><button class="btn b-line sm" type="button" data-act="add" data-id="${p.id}"${p.dispo?'':' disabled'}>${p.dispo?'Ajouter au panier':'Indisponible'}</button></div></div></article>`;
 if(!u.pathname.startsWith('/produit'))h.on('.pgrid',{element(e){e.append(P.filter(p=>p.ajout).map(carte).join(''),{html:true})}});
 h.on('[data-liste="articles"]',{element(e){e.append(C.articles.map(a=>`<article>${a.photo?`<img src="${x(a.photo)}" alt="${x(a.titre)}" style="width:100%">`:''}<h2>${x(a.titre)}</h2><p>${x(a.texte)}</p></article>`).join(''),{html:true})}})
  .on('[data-liste="faq"]',{element(e){e.append(C.faq.map(q=>`<details style="padding:14px 0"><summary>${x(q.q)}</summary><p>${x(q.r)}</p></details>`).join(''),{html:true})}});
 if(u.pathname.startsWith('/comparateur'))h.on('main table',{element(e){e.append(P.filter(p=>p.ajout).map(p=>`<tr><th><a href="produit?id=${p.id}">${x(p.nom)}</a></th><td>${x(p.categorie)}</td><td>${f(p.prix)} GNF</td><td>${x(p.composition||'À compléter')}</td></tr>`).join(''),{html:true})}});
 for(const p of P){if(p.ajout)continue;
  const l=`[data-compare="${p.id}"]`;
  h.on(l+' [data-prix]',{element(e){e.setInnerContent(f(p.prix)+' GNF')}});
  if(p.composition)h.on(l+' [data-compo]',{element(e){e.setInnerContent(p.composition)}});
  const a=`article.pc[data-id="${p.id}"]`;
  h.on(a,{element(e){e.setAttribute('data-price',p.prix)}})
   .on(a+' .price',{element(e){e.setInnerContent(p.enPromo?`<s>${f(p.normal)}</s> ${f(p.prix)} GNF`:`${f(p.prix)} GNF`,{html:true})}})
   .on(a+' [data-act="add"]',{element(e){if(!p.dispo){e.setAttribute('disabled','');e.setInnerContent('Indisponible')}}});
  for(const c of ['composition','preparation'])if(p[c])h.on(`[data-champ="${c}-${p.id}"]`,{element(e){e.setInnerContent(p[c])}});
 }
 return h.transform(res);
}
