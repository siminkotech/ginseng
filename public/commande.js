(()=>{const ouvrir=window.open;window.open=(u,...r)=>{
 try{const url=new URL(u,location);const t=url.searchParams.get('text')||'';const ref=t.match(/Réf\. commande : (\S+)/)?.[1];
  if(url.hostname==='wa.me'&&ref)fetch('/api/orders',{method:'POST',keepalive:true,body:JSON.stringify({ref,nom:t.match(/^Nom : (.*)$/m)?.[1],tel:t.match(/^Téléphone : (.*)$/m)?.[1],ville:t.match(/^Destination : (.*)$/m)?.[1],lignes:[...t.matchAll(/^• (.+) x(\d+) \(/gm)].map(m=>({nom:m[1],q:+m[2]}))})}).catch(()=>{});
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
if(pied){const f=document.createElement('form');f.id='news';f.innerHTML='<p><label>Newsletter, votre e-mail <input type="email" name="email" required></label></p><p><label><input type="checkbox" name="accord" required> J’accepte de recevoir les nouvelles de GINSENG. Retrait sur simple demande.</label></p><button class="btn b-gold">S’abonner</button><p role="status"></p>';
 f.onsubmit=async e=>{e.preventDefault();const r=await envoi('/api/newsletter',{method:'POST',body:JSON.stringify({email:f.email.value,accord:f.accord.checked})}).catch(()=>null);f.querySelector('[role=status]').textContent=r?.ok?'Inscription enregistrée.':'Inscription impossible pour le moment.'};pied.append(f)}
})();
