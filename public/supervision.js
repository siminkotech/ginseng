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

// Accueil en blocs et diagrammes
(()=>{
const q=s=>document.querySelector(s),zone=q('#zone'),nav=zone?.querySelector('nav');if(!nav)return;
const n=(t,x='',c='')=>{const e=document.createElement(t);e.textContent=x;e.className=c;return e};
const T=[['bord','📊 Statistiques','Ventes et diagrammes'],['cmd','🧾 Commandes','Suivi et statuts'],['stk','📦 Stock','Quantités et ruptures'],['clients','👥 Clients','Historique et contacts'],['produits','🍵 Produits','Prix, photos, promotions'],['contenu','🖥️ Contenu','Textes, pages et apparence'],['boost','🚀 Booster','Réseaux sociaux'],['outils','🔐 Sécurité','Mot de passe, sauvegarde, journal']];
// En-tête : titre et menu au même niveau ; menu tiroir sur téléphone
const tete=n('header');tete.id='tete';
const burger=n('button','☰');burger.type='button';burger.id='burger';burger.setAttribute('aria-label','Ouvrir le menu');
const menu=v=>{tete.classList.toggle('ouvert',v);document.body.style.overflow=v?'hidden':'';burger.textContent=v?'✕':'☰';burger.setAttribute('aria-expanded',v)};
burger.onclick=()=>menu(!tete.classList.contains('ouvert'));
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
nav.addEventListener('click',e=>{if(e.target.closest('button')){menu(false);scrollTo({top:0,behavior:'smooth'})}});
// Centre de supervision, en bas de page
const centre=n('div');centre.id='centre';const tuiles=n('div');tuiles.id='tuiles';
const ouvrir=o=>{nav.querySelector(`[data-o="${o==='boost'?'bord':o}"]`).click();if(o==='boost')q('#boost').scrollIntoView({behavior:'smooth'})};
for(const [o,t,d] of T){const b=n('button');b.type='button';const v=n('b','›');v.id='n-'+o;const eq=n('span','','onde');for(let i=0;i<16;i++){const x=n('i');x.style.animationDelay=(i*137%900)/-600+'s';eq.append(x)}b.append(n('strong',t),v,eq,n('small',d));b.onclick=()=>ouvrir(o);tuiles.append(b)}
const installer=()=>{tete.append(q('h1'),burger,nav);zone.prepend(tete);centre.append(n('h2','Centre de supervision'),q('#barre'),tuiles);
 const bord=q('#t-bord'),vente=q('#vente');const ecran=n('div'),gauche=n('div'),periode=n('div');ecran.id='ecran';gauche.id='gauche';periode.id='periode';
 periode.append(...bord.querySelectorAll(':scope>label'));gauche.append(bord.querySelector('h2'),periode,q('#kpi'));ecran.append(gauche,centre);bord.prepend(ecran,q('#boost'));bord.append(vente.previousElementSibling,vente)};
const stats=n('div');stats.id='stats';q('#kpi').after(stats);
const bloc=(titre,lignes,couleur)=>{const a=n('article');a.append(n('h3',titre));const max=Math.max(1,...lignes.map(l=>l[1]));
 for(const [nom,v] of lignes){const l=n('div','','ligne'),i=n('i');i.style.width=v/max*100+'%';if(couleur)i.style.setProperty('--c',couleur);l.append(n('span',nom),i,n('b',v.toLocaleString('fr-FR')));a.append(l)}
 if(!lignes.length)a.append(n('p','Aucune donnée pour le moment.'));return a};
const COUL=['#22d3ee','#a78bfa','#f5bd20','#fb923c','#60a5fa','#00e5a0','#ff4d5e'];
const dessiner=d=>{const C=d.commandes,total=C.length;
 const S=d.statuts.map((s,i)=>[s,C.filter(c=>c.statut===s).length,COUL[i]]);let a=0;
 const anneau=n('article'),rond=n('div','','donut');rond.style.background=total?'conic-gradient('+S.map(([,v,c])=>`${c} ${a/total*360}deg ${(a+=v)/total*360}deg`).join(',')+')':'#123';
 rond.append(n('span',total));anneau.append(n('h3','Statut des commandes'),rond);
 for(const [s,v,c] of S)if(v){const p=n('div','● '+s+' : '+v);p.style.color=c;anneau.append(p)}
 const jours=[...Array(7)].map((_,i)=>{const j=new Date(Date.now()-(6-i)*864e5).toISOString().slice(0,10);return[j.slice(8)+'/'+j.slice(5,7),C.filter(c=>c.cree.startsWith(j)).length]});
 const top={};for(const c of C)if(c.statut!=='annulée')for(const l of JSON.parse(c.lignes))top[l.nom]=(top[l.nom]||0)+l.q;
 stats.replaceChildren(anneau,bloc('Commandes sur 7 jours',jours,'#22d3ee'),bloc('Produits les plus demandés',Object.entries(top).sort((x,y)=>y[1]-x[1]).slice(0,6),'#f5bd20'),
  bloc('Visites par source',Object.entries(d.visites||{}),'#a78bfa'),bloc('Niveau des stocks',d.stock.slice(0,10).map(s=>[d.articles.find(p=>p.id===s.id)?.nom||s.id,s.qte])));
 const N={bord:C.filter(c=>['confirmée','en préparation','expédiée','livrée'].includes(c.statut)).reduce((s,c)=>s+c.total,0).toLocaleString('fr-FR')+' GNF',cmd:total,stk:d.stock.filter(s=>s.qte<=s.seuil).length+' alerte(s)',clients:new Set(C.map(c=>c.tel)).size,produits:d.produits.length};
 for(const [k,v] of Object.entries(N))q('#n-'+k).textContent=v};
const origine=window.tableau;let ouvert=false;
window.tableau=d=>{origine(d);if(!ouvert){ouvert=true;installer()}dessiner(d)};
})();

