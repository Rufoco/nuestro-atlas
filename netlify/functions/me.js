const {json,who,svc}=require("./_auth");
const SB=process.env.SUPABASE_URL;
exports.handler=async(e)=>{
 const u=await who(e);
 if(!u)return json(401,{error:"Sesión inválida"});
 try{
  if(e.httpMethod==="GET"){
   if(!u.atlas_id)return json(200,{email:u.email,atlas:null});
   const a=(await (await fetch(`${SB}/rest/v1/atlases?id=eq.${u.atlas_id}&select=id,name,invite_code`,{headers:svc()})).json())[0];
   const m=await (await fetch(`${SB}/rest/v1/members?atlas_id=eq.${u.atlas_id}&select=user_id,display_name,color`,{headers:svc()})).json();
   return json(200,{email:u.email,me:{display_name:u.display_name,color:u.color},atlas:a,members:m});
  }
  if(e.httpMethod==="POST"){
   if(u.atlas_id)return json(400,{error:"Ya perteneces a un atlas"});
   let b={};try{b=JSON.parse(e.body||"{}")}catch{}
   const name=String(b.display_name||"").trim().slice(0,30);
   const color=b.color==="pink"?"pink":"blue";
   if(!name)return json(400,{error:"Escribe tu nombre"});
   let atlasId;
   if(b.action==="create"){
    const r=await fetch(`${SB}/rest/v1/atlases`,{method:"POST",headers:{...svc(),Prefer:"return=representation"},body:JSON.stringify({name:String(b.atlas_name||"Nuestro Atlas").slice(0,40)})});
    atlasId=(await r.json())[0]?.id;
   }else if(b.action==="join"){
    const code=String(b.code||"").trim().toLowerCase();
    const a=(await (await fetch(`${SB}/rest/v1/atlases?invite_code=eq.${encodeURIComponent(code)}&select=id`,{headers:svc()})).json())[0];
    if(!a)return json(404,{error:"Código no válido"});
    const n=await (await fetch(`${SB}/rest/v1/members?atlas_id=eq.${a.id}&select=user_id`,{headers:svc()})).json();
    if(n.length>=6)return json(400,{error:"Este atlas ya está lleno"});
    atlasId=a.id;
   }else return json(400,{error:"Acción no válida"});
   if(!atlasId)return json(500,{error:"No se pudo crear el atlas"});
   await fetch(`${SB}/rest/v1/members`,{method:"POST",headers:svc(),body:JSON.stringify({atlas_id:atlasId,user_id:u.id,display_name:name,color})});
   return json(200,{ok:true});
  }
  return json(405,{});
 }catch(err){return json(500,{error:String(err)});}
};
