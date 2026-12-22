// Habillage « centre de supervision » : barre d'état, alertes et panneau Booster
(()=>{
const q=s=>document.querySelector(s),zone=q('#zone'),bord=q('#t-bord');if(!zone||!bord)return;
const barre=document.createElement('div');barre.id='barre';
barre.innerHTML='<span><i class="led"></i><b id="etat"></b></span><span id="horloge"></span><span id="alertes"></span><i class="radar" aria-hidden="true"></i>';
zone.prepend(barre);
const reseau=()=>{q('#etat').textContent=navigator.onLine?'RÉSEAU EN LIGNE':'HORS LIGNE';barre.querySelector('.led').classList.toggle('ko',!navigator.onLine)};
addEventListener('online',reseau);addEventListener('offline',reseau);reseau();
const heure=()=>q('#horloge').textContent=new Date().toLocaleString('fr-FR');setInterval(heure,1000);heure();
const alerter=()=>{let n=0;for(const d of q('#kpi').children){const t=d.firstChild.textContent,v=parseInt(d.querySelector('b').textContent,10),a=(t==='Nouvelles'||t==='En rupture')&&v>0;d.classList.toggle('alerte',a);if(a)n+=v}
 q('#alertes').textContent=n?'⚠ '+n+' ALERTE(S)':'AUCUNE ALERTE'};
new MutationObserver(alerter).observe(q('#kpi'),{childList:true});
const R=[['WhatsApp','#25d366','https://wa.me/?text='+encodeURIComponent('Découvrez GINSING : '+location.origin+'/boutique'),'<path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-.9.8-2.3-2.3.8-.9-1-2z"/>'],
 ['Facebook','#4b93ff','https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(location.origin+'/boutique'),'<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>'],
 ['Instagram','#ff5c9d','https://www.instagram.com/','<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>'],
 ['TikTok','#2ff3ee','https://ads.tiktok.com/','<path d="M15 3v11a4.5 4.5 0 1 1-4.5-4.5M15 3c.3 2.4 2 4.2 4.5 4.5"/>']];
const boost=document.createElement('div');boost.id='boost';
boost.innerHTML='<h3>Booster / Sponsoriser</h3><div class="reseaux">'+R.map(([n,c,u,i])=>`<a style="--c1:${c}" href="${u}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>${n}</a>`).join('')+'</div><p>Ces boutons ouvrent le réseau. Le budget et le paiement de la publicité se règlent sur sa plateforme.</p>';
bord.append(boost);
})();
