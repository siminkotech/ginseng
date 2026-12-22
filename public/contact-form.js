// Formulaire de contact : enregistré dans l'administration, puis envoyé sur WhatsApp
(()=>{
const f=document.querySelector('#contact-form');if(!f)return;const s=f.querySelector('[role=status]');
f.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f)),numero=document.querySelector('.fab')?.href.match(/wa\.me\/(\d+)/)?.[1]||'224661667488';
 const url='https://wa.me/'+numero+'?text='+encodeURIComponent('Bonjour, je suis '+d.nom+' ('+d.tel+').\n'+d.texte),fen=window.open('','_blank');s.textContent='Envoi…';
 const r=await fetch('/api/message',{method:'POST',body:JSON.stringify(d)}).catch(()=>null);
 if(fen){fen.opener=null;fen.location=url}else location.href=url;
 if(r?.ok){f.reset();s.textContent='Message enregistré ✓ Validez aussi l’envoi dans WhatsApp.'}else s.textContent='Envoyez bien le message dans WhatsApp : il n’a pas pu être enregistré sur le site.'};
})();
