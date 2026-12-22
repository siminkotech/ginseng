import {reglages,fusion,vignettes,boutonsVariantes} from './_lib.js';
export async function onRequestGet({request,env}){
 const u=new URL(request.url),p=fusion(await reglages(env)).find(p=>p.ajout&&p.actif&&p.id===u.searchParams.get('id'));
 if(!p)return Response.redirect(u.origin+'/boutique',302);
 const x=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 const page=await env.ASSETS.fetch(new URL('/boutique',u));
 return new HTMLRewriter().on('title',{element(e){e.setInnerContent(p.nom+' | GINSENG')}})
 .on('main .wrap',{element(e){e.setInnerContent(`<p><a href="boutique">Retour à la boutique</a></p><div class="fiche"><div class="vue"><img src="${x(p.photo||'assets/logo.webp')}" alt="${x(p.nom)}" style="max-width:100%">${vignettes(p)}</div><div><h1>${x(p.nom)}</h1><p>${x(p.description)}</p>${p.composition?`<h2>Composition</h2><p>${x(p.composition)}</p>`:''}<p class="price">${p.prix.toLocaleString('fr-FR')} GNF</p><button class="btn b-gold" type="button" data-act="add" data-id="${p.id}"${p.dispo?'':' disabled'}>${p.dispo?'Ajouter au panier':'Indisponible'}</button> ${boutonsVariantes(p)}</div></div>`,{html:true})}}).transform(page);
}
