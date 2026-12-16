const SB=process.env.SUPABASE_URL;
const K=()=>process.env.SUPABASE_SERVICE_KEY||"";
exports.json=(c,b)=>({statusCode:c,headers:{"content-type":"application/json"},body:JSON.stringify(b)});
const svc=()=>{const k=K();const h={apikey:k,"content-type":"application/json"};if(!k.startsWith("sb_"))h.Authorization=`Bearer ${k}`;return h};
exports.svc=svc;
exports.who=async(e)=>{
 const t=(e.headers.authorization||"").replace(/^Bearer /i,"");
 if(!t)return null;
 const r=await fetch(`${SB}/auth/v1/user`,{headers:{apikey:process.env.SUPABASE_ANON_KEY||"",Authorization:`Bearer ${t}`}});
 if(!r.ok)return null;
 const u=await r.json();
 const m=await (await fetch(`${SB}/rest/v1/members?user_id=eq.${u.id}&select=atlas_id,display_name,color&limit=1`,{headers:svc()})).json();
 return{id:u.id,email:u.email,atlas_id:m[0]?.atlas_id||null,display_name:m[0]?.display_name||null,color:m[0]?.color||null};
};
