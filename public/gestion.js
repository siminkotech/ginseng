// Catégories, options des produits, alertes et mouvements de stock
async function gestionUI(){
 let z=$('#gestion');if(!z){z=el('section');z.id='gestion';$('#ajouts').before(z)}
 const d=await api(),C=d.reglages.contenu;
 const bouton=(t,f)=>{const b=el('button',t);b.type='button';b.onclick=async()=>{try{await f()}catch(e){$('#msg').textContent=e.message}};return b};
 const envoyer=async modif=>{const C2=(await api()).reglages.contenu;modif(C2);await api({action:'contenu',contenu:C2});await contenuUI();await charger();$('#msg').textContent='Enregistré.'};
 z.replaceChildren(el('h2','Catégories (une par ligne)'));
 const cats=champ(z,'Catégories',C.categories.join('\n'),'area');
 z.append(bouton('Enregistrer les catégories',()=>envoyer(c=>c.categories=cats.value.split('\n'))),el('h2','Options des produits'));
 const FICHES=[['p-coffret','Coffret GINSENG','Coffrets','coffret'],['p-pochette','Pochette de thé GINSENG','Pochettes','sachet-noir'],['p-tasse','Tasse GINSENG','Accessoires','tasse-marque'],['p-cinq','Thé cinq trésors','Infusions','five'],['p-mure','Mûre, goji et chrysanthème','Infusions','mure'],['p-plantes','Tisane de plantes au ginseng','Infusions','plantes'],['p-goji','Thé aux baies de goji','Infusions','goji'],['p-fin','Ginseng Fine Treasure','Infusions','fin'],['p-blanc','Cinq trésors, sachet blanc','Infusions','blanc'],['p-dattes','Goji noir, mûre et dattes','Infusions','dattes']].filter(x=>!d.produits.some(p=>p.id===x[0]||p.nom===x[1]));
 if(FICHES.length)z.append(bouton('Créer les '+FICHES.length+' fiches brouillons (masquées, prix à saisir)',()=>envoyer(c=>{for(const [id,nom,categorie,img] of FICHES){c.produits.push({id,nom,categorie,prix:0,description:'',composition:'',photo:''});c.galeries[id]=['assets/galerie/'+img+'.webp'];c.options[id]={actif:false}}})));
 for(const p of d.produits){
  const o=C.options[p.id]||{},det=el('details'),I={},l=el('label','Catégorie '),s=el('select');
  det.append(el('summary',p.nom+(p.actif?'':' (désactivé)')+(p.vedette?' ★':'')));
  I.actif=champ(det,'Visible sur le site',p.actif,'checkbox');I.vedette=champ(det,'Mis en avant',p.vedette,'checkbox');
  for(const c of ['',...new Set([...C.categories,o.categorie].filter(Boolean))])s.add(new Option(c||'Inchangée',c,false,c===(o.categorie||'')));l.append(s);det.append(l);
  if(p.ajout){I.promo=champ(det,'Prix promo GNF',o.promo,'number');I.fin=champ(det,'Fin de promo',o.fin,'date')}
  const v=champ(det,'Variantes, une par ligne : nom = prix',(o.variantes||[]).map(x=>x.nom+' = '+x.prix).join('\n'),'area');
  det.append(bouton('Enregistrer',()=>{
   const variantes=v.value.split('\n').filter(x=>x.trim()).map(x=>{const m=x.match(/^(.+)=\s*([\d\s]+)$/);if(!m)throw Error('Variante illisible : '+x);return{nom:m[1].trim(),prix:+m[2].replace(/\s/g,'')}});
   return envoyer(c=>c.options[p.id]={actif:I.actif.checked,vedette:I.vedette.checked,categorie:s.value,promo:+(I.promo?.value||0),fin:I.fin?.value||'',variantes})}),
  bouton('Dupliquer',()=>envoyer(c=>{const id='p-'+Date.now().toString(36),src=c.produits.find(x=>x.id===p.id);
   let nom=p.nom+' (copie)',n=2;while(d.produits.some(x=>x.nom===nom))nom=p.nom+' (copie '+n++ +')';
   c.produits.push({...(src||{categorie:o.categorie||'',description:p.description||'',composition:p.composition||'',photo:''}),id,nom,prix:p.normal});
   if(c.galeries[p.id])c.galeries[id]=[...c.galeries[p.id]];c.options[id]={actif:false,categorie:o.categorie||''}})));
  z.append(det)}
 const q=id=>d.stock.find(x=>x.id===id),nom=id=>d.articles.find(x=>x.id===id)?.nom||id;
 const alertes=d.articles.filter(p=>q(p.id)&&q(p.id).qte<=q(p.id).seuil);
 z.append(el('h2','Alertes de stock ('+alertes.length+')'),...alertes.map(p=>el('p',(q(p.id).qte?'Stock faible : ':'Rupture : ')+p.nom+' ('+q(p.id).qte+')')),el('h3','Seuils d’alerte'));
 for(const p of d.articles.filter(p=>q(p.id))){const i=champ(z,p.nom,String(q(p.id).seuil),'number');i.min=0;i.onchange=async()=>{try{await api({action:'seuil',id:p.id,seuil:+i.value});await gestionUI();$('#msg').textContent='✓ Enregistré'}catch(e){$('#msg').textContent=e.message}}}
 const ul=el('ul');ul.append(...d.mouvements.map(m=>el('li',[m.t,nom(m.id),(m.delta>0?'+':'')+m.delta,m.motif].join(' | '))));
 z.append(el('h2','Mouvements de stock'),ul);
}
