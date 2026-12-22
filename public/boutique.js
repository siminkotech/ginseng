(()=>{
const $=s=>document.querySelector(s),grille=$('.pgrid');if(!grille)return;const cartes=[...grille.children];let cat='';
const net=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const filtrer=()=>{const q=net($('#bq').value.trim()),sens=+$('#btri').value;let n=0;
 for(const c of sens?[...cartes].sort((a,b)=>sens*(a.dataset.price-b.dataset.price)):cartes){
  c.hidden=!((!cat||c.dataset.col===cat)&&net(c.querySelector('.pb').firstElementChild.textContent+' '+c.querySelector('h3').textContent+' '+(c.querySelector('.pb p')?.textContent||'')).includes(q));
  if(!c.hidden)n++;grille.append(c)}
 $('#bnb').textContent=n?n+(n>1?' produits':' produit'):'Aucun produit trouvé. Essayez un autre mot ou choisissez « Tout ».'};
for(const c of ['',...new Set(cartes.map(c=>c.dataset.col).filter(Boolean))]){
 const b=Object.assign(document.createElement('button'),{type:'button',textContent:c||'Tout'});b.setAttribute('aria-pressed',!c);
 b.onclick=()=>{cat=c;for(const x of $('#bcat').children)x.setAttribute('aria-pressed',x===b);filtrer()};$('#bcat').append(b)}
$('#bq').oninput=$('#btri').onchange=filtrer;$('.outils').hidden=false;filtrer();
})();
