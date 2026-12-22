// Tableau de bord, vente directe et factures
const gnf=n=>n.toLocaleString('fr-FR')+' GNF';
let donnees;
function tableau(d){donnees=d;clients(d);
 const auj=new Date().toISOString().slice(0,10),mois=$('#mois').value,per=mois?'mois':$('#per').value;
 const debut={j:auj,s:new Date(Date.now()-6*864e5).toISOString().slice(0,10),m:auj.slice(0,8)+'01',a:auj.slice(0,4)+'-01-01',mois:mois+'-01'}[per];
 const C=d.commandes.filter(c=>{const j=c.cree.slice(0,10);return per==='mois'?j.startsWith(mois):j>=debut});
 const V=C.filter(c=>['confirmée','en préparation','expédiée','livrée'].includes(c.statut)),ca=V.reduce((s,c)=>s+c.total,0);
 const nb=s=>C.filter(c=>c.statut===s).length;
 const K=[['Chiffre d’affaires',gnf(ca)],['Ventes',V.length],['Panier moyen',gnf(V.length?Math.round(ca/V.length):0)],['Commandes',C.length],['Nouvelles',nb('nouvelle')],['En attente de confirmation',nb('en attente de confirmation')],['Confirmées',nb('confirmée')],['En préparation',nb('en préparation')],['Expédiées',nb('expédiée')],['Livrées',nb('livrée')],['Annulées',nb('annulée')],['Produits',d.produits.length],['En rupture',d.stock.filter(s=>s.qte===0).length]];
 $('#kpi').replaceChildren(...K.map(([t,v])=>{const x=el('div',t);x.append(el('b',v));return x}));
 const cle=c=>per==='j'?c.cree.slice(11,13)+' h':per==='a'?c.cree.slice(0,7):c.cree.slice(0,10),S={};
 for(const c of [...V].reverse())S[cle(c)]=(S[cle(c)]||0)+c.total;
 const max=Math.max(1,...Object.values(S));
 $('#graph').replaceChildren(...Object.entries(S).map(([k,v])=>{const i=el('i');i.style.height=v/max*100+'%';i.title=k+' : '+gnf(v);return i}));
 $('#graph').ariaLabel=Object.entries(S).map(([k,v])=>k+' : '+gnf(v)).join(', ')||'Aucune vente sur la période';
 const T={};for(const c of V)for(const l of JSON.parse(c.lignes))T[l.nom]=(T[l.nom]||0)+l.q;
 $('#top').replaceChildren(...Object.entries(T).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,q])=>el('li',n+' : '+q)));
 if($('#vl').children.length!==d.articles.length)$('#vl').replaceChildren(...d.articles.map(p=>{const l=el('label',p.nom+' ('+gnf(p.prix)+')'),i=el('input');Object.assign(i,{type:'number',min:0,max:999});i.dataset.id=p.id;l.append(i);return l}));
}
$('#per').onchange=()=>{$('#mois').value='';tableau(donnees)};$('#mois').onchange=()=>tableau(donnees);
$('#vente').onsubmit=async e=>{e.preventDefault();const lignes=[...document.querySelectorAll('#vl input')].filter(i=>+i.value>0).map(i=>({id:i.dataset.id,q:+i.value}));
 try{const r=await api({action:'vente',nom:$('#vn').value,tel:$('#vt').value,lignes});e.target.reset();await charger();$('#msg').textContent='Vente '+r.ref+' enregistrée. Facture disponible dans Commandes.'}catch(err){$('#msg').textContent=err.message}};
function boutonFacture(c,v){const b=el('button','Facture');b.onclick=()=>{
 const t=el('table'),ligne=(cells,tag='td')=>{const tr=el('tr');tr.append(...cells.map(x=>el(tag,x)));t.append(tr)};
 ligne(['Produit','Quantité','Prix unitaire','Montant'],'th');const L=JSON.parse(c.lignes);for(const l of L)ligne([l.nom,l.q,gnf(l.prix),gnf(l.q*l.prix)]);
 const frais=L[0].frais||0,remise=L.reduce((s,l)=>s+l.q*l.prix,0)+frais-c.total;if(frais)ligne(['Livraison','','',gnf(frais)]);if(remise>0)ligne(['Remise','','','- '+gnf(remise)]);ligne(['Total','','',gnf(c.total)],'th');
 $('#facture').replaceChildren(el('h1','GINSING'),el('p',[v.nom,v.forme,v.rccm&&'RCCM '+v.rccm,v.nif&&'NIF '+v.nif,v.email].filter(Boolean).join(', ')),el('h2','Facture '+c.ref),el('p','Date : '+c.cree.slice(0,10)),el('p','Client : '+[c.nom,c.tel,c.ville,c.adresse].filter(Boolean).join(', ')),t);print()};return b}

function clients(d){
 const M=new Map();
 for(const c of d.commandes){if(!c.tel)continue;const x=M.get(c.tel)||{nom:c.nom,tel:c.tel,ville:c.ville,date:c.cree.slice(0,10),total:0,refs:[]};
  if(['confirmée','en préparation','expédiée','livrée'].includes(c.statut))x.total+=c.total;x.refs.push(c.ref+' ('+c.statut+', '+gnf(c.total)+')');M.set(c.tel,x)}
 $('#clients').replaceChildren(...[...M.values()].map(x=>{const a=el('article'),det=el('details'),ul=el('ul');ul.append(...x.refs.map(t=>el('li',t)));det.append(el('summary','Historique : '+x.refs.length+' commande(s)'),ul);
  a.append(el('h3',x.nom),el('p',[x.tel,x.ville].filter(Boolean).join(', ')),el('p','Total des achats : '+gnf(x.total)+'. Dernière commande : '+x.date),det,...contacts(x).slice(1));return a}));
 filtrerClients();
}
function filtrerClients(){const q=$('#qc').value.trim().toLowerCase();for(const a of $('#clients').children)a.hidden=!a.textContent.toLowerCase().includes(q)}
$('#qc').oninput=filtrerClients;
