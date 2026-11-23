const {ok,json}=require("./_auth");
const UA={"User-Agent":"NuestroAtlas/1.0 (uso personal)"};
exports.handler=async(e)=>{
 if(!ok(e))return json(401,{error:"Código incorrecto"});
 let q=(e.queryStringParameters||{}).q||"";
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
  const r=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=es&q=${encodeURIComponent(q)}`,{headers:UA});
  const a=await r.json();
  return json(200,a.map(x=>({name:x.name||x.display_name.split(",")[0],lat:+x.lat,lng:+x.lon,address:x.display_name})));
 }catch(err){return json(500,{error:String(err)});}
};
