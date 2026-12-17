const {json}=require("./_auth");
const tr=d=>{const m=String(d.msg||d.error_description||d.message||"");
 if(/invalid login/i.test(m))return"Correo o contraseña incorrectos";
 if(/already registered/i.test(m))return"Ese correo ya tiene cuenta";
 if(/password/i.test(m))return"La contraseña debe tener al menos 6 caracteres";
 if(/rate limit/i.test(m))return"Demasiados intentos, espera un momento";
 return m||"No se pudo completar"};
exports.handler=async(e)=>{
 if(e.httpMethod!=="POST")return json(405,{});
 const SB=process.env.SUPABASE_URL,K=process.env.SUPABASE_ANON_KEY;
 if(!K)return json(500,{error:"Falta SUPABASE_ANON_KEY"});
 let b={};try{b=JSON.parse(e.body||"{}")}catch{}
  if(b.action==="recover"){
  try{
   const r=await fetch(`${SB}/auth/v1/recover`,{method:"POST",headers:{apikey:K,"content-type":"application/json"},body:JSON.stringify({email:b.email})});
   if(r.status===429)return json(400,{error:"Demasiados intentos, espera un momento"});
  }catch{}
  return json(200,{ok:true});
 }
 if(b.action==="update"){
  try{
   const r=await fetch(`${SB}/auth/v1/user`,{method:"PUT",headers:{apikey:K,Authorization:`Bearer ${b.token}`,"content-type":"application/json"},body:JSON.stringify({password:b.password})});
   const d=await r.json();
   if(!r.ok)return json(400,{error:tr(d)});
   return json(200,{ok:true});
  }catch(err){return json(500,{error:String(err)});}
 }
 let path,body;
 if(b.action==="signup"){path="signup";body={email:b.email,password:b.password}}
 else if(b.action==="login"){path="token?grant_type=password";body={email:b.email,password:b.password}}
 else if(b.action==="refresh"){path="token?grant_type=refresh_token";body={refresh_token:b.refresh_token}}
 else return json(400,{error:"Acción no válida"});
 try{
  const r=await fetch(`${SB}/auth/v1/${path}`,{method:"POST",headers:{apikey:K,"content-type":"application/json"},body:JSON.stringify(body)});
  const d=await r.json();
  if(!r.ok)return json(400,{error:tr(d)});
  if(!d.access_token)return json(400,{error:"Revisa tu correo para confirmar la cuenta"});
  return json(200,{access_token:d.access_token,refresh_token:d.refresh_token});
 }catch(err){return json(500,{error:String(err)});}
};
