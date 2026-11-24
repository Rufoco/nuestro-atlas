const {ok,json}=require("./_auth");
exports.handler=async(e)=>{
 if(!ok(e))return json(401,{error:"Código incorrecto"});
 const q=e.queryStringParameters||{};
 const t=q.t==="dismissed"?"dismissed":"places";
 const base=`${process.env.SUPABASE_URL}/rest/v1/${t}`;
 const K=process.env.SUPABASE_SERVICE_KEY||"";
const h={apikey:K,"content-type":"application/json",Prefer:"return=representation"};
if(!K.startsWith("sb_"))h.Authorization=`Bearer ${K}`;
 let url=base,opt={method:e.httpMethod,headers:h};
 if(e.httpMethod==="GET")url+="?select=*&order=created_at.desc";
 else if(e.httpMethod==="POST"){opt.body=e.body;if(t==="dismissed")h.Prefer="resolution=ignore-duplicates,return=representation";}
 else if(e.httpMethod==="PATCH"){url+=`?id=eq.${encodeURIComponent(q.id)}`;opt.body=e.body;}
 else if(e.httpMethod==="DELETE"){url+=`?id=eq.${encodeURIComponent(q.id)}`;}
 else return json(405,{});
 try{const r=await fetch(url,opt);const x=await r.text();return {statusCode:r.status,headers:{"content-type":"application/json"},body:x||"[]"};}
 catch(err){return json(500,{error:String(err)});}
};
