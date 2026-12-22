// « Demander le prix » : le produit va au panier, puis la demande part sur WhatsApp et dans l'administration
(()=>{
const CLE='ginseng_demandes',$=(s,r=document)=>r.querySelector(s),panier=$('#cart'),lignes=$('#lines');if(!panier||!lignes)return;
const lire=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
let D=Array.isArray(lire(CLE))?lire(CLE):[];
const el=(n,t)=>{const e=document.createElement(n);if(t!=null)e.textContent=t;return e};
const bloc=el('div'),pied=el('div');lignes.after(bloc);$('#cs').after(pied);
const style=el('style');style.textContent='#cart.demandes-seules :is(#lines,.sums){display:none!important}#cart .db>div>.ln{grid-template-columns:64px 1fr auto}';document.head.append(style);
const badge=()=>{const n=Object.values(lire('ginseng_cart_v3')||{}).reduce((s,q)=>s+q,0)+D.reduce((s,d)=>s+d.q,0),t=String(n||'');for(const b of document.querySelectorAll('[data-bdg="cart"]'))if(b.textContent!==t)b.textContent=t};
const sauver=()=>{try{localStorage.setItem(CLE,JSON.stringify(D))}catch{}afficher()};
function afficher(){
 panier.classList.toggle('demandes-seules',D.length>0&&!Object.keys(lire('ginseng_cart_v3')||{}).length);
 bloc.replaceChildren();pied.replaceChildren();badge();bloc.style.padding=D.length?'0 24px':'0';if(!D.length)return;
 bloc.append(el('h3','Prix à confirmer'));
 for(const d of D){
  const l=el('div'),img=el('img'),txt=el('div'),q=el('div');l.className='ln';q.className='q';img.src=d.photo;img.alt='';img.width=img.height=64;
  const bouton=(t,nom,f)=>{const b=el('button',t);b.type='button';b.setAttribute('aria-label',nom+' '+d.nom);b.onclick=()=>{f();D=D.filter(x=>x.q>0);sauver()};return b};
  q.append(bouton('−','Retirer un',()=>d.q--),el('b',d.q),bouton('+','Ajouter un',()=>d.q<99&&d.q++));
  txt.append(el('b',d.nom),el('p','Prix sur demande'),q);const x=bouton('×','Supprimer',()=>d.q=0);x.className='rm';
  l.append(img,txt,x);bloc.append(l);
 }
 const msg=el('p');msg.id='dmsg';msg.setAttribute('role','alert');pied.append(msg);activer();
}
// Un seul bouton pour toute la commande
function activer(){const b=$('#cs');if(D.length&&b.disabled)b.disabled=false}
async function commander(msg){
 const v=s=>($(s)?.value||'').replace(/\s+/g,' ').trim(),nom=v('#cn'),tel=v('#ct'),chiffres=tel.replace(/\D/g,'');
 if(nom.length<2||chiffres.length<8||chiffres.length>15){msg.textContent='Indiquez votre nom et un numéro de téléphone valide.';$(nom.length<2?'#cn':'#ct').focus();return}
 msg.textContent='Envoi…';
 // Fenêtre ouverte dès le clic, sinon le navigateur la bloque
 const fen=window.open('','_blank'),P=Object.entries(lire('ginseng_cart_v3')||{}),ref='GIN-'+new Date().toISOString().slice(2,10).replace(/-/g,'')+'-'+Math.random().toString(36).slice(2,6).toUpperCase().padEnd(4,'X');
 try{
  const cat=P.length?(await(await fetch('/catalog.json')).json()).items:{},L=P.filter(([id])=>cat[id]).map(([id,q])=>({...cat[id],q}));
  const gnf=n=>n.toLocaleString('fr-FR')+' GNF',total=L.reduce((s,l)=>s+l.p*l.q,0),o=$('#ville')?.selectedOptions[0];
  const libre=Number(o?.dataset.free)||0,frais=!L.length||(libre&&total>=libre)?0:Number(o?.dataset.fee)||0;
  const ville=o?.textContent||'',adresse=v('#cad'),note=v('#cno');
  const texte=['Bonjour, je souhaite commander :','',...L.map(l=>'• '+l.n+' x'+l.q+' ('+gnf(l.p*l.q)+')'),...D.map(d=>'• '+d.nom+' x'+d.q+' (prix à confirmer)'),'',
   'Livraison : '+(frais?gnf(frais):'à confirmer'),'Total : '+(L.length?gnf(total+frais)+' + ':'')+'prix à confirmer','Images : '+location.origin+'/demande?ref='+ref+'&p='+D.map(d=>d.id+'.'+d.q).join(','),'',
   'Nom : '+nom,'Téléphone : '+tel,'Destination : '+ville,adresse&&'Adresse : '+adresse,note&&'Note : '+note,'Réf. : '+ref].filter(x=>x||x==='').join('\n');
  const envoi=fetch('/api/orders',{method:'POST',keepalive:true,body:JSON.stringify({ref,nom,tel,ville,adresse,note,lignes:[...L.map(l=>({nom:l.n,q:l.q})),...D.map(d=>({id:d.id,q:d.q,demande:true}))]})});
  const numero=$('.fab')?.href.match(/wa\.me\/(\d+)/)?.[1]||'224610640982',url='https://wa.me/'+numero+'?text='+encodeURIComponent(texte);
  const ouvrirWa=()=>{if(fen){fen.opener=null;fen.location=url}else location.href=url};
  const r=await envoi.catch(()=>null);
  if(!r?.ok){ouvrirWa();msg.textContent='Envoyez bien le message WhatsApp : la commande n’a pas pu être enregistrée sur le site.';return}
  D=[];localStorage.setItem(CLE,'[]');localStorage.setItem('ginseng_cart_v3','{}');sessionStorage.setItem('ginseng_ok',ref);
  ouvrirWa();if(fen)location.reload();
 }catch{fen?.close();msg.textContent='Connexion instable : réessayez dans un instant.'}
}
let occupe=false;
document.addEventListener('click',e=>{
 if(!D.length||!e.target.closest('#cs'))return;e.preventDefault();e.stopImmediatePropagation();
 if(!occupe){occupe=true;commander($('#dmsg')).finally(()=>occupe=false)}
},true);
document.addEventListener('click',e=>{
 const a=e.target.closest('article[data-vitrine] a[href*="wa.me"]');if(!a)return;e.preventDefault();
 const c=a.closest('article'),id=c.dataset.vitrine,d=D.find(x=>x.id===id);
 if(d)d.q=Math.min(99,d.q+1);else D.push({id,q:1,nom:$('h3',c).textContent.trim(),photo:$('img',c).getAttribute('src')});
 sauver();$('[data-open="cart"]')?.click();
});
new MutationObserver(()=>{panier.classList.toggle('demandes-seules',D.length>0&&!Object.keys(lire('ginseng_cart_v3')||{}).length);badge();activer()}).observe(lignes,{childList:true});
for(const b of document.querySelectorAll('[data-bdg="cart"]'))new MutationObserver(badge).observe(b,{childList:true});
afficher();
const ok=sessionStorage.getItem('ginseng_ok');
if(ok){sessionStorage.removeItem('ginseng_ok');const t=$('#toast');if(t){t.textContent='Commande '+ok+' enregistrée ✓';t.classList.add('on');setTimeout(()=>t.classList.remove('on'),6000)}}
})();
// Le site se met à jour seul après un enregistrement dans l'administration
(()=>{
let version;
const voir=async()=>{if(document.hidden)return;try{const {v}=await(await fetch('/api/version',{cache:'no-store'})).json();
 if(!version)version=v;else if(v!==version&&!document.querySelector('.dr.open,.srch.open')&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))location.reload()}catch{}};
voir();setInterval(voir,20000);document.addEventListener('visibilitychange',voir);
if(window.BroadcastChannel)new BroadcastChannel('ginseng').onmessage=voir;
})();
