// Bibliothèque d'images et photos des produits (propriétaire)
const FOURNIES='ambiance-degustation ambiance-table boite-presentation coffret degustation infusette racine-ginseng sachet-noir tasse-marque tasse-racine tasse-vue-haute'.split(' ').map(n=>'assets/galerie/'+n+'.webp');
let choisi='';
async function imagesUI(){
 let zone=$('#images');if(!zone){zone=el('section');zone.id='images';$('#ajouts').after(zone)}
 const d=await api(),C=d.reglages.contenu,r=await fetch('/api/admin?images',{headers:{authorization:'Bearer '+jeton}});if(!r.ok)return;
 const envoyees=(await r.json()).images;
 if(!d.produits.some(p=>p.id===choisi))choisi=d.produits[0]?.id||'';
 const photos=[...(d.produits.find(p=>p.id===choisi)?.photos||[])];
 const image=(src,alt)=>Object.assign(el('img'),{src,alt,width:96,height:96,loading:'lazy',style:'object-fit:contain'});
 const bloc=(src,alt,...boutons)=>{const f=el('figure');f.style.cssText='display:inline-block;margin:6px;vertical-align:top;text-align:center';f.append(image(src,alt),el('br'),...boutons);return f};
 const bouton=(t,f,nom)=>{const b=el('button',t);b.type='button';if(nom)b.ariaLabel=nom;b.onclick=async()=>{b.disabled=true;try{await f()}catch(e){$('#msg').textContent=e.message;b.disabled=false}};return b};
 const garder=async liste=>{const C2=(await api()).reglages.contenu;C2.galeries={...C2.galeries,[choisi]:liste};await api({action:'contenu',contenu:C2});await contenuUI();$('#msg').textContent='Photos enregistrées.'};
 const s=el('select');s.ariaLabel='Produit';for(const p of d.produits)s.add(new Option(p.nom,p.id,false,p.id===choisi));s.onchange=()=>{choisi=s.value;imagesUI()};
 const actuelles=el('div');
 photos.forEach((src,i)=>actuelles.append(bloc(src,'Photo '+(i+1),...(i?[bouton('Principale',()=>garder([src,...photos.filter(x=>x!==src)]),'Mettre la photo '+(i+1)+' en principale')]:[el('small','Principale')]),bouton('Retirer',()=>garder(photos.filter(x=>x!==src)),'Retirer la photo '+(i+1)))));
 if(!photos.length)actuelles.append(el('p',C.produits.some(p=>p.id===choisi)?'Aucune photo.':'Photo d’origine du site. La première photo ajoutée la remplacera.'));
 const ajout=el('input');Object.assign(ajout,{type:'file',accept:'image/*',multiple:true});ajout.ariaLabel='Envoyer des images';
 ajout.onchange=async()=>{let n=0;try{for(const f of ajout.files){await reduire(f);n++}}catch(e){$('#msg').textContent=e.message}await imagesUI();$('#msg').textContent=n+' image(s) envoyée(s).'};
 const biblio=el('div');
 [...envoyees,...FOURNIES].forEach((src,i)=>{const deja=photos.includes(src),a=bouton(deja?'Ajoutée':'Ajouter',()=>{if(photos.length>=8)throw Error('8 photos au maximum par produit.');return garder([...photos,src])},'Ajouter l’image '+(i+1));a.disabled=deja||!choisi;
  biblio.append(bloc(src,'Image '+(i+1),a,...(src.startsWith('img/')?[bouton('Supprimer',async()=>{if(!confirm('Supprimer cette image ?'))return;await api({action:'supprimer-image',photo:src});await imagesUI()},'Supprimer l’image '+(i+1))]:[])))});
 zone.replaceChildren(el('h2','Photos des produits'),s,actuelles,el('h2','Bibliothèque d’images'),ajout,biblio);
}
