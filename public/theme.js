(()=>{
const q=(s,r=document)=>r.querySelector(s),n=(t,x='',c='')=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;return e};
const zone=q('#zone'),nav=q('nav',zone),bord=q('#t-bord');if(!nav||!bord)return;
const gnf=v=>v.toLocaleString('fr-FR')+' GNF',OK=['confirmée','en préparation','expédiée','livrée'];
const aller=o=>q(`[data-o="${o}"]`,nav).click();
const bouton=(t,f,c)=>{const b=n('button',t,c);b.type='button';b.onclick=f;return b};
const ICO={"bord": "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />", "cmd": "<path d=\"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z\" /><path d=\"M3 6h18\" /><path d=\"M16 10a4 4 0 0 1-8 0\" />", "produits": "<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\" /><path d=\"M12 22V12\" /><path d=\"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7\" /><path d=\"m7.5 4.27 9 5.15\" />", "stk": "<path d=\"m16 16 2 2 4-4\" /><path d=\"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14\" /><path d=\"m7.5 4.27 9 5.15\" /><polyline points=\"3.29 7 12 12 20.71 7\" /><line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"12\" />", "clients": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /><circle cx=\"9\" cy=\"7\" r=\"4\" /><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /><path d=\"M16 3.13a4 4 0 0 1 0 7.75\" />", "promo": "<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\" /><circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />", "contenu": "<path d=\"M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z\" /><path d=\"M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1\" />", "msg": "<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\" />", "rap": "<line x1=\"12\" x2=\"12\" y1=\"20\" y2=\"10\" /><line x1=\"18\" x2=\"18\" y1=\"20\" y2=\"4\" /><line x1=\"6\" x2=\"6\" y1=\"20\" y2=\"16\" />", "param": "<path d=\"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z\" /><circle cx=\"12\" cy=\"12\" r=\"3\" />", "outils": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><circle cx=\"12\" cy=\"10\" r=\"3\" /><path d=\"M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662\" />", "cart": "<circle cx=\"8\" cy=\"21\" r=\"1\" /><circle cx=\"19\" cy=\"21\" r=\"1\" /><path d=\"M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12\" />", "bell": "<path d=\"M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9\" /><path d=\"M10.3 21a1.94 1.94 0 0 0 3.4 0\" />", "eye": "<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /><circle cx=\"12\" cy=\"12\" r=\"3\" />", "out": "<path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\" /><polyline points=\"16 17 21 12 16 7\" /><line x1=\"21\" x2=\"9\" y1=\"12\" y2=\"12\" />", "money": "<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\" /><path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\" /><path d=\"M12 18V6\" />"};
const icone=o=>{const s=n('span');s.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[o]}</svg>`;return s};
let D,jours=7,pret=false,cat={};
const menu=v=>document.body.classList.toggle('menu',v);
function installer(){pret=true;document.body.classList.add('g');
 const cote=n('aside'),marque=n('div','','marque'),logo=n('b','GINSENG');marque.append(logo,n('small','Santé • Vitalité • Bien-être'));
 for(const b of nav.querySelectorAll('button'))b.prepend(icone(b.dataset.o));
 const par=o=>q(`button[data-o="${o}"]`,nav),lien=(o,t,f)=>{const a=n('a',t);a.href='#';a.prepend(icone(o));a.onclick=e=>{e.preventDefault();f();mode(o,a)};return a};
 const mode=(o,a)=>{document.body.dataset.vue=o;document.body.classList.toggle('rap',o==='rap');document.body.classList.toggle('msg',o==='msg');for(const x of nav.children)x.classList.toggle('on',x===a)};
 par('stk').lastChild.textContent='Stocks';
 nav.replaceChildren(par('bord'),par('cmd'),par('produits'),par('stk'),par('clients'),lien('promo','Promotions',()=>aller('contenu')),par('contenu'),lien('msg','Messages',()=>aller('bord')),lien('rap','Rapports',()=>aller('bord')),par('param'),par('outils'));
 nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b){if(b.dataset.o==='param'){q('#t-contenu').hidden=false;mode('param',b)}else mode('')}menu(false);scrollTo(0,0)});
 cote.append(marque,nav,n('p','Le thé au ginseng, une source naturelle de bien-être','mot'),bouton('Déconnexion',()=>location.reload(),'sortie'));q('.sortie',cote).prepend(icone('out'));
 const haut=n('div','','haut'),ch=n('input');ch.type='search';ch.placeholder='Rechercher un produit, une commande…';ch.setAttribute('aria-label','Rechercher');
 ch.oninput=()=>{const v=ch.value.toLowerCase();for(const e of zone.querySelectorAll(':scope>section:not([hidden]) :is(article,fieldset,#stock label,.prod)'))e.classList.toggle('hors',!e.textContent.toLowerCase().includes(v))};
 const cloche=bouton('',()=>aller('cmd'),'cloche');cloche.append(icone('bell'),n('b'));
 const profil=n('details','','qui'),som=n('summary');som.append(n('i','M'),n('b','Mamadou'),n('small','Administrateur'));profil.append(som,bouton('Mon compte',()=>aller('outils')),bouton('Déconnexion',()=>location.reload()));
 // Referme le menu du compte : clic ailleurs, touche Échap ou choix d'une option
 document.addEventListener('pointerdown',e=>{if(!profil.contains(e.target))profil.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')profil.open=false});
 profil.addEventListener('click',e=>{if(e.target.closest('button'))profil.open=false});
 haut.append(bouton('☰',()=>menu(!document.body.classList.contains('menu')),'burger'),ch,cloche,profil);
 zone.prepend(cote,haut,bouton('',()=>menu(false),'voile'));
 const acc=n('div'),r=n('div'),m=n('div');acc.id='acc';r.id='rap';m.id='msgs';bord.prepend(acc,r,m);
}
const serie=(nb,pas,f)=>[...Array(nb)].map((_,i)=>{const fin=Date.now()-(nb-1-i)*pas*864e5,deb=fin-pas*864e5;return{j:new Date(fin),v:f(D.commandes.filter(c=>{const t=Date.parse(c.cree);return t>deb&&t<=fin}))}});
const ca=l=>l.filter(c=>OK.includes(c.statut)).reduce((s,c)=>s+c.total,0);
const courbe=(v,h=40,w=100)=>{const m=Math.max(1,...v),p=v.map((x,i)=>`${i*w/(v.length-1)},${h-2-x/m*(h-6)}`).join(' ');return`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polygon points="0,${h} ${p} ${w},${h}"/><polyline points="${p}"/></svg>`};
const carte=(titre,valeur,o,f,or)=>{const a=n('div','','kc'+(or?' or':''));a.append(icone(o),n('strong',valeur),n('small',titre));
 if(f){const s=serie(14,1,f).map(x=>x.v),av=s.slice(0,7).reduce((x,y)=>x+y,0),ap=s.slice(7).reduce((x,y)=>x+y,0),g=n('i');g.innerHTML=courbe(s.slice(7));a.append(g);if(av){const p=Math.round((ap-av)/av*100);a.append(n('em',(p<0?'↓ ':'↑ +')+p+' % sur 7 j'))}}return a};
function ventes(box){const[nb,pas]={7:[7,1],30:[30,1],90:[13,7],365:[12,30]}[jours],s=serie(nb,pas,ca),m=Math.max(...s.map(x=>x.v));
 const t=n('div','','tetiere'),per=n('div','','per');for(const[k,l]of[[7,'7 jours'],[30,'30 jours'],[90,'3 mois'],[365,'1 an']])per.append(bouton(l,()=>{jours=k;ventes(box)},k===jours?'actif':''));t.append(Object.assign(n('h3','📊 Évolution des ventes'),{className:'h-graf'}),per);
 const g=n('div','','graf');const M=Math.max(1,m),X=i=>52+i*720/(s.length-1),Y=v=>160-v/M*130,P=s.map((x,i)=>X(i)+','+Y(x.v)).join(' '),court=v=>v>=1e6?+(v/1e6).toFixed(1)+'M':v>=1e3?Math.round(v/1e3)+'k':Math.round(v),hi=s.findLastIndex(x=>x.v===m),bx=Math.min(670,Math.max(52,X(hi)-60)),pas2=Math.ceil(s.length/7);
 g.innerHTML='<svg viewBox="0 0 790 195">'+[0,1,2,3,4].map(i=>`<path class="grille" d="M52 ${160-i*32.5}H772"/><text x="0" y="${164-i*32.5}">${m?court(M*i/4):i?'':0}</text>`).join('')+`<polygon points="52,160 ${P} 772,160"/><polyline points="${P}"/>`+s.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x.v)}" r="${s.length>14?2:4.5}"><title>${x.j.toLocaleDateString('fr-FR')} : ${gnf(x.v)}</title></circle>`+((s.length-1-i)%pas2?'':`<text class="jour" x="${X(i)}" y="182">${x.j.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}</text>`)).join('')+(m?`<g class="bulle"><rect x="${bx}" y="${Y(m)-28}" width="120" height="20" rx="6"/><text x="${bx+60}" y="${Y(m)-14}">${gnf(m)}</text></g>`:'')+'</svg>';
 box.replaceChildren(t,g)}
