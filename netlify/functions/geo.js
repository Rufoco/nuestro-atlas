const {ok,json}=require("./_auth");
const UA={"User-Agent":"NuestroAtlas/1.0"};
const geo=async(q,lat,lng)=>{
 const bias=[];
 if(isFinite(lat)&&isFinite(lng))bias.push(`proximity:${lng},${lat}`);
 bias.push("countrycode:mx");
 const u=`https://api.geoapify.com/v1/geocode/search?format=json&limit=5&lang=es&bias=${encodeURIComponent(bias.join("|"))}&text=${encodeURIComponent(q)}&apiKey=${process.env.GEOAPIFY_KEY}`;
 const r=await fetch(u,{headers:UA});
 if(!r.ok)throw new Error("Geoapify "+r.status);
 const a=(await r.json()).results||[];
 return a.map(x=>({name:x.name||x.address_line1||q,lat:+x.lat,lng:+x.lon,address:x.formatted}));
};
exports.handler=async(e)=>{
 if(!ok(e))return json(401,{error:"Código incorrecto"});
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
