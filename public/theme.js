(()=>{
const q=(s,r=document)=>r.querySelector(s),n=(t,x='',c='')=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;return e};
const zone=q('#zone'),nav=q('nav',zone),bord=q('#t-bord');if(!nav||!bord)return;
const gnf=v=>v.toLocaleString('fr-FR')+' GNF',OK=['confirmée','en préparation','expédiée','livrée'];
const aller=o=>q(`[data-o="${o}"]`,nav).click();
const bouton=(t,f,c)=>{const b=n('button',t,c);b.type='button';b.onclick=f;return b};
const ICO={bord:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',cmd:'M3 4h2l2 12h11l2-8H6M9 20h.1M17 20h.1',stk:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',clients:'M8 11a4 4 0 100-8 4 4 0 000 8M1 21c0-8 14-8 14 0M17 4a4 4 0 010 7M18 15c3 0 5 2 5 6',produits:'M12 3l9 9-9 9-9-9V3zM8 8h.1',contenu:'M5 3h10l4 4v14H5zM8 11h8M8 15h8',outils:'M12 12a5 5 0 100-10 5 5 0 000 10M3 22c0-10 18-10 18 0'};
const icone=o=>{const s=n('span');s.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[o]||ICO.contenu}"/></svg>`;return s};
let D,jours=7,pret=false,cat={};
const menu=v=>document.body.classList.toggle('menu',v);
function installer(){pret=true;document.body.classList.add('g');
 const cote=n('aside'),marque=n('div','','marque'),logo=n('img');logo.src='assets/logo-clair.png';logo.alt='GINSENG';marque.append(logo,n('small','Santé • Vitalité • Bien-être'));
 for(const b of nav.querySelectorAll('button'))b.prepend(icone(b.dataset.o));
 nav.addEventListener('click',()=>{menu(false);scrollTo(0,0)});
 cote.append(marque,nav,n('p','Le thé au ginseng, une source naturelle de bien-être','mot'),bouton('Déconnexion',()=>location.reload(),'sortie'));
 const haut=n('div','','haut'),ch=n('input');ch.type='search';ch.placeholder='Rechercher un produit, une commande…';ch.setAttribute('aria-label','Rechercher');
 ch.oninput=()=>{const v=ch.value.toLowerCase();for(const e of zone.querySelectorAll(':scope>section:not([hidden]) :is(article,fieldset,#stock label,.prod)'))e.classList.toggle('hors',!e.textContent.toLowerCase().includes(v))};
 const cloche=bouton('🔔',()=>aller('cmd'),'cloche');cloche.append(n('b'));
 haut.append(bouton('☰',()=>menu(!document.body.classList.contains('menu')),'burger'),ch,cloche,n('span','Administrateur','qui'));
 zone.prepend(cote,haut,bouton('',()=>menu(false),'voile'));
 const acc=n('div');acc.id='acc';bord.prepend(acc);
}
const serie=(nb,pas,f)=>[...Array(nb)].map((_,i)=>{const fin=Date.now()-(nb-1-i)*pas*864e5,deb=fin-pas*864e5;return{j:new Date(fin),v:f(D.commandes.filter(c=>{const t=Date.parse(c.cree);return t>deb&&t<=fin}))}});
const ca=l=>l.filter(c=>OK.includes(c.statut)).reduce((s,c)=>s+c.total,0);
const courbe=(v,h=40,w=100)=>{const m=Math.max(1,...v),p=v.map((x,i)=>`${i*w/(v.length-1)},${h-2-x/m*(h-6)}`).join(' ');return`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polygon points="0,${h} ${p} ${w},${h}"/><polyline points="${p}"/></svg>`};
const carte=(titre,valeur,o,f,or)=>{const a=n('div','','kc'+(or?' or':''));a.append(icone(o),n('strong',valeur),n('small',titre));
 if(f){const s=serie(14,1,f).map(x=>x.v),av=s.slice(0,7).reduce((x,y)=>x+y,0),ap=s.slice(7).reduce((x,y)=>x+y,0),g=n('i');g.innerHTML=courbe(s.slice(7));a.append(g);if(av){const p=Math.round((ap-av)/av*100);a.append(n('em',(p<0?'↓ ':'↑ +')+p+' % sur 7 j'))}}return a};
function ventes(box){const[nb,pas]={7:[7,1],30:[30,1],90:[13,7],365:[12,30]}[jours],s=serie(nb,pas,ca),m=Math.max(...s.map(x=>x.v));
 const t=n('div','','tetiere'),per=n('div','','per');for(const[k,l]of[[7,'7 jours'],[30,'30 jours'],[90,'3 mois'],[365,'1 an']])per.append(bouton(l,()=>{jours=k;ventes(box)},k===jours?'actif':''));t.append(n('h3','Évolution des ventes'),per);
 const g=n('div','','graf');g.innerHTML=courbe(s.map(x=>x.v),220,600);
 const axe=n('div','','axe');s.filter((_,i)=>i%Math.ceil(nb/7)===0).forEach(x=>axe.append(n('span',x.j.toLocaleDateString('fr-FR',{day:'numeric',month:'short'}))));
 box.replaceChildren(t,n('p',m?'Maximum : '+gnf(m):'Aucune vente confirmée sur cette période.'),g,axe)}
const bloc=(titre,o,texte)=>{const b=n('div','','bloc'),t=n('div','','tetiere');t.append(n('h3',titre));if(o)t.append(bouton(texte,()=>aller(o),'lien'));b.append(t);return b};
const barres=(titre,l)=>{const b=bloc(titre),m=Math.max(1,...l.map(x=>x[1]));for(const[k,v]of l){const r=n('div','','ligne'),i=n('i');i.style.width=v/m*100+'%';r.append(n('span',k),i,n('b',v));b.append(r)}if(!l.length)b.append(n('p','Aucune donnée.'));return b};
function dessiner(){const C=D.commandes,acc=q('#acc'),neuf=C.filter(c=>c.statut==='nouvelle').length;q('.cloche b').textContent=neuf||'';
 const ban=n('div','','ban'),tx=n('div');tx.append(n('h2','Bonjour ! 👋'),n('p','Bienvenue sur votre espace d’administration GINSENG'),n('span','Gérez votre boutique en toute simplicité'));ban.append(tx);
 const cartes=n('div','','cartes');cartes.append(carte('Commandes',C.length,'cmd',l=>l.length),carte('Chiffre d’affaires',gnf(ca(C)),'bord',ca,1),carte('Clients',new Set(C.map(c=>c.tel)).size,'clients',l=>new Set(l.map(c=>c.tel)).size),carte('Unités en stock',D.stock.reduce((s,x)=>s+x.qte,0),'stk',null,1));
 const v=n('div','','bloc');ventes(v);
 const rec=bloc('Commandes récentes','cmd','Voir toutes →');for(const c of [...C].sort((a,b)=>b.cree.localeCompare(a.cree)).slice(0,5)){const r=n('div','','cmdl'),g=n('div'),d=n('div');g.append(n('b',c.ref),n('small',new Date(c.cree).toLocaleString('fr-FR')));d.append(n('b',c.nom),n('small',c.tel+' · '+c.ville));r.append(g,d,n('b',gnf(c.total)),n('em',c.statut));r.lastChild.dataset.s=c.statut;rec.append(r)}
 if(!C.length)rec.append(n('p','Aucune commande pour le moment.'));
 const pr=bloc('Nos produits','produits','Voir tous les produits →'),gr=n('div','','prods');for(const[id,p]of Object.entries(cat).filter(([,p])=>p.t==='p').slice(0,4)){const c=n('div','','prod'),i=n('img'),s=D.stock.find(x=>x.id===id);i.src=p.i;i.alt=p.n;c.append(i,n('b',p.n),n('strong',gnf(p.p)),n('small',(p.a?'● Disponible':'○ Indisponible')+(s?' · '+s.qte:'')),bouton('Voir détails',()=>aller('produits')));gr.append(c)}pr.append(gr);
 const promo=n('div','','promo'),a=n('a','Découvrir la boutique →');a.href='/boutique';a.target='_blank';promo.append(n('span','La boutique en ligne'),n('h2','Thé au Ginseng'),a);
 const top={};for(const c of C)if(c.statut!=='annulée')for(const l of JSON.parse(c.lignes))top[l.nom]=(top[l.nom]||0)+l.q;
 const r1=n('div','','duo'),r2=n('div','','duo'),r3=n('div','','quatre');r1.append(v,rec);r2.append(pr,promo);
 r3.append(barres('Statuts',D.statuts.map(s=>[s,C.filter(c=>c.statut===s).length])),barres('Plus demandés',Object.entries(top).sort((x,y)=>y[1]-x[1]).slice(0,5)),barres('Visites par source',Object.entries(D.visites||{})),barres('Stocks',D.stock.slice(0,6).map(s=>[cat[s.id]?.n||s.id,s.qte])));
 const boost=n('div','','bloc reseaux');boost.append(n('h3','Booster / Sponsoriser'));const u=encodeURIComponent(location.origin+'/boutique');
 for(const[t,h]of[['WhatsApp','https://wa.me/?text='+u],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+u],['Instagram','https://www.instagram.com/'],['TikTok','https://ads.tiktok.com/']]){const l=n('a',t);l.href=h;l.target='_blank';l.rel='noopener';boost.append(l)}
 acc.replaceChildren(ban,cartes,r1,r2,r3,boost,n('h2','Détails par période et vente directe'))}
const origine=window.tableau;window.tableau=d=>{origine(d);D=d;if(!pret)installer();dessiner();fetch('/catalog.json').then(r=>r.json()).then(c=>{cat=c.items;dessiner()}).catch(()=>{})};
setInterval(()=>{if(pret&&!document.hidden&&!bord.hidden&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName))charger()},60000);
})();
