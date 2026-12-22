// Boutons d'enregistrement : atténués sans modification, lumineux dès qu'un champ change
(()=>{
const css=document.createElement('style');
css.textContent='button.enr{transition:opacity .25s,filter .25s,box-shadow .25s,transform .1s}button.enr:not(.modifie){opacity:.45!important;filter:saturate(.5)}button.enr.modifie{opacity:1!important;filter:brightness(1.15);box-shadow:0 0 0 3px #F5BD2088}button.enr:active{transform:scale(.97)}button.enr.occupe{pointer-events:none;cursor:wait;opacity:.7!important}#msg{transition:opacity .25s}';
document.head.append(css);
const zone=b=>b.closest('form')||b.closest('details,article')||b.previousElementSibling;
const signature=z=>[...z.querySelectorAll('article'===z.localName?'input':'input,textarea,select')].map(i=>i.type==='checkbox'?i.checked:i.type==='file'?i.files.length:i.value).join('\u0001');
const est=b=>/^Enregistrer/.test(b.textContent)||(b.textContent==='Ajouter'&&b.closest('form'));
const base=new WeakMap();let dernier=null;
const maj=b=>b.classList.toggle('modifie',signature(zone(b))!==base.get(b));
const repartir=b=>{if(b.isConnected&&zone(b)){base.set(b,signature(zone(b)));maj(b)}};
const equiper=()=>{for(const b of document.querySelectorAll('button:not(.enr)'))if(est(b)&&zone(b)){b.classList.add('enr');repartir(b)}};
new MutationObserver(equiper).observe(document.body,{childList:true,subtree:true});equiper();
for(const t of['input','change'])document.addEventListener(t,()=>{for(const b of document.querySelectorAll('button.enr'))maj(b)});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.classList.contains('enr')){const z=zone(b);if(z.localName==='form'&&!z.checkValidity())return;dernier=b;b.classList.add('occupe');setTimeout(()=>b.classList.remove('occupe'),8000)}
 // « Modifier » et « Annuler » rechargent un formulaire : nouveau point de départ
 else if(/^(Modifier|Annuler)$/.test(b.textContent))setTimeout(()=>document.querySelectorAll('button.enr').forEach(repartir))},true);
const msg=document.querySelector('#msg');
new MutationObserver(()=>{const v=msg.textContent;if(!dernier||!v||v.endsWith('…'))return;dernier.classList.remove('occupe');if(/enregistr/i.test(v)&&!/impossible|pas pu/i.test(v))repartir(dernier);dernier=null}).observe(msg,{childList:true});
// Après un enregistrement, l'écran reste à la même place et les blocs ouverts le restent
const nom=d=>d.querySelector('summary')?.textContent.replace(/ (\(désactivé\)|★)/g,''),origine=contenuUI;
contenuUI=async()=>{const y=scrollY,ouverts=new Set([...document.querySelectorAll('#zone details[open]')].map(nom)),z=document.querySelector('#zone');
 z.style.minHeight=z.offsetHeight+'px';
 try{await origine()}finally{for(const d of z.querySelectorAll('details'))if(ouverts.has(nom(d)))d.open=true;z.style.minHeight='';scrollTo(0,y)}};
})();
