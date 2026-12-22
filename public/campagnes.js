// Sponsorisations : liens suivis par canal et résultats
const CANAUX={whatsapp:['WhatsApp','Mettez le lien dans un Statut WhatsApp Business (vu par vos contacts). Une publicité payante « Statut » se crée dans Meta Ads Manager avec ce lien en destination.'],
 instagram:['Instagram','Créez la publication, touchez « Booster », choisissez la visite d’un site web et collez le lien.'],
 facebook:['Facebook','Partagez le lien sur la Page de la boutique, puis « Booster la publication » avec ce lien.'],
 tiktok:['TikTok','Publiez la vidéo puis « Promouvoir ». Le choix « site web » dépend du compte et du pays ; le lien en bio demande 1 000 abonnés ou un compte professionnel vérifié.']};
async function campagnesUI(){
 const d=await api(),C=d.reglages.contenu,z=el('section'),f=el('form');z.id='campagnes';z.append(el('h2','Sponsorisation (boost)'));
 const garder=async modif=>{const C2=(await api()).reglages.contenu;modif(C2);await api({action:'contenu',contenu:C2});await contenuUI();$('#msg').textContent='Enregistré.'};
 const essayer=fn=>async e=>{e?.preventDefault();try{await fn()}catch(x){$('#msg').textContent=x.message}};
 const liste=(titre,options)=>{const l=el('label',titre+' '),s=el('select');for(const [v,t] of options)s.add(new Option(t,v));l.append(s);f.append(l);return s};
 const nom=champ(f,'Nom de la campagne','');nom.required=true;
 const canal=liste('Canal',Object.entries(CANAUX).map(([k,v])=>[k,v[0]]));
 const cible=liste('À booster',[['','Toute la boutique'],...d.produits.filter(p=>p.actif).map(p=>[p.id,p.nom])]);
 f.append(el('button','Créer le lien'));
 f.onsubmit=essayer(()=>garder(c=>c.campagnes.unshift({id:'c'+Date.now().toString(36),nom:nom.value,canal:canal.value,cible:cible.value})));
 z.append(f);
 const gnf=n=>n.toLocaleString('fr-FR')+' GNF';
 for(const c of C.campagnes){
  const p=d.produits.find(x=>x.id===c.cible),page=!p?'/boutique?':p.ajout?'/produit?id='+p.id+'&':'/produit-'+p.id+'?',url=location.origin+page+'c='+c.id;
  const cmd=d.commandes.filter(x=>x.campagne===c.id&&x.statut!=='annulée'),ok=cmd.filter(x=>['confirmée','en préparation','expédiée','livrée'].includes(x.statut));
  const nb=ok.length+c.cmdWa,ventes=ok.reduce((s,x)=>s+x.total,0)+c.ventesWa;
  const a=el('article'),lien_=el('input');Object.assign(lien_,{value:url,readOnly:true,ariaLabel:'Lien '+c.nom});lien_.style.width='100%';
  const copier=el('button','Copier le lien');copier.type='button';copier.onclick=essayer(async()=>{lien_.select();await navigator.clipboard.writeText(url);$('#msg').textContent='Lien copié.'});
  a.append(el('h3',c.nom+' ('+CANAUX[c.canal][0]+')'),el('p',CANAUX[c.canal][1]),lien_,copier);
  if(c.canal==='whatsapp')a.append(lien('Partager sur WhatsApp','https://wa.me/?text='+encodeURIComponent(url)));
  if(c.canal==='facebook')a.append(lien('Partager sur Facebook','https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)));
  a.append(el('p','Visites : '+(d.visites[c.id]||0)+' | Commandes du site : '+cmd.length+' | Commandes confirmées (avec WhatsApp direct) : '+nb+' | Ventes : '+gnf(ventes)),
   el('p',c.budget?'Coût par commande confirmée : '+(nb?gnf(Math.round(c.budget/nb)):'aucune commande'):'Saisissez le budget pour voir le coût par commande.'));
  const g=el('form'),I={};
  for(const [k,t] of [['budget','Budget dépensé (GNF)'],['couverture','Couverture affichée par la plateforme'],['cmdWa','Commandes reçues directement sur WhatsApp'],['ventesWa','Montant de ces commandes (GNF)']]){I[k]=champ(g,t,c[k]||'','number');I[k].min=0}
  const sup=el('button','Supprimer');sup.type='button';sup.onclick=essayer(async()=>{if(confirm('Supprimer cette campagne ?'))await garder(C2=>C2.campagnes=C2.campagnes.filter(x=>x.id!==c.id))});
  g.append(el('button','Enregistrer les résultats'),sup);
  g.onsubmit=essayer(()=>garder(C2=>Object.assign(C2.campagnes.find(x=>x.id===c.id),Object.fromEntries(Object.entries(I).map(([k,i])=>[k,+i.value])))));
  a.append(g);z.append(a)}
 $('#t-contenu').prepend(z);
}
