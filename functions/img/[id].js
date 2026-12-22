import {base} from '../_lib.js';
export async function onRequestGet({params,env}){
 await base(env);const r=await env.DB.prepare('SELECT type,data FROM images WHERE id=?').bind(params.id).first();
 if(!r)return new Response(null,{status:404});
 return new Response(Uint8Array.from(atob(r.data),c=>c.charCodeAt(0)),{headers:{'content-type':r.type,'cache-control':'public,max-age=86400'}});
}
