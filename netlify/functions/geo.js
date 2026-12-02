const {ok,json}=require("./_auth");
const UA={"User-Agent":"NuestroAtlas/1.0 (uso personal)"};
const nom=async(q,extra)=>{
 const r=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=es${extra||""}&q=${encodeURIComponent(q)}`,{headers:UA});
 const a=await r.json();
 return a.map(x=>({name:x.name||x.display_name.split(",")[0],lat:+x.lat,lng:+x.lon,address:x.display_name}));
};
exports.handler=async(e)=>{
 if(!ok(e))return json(401,{error:"Código incorrecto"});
 const qp=e.queryStringParameters||{};
 let q=qp.q||"";
 const lat=parseFloat(qp.lat),lng=parseFloat(qp.lng);
 try{
  if(/^https?:\/\//.test(q)){
   let u=q;
   if(/goo\.gl|maps\.app/.test(u)){const r=await fetch(u,{redirect:"follow",headers:UA});u=r.url;}
   const d=decodeURIComponent(u);
   let m=d.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)||d.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)||d.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
   const n=d.match(/\/place\/([^/@]+)/);
   const name=n?n[1].replace(/\+/g," "):"";
   if(m)return json(200,[{name,lat:+m[1],lng:+m[2],address:name}]);
   if(name)q=name;else return json(200,[]);
  }
  let res=[];
  if(isFinite(lat)&&isFinite(lng)){
   const d=1.5;
   res=await nom(q,`&bounded=1&viewbox=${lng-d},${lat+d},${lng+d},${lat-d}`);
  }
  if(!res.length)res=await nom(q,"&countrycodes=mx");
  if(!res.length)res=await nom(q);
  return json(200,res);
 }catch(err){return json(500,{error:String(err)});}
};
