async function recommend(){
 const pts=places.filter(p=>p.lat!=null);
 if(!pts.length){$("#dmsg").textContent="Agreguen lugares para recibir sugerencias.";return}
 const zones=[];
 pts.forEach(p=>{let z=zones.find(z=>km(z.lat,z.lng,p.lat,p.lng)<3);if(!z){z={lat:p.lat,lng:p.lng,items:[]};zones.push(z)}
  z.items.push(p);z.lat=z.items.reduce((a,x)=>a+x.lat,0)/z.items.length;z.lng=z.items.reduce((a,x)=>a+x.lng,0)/z.items.length});
 const nd={};dismissed.forEach(d=>nd[d.category]=(nd[d.category]||0)+1);
 const combos=[];
 zones.forEach(z=>{const s={},n={};
  z.items.forEach(p=>{s[p.category]=(s[p.category]||0)+(p.visited&&p.rating>=4?2:1);n[p.category]=(n[p.category]||0)+1});
  Object.keys(s).forEach(c=>{const sc=s[c]-0.5*(nd[c]||0);if(sc>0)combos.push({z,c,sc,n:n[c]})})});
 combos.sort((a,b)=>b.sc-a.sc);
 $("#dmsg").textContent="Buscando…";
 const out=[],seen=new Set();
 for(const k of combos.slice(0,4)){
  const why=`Porque guardaron ${k.n} ${k.c}${k.n>1?"s":""} cerca de ${k.z.items[0].name}`;
  const r=await explore(k.z.lat,k.z.lng,k.c,true,why);
  r.slice(0,3).forEach(x=>{if(!seen.has(x.osm_id)){seen.add(x.osm_id);out.push(x)}});
 }
 sugg=out.slice(0,8);drawSugg();
 if(!/No pudimos/.test($("#dmsg").textContent))$("#dmsg").textContent=sugg.length?"":"Sin sugerencias nuevas por ahora. Prueben Explorar esta zona.";
}
