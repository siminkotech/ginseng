const D={"produits": [{"nom": "Boîte de thé au ginseng", "prix": 15000, "description": "La boîte GINSENG, à garder chez soi ou à offrir.", "composition": "À compléter", "preparation": "À compléter"}, {"nom": "Sachet de thé au ginseng", "prix": 2000, "description": "Un sachet individuel pour une tasse.", "composition": "À compléter", "preparation": "À compléter"}], "faq": [{"question": "Comment commander ?", "reponse": "Ajoutez au panier, remplissez le formulaire. Nous vous rappelons pour confirmer."}, {"question": "Comment payer ?", "reponse": "Le moyen de paiement est confirmé avec vous. Aucun paiement n’est fait sur le site."}], "whatsapp": "224661667488"};
(()=>{
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
fetch('/catalog.json').then(r=>r.json()).then(c=>{for(const p of D.produits){const i=Object.values(c.items).find(x=>x.n===p.nom);if(i)p.prix=i.p}}).catch(()=>{});
const local=q=>{const s=q.toLowerCase();
 if(/malad|santé|soign|grossesse|enceinte|médic|tension|diab/.test(s))return 'Ce produit n’est pas un médicament. Demandez l’avis d’un professionnel de santé.';
 if(/prix|combien|coût|cout|boîte|boite|sachet/.test(s))return D.produits.map(p=>p.nom+' : '+p.prix+' GNF').join('. ')+'.';
 if(/pay/.test(s))return D.faq[1].reponse;
 if(/command|achet/.test(s))return D.faq[0].reponse;
 if(/livr/.test(s))return 'Les frais de livraison sont confirmés avec vous sur WhatsApp avant validation.';
 return 'Je n’ai pas cette information. Écrivez-nous sur WhatsApp.'};
const log=el('div',{id:'ia-log'});log.setAttribute('aria-live','polite');
const say=(t,c)=>{log.append(el('p',{className:c,textContent:t}));log.scrollTop=log.scrollHeight};
fetch('catalog.json').then(r=>r.json()).then(c=>D.produits.forEach(p=>{const i=Object.values(c.items).find(i=>i.n===p.nom);if(i)p.prix=i.p})).catch(()=>{});
const ask=async q=>{q=q.trim().slice(0,300);if(!q)return;say(q,'moi');let a;
 try{const r=await fetch('/api/assistant',{method:'POST',body:JSON.stringify({q})});if(r.ok)a=(await r.json()).a}catch{}
 say(a||local(q),'bot')};
const inp=el('input',{placeholder:'Votre question',maxLength:300,ariaLabel:'Votre question'});
const form=el('form',{onsubmit:e=>{e.preventDefault();ask(inp.value);inp.value=''}},inp,el('button',{textContent:'Envoyer'}));
const quick=el('div',{},...['Prix','Comment commander ?','Livraison','Paiement'].map(t=>el('button',{type:'button',textContent:t,onclick:()=>ask(t)})));
const box=el('div',{id:'ia-box',hidden:true},el('b',{textContent:'Assistant GINSENG'}),log,quick,form,el('a',{href:'https://wa.me/'+D.whatsapp,target:'_blank',rel:'noopener',textContent:'Continuer sur WhatsApp'}));
const btn=el('button',{id:'ia-btn',type:'button',textContent:'✦ Assistant IA',onclick:()=>{box.hidden=!box.hidden;if(!box.hidden)inp.focus()}});
document.body.append(box,btn);say('Bonjour, que souhaitez-vous savoir ?','bot');
})();
