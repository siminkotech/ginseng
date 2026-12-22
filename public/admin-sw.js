// Sans réseau : affiche seulement un message. Aucune page ni donnée n'est gardée sur l'appareil.
const PAGE=`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hors ligne</title><body style="font:18px/1.5 system-ui,sans-serif;background:#F7F4EC;color:#0A2D1C;text-align:center;padding:25vh 20px"><h1>Vous êtes hors ligne</h1><p>Reconnectez-vous à internet.</p><a href="" style="display:inline-block;background:#0A2D1C;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none">Réessayer</a>`;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 if(e.request.mode!=='navigate')return;
 e.respondWith(fetch(e.request).catch(()=>new Response(PAGE,{headers:{'content-type':'text/html;charset=utf-8'}})));
});
