// Apparence, coordonnées, pages légales et référencement
async function apparenceUI(){
 const d=await api(),S=d.reglages.contenu.site,z=el('section'),f=el('form'),I={};z.id='apparence';
 const groupe=t=>{const g=el('fieldset');g.append(el('legend',t));f.append(g);return g};
 const ajoute=(g,cle,titre,type='text')=>{const [a,b]=cle.split('.');I[cle]=champ(g,titre,b?S[a]?.[b]:S[a],type)};
 let g=groupe('Logo, bannière et couleurs');
 for(const [k,t] of [['logo','Logo'],['banniere','Bannière de l’accueil']]){const i=champ(g,t+(S[k]?' (personnalisé)':''),'', 'file'),o=champ(g,'Revenir à l’original : '+t,false,'checkbox');i.accept='image/*';I[k]={i,o}}
 for(const [k,t,def] of [['principale','Couleur principale','#07552C'],['accent','Couleur d’accent','#F5BD20']]){const i=champ(g,t,'','color');i.value=S[k]||def;const o=champ(g,'Couleur d’origine',!S[k],'checkbox');i.oninput=()=>o.checked=false;I[k]={i,o}}
 g=groupe('Textes de l’accueil');for(const [k,t,type] of [['titre','Titre'],['slogan','Slogan'],['intro','Introduction','area'],['selection','Titre de la sélection'],['rassure','Points de réassurance, un par ligne','area']])ajoute(g,'textes.'+k,t,type);
 g=groupe('Coordonnées et pied de page');ajoute(g,'whatsapp','Numéro WhatsApp avec indicatif (224…)');ajoute(g,'telephone','Téléphone affiché');ajoute(g,'email','E-mail');ajoute(g,'adresse','Adresse');ajoute(g,'pied','Texte du pied de page');
 g=groupe('Pages légales (vide = page d’origine ; « ## » pour un intertitre)');for(const [k,t] of [['mentions-legales','Mentions légales'],['cgv','Conditions de vente'],['confidentialite','Confidentialité']])ajoute(g,'pages.'+k,t,'area');
 g=groupe('Référencement (SEO)');for(const [k,t] of [['accueil','Accueil'],['boutique','Boutique'],['contact','Contact'],['faq','FAQ'],['blog','Conseils']]){ajoute(g,'seo.'+k+'.titre',t+' : titre');I['seo.'+k+'.titre'].value=S.seo?.[k]?.titre||'';ajoute(g,'seo.'+k+'.description',t+' : description','area');I['seo.'+k+'.description'].value=S.seo?.[k]?.description||''}
 const ok=el('button','Enregistrer l’apparence');f.append(ok);
 f.onsubmit=async e=>{e.preventDefault();ok.disabled=true;
  try{const n={textes:{},pages:{},seo:{}};
   for(const [cle,i] of Object.entries(I)){const [a,b,c]=cle.split('.');
    if(a==='logo'||a==='banniere')n[a]=i.o.checked?'':i.i.files[0]?await reduire(i.i.files[0]):S[a]||'';
    else if(a==='principale'||a==='accent')n[a]=i.o.checked?'':i.i.value;
    else if(c)(n[a][b]||={})[c]=i.value;else if(b)n[a][b]=i.value;else n[a]=i.value}
   const C=(await api()).reglages.contenu;C.site={...C.site,...n};await api({action:'contenu',contenu:C});await contenuUI();$('#msg').textContent='Apparence enregistrée.'}
  catch(err){$('#msg').textContent=err.message;ok.disabled=false}};
 z.append(el('h2','Apparence et informations'),f);$('#t-contenu').append(z);
}
