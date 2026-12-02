const {ok,json}=require("./_auth");
const TAGS={restaurante:'["amenity"="restaurant"]',"café":'["amenity"="cafe"]',bar:'["amenity"~"bar|pub"]',parque:'["leisure"="park"]',cine:'["amenity"="cinema"]',museo:'["tourism"="museum"]',mirador:'["tourism"="viewpoint"]',viaje:'["tourism"="attraction"]',otro:'["tourism"="attraction"]'};
const HOSTS=["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter","https://overpass.private.coffee/api/interpreter"];
exports.handler=async(e)=>{
 if(!ok(e))return json(401,{error:"Código incorrecto"});
 const {lat,lng,cat="café",r="4000"}=e.queryStringParameters||{};
 const tag=TAGS[cat]||TAGS.otro;
 const qs=`[out:json][8];nwr${tag}["name"](around:${+r},${+lat},${+lng});out center 40;`;
 for(const h of HOSTS){
  try{
   const res=await fetch(h,{method:"POST",body:"data="+encodeURIComponent(qs),headers:{"content-type":"application/x-www-form-urlencoded","User-Agent":"NuestroAtlas/1.0"},signal:AbortSignal.timeout(8000)});
   if(!res.ok)continue;
   const d=await res.json();
   const out=d.elements.map(x=>({osm_id:x.type+x.id,name:x.tags.name,category:cat,lat:x.lat||x.center?.lat,lng:x.lon||x.center?.lon,
    address:[x.tags["addr:street"],x.tags["addr:housenumber"],x.tags["addr:suburb"]].filter(Boolean).join(" "),
    hours:x.tags.opening_hours||"",website:x.tags.website||""})).filter(x=>x.lat);
   return json(200,out);
  }catch(err){}
 }
 return json(502,{error:"Overpass no respondió"});
};
