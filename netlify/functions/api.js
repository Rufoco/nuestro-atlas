const {json,who,svc}=require("./_auth");
exports.handler=async(e)=>{
 const u=await who(e);
 if(!u)return json(401,{error:"Sesión inválida"});
 if(!u.atlas_id)return json(403,{error:"Sin atlas"});
 const q=e.queryStringParameters||{};
 const t=q.t==="dismissed"?"dismissed":"places";
 const h={...svc(),Prefer:"return=representation"};
 const A=`atlas_id=eq.${u.atlas_id}`;
 let url=`${process.env.SUPABASE_URL}/rest/v1/${t}`,opt={method:e.httpMethod,headers:h};
 let b={};try{b=JSON.parse(e.body||"{}")}catch{}
 delete b.id;delete b.atlas_id;
 if(e.httpMethod==="GET")url+=`?select=*&order=created_at.desc&${A}`;
 else if(e.httpMethod==="POST"){b.atlas_id=u.atlas_id;opt.body=JSON.stringify(b);if(t==="dismissed")h.Prefer="resolution=ignore-duplicates,return=representation";}
 else if(e.httpMethod==="PATCH"){url+=`?id=eq.${encodeURIComponent(q.id)}&${A}`;opt.body=JSON.stringify(b);}
 else if(e.httpMethod==="DELETE"){url+=`?id=eq.${encodeURIComponent(q.id)}&${A}`;}
 else return json(405,{});
 try{const r=await fetch(url,opt);const x=await r.text();return{statusCode:r.status,headers:{"content-type":"application/json"},body:x||"[]"};}
 catch(err){return json(500,{error:String(err)});}
};
