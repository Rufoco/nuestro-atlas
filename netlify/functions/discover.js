const {who,json}=require("./_auth");
const CAT={restaurante:"catering.restaurant",café:"catering.cafe",bar:"catering.bar,catering.pub",parque:"leisure.park",cine:"entertainment.cinema",museo:"entertainment.museum",mirador:"tourism.attraction",viaje:"tourism.attraction",otro:"tourism.attraction"};
exports.handler=async(e)=>{
 if(!(await who(e)))return json(401,{error:"Sesión inválida"});
 if(!process.env.GEOAPIFY_KEY)return json(500,{error:"Falta GEOAPIFY_KEY"});
 const {lat,lng,cat="café",r="4000"}=e.queryStringParameters||{};
 const c=CAT[cat]||CAT.otro;
 const u=`https://api.geoapify.com/v2/places?categories=${encodeURIComponent(c)}&filter=${encodeURIComponent(`circle:${+lng},${+lat},${+r}`)}&bias=${encodeURIComponent(`proximity:${+lng},${+lat}`)}&limit=20&lang=es&apiKey=${process.env.GEOAPIFY_KEY}`;
 try{
  const res=await fetch(u,{signal:AbortSignal.timeout(8000)});
  if(!res.ok)return json(502,{error:"Geoapify "+res.status});
  const d=await res.json();
  const out=(d.features||[]).map(f=>{const p=f.properties||{};return{osm_id:"g"+p.place_id,name:p.name,category:cat,lat:p.lat,lng:p.lon,address:p.address_line2||p.formatted||"",hours:p.opening_hours||p.datasource?.raw?.opening_hours||"",website:p.website||p.contact?.website||""}}).filter(x=>x.name&&isFinite(x.lat));
  return json(200,out);
 }catch(err){return json(502,{error:String(err)});}
};
