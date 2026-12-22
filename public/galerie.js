document.addEventListener('click',e=>{const b=e.target.closest('.vignettes button');if(!b)return;
 const img=b.closest('.pc,.fiche').querySelector('.pi img,.vue>img');img.src=b.querySelector('img').getAttribute('src');
 for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b)});
