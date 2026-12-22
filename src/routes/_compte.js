const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
export const hasard=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
export const empreinte=async t=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
// Le secret ADMIN_TOKEN, absent de la base, renforce l'empreinte du mot de passe
export async function deriver(mdp,sel,env){
 const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(mdp),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:10000,salt:new TextEncoder().encode(sel+env.ADMIN_TOKEN)},k,256));
}
export const compte=async env=>{const r=await env.DB.prepare("SELECT v FROM reglages WHERE k='proprio'").first();return r&&JSON.parse(r.v)};
export const jetonDe=request=>(request.headers.get('authorization')||'').replace(/^Bearer /,'');
export const session=async(request,env)=>!!await env.DB.prepare('SELECT 1 FROM sessions WHERE h=? AND expire>?').bind(await empreinte(jetonDe(request)),Date.now()).first();
