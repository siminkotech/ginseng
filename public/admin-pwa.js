// Application installable et message hors ligne (les données affichées sont masquées)
if('serviceWorker' in navigator)navigator.serviceWorker.register('/admin-sw.js',{scope:'/admin'}).catch(()=>{});
(()=>{
 const voile=document.createElement('div');
 voile.setAttribute('role','alert');
 voile.style.cssText='position:fixed;inset:0;z-index:99999;background:#F7F4EC;color:#0A2D1C;text-align:center;padding:30vh 20px';
 voile.innerHTML='<h1>Vous êtes hors ligne</h1><p>Reconnectez-vous à internet.</p>';
 const maj=()=>navigator.onLine?voile.remove():document.body.append(voile);
 addEventListener('online',maj);addEventListener('offline',maj);maj();
})();
