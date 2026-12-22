(()=>{const ouvrir=window.open;window.open=(u,...r)=>{
 try{const url=new URL(u,location);const t=url.searchParams.get('text')||'';const ref=t.match(/Réf\. commande : (\S+)/)?.[1];
  if(url.hostname==='wa.me'&&ref)fetch('/api/orders',{method:'POST',keepalive:true,body:JSON.stringify({ref,nom:t.match(/^Nom : (.*)$/m)?.[1],tel:t.match(/^Téléphone : (.*)$/m)?.[1],ville:t.match(/^Destination : (.*)$/m)?.[1],adresse:t.match(/^Adresse : (.*)$/m)?.[1],note:t.match(/^Note : (.*)$/m)?.[1],lignes:[...t.matchAll(/^• (.+) x(\d+) \(/gm)].map(m=>({nom:m[1],q:+m[2]}))})}).catch(()=>{});
 }catch{}
 return ouvrir.call(window,u,...r)}})();

(()=>{
let remise=null;const avant=window.open;
window.open=(u,...r)=>{try{const url=new URL(u,location);const t=url.searchParams.get('text');
 if(remise&&url.hostname==='wa.me'&&t){url.searchParams.set('text',t+'\nCode promo : '+remise.code+' (-'+remise.pct+' % sur les produits, total à confirmer)');u=url.href}}catch{}
 return avant.call(window,u,...r)};
const envoi=window.fetch;window.fetch=(u,o)=>{if(u==='/api/orders'&&remise&&o)o={...o,body:JSON.stringify({...JSON.parse(o.body),code:remise.code})};return envoi.call(window,u,o)};
const tel=document.querySelector('#ct');
if(tel){const l=document.createElement('label');l.className='f';l.textContent='Code promo ';const i=document.createElement('input'),m=document.createElement('small');m.setAttribute('role','status');l.append(i,m);document.querySelector('#cs').before(l);
 i.onchange=async()=>{remise=null;m.textContent='';if(!i.value.trim())return;const r=await envoi('/api/code?c='+encodeURIComponent(i.value.trim())).catch(()=>null);if(r?.ok){remise=await r.json();m.textContent='-'+remise.pct+' % appliqué à la confirmation'}else m.textContent='Code non valide'}}
const pied=document.querySelector('footer .wrap');
if(pied){const f=document.createElement('form');f.id='news';f.innerHTML='<p><label>Newsletter, votre e-mail <input type="email" name="email" required></label></p><p><label><input type="checkbox" name="accord" required> J’accepte de recevoir les nouvelles de GINSING. Retrait sur simple demande.</label></p><button class="btn b-gold">S’abonner</button><p role="status"></p>';
 f.onsubmit=async e=>{e.preventDefault();const r=await envoi('/api/newsletter',{method:'POST',body:JSON.stringify({email:f.email.value,accord:f.accord.checked})}).catch(()=>null);f.querySelector('[role=status]').textContent=r?.ok?'Inscription enregistrée.':'Inscription impossible pour le moment.'};pied.append(f)}
})();

// Adresse et note du client, ajoutées au message WhatsApp puis enregistrées avec la commande
(()=>{
const rang=document.querySelector('#cn')?.closest('.row');if(!rang)return;
const champ=(titre,balise,id,max)=>{const l=document.createElement('label'),i=document.createElement(balise);l.className='f';l.htmlFor=i.id=id;l.textContent=titre;i.maxLength=max;i.style.cssText='width:100%;box-sizing:border-box;font:inherit;padding:.6rem';return[l,i]};
const [la,a]=champ('Adresse de livraison (facultatif)','input','cad',200),[ln,n]=champ('Note pour la commande (facultatif)','textarea','cno',500);
a.autocomplete='street-address';n.rows=2;rang.after(la,a,ln,n);
const avant=window.open,une=v=>v.replace(/\s+/g,' ').trim();
window.open=(u,...r)=>{try{const url=new URL(u,location);let t=url.searchParams.get('text');
 if(url.hostname==='wa.me'&&t?.includes('Réf. commande')){if(une(a.value))t+='\nAdresse : '+une(a.value);if(une(n.value))t+='\nNote : '+une(n.value);url.searchParams.set('text',t);u=url.href}}catch{}
 return avant.call(window,u,...r)};
})();

// Campagne d'origine : retenue 30 jours dans ce navigateur, jointe à la commande
(()=>{
const envoi=window.fetch,c=new URL(location).searchParams.get('c');
try{if(c&&/^c[a-z0-9]{1,20}$/.test(c)){localStorage.setItem('ginsing_campagne',JSON.stringify({c,fin:Date.now()+30*864e5}));
 if(!sessionStorage.getItem('vu_'+c)){sessionStorage.setItem('vu_'+c,'1');envoi('/api/visite',{method:'POST',body:JSON.stringify({c})}).catch(()=>{})}}}catch{}
window.fetch=(u,o)=>{if(u==='/api/orders'&&o?.body)try{const m=JSON.parse(localStorage.getItem('ginsing_campagne'));if(m&&m.fin>Date.now())o={...o,body:JSON.stringify({...JSON.parse(o.body),campagne:m.c})}}catch{}return envoi.call(window,u,o)};
})();