// Ajustement automatique à l'écran et actualisation des chiffres
(()=>{
const q=s=>document.querySelector(s);
const ajuster=()=>{const e=q('#ecran');if(!e)return;e.style.zoom=1;if(innerWidth<1000||!e.offsetHeight)return;
 e.style.zoom=Math.min(1,Math.max(.7,(innerHeight-(q('#tete')?.offsetHeight||0)-24)/e.offsetHeight))};
addEventListener('resize',ajuster);
const origine=window.tableau;window.tableau=d=>{origine(d);setTimeout(ajuster,50)};
setInterval(()=>{const b=q('#t-bord');if(!document.hidden&&b&&!q('#zone').hidden&&!b.hidden&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName))charger()},60000);
})();

// Salle de contrôle animée : un agent patrouille, un opérateur observe
(()=>{
const g=document.querySelector('#gauche')||null;
const creer=()=>{const z=document.querySelector('#gauche');if(!z||document.querySelector('#salle'))return;
const d=document.createElement('div');d.id='salle';d.setAttribute('aria-hidden','true');
d.innerHTML=`<p id="bulle"></p>
<div class="agent"><svg viewBox="0 0 60 110"><circle class="peau" cx="30" cy="18" r="12"/><path class="casque" d="M16 17a14 14 0 0 1 28 0M44 17v7h-9"/><path class="bras b1" d="M30 36L20 62"/><path class="jambe j1" d="M30 68L24 104"/><path class="jambe j2" d="M30 68L36 104"/><path class="torse" d="M30 34v36"/><path class="bras b2" d="M30 36L42 60"/><rect class="tablette" x="37" y="54" width="14" height="10" rx="2"/></svg></div>
<svg class="poste" viewBox="0 0 170 110"><rect class="ecr" x="78" y="12" width="40" height="30" rx="3"/><rect class="ecr e2" x="123" y="22" width="40" height="30" rx="3"/><path class="trace" d="M82 32h7l4-12 6 18 5-10h10M127 44v-8m8 8v-15m8 15v-11m8 11V30"/><path class="meuble" d="M62 66h106M150 66v38M30 40v46h30M45 86v18M33 104h24"/><circle class="peau tete" cx="42" cy="30" r="11"/><path class="torse" d="M42 44L40 82h30v22M46 52l16 14h14"/></svg>`;
z.append(d);
const dire=()=>d.querySelector('#bulle').textContent=(document.querySelector('#alertes')?.textContent||'')+' · Je surveille la boutique';dire();setInterval(dire,3000)};
const origine=window.tableau;window.tableau=x=>{origine(x);creer();dispatchEvent(new Event('resize'))};
})();
