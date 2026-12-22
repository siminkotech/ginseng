// Paramètres : textes, images et liens de chaque page du site
const PAGES=[['commun','En-tête et pied de page (toutes les pages)','/'],['accueil','Accueil','/'],...['boutique','collections','comparateur','contact','faq','blog','suivi','cgv','confidentialite','mentions-legales','produit-boite','produit-sachet'].map(p=>[p,p,'/'+p])];
const net=s=>(s||'').replace(/[\t\n\r ]+/g,' ').trim();
async function parametresUI(){
 const z=$('#t-param'),S=(await api()).reglages.contenu.site;
 z.replaceChildren(el('h2','Paramètres du site'),el('p','Choisissez une page, modifiez, puis enregistrez. Videz un champ pour revenir à l’original.'));
 const envoyer=async modif=>{const C=(await api()).reglages.contenu;modif(C.site);await api({action:'contenu',contenu:C});await parametresUI();await contenuUI();$('#msg').textContent='Enregistré.'};
 const garde=(f,fn)=>f.onsubmit=async e=>{e.preventDefault();try{await fn()}catch(x){$('#msg').textContent=x.message}};
 const r=el('form'),R={};r.append(el('h3','Réseaux sociaux (affichés en bas de chaque page)'));
 for(const k of ['facebook','instagram','tiktok']){R[k]=champ(r,'Lien '+k,S[k],'url');R[k].placeholder='https://…'}
 r.append(el('button','Enregistrer les liens'));garde(r,()=>envoyer(s=>{for(const k in R)s[k]=R[k].value.trim()}));
 const l=el('label','Page à modifier '),sel=el('select'),f=el('form');for(const [v,t] of PAGES)sel.add(new Option(t,v));l.append(sel);z.append(r,l,f);
 const ouvrir=async()=>{
  const [page,,url]=PAGES.find(p=>p[0]===sel.value);f.replaceChildren(el('p','Chargement…'));
  const doc=new DOMParser().parseFromString(await (await fetch(url+'?original=1',{cache:'no-store'})).text(),'text/html');
  if(sel.value!==page)return;
  const ici=n=>!!(n.nodeType===1?n:n.parentElement).closest('header,footer,nav,aside')===(page==='commun');
  const T=new Set(),I=new Set(),L=new Set(),w=doc.createTreeWalker(doc.body,NodeFilter.SHOW_TEXT);
  for(let n;n=w.nextNode();)if(!n.parentElement.closest('script,style,svg')&&ici(n)&&net(n.data))T.add(net(n.data));
  for(const e of doc.body.querySelectorAll('[alt],[placeholder]'))if(ici(e))for(const a of ['alt','placeholder'])if(net(e.getAttribute(a)))T.add(net(e.getAttribute(a)));
  for(const e of doc.body.querySelectorAll('img[src]'))if(ici(e))I.add(e.getAttribute('src'));
  for(const e of doc.body.querySelectorAll('a[href]'))if(ici(e))L.add(e.getAttribute('href'));
  const E=S.edits?.[page]||{},C={t:[],i:[],l:[]};f.replaceChildren();
  const groupe=t=>{const g=el('fieldset');g.append(el('legend',t));f.append(g);return g};
  let g=groupe('Textes');
  for(const o of T){const i=champ(g,o.length>50?o.slice(0,50)+'…':o,E.t?.[o]||o,o.length>60?'area':'text');C.t.push([o,i])}
  g=groupe('Images et logo');
  for(const o of I){const v=el('img');v.src=E.i?.[o]||o;v.alt='';v.style.cssText='max-width:120px;max-height:90px;display:block';g.append(v);
   const i=champ(g,'Remplacer '+o.split('/').pop(),'','file');i.accept='image/*';const raz=champ(g,'Revenir à l’original',false,'checkbox');C.i.push([o,i,raz])}
  g=groupe('Liens');for(const o of L){const i=champ(g,o,E.l?.[o]||o);C.l.push([o,i])}
  f.append(el('button','Enregistrer la page'));
  garde(f,async()=>{const n={t:{},i:{},l:{}};$('#msg').textContent='Enregistrement…';
   for(const k of ['t','l'])for(const [o,i] of C[k]){const v=i.value.trim();if(v&&v!==o)n[k][o]=v}
   for(const [o,i,raz] of C.i){if(raz.checked)continue;const v=i.files[0]?await reduire(i.files[0]):E.i?.[o];if(v)n.i[o]=v}
   await envoyer(s=>(s.edits||={})[page]=n);$('#t-param select').value=page;$('#t-param select').onchange()});
 };
 sel.onchange=()=>ouvrir().catch(x=>$('#msg').textContent=x.message);sel.onchange();
}
