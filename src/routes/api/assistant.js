import {limite,reglages,fusion} from '../_lib.js';
const DATA={"produits": [{"nom": "Boîte de thé au ginseng", "prix": 15000, "description": "La boîte GINSING, à garder chez soi ou à offrir.", "composition": "À compléter", "preparation": "À compléter"}, {"nom": "Sachet de thé au ginseng", "prix": 2000, "description": "Un sachet individuel pour une tasse.", "composition": "À compléter", "preparation": "À compléter"}], "faq": [{"question": "Comment commander ?", "reponse": "Ajoutez au panier, remplissez le formulaire. Nous vous rappelons pour confirmer."}, {"question": "Comment payer ?", "reponse": "Le moyen de paiement est confirmé avec vous. Aucun paiement n’est fait sur le site."}], "whatsapp": "224610640982"};
export async function onRequestPost({request,env}){
 try{
  if(env.DB&&!await limite(env,request,'ia',15))return new Response(null,{status:429});
  const {q}=await request.json();
  if(typeof q!=='string'||!q.trim()||q.length>300||!env.AI)return new Response(null,{status:400});
  const r=await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast',{max_tokens:250,messages:[
   {role:'system',content:'Assistant de la boutique GINSING. Réponds en français, brièvement, uniquement avec ces données. Aucune promesse de santé, rien d’inventé. Si tu ne sais pas ou si la valeur est « À compléter », renvoie vers WhatsApp. Données : '+JSON.stringify({...DATA,produits:fusion(await reglages(env))})},
   {role:'user',content:q}]});
  return Response.json({a:r.response});
 }catch{return new Response(null,{status:500})}
}
