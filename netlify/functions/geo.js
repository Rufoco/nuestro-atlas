const {who,json}=require("./_auth");
const UA={"User-Agent":"NuestroAtlas/1.0"};
const km=(a,b,c,d)=>{const r=x=>x*Math.PI/180,h=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const geo=async(q,lat,lng)=>{
 const has=isFinite(lat)&&isFinite(lng);
 const call=async(extra)=>{
  const u=`https://api.geoapify.com/v1/geocode/search?format=json&limit=5&lang=es&text=${encodeURIComponent(q)}&${extra}&apiKey=${process.env.GEOAPIFY_KEY}`;
  const r=await fetch(u,{headers:UA});
  if(!r.ok)throw new Error("Geoapify "+r.status);
  return (await r.json()).results||[];
 };
 const fmt=a=>a.map(x=>({name:x.name||x.address_line1||q,lat:+x.lat,lng:+x.lon,address:x.formatted,km:has?+km(lat,lng,+x.lat,+x.lon).toFixed(1):null}));
 if(has){
  for(const m of [30000,150000]){
   const a=await call(`filter=${encodeURIComponent(`circle:${lng},${lat},${m}`)}&bias=${encodeURIComponent(`proximity:${lng},${lat}`)}`);
   if(a.length)return fmt(a);
  }
 }
 const b=(has?`proximity:${lng},${lat}|`:"")+"countrycode:mx";
 return fmt(await call(`bias=${encodeURIComponent(b)}`));
};
exports.handler=async(e)=>{
 if(!(await who(e)))return json(401,{error:"Sesión inválida"});
 if(!process.env.GEOAPIFY_KEY)return json(500,{error:"Falta GEOAPIFY_KEY"});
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
  return json(200,await geo(q,lat,lng));
 }catch(err){return json(500,{error:String(err)});}
};
