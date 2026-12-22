// Témoignages réels saisis par le propriétaire ; les modèles ne sont jamais publiés
const MODELES=['J’ai commandé … et je l’ai reçu à … en … jour(s).','Ce que j’ai pensé du goût : …','La commande sur WhatsApp s’est passée …','Je bois ce thé … (à quel moment), et j’aime …'];
async function temoignagesUI(){
 const d=await api(),L=d.reglages.contenu.temoignages,z=el('section'),f=el('form'),lignes=[];z.id='temoignages';
 const bloc=(t={},i=lignes.length)=>{const g=el('fieldset'),I={};g.append(el('legend','Témoignage '+(i+1)));
  I.nom=champ(g,'Prénom ou nom du client',t.nom);I.ville=champ(g,'Ville (facultatif)',t.ville);I.note=champ(g,'Note sur 5 (facultatif)',t.note||'','number');I.note.min=1;I.note.max=5;
  I.texte=champ(g,'Ses mots',t.texte,'area');I.texte.placeholder='Modèle : « '+MODELES[i%4]+' »';
  I.publie=champ(g,'Publier : avis d’un vrai client, qui a donné son accord',!!t.publie,'checkbox');lignes.push(I);f.insertBefore(g,plus)};
 const plus=el('button','Ajouter un avis'),ok=el('button','Enregistrer les témoignages');plus.type='button';plus.onclick=()=>bloc();f.append(plus,ok);
 for(let i=0;i<Math.max(4,L.length);i++)bloc(L[i],i);
 f.onsubmit=async e=>{e.preventDefault();try{const C=(await api()).reglages.contenu;
   C.temoignages=lignes.map(I=>({nom:I.nom.value,ville:I.ville.value,note:+I.note.value||0,texte:I.texte.value,publie:I.publie.checked})).filter(t=>t.nom.trim()||t.texte.trim());
   if(C.temoignages.some(t=>t.publie&&!(t.nom.trim()&&t.texte.trim())))throw Error('Un avis publié doit avoir un nom et un texte.');
   await api({action:'contenu',contenu:C});await contenuUI();$('#msg').textContent='Témoignages enregistrés.'}catch(err){$('#msg').textContent=err.message}};
 z.append(el('h2','Témoignages et avis'),f);$('#t-contenu').append(z);
}
