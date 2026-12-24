(()=>{
const $=s=>document.querySelector(s),grille=$('.pgrid');if(!grille)return;const cartes=[...grille.children];
const net=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase(),prix=c=>+c.dataset.price;
const max=Math.max(0,...cartes.map(prix)),curseur=$('#pmax');Object.assign(curseur,{min:0,max,step:1,value:max});
const types=()=>[...document.querySelectorAll('#bcat input:checked')].map(i=>i.value);
const filtrer=(refaire)=>{const q=net($('#bq').value.trim()),sens=+$('#btri').value,t=types();let n=0;
 $('#plabel').textContent='Jusqu’à '+(+curseur.value).toLocaleString('fr-FR')+' GNF';
 for(const c of sens?[...cartes].sort((a,b)=>(!prix(a)-!prix(b))||sens*(prix(a)-prix(b))):cartes){
  const texte=net(['.k','h3','.pb p'].map(s=>c.querySelector(s)?.textContent||'').join(' '));
  c.hidden=!((!t.length||t.includes(c.dataset.col))&&prix(c)<=+curseur.value&&texte.includes(q)&&!($('#bstock').checked&&c.querySelector('[data-act="add"]')?.disabled));
  if(!c.hidden)n++;if(refaire)grille.append(c)}
 $('#bnb').textContent=n?n+(n>1?' produits':' produit'):cartes.length?'Aucun produit trouvé. Réinitialisez les filtres.':''};
for(const v of new Set(cartes.map(c=>c.dataset.col).filter(Boolean))){
 const l=document.createElement('label'),i=Object.assign(document.createElement('input'),{type:'checkbox',value:v}),b=document.createElement('b');
 l.className='chk';b.textContent=cartes.filter(c=>c.dataset.col===v).length;l.append(i,' '+v,b);$('#bcat').append(l)}
let attente;$('.bq-f').addEventListener('input',()=>{cancelAnimationFrame(attente);attente=requestAnimationFrame(()=>filtrer())});$('#btri').onchange=()=>filtrer(true);
$('#breset').onclick=()=>{$('#bq').value='';curseur.value=max;$('#bstock').checked=false;for(const i of document.querySelectorAll('#bcat input'))i.checked=false;filtrer()};
$('.bq-f').hidden=false;if(matchMedia('(max-width:760px)').matches)$('.bq-f details').open=false;filtrer();
})();
