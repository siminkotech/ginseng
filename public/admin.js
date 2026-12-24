const $=s=>document.querySelector(s),el=(t,x='')=>Object.assign(document.createElement(t),{textContent:x});
let jeton='',premierMdp='';
const canal=window.BroadcastChannel&&new BroadcastChannel('ginseng');
// Message toujours visible : vert si enregistré, rouge en cas d'erreur
{const m=$('#msg');let t;m.style.cssText='position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9999;margin:0;padding:14px 22px;border-radius:12px;color:#fff;font-weight:700;max-width:90vw;box-shadow:0 6px 24px #0005;display:none';
new MutationObserver(()=>{clearTimeout(t);const v=m.textContent,ok=/enregistr|envoy/i.test(v)&&!/impossible|pas pu|…$/i.test(v);m.style.display=v?'block':'none';m.style.background=ok?'#15803d':/…$/.test(v)?'#475569':'#b91c1c';if(v&&ok)t=setTimeout(()=>m.textContent='',2000)}).observe(m,{childList:true})}
const api=async body=>{const r=await fetch('/api/admin',{method:body?'POST':'GET',headers:{authorization:'Bearer '+jeton},body:body&&JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.erreur);if(body)canal?.postMessage(1);return d};
const agir=async b=>{try{await api(b);await charger();$('#msg').textContent='✓ Enregistré'}catch(e){$('#msg').textContent=e.message}};
const lien=(t,href)=>Object.assign(el('a',t),{href,target:'_blank',rel:'noopener'});
const contacts=c=>{const n=c.tel.length===9?'224'+c.tel:c.tel;return[lien('WhatsApp',`https://wa.me/${n}?text=${encodeURIComponent('Bonjour '+c.nom+', au sujet de votre commande GINSENG '+c.ref+'.')}`),lien('Appeler','tel:+'+n)]};
const filtrer=()=>{const q=$('#q').value.trim().toLowerCase(),s=$('#filtre').value;for(const a of $('#cmd').children)a.hidden=!(a.dataset.q.includes(q)&&(!s||a.dataset.s===s))};
$('#q').oninput=$('#filtre').onchange=filtrer;
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{for(const x of document.querySelectorAll('nav button')){x.setAttribute('aria-pressed',x===b);$('#t-'+x.dataset.o).hidden=x!==b}$('#msg').textContent=''};
async function charger(){
 try{const d=await api();$('#msg').textContent='';$('#zone').hidden=false;$('#login').hidden=true;
  if($('#filtre').length<2)d.statuts.forEach(x=>$('#filtre').add(new Option(x)));
  $('#resume').textContent=d.commandes.filter(c=>c.statut==='nouvelle').length+' nouvelle(s) sur '+d.commandes.length+' commande(s)'+bilanDemandes(d.commandes);
  $('#stock').replaceChildren(...d.articles.map(p=>{const s=d.stock.find(x=>x.id===p.id),l=el('label',p.nom+(s&&s.qte<=s.seuil?' (stock faible) ':' ')),i=el('input');Object.assign(i,{type:'number',min:0,value:s?s.qte:''});i.onchange=()=>i.value!==''&&agir({action:'stock',id:p.id,qte:+i.value}).then(()=>gestionUI());l.append(i);return l}));
  $('#cmd').replaceChildren(...d.commandes.map(c=>{const a=el('article'),s=el('select');s.ariaLabel='Statut '+c.ref;d.statuts.forEach(x=>s.add(new Option(x,x,false,x===c.statut)));s.onchange=()=>agir({action:'statut',ref:c.ref,statut:s.value});
   a.append(el('h3',c.ref+' : '+c.total.toLocaleString('fr-FR')+' GNF'),el('p',[c.cree,c.nom,c.tel,c.ville].join(' | ')),el('p',JSON.parse(c.lignes).map(l=>l.nom+' x'+l.q).join(', ')),...[['Adresse',c.adresse],['Note',c.note]].filter(x=>x[1]).map(([k,v])=>el('p',k+' : '+v)),s,...contacts(c),boutonFacture(c,d.reglages.vendeur));outilsDemande(a,c);a.dataset.s=c.statut;a.dataset.q=[c.ref,c.nom,c.tel].join(' ').toLowerCase();return a}));filtrer();tableau(d);
  $('#journal').replaceChildren(...d.journal.map(j=>el('li',j.t+' '+j.action)));
 }catch(e){$('#msg').textContent=e.message}
}
const compteApi=async body=>{const r=await fetch('/api/compte',{method:'POST',headers:{authorization:'Bearer '+jeton},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.erreur);return d};
const dire=t=>$('#msg').textContent=t;
$('#login').onsubmit=async e=>{e.preventDefault();const v=$('#jeton').value;
 let d;try{d=await compteApi({action:'connexion',mdp:v})}catch(err){return dire(err.message)}
 jeton=d.jeton;$('#jeton').value='';
 if(d.changer){premierMdp=v;$('#login').hidden=$('#creer').hidden=true;$('#premier').hidden=false;return dire('')}
 await ouvrir()};
async function ouvrir(){await charger();if($('#zone').hidden)return;$('#creer').hidden=true;reglagesUI().catch(()=>{});contenuUI().catch(()=>{});parametresUI().catch(e=>$('#msg').textContent=e.message)};
$('#premier').onsubmit=async e=>{e.preventDefault();const n=$('#p1').value;if(n!==$('#p2').value)return dire('Les deux mots de passe sont différents.');
 try{await compteApi({action:'changer',ancien:premierMdp,mdp:n});jeton=(await compteApi({action:'connexion',mdp:n})).jeton;premierMdp='';e.target.reset();e.target.hidden=true;await ouvrir()}catch(err){dire(err.message)}};
$('#creer form').onsubmit=async e=>{e.preventDefault();if($('#n1').value!==$('#n2').value)return dire('Les deux mots de passe sont différents.');
 try{await compteApi({action:'creer',cle:$('#cle').value,mdp:$('#n1').value});e.target.reset();$('#creer').open=false;dire('Compte enregistré. Connectez-vous avec votre mot de passe.')}catch(err){dire(err.message)}};
$('#changer').onsubmit=async e=>{e.preventDefault();
 try{await compteApi({action:'changer',ancien:$('#ancien').value,mdp:$('#nouveau').value});alert('Mot de passe changé. Reconnectez-vous.');location.reload()}catch(err){dire(err.message)}};
$('#sortir').onclick=()=>compteApi({action:'deconnexion'}).finally(()=>location.reload());

const telecharger=(nom,txt)=>{const a=el('a');a.href=URL.createObjectURL(new Blob([txt]));a.download=nom;a.click()};
const lire=async()=>{const r=await fetch('/api/admin?sauvegarde',{headers:{authorization:'Bearer '+jeton}});const d=await r.json();if(!r.ok)throw Error(d.erreur);return d};
const bouton=(t,f)=>{const b=el('button',t);b.onclick=()=>lire().then(f).catch(e=>$('#msg').textContent=e.message);$('#export').append(b)};
const cel=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
bouton('Exporter en CSV',d=>telecharger('commandes.csv','\ufeff'+[['ref','cree','nom','tel','ville','adresse','note','total','statut'],...d.commandes.map(c=>[c.ref,c.cree,c.nom,c.tel,c.ville,c.adresse,c.note,c.total,c.statut])].map(l=>l.map(cel).join(';')).join('\n')));
bouton('Sauvegarder (JSON)',d=>telecharger('sauvegarde.json',JSON.stringify(d,null,1)));

// Produits, promotions, vendeur, restauration (propriétaire)
const champ=(parent,t,v,type='text')=>{const l=el('label',t+' '),i=el(type==='area'?'textarea':'input');if(type!=='area')i.type=type;if(type==='checkbox')i.checked=v;else i.value=v||'';l.append(i);parent.append(l);return i};
async function reglagesUI(){
 const d=await api(),r=d.reglages,f=el('form'),P={},V={};f.id='regl';
 for(const p of d.produits.filter(p=>!p.ajout)){const o=r.produits[p.id]||{},s=el('fieldset');s.append(el('legend',p.nom));
  P[p.id]={prix:champ(s,'Prix GNF',o.prix||p.prix,'number'),promo:champ(s,'Prix promo',o.promo,'number'),fin:champ(s,'Fin de promo',o.fin,'date'),dispo:champ(s,'Disponible',o.dispo!==false,'checkbox'),description:champ(s,'Description',o.description,'area'),composition:champ(s,'Composition',o.composition,'area'),preparation:champ(s,'Préparation',o.preparation,'area')};f.append(s)}
 const s=el('fieldset');s.append(el('legend','Vendeur (pages légales)'));
 for(const [k,t] of [['nom','Nom'],['forme','Forme juridique'],['rccm','RCCM'],['nif','NIF'],['email','E-mail'],['responsable','Responsable']])V[k]=champ(s,t,r.vendeur[k]);
 f.append(s,el('button','Enregistrer'));
 f.onsubmit=e=>{e.preventDefault();const val=(o,fn)=>Object.fromEntries(Object.entries(o).map(([k,i])=>[k,fn(k,i)]));
  agir({action:'reglages',reglages:{vendeur:val(V,(k,i)=>i.value),produits:val(P,(id,c)=>val(c,(k,i)=>k==='dispo'?i.checked:i.type==='number'?+i.value:i.value))}}).then(()=>$('#msg').textContent||($('#msg').textContent='Enregistré.'))};
 const h=el('h2','Restaurer une sauvegarde'),file=champ(h,'',null,'file');file.accept='.json';file.ariaLabel='Fichier de sauvegarde';
 file.onchange=async()=>{if(!file.files[0]||prompt('Les données actuelles seront remplacées (les personnes désabonnées depuis la sauvegarde reviendront dans la liste). Écrivez RESTAURER')!=='RESTAURER')return;
  try{await agir({action:'restaurer',donnees:JSON.parse(await file.files[0].text())})}catch{$('#msg').textContent='Fichier illisible'}};
 $('#prix').replaceChildren(el('h2','Produits et promotions'),f);$('#rest').replaceChildren(h);
}

// Nouveaux produits, articles, FAQ, codes promo, abonnés
const reduire=async f=>{const i=await createImageBitmap(f),k=Math.min(1,1000/Math.max(i.width,i.height)),c=el('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);let u=c.toDataURL('image/webp',.8);if(!u.startsWith('data:image/webp')&&u.length>690000)u=c.toDataURL('image/jpeg',.8);const [t,data]=u.split(',');return(await api({action:'image',type:t.slice(5).split(';')[0],data})).photo};
const LISTES={produits:['Nouveaux produits',[['nom','Nom'],['categorie','Catégorie'],['prix','Prix GNF','number'],['description','Description','area'],['composition','Composition','area'],['photo','Photo','file']]],articles:['Articles',[['titre','Titre'],['texte','Texte','area'],['photo','Photo','file']]],faq:['FAQ',[['q','Question'],['r','Réponse','area']]],livraisons:['Zones de livraison',[['zone','Ville ou zone'],['frais','Frais GNF','number'],['delai','Délai indicatif'],['gratuit','Gratuit à partir de (GNF, facultatif)','number']]],codes:['Codes promo',[['code','Code'],['pct','Remise %','number'],['fin','Fin','date']]]};
async function contenuUI(){
 const d=await api(),C=d.reglages.contenu,box=el('div'),ajouts=el('div');box.id='contenu';
 const envoyer=async()=>{try{await api({action:'contenu',contenu:C});await contenuUI();await charger();$('#msg').textContent='Enregistré.'}catch(e){$('#msg').textContent=e.message}};
 for(const [k,[titre,champs]] of Object.entries(LISTES)){
  const f=el('form'),I={},ok=el('button','Ajouter'),annuler=el('button','Annuler');let ancien=null;annuler.type='button';annuler.hidden=true;
  annuler.onclick=()=>{ancien=null;f.reset();ok.textContent='Ajouter';annuler.hidden=true};f.id='f-'+k;const cible=k==='produits'?ajouts:el('div');if(k!=='produits'){cible.id='l-'+k;box.append(cible)}cible.append(el('h2',titre));
  for(const x of C[k]){const p=el('p',(x.nom||x.titre||x.q||x.code||x.zone)+' '),b=el('button','Supprimer');b.type='button';b.onclick=async()=>{if(!confirm('Supprimer ?'))return;try{
    // On repart des données du serveur pour ne pas annuler une modification récente
    const C2=(await api()).reglages.contenu,i=C2[k].findIndex(y=>k==='produits'?y.id===x.id:JSON.stringify(y)===JSON.stringify(x));
    if(i>=0)C2[k].splice(i,1);if(k==='produits')C2.retires=[...C2.retires,x.id];
    await api({action:'contenu',contenu:C2});await contenuUI();await charger();$('#msg').textContent='Supprimé.'}catch(e){$('#msg').textContent=e.message}};const m=el('button','Modifier'),nom=x.nom||x.titre||x.q||x.code||x.zone;m.type='button';m.ariaLabel='Modifier '+nom;b.ariaLabel='Supprimer '+nom;
   m.onclick=()=>{ancien=x;for(const [n,,type] of champs)if(type!=='file')I[n].value=x[n]??'';else I[n].value='';ok.textContent='Enregistrer les changements';annuler.hidden=false;I[champs[0][0]].focus()};
   p.append(m,b);cible.append(p)}
  for(const [n,t,type] of champs){I[n]=champ(f,t,'',type);if(type==='file')I[n].accept='image/*';else if(n!=='fin'&&n!=='composition'&&n!=='delai'&&n!=='gratuit')I[n].required=true;if(n==='pct'){I[n].min=1;I[n].max=90}if(n==='prix')I[n].min=1}
  f.append(ok,annuler);
  f.onsubmit=async e=>{e.preventDefault();const o={};
   try{for(const [n,,type] of champs)o[n]=type==='file'?(I[n].files[0]?await reduire(I[n].files[0]):ancien?.photo||''):type==='number'?+I[n].value:I[n].value}catch(err){$('#msg').textContent=err.message;return}
   if(k==='produits'){o.id=ancien?.id||'p-'+Date.now().toString(36);
    if(d.produits.some(p=>p.id!==o.id&&p.nom===o.nom.trim())){$('#msg').textContent='Ce nom de produit existe déjà.';return}}
   // Une nouvelle photo envoyée dans la fiche devient la photo principale
   if(k==='produits'&&I.photo.files[0]&&C.galeries[o.id])C.galeries[o.id].unshift(o.photo);
   if(ancien)C[k][C[k].indexOf(ancien)]=o;else C[k].push(o);envoyer()};
  cible.append(f);
 }
 box.append(el('h2','Abonnés newsletter ('+d.abonnes.length+')'));
 for(const a of d.abonnes){const p=el('p',a.email+' '),b=el('button','Retirer');b.onclick=async()=>{await api({action:'desabonner',email:a.email});contenuUI()};p.append(b);box.append(p)}
 $('#t-contenu').replaceChildren(box);$('#ajouts').replaceChildren(ajouts);await imagesUI();await gestionUI();await apparenceUI();await temoignagesUI();await campagnesUI();
}

// Demandes de prix : abouties (confirmée et au-delà), non abouties (annulée), ou en cours
function lignesDemande(c){const L=JSON.parse(c.lignes);return L.some(l=>l.demande)?L:null}
function bilanDemandes(C){const D=C.filter(lignesDemande),ok=D.filter(c=>['confirmée','en préparation','expédiée','livrée'].includes(c.statut)).length,non=D.filter(c=>c.statut==='annulée').length;
 return ' · Demandes de prix : '+ok+' aboutie(s), '+non+' non aboutie(s), '+(D.length-ok-non)+' en cours'}
function outilsDemande(a,c){
 const L=lignesDemande(c);if(!L)return;
 a.querySelector('h3').textContent=c.ref+' : demande de prix'+(c.total?' ('+c.total.toLocaleString('fr-FR')+' GNF)':'');
 const lien=el('a','Voir l’image');lien.href='/demande?ref='+c.ref+'&p='+L.map(l=>l.id+'.'+l.q).join(',');lien.target='_blank';
 const champs=L.map(l=>{if(!l.demande)return[null,{value:l.prix}];const t=el('label','Prix unitaire GNF, '+l.nom+' '),i=el('input');i.type='number';i.min=0;i.value=l.prix||'';t.append(i);return[t,i]});
 const b=el('button','Enregistrer le prix');b.type='button';b.onclick=()=>agir({action:'prix',ref:c.ref,prix:champs.map(([,i])=>Math.round(+i.value)||0)});
 a.append(lien,...champs.map(x=>x[0]).filter(Boolean),b);
}