const bloc=(titre,o,texte)=>{const b=n('div','','bloc'),t=n('div','','tetiere');t.append(n('h3',titre));if(o)t.append(bouton(texte,()=>aller(o),'lien'));b.append(t);return b};
const barres=(titre,l)=>{const b=bloc(titre),m=Math.max(1,...l.map(x=>x[1]));for(const[k,v]of l){const r=n('div','','ligne'),i=n('i');i.style.width=v/m*100+'%';r.append(n('span',k),i,n('b',v));b.append(r)}if(!l.length)b.append(n('p','Aucune donnée.'));return b};
function dessiner(){const C=D.commandes,acc=q('#acc'),neuf=C.filter(c=>c.statut==='nouvelle').length;q('.cloche b').textContent=neuf||'';const bc=q('aside [data-o="cmd"]');bc.querySelector('.badge')?.remove();if(neuf)bc.append(n('em',neuf,'badge'));
 const ban=n('div','','ban'),tx=n('div');tx.append(n('h2','Bonjour, Mamadou ! 👋'),n('p','Bienvenue sur votre espace d’administration GINSENG'),n('span','Gérez votre boutique en toute simplicité'));ban.append(tx);
 const cartes=n('div','','cartes');cartes.append(carte('Commandes',C.length,'cart',l=>l.length),carte('Chiffre d’affaires',gnf(ca(C)),'money',ca,1),carte('Clients',new Set(C.map(c=>c.tel)).size,'clients',l=>new Set(l.map(c=>c.tel)).size),carte('Produits en stock',D.stock.reduce((s,x)=>s+x.qte,0),'produits',null,1));
 const v=n('div','','bloc ventes');ventes(v);
 const rec=bloc('🛒 Commandes récentes','cmd','Voir toutes →');for(const c of [...C].sort((a,b)=>b.cree.localeCompare(a.cree)).slice(0,4)){const r=n('div','','cmdl'),g=n('div'),d=n('div');g.append(n('b',c.ref),n('small',new Date(c.cree).toLocaleString('fr-FR')));d.append(n('b',c.nom),n('small',c.tel+' · '+c.ville));const im=n('img');im.src=cat[JSON.parse(c.lignes)[0]?.id]?.i||'assets/logo.webp';im.alt='';r.append(im,g,d,n('b',gnf(c.total)),n('em',c.statut==='nouvelle'?'En attente':c.statut[0].toUpperCase()+c.statut.slice(1)));r.lastChild.dataset.s=c.statut;rec.append(r)}
 if(!C.length)rec.append(n('p','Aucune commande pour le moment.'));
 const pr=bloc('⭐ Nos produits phares','produits','Voir tous les produits →'),gr=n('div','','prods');for(const[id,p]of Object.entries(cat).filter(([,p])=>p.t==='p').sort((a,b)=>C.filter(c=>c.lignes.includes('"'+b[0]+'"')).length-C.filter(c=>c.lignes.includes('"'+a[0]+'"')).length).slice(0,4)){const c=n('div','','prod'),i=n('img'),s=D.stock.find(x=>x.id===id);i.src=p.i;i.alt=p.n;c.append(i,n('b',p.n),n('strong',gnf(p.p)),n('small',(p.a&&s?.qte!==0?'● En stock':'○ Rupture')),bouton('Voir détails',()=>aller('produits')));c.lastChild.prepend(icone('eye'));gr.append(c)}pr.append(gr);
 const promo=n('div','','promo'),a=n('a','Découvrir la boutique →');a.href='/boutique';a.target='_blank';a.prepend(icone('cart'));promo.append(n('span','Offre Spéciale'),n('h2','Thé au Ginseng'),n('p','Votre santé, notre priorité !'),a);
 const top={};for(const c of C)if(c.statut!=='annulée')for(const l of JSON.parse(c.lignes))top[l.nom]=(top[l.nom]||0)+l.q;
 const r1=n('div','','duo'),r2=n('div','','duo'),r3=n('div','','quatre');r1.append(v,rec);r2.append(pr,promo);
 r3.append(barres('Statuts',D.statuts.map(s=>[s,C.filter(c=>c.statut===s).length])),barres('Plus demandés',Object.entries(top).sort((x,y)=>y[1]-x[1]).slice(0,5)),barres('Visites par source',Object.entries(D.visites||{})),barres('Stocks',D.stock.slice(0,6).map(s=>[cat[s.id]?.n||s.id,s.qte])));
 const boost=n('div','','bloc reseaux');boost.append(n('h3','Booster / Sponsoriser'));const u=encodeURIComponent(location.origin+'/boutique');
 for(const[t,h]of[['WhatsApp','https://wa.me/?text='+u],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+u],['Instagram','https://www.instagram.com/'],['TikTok','https://ads.tiktok.com/']]){const l=n('a',t);l.href=h;l.target='_blank';l.rel='noopener';boost.append(l)}
 acc.replaceChildren(ban,cartes,r1,r2);q('#rap').replaceChildren(n('h2','Rapports'),r3,boost);
 const M=D.messages||[],neufs=M.filter(m=>!m.lu).length,ab=bloc('Messages reçus ('+M.length+')');
 const lm=[...document.querySelectorAll('aside nav a')].find(x=>x.textContent.startsWith('Messages'));if(lm){lm.querySelector('.badge')?.remove();if(neufs)lm.append(n('em',neufs,'badge'))}
 for(const m of M){const c=n('article'),num=m.tel.length===9?'224'+m.tel:m.tel,wa=n('a','Répondre sur WhatsApp'),ap=n('a','Appeler');wa.href='https://wa.me/'+num;wa.target='_blank';wa.rel='noopener';ap.href='tel:+'+num;
  const agit=(t,action)=>bouton(t,()=>agir({action,id:m.id}));
  c.append(n('h3',(m.lu?'':'🟢 ')+m.nom+' · '+m.tel),n('small',new Date(m.cree.replace(' ','T')+'Z').toLocaleString('fr-FR')),n('p',m.texte),wa,' ',ap,' ',...(m.lu?[]:[agit('Marquer comme lu','message-lu')]),agit('Supprimer','message-supprimer'));
  c.lastChild.onclick=()=>confirm('Supprimer ce message ?')&&agir({action:'message-supprimer',id:m.id});c.querySelectorAll('a').forEach(x=>x.style.marginRight='14px');ab.append(c)}
 if(!M.length)ab.append(n('p','Aucun message pour le moment.'));
 ab.append(n('p','Abonnés à la newsletter : '+D.abonnes.length));q('#msgs').replaceChildren(ab)}
// Ajuste le tableau de bord pour qu'il tienne entièrement dans la fenêtre (ordinateur)
function ajuster(){const b=document.body,fit=innerWidth>=1000&&!b.classList.contains('rap')&&!b.classList.contains('msg')&&!bord.hidden;
 b.classList.toggle('fit',fit);if(innerWidth<1000){b.style.zoom='';return}
 const z=Math.min(innerWidth/1672,innerHeight/941);b.style.zoom=z;b.style.setProperty('--h',innerHeight/z+'px')}
addEventListener('resize',ajuster);nav.addEventListener('click',()=>setTimeout(ajuster));
let vu='';const origine=window.tableau;window.tableau=async d=>{origine(d);D=d;if(!pret)installer();
 try{cat=(await(await fetch('/catalog.json')).json()).items}catch{}
 const e=JSON.stringify([d.commandes,d.stock,d.abonnes,d.visites,d.messages,cat]);if(e!==vu){vu=e;dessiner()}ajuster()};
setInterval(()=>{if(pret&&!document.hidden&&!document.querySelector('#t-cmd .enr.modifie')&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName))charger()},20000);
})();
