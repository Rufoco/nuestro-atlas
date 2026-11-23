const {ok,json}=require("./_auth");
const TAGS={restaurante:'["amenity"="restaurant"]',"café":'["amenity"="cafe"]',bar:'["amenity"~"bar|pub"]',parque:'["leisure"="park"]',cine:'["amenity"="cinema"]',museo:'["tourism"="museum"]',mirador:'["tourism"="viewpoint"]',viaje:'["tourism"="attraction"]',otro:'["tourism"="attraction"]'};
exports.handler=async(e)=>{
 if(!ok(e))return json(401,{error:"Código incorrecto"});
 const {lat,lng,cat="café",r="2500"}=e.queryStringParameters||{};
 const tag=TAGS[cat]||TAGS.otro;
 const qs=`[out:json][timeout:20];nwr${tag}["name"](around:${+r},${+lat},${+lng});out center 40;`;
 try{
  const res=await fetch("https://overpass-api.de/api/interpreter",{method:"POST",body:"data="+encodeURIComponent(qs),headers:{"content-type":"application/x-www-form-urlencoded","User-Agent":"NuestroAtlas/1.0"}});
  const d=await res.json();
  const out=d.elements.map(x=>({osm_id:x.type+x.id,name:x.tags.name,category:cat,lat:x.lat||x.center?.lat,lng:x.lon||x.center?.lon,
   address:[x.tags["addr:street"],x.tags["addr:housenumber"],x.tags["addr:suburb"]].filter(Boolean).join(" "),
   hours:x.tags.opening_hours||"",website:x.tags.website||""})).filter(x=>x.lat);
  return json(200,out);
 }catch(err){return json(500,{error:String(err)});}
};
