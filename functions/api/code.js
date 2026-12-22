import {json,limite,reglages,codeValide} from '../_lib.js';
export async function onRequestGet({request,env}){
 if(!env.DB||!await limite(env,request,'code',10))return json({},429);
 const c=codeValide(await reglages(env),new URL(request.url).searchParams.get('c'));
 return c?json({code:c.code,pct:c.pct}):json({},404);
}
