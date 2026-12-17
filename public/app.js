const $=s=>document.querySelector(s),CATS=["restaurante","café","bar","viaje","parque","cine","museo","mirador","otro"];
let ses=JSON.parse(localStorage.ses||"null"),places=[],dismissed=[],sugg=[],map,layer,sLayer,tab="list";
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let members=[],myName="";
const col=n=>{const m=members.find(x=>x.display_name===n);return m?m.color:(n==="Dania"?"pink":"blue")};
const toast=m=>{const t=$("#toast");t.textContent=m;t.style.display="block";setTimeout(()=>t.style.display="none",2800)};
async function api(path,opt={}){
 const go=()=>fetch("/.netlify/functions/"+path,{...opt,headers:{authorization:"Bearer "+(ses?.access_token||""),"content-type":"application/json"}});
 let r=await go();
 if(r.status===401&&ses?.refresh_token){
  const x=await fetch("/.netlify/functions/auth",{method:"POST",body:JSON.stringify({action:"refresh",refresh_token:ses.refresh_token})});
  if(x.ok){ses=await x.json();localStorage.ses=JSON.stringify(ses);r=await go()}
 }
 if(r.status===401)throw new Error("401");
 if(!r.ok)throw new Error(await r.text());
 return r.json()}
const gm=p=>`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
const dir=p=>`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
const msg=e=>{try{return JSON.parse(e.message).error||e.message}catch{return e.message}};
const qs=new URLSearchParams(location.search);
if(qs.get("codigo")){localStorage.invcode=qs.get("codigo").toLowerCase();history.replaceState(null,"",location.pathname)}
const invCode=localStorage.invcode||"";
let amode="login",smode="join";
function showAuth(m){amode=m;$("#choose").hidden=true;$("#cred").hidden=false;$("#lerr").textContent="";
 $("#ctitle").textContent=m==="signup"?"Crea tu cuenta":"Entra a tu cuenta";$("#enter").textContent=m==="signup"?"Crear cuenta 🖤":"Entrar 🖤";
 $("#pw").autocomplete=m==="signup"?"new-password":"current-password";$("#forgot").hidden=m!=="login"}
$("#c-new").onclick=()=>showAuth("signup");$("#c-old").onclick=()=>showAuth("login");
$("#back").onclick=()=>{$("#choose").hidden=false;$("#cred").hidden=true;$("#lerr").textContent=""};
if(invCode){$("#inv-banner").hidden=false;$("#inv-banner").textContent="💌 Te invitaron a un atlas. Crea tu cuenta y el código se escribe solo.";$("#ic").value=invCode;showAuth("signup")}
function showSetup(m){smode=m;$("#schoose").hidden=true;$("#sform").hidden=false;$("#ic").hidden=m!=="join";$("#an").hidden=m!=="new";$("#serr").textContent=""}
$("#s-join").onclick=()=>showSetup("join");$("#s-new").onclick=()=>showSetup("new");
$("#sback").onclick=()=>{$("#schoose").hidden=false;$("#sform").hidden=true};
async function enter(){
 try{
  const me=await api("me");
  $("#login").hidden=true;
  if(!me.atlas){$("#setup").hidden=false;if(invCode)showSetup("join");return}
    $("#setup").hidden=true;await load();
  $("#atn").textContent=me.atlas.name;
  $("#ats").textContent=(me.members||[]).map(x=>x.display_name).join(" & ")+" · lugares que queremos visitar juntos";
    members=me.members||[];myName=me.me?.display_name||"";
  $("#fw").innerHTML='<option value="">Quién</option>'+members.map(x=>`<option>${esc(x.display_name)}</option>`).join("");
  $("#app").hidden=false;init()
 }catch(e){console.error(e);$("#login").hidden=false;$("#app").hidden=true;$("#lerr").textContent="Error: "+String(e.message||e).slice(0,140)}}
async function authCall(action){
 const r=await fetch("/.netlify/functions/auth",{method:"POST",body:JSON.stringify({action,email:$("#em").value.trim(),password:$("#pw").value})});
 const d=await r.json();if(!r.ok)throw new Error(d.error||"No se pudo entrar");
 ses=d;localStorage.ses=JSON.stringify(d);await enter()}
$("#enter").onclick=()=>authCall(amode).catch(e=>$("#lerr").textContent=msg(e));
const prof=async b=>{try{$("#serr").textContent="";await api("me",{method:"POST",body:JSON.stringify({...b,display_name:$("#dn").value,color:$("#dcol").value})});localStorage.removeItem("invcode");await enter()}catch(e){$("#serr").textContent=msg(e)}};
$("#go").onclick=()=>prof(smode==="join"?{action:"join",code:$("#ic").value}:{action:"create",atlas_name:$("#an").value});
$("#out").onclick=()=>{localStorage.removeItem("ses");location.reload()};
function inviteGuide(){
 api("me").then(m=>{
  const code=m.atlas.invite_code,link=location.origin+"/?codigo="+code,txt=`💌 Te invito a nuestro atlas de lugares. Abre ${link} y crea tu cuenta. Tu código es ${code}`;
  const steps=[
   {e:"📱💗📱",t:"1. Comparte tu código",d:"Envíaselo a tu pareja. Con el enlace, el código se escribe solo.",x:`<div class="code">${esc(code)}</div><div class="row"><button class="btn sm" id="ivc">Copiar enlace</button><a class="btn sm alt" target="_blank" href="https://wa.me/?text=${encodeURIComponent(txt)}">Enviar por WhatsApp</a></div>`},
   {e:"🆕➡️✉️",t:"2. Crea su cuenta",d:"Al abrir el enlace usará su correo y una contraseña (mínimo 6 caracteres).",x:`<div class="mock"><span class="mk hot">🆕 Soy nuevo</span><span class="mk">🔑 Ya tengo cuenta</span></div>`},
   {e:"💌✨🗺️",t:"3. Elige «Me invitaron»",d:"Pondrá su nombre y color; el código ya viene escrito. Toca Continuar y verán el mismo atlas.",x:`<div class="mock"><span class="mk hot">💌 Me invitaron</span><span class="mk">✨ Crear uno nuevo</span></div>`}];
  let i=0;const d=$("#dlg");
  const draw=()=>{const s=steps[i];
   d.innerHTML=`<div class="guide"><div class="gemoji">${s.e}</div><h3 class="serif">${s.t}</h3><p>${s.d}</p>${s.x}<div class="dots">${steps.map((_,k)=>`<i class="${k===i?"on":""}"></i>`).join("")}</div><div class="row"><button class="btn alt" id="gp" ${i?"":"disabled"}>Atrás</button><button class="btn" id="gn">${i<2?"Siguiente":"Listo"}</button></div></div>`;
   $("#gp").onclick=()=>{i--;draw()};$("#gn").onclick=()=>i<2?(i++,draw()):d.close();
   const c=$("#ivc");if(c)c.onclick=async()=>{try{await navigator.clipboard.writeText(link);toast("Enlace copiado 🖤")}catch{prompt("Copia el enlace:",link)}}};
  draw();d.showModal()}).catch(()=>toast("No se pudo obtener el código"))}
$("#inv").onclick=inviteGuide;
$("#forgot").onclick=async()=>{
 const em=$("#em").value.trim();
 if(!em)return $("#lerr").textContent="Escribe tu correo arriba y vuelve a tocar «¿Olvidaste tu contraseña?»";
 try{const r=await fetch("/.netlify/functions/auth",{method:"POST",body:JSON.stringify({action:"recover",email:em})});const d=await r.json();
  $("#lerr").textContent=r.ok?"📩 Si ese correo tiene cuenta, te enviamos un enlace para crear una contraseña nueva.":(d.error||"No se pudo enviar")}
 catch{$("#lerr").textContent="No se pudo enviar"}};
const hp=new URLSearchParams(location.hash.slice(1));
if(hp.get("access_token")){
 const tk=hp.get("access_token"),rt=hp.get("refresh_token");history.replaceState(null,"",location.pathname);
 if(hp.get("type")==="recovery"){
  $("#login").hidden=true;$("#reset").hidden=false;
  $("#nps").onclick=async()=>{try{
   const r=await fetch("/.netlify/functions/auth",{method:"POST",body:JSON.stringify({action:"update",token:tk,password:$("#np").value})});
   const d=await r.json();if(!r.ok)throw new Error(d.error||"No se pudo guardar");
   ses={access_token:tk,refresh_token:rt};localStorage.ses=JSON.stringify(ses);$("#reset").hidden=true;await enter()
  }catch(e){$("#rerr").textContent=msg(e)}}
 }else{ses={access_token:tk,refresh_token:rt};localStorage.ses=JSON.stringify(ses);enter()}
}else if(ses)enter();
async function load(){places=await api("api");dismissed=await api("api?t=dismissed")}
let userPos=null,meLayer;
function locate(center){
 if(!navigator.geolocation)return toast("Tu dispositivo no permite ubicación");
 navigator.geolocation.getCurrentPosition(p=>{
  userPos={lat:p.coords.latitude,lng:p.coords.longitude};
  if(meLayer)meLayer.remove();
  meLayer=L.circleMarker([userPos.lat,userPos.lng],{radius:8,color:"#fff",weight:2,fillColor:"#4da3ff",fillOpacity:1}).addTo(map).bindPopup("Estás aquí");
  if(center)map.setView([userPos.lat,userPos.lng],15);
 },()=>toast("Activa el permiso de ubicación para buscar cerca de ti"),{enableHighAccuracy:true,timeout:10000,maximumAge:60000});
}
let inited=false;
function init(){if(inited){render();return}inited=true;
 $("#fc").innerHTML+=CATS.map(c=>`<option>${c}</option>`).join("");$("#dc").innerHTML=CATS.map(c=>`<option>${c}</option>`).join("");
 map=L.map("map").setView([19.4326,-99.1332],11);
 L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);
 layer=L.layerGroup().addTo(map);sLayer=L.layerGroup().addTo(map);const Loc=L.control({position:"topleft"});Loc.onAdd=()=>{const b=L.DomUtil.create("button","btn sm");b.textContent="📍";b.title="Mi ubicación";L.DomEvent.disableClickPropagation(b);b.onclick=()=>locate(true);return b};Loc.addTo(map);locate(true);
 document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>setTab(b.dataset.t));
 ["q","fs","fc","fw"].forEach(i=>$("#"+i).oninput=render);
 $("#add").onclick=()=>form();$("#surprise").onclick=surprise;
 $("#expjson").onclick=()=>dl("atlas.json",JSON.stringify(places,null,2));
 $("#expcsv").onclick=()=>{const k=["name","category","added_by","address","lat","lng","visited","visited_date","rating","notes","memory"];dl("atlas.csv",[k.join(","),...places.map(p=>k.map(x=>JSON.stringify(p[x]??"")).join(","))].join("\n"))};
 $("#dgo").onclick=freeSearch;$("#dzone").onclick=()=>explore(map.getCenter().lat,map.getCenter().lng,$("#dc").value);$("#dplan").onclick=plan;
 const s=localStorage.since||"";$("#since").textContent=s?`Juntos desde ${s} 🖤`:"";
 $("#since").onclick=()=>{const v=prompt("Fecha (ej. 14 feb 2024):",localStorage.since||"");if(v!==null){localStorage.since=v;$("#since").textContent=v?`Juntos desde ${v} 🖤`:""}};
 $("#since").style.cursor="pointer";$("#since").title="Toca para configurar";
 if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
 render();if(places.length)fit();}
function dl(n,t){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t]));a.download=n;a.click()}
function setTab(t){tab=t;document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));
 document.querySelectorAll(".panel").forEach(p=>p.classList.remove("on"));
 const mobile=innerWidth<=800;
 if(t==="map"){$("#map").classList.add("on")}else{$("#map").classList.toggle("on",false);$("#p-"+t).classList.add("on")}
 if(!mobile&&t==="map")$("#p-list").classList.add("on");
 if(t==="disc"&&!sugg.length)recommend();
 if(t==="mem")memories();
 setTimeout(()=>map.invalidateSize(),150)}
const icon=(c,cls)=>L.divIcon({html:`<div class="heart ${cls}">${c}</div>`,className:"",iconSize:[24,24],iconAnchor:[12,22]});
function filtered(){const q=$("#q").value.toLowerCase(),s=$("#fs").value,c=$("#fc").value,w=$("#fw").value;
 return places.filter(p=>(s==="all"||(s==="v")===p.visited)&&(!c||p.category===c)&&(!w||p.added_by===w)&&(!q||(p.name+p.notes+p.address).toLowerCase().includes(q)))}
function render(){const v=places.filter(p=>p.visited).length,n=places.length;
 $("#stats").textContent=`${n} lugares · ${v} visitados · ${n-v} por conocer`;$("#bar").style.width=n?v/n*100+"%":"0";
 const f=filtered();
 $("#list").innerHTML=f.map(p=>`<div class="card ${col(p.added_by)} ${p.visited?"done":""}" data-id="${p.id}"><h4>${p.priority?"⭐ ":""}${esc(p.name)}</h4>
 <span class="tag ${col(p.added_by)}">${esc(p.added_by)}</span><span class="tag">${esc(p.category)}</span>${p.visited?`<span class="tag">${"♥".repeat(p.rating||0)} ${p.visited_date||""}</span>`:""}
 <div style="font-size:13px;color:#aaa;margin-top:6px">${esc(p.address||"")}<br>${esc(p.notes||"")}</div>
 <div class="row"><button class="btn sm" data-a="v">${p.visited?"Desmarcar":"✓ Ya fuimos"}</button>
 <a class="btn sm alt" target="_blank" href="${gm(p)}">Abrir en Google Maps</a><a class="btn sm alt" target="_blank" href="${dir(p)}">Cómo llegar</a>
 <button class="btn sm alt" data-a="c">Centrar</button><button class="btn sm alt" data-a="e">Editar</button><button class="btn sm alt" data-a="d">Eliminar</button></div></div>`).join("")||"<p>Aún no hay lugares. ¡Agreguen el primero!</p>";
 $("#list").querySelectorAll(".card").forEach(el=>el.querySelectorAll("button[data-a]").forEach(b=>b.onclick=()=>act(b.dataset.a,places.find(p=>p.id===el.dataset.id))));
 layer.clearLayers();places.filter(p=>p.lat!=null).forEach(p=>L.marker([p.lat,p.lng],{icon:icon(col(p.added_by)==="blue"?"💙":"💗",p.visited?"v":"")}).addTo(layer).bindPopup(`<b>${esc(p.name)}</b><br>${esc(p.notes||"")}<br><a target=_blank href="${gm(p)}">Abrir en Google Maps</a> · <a target=_blank href="${dir(p)}">Cómo llegar</a>`))}
function fit(){const pts=places.filter(p=>p.lat!=null).map(p=>[p.lat,p.lng]);if(pts.length)map.fitBounds(pts,{padding:[40,40],maxZoom:14})}
async function act(a,p){
 if(a==="c"){if(innerWidth<=800)setTab("map");map.setView([p.lat,p.lng],16);return}
 if(a==="e")return form(p);
 if(a==="d"){if(confirm(`¿Eliminar "${p.name}"?`)){await api("api?id="+p.id,{method:"DELETE"});await load();render()}return}
 if(p.visited){await api("api?id="+p.id,{method:"PATCH",body:JSON.stringify({visited:false,visited_date:null,rating:null,memory:null})});await load();render();return}
 visitDlg(p)}
function visitDlg(p){const d=$("#dlg");d.innerHTML=`<h3 class="serif">¡Fuimos a ${esc(p.name)}!</h3><label>Fecha</label><input type=date id=vd value="${new Date().toISOString().slice(0,10)}">
 <label>Calificación (1-5 corazones)</label><select id=vr>${[5,4,3,2,1].map(n=>`<option value=${n}>${"♥".repeat(n)}</option>`).join("")}</select>
 <label>Recuerdo (opcional)</label><textarea id=vm rows=3></textarea><div class=row><button class=btn id=ok>Guardar</button><button class="btn alt" id=no>Cancelar</button></div>`;d.showModal();
 $("#no").onclick=()=>d.close();$("#ok").onclick=async()=>{await api("api?id="+p.id,{method:"PATCH",body:JSON.stringify({visited:true,visited_date:$("#vd").value,rating:+$("#vr").value,memory:$("#vm").value})});d.close();hearts();
 toast(["Un recuerdo más para nosotros 🖤","Otro lugar, otra historia juntos 💗","Contigo todo sabe mejor 🖤"][Math.random()*3|0]);await load();render()}}
function hearts(){for(let i=0;i<24;i++){const h=document.createElement("div");h.className="fall";h.textContent=["🖤","💗","✨"][i%3];h.style.left=Math.random()*100+"vw";h.style.animationDelay=Math.random()*.8+"s";document.body.append(h);setTimeout(()=>h.remove(),3200)}}
function surprise(){const pend=places.filter(p=>!p.visited);if(!pend.length)return toast("No hay lugares pendientes");let i=0;const els=[...document.querySelectorAll(".card")];
 const t=setInterval(()=>{els.forEach(e=>e.classList.remove("spin"));const p=pend[Math.random()*pend.length|0];if(++i>10){clearInterval(t);toast(`¡Hoy toca: ${p.name}! 🖤`);const el=document.querySelector(`[data-id="${p.id}"]`);el&&(el.classList.add("spin"),el.scrollIntoView({behavior:"smooth"}));map.setView([p.lat,p.lng],15)}else toast("🎲 "+p.name)},150)}
function form(p){const d=$("#dlg"),e=p||{};let pick={lat:e.lat,lng:e.lng,address:e.address};
 d.innerHTML=`<h3 class="serif">${p?"Editar":"Agregar"} lugar</h3><label>Enlace de Google Maps, nombre o dirección</label><div class=row><input id=gq><button class="btn sm" id=gs>Buscar</button></div><div id=gr></div>
 <label>Nombre</label><input id=fn value="${esc(e.name)}"><label>Categoría</label><select id=fcat>${CATS.map(c=>`<option ${c===e.category?"selected":""}>${c}</option>`).join("")}</select>
 <label>Quién lo agrega</label><select id=fby>${members.map(x=>`<option ${x.display_name===(e.added_by||myName)?"selected":""}>${esc(x.display_name)}</option>`).join("")}</select>
 <label>Notas</label><textarea id=fno rows=2>${esc(e.notes)}</textarea><label><input type=checkbox id=fpr style="width:auto" ${e.priority?"checked":""}> ⭐ Prioridad</label>
 <small id=fl>${pick.lat!=null?"📍 "+esc(pick.address||pick.lat):"Sin ubicación: busca o toca el mapa"}</small>
 <div class=row><button class="btn alt sm" id=fmap>Marcar en el mapa</button></div><div class=row><button class=btn id=fs2>Guardar</button><button class="btn alt" id=fc2>Cancelar</button></div>`;d.showModal();
 $("#fc2").onclick=()=>d.close();
 const set=r=>{pick={lat:r.lat,lng:r.lng,address:r.address};if(!$("#fn").value)$("#fn").value=r.name||"";$("#fl").textContent="📍 "+(r.address||r.lat)};
 $("#gs").onclick=async()=>{try{const c=around();const r=await api("geo?q="+encodeURIComponent($("#gq").value)+"&lat="+c.lat+"&lng="+c.lng);$("#gr").innerHTML=r.length?"":"<small>Sin resultados. Márcalo en el mapa.</small>";r.forEach(x=>{const b=document.createElement("button");b.className="btn alt sm";b.style.margin="3px 0";b.textContent=(x.km!=null?x.km+" km · ":"")+x.address.slice(0,60);b.onclick=()=>set(x);$("#gr").append(b)});if(r.length===1)set(r[0])}catch{toast("No se pudo buscar")}};
 $("#fmap").onclick=()=>{d.close();if(innerWidth<=800)setTab("map");toast("Toca el mapa para marcar el punto");map.once("click",ev=>{set({lat:ev.latlng.lat,lng:ev.latlng.lng,address:`${ev.latlng.lat.toFixed(5)}, ${ev.latlng.lng.toFixed(5)}`});d.showModal()})};
 $("#fs2").onclick=async()=>{if(!$("#fn").value||pick.lat==null)return toast("Falta nombre o ubicación");
  const body={name:$("#fn").value,category:$("#fcat").value,added_by:$("#fby").value,notes:$("#fno").value,priority:$("#fpr").checked,...pick};
  await api(p?"api?id="+p.id:"api",{method:p?"PATCH":"POST",body:JSON.stringify(body)});d.close();await load();render()}}
function around(){if(userPos)return userPos;const pts=places.filter(p=>p.lat!=null);if(!pts.length)return map.getCenter();return{lat:pts.reduce((a,p)=>a+p.lat,0)/pts.length,lng:pts.reduce((a,p)=>a+p.lng,0)/pts.length}}
const km=(a,b,c,d)=>{const r=x=>x*Math.PI/180,h=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2;return 12742*Math.asin(Math.sqrt(h))};
async function recommend(){const cnt={};places.forEach(p=>cnt[p.category]=(cnt[p.category]||0)+1);
 const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,2);if(!top.length)return $("#dmsg").textContent="Agreguen lugares para recibir sugerencias.";
 const liked=places.filter(p=>p.visited&&p.rating>=4);const base=userPos||liked[0]||places.find(p=>p.lat!=null);
 let all=[];for(const [c,n] of top){const r=await explore(base.lat,base.lng,c,true,`Porque guardaron ${n} ${c}${n>1?"s":""}`);all=all.concat(r)}
 sugg=all.slice(0,8);drawSugg()}
async function explore(lat,lng,cat,quiet,why){$("#dmsg").textContent="Buscando…";
 try{const dis=new Set(dismissed.map(d=>d.osm_id)),saved=new Set(places.map(p=>p.name.toLowerCase()));
  let r=(await api(`discover?lat=${lat}&lng=${lng}&cat=${encodeURIComponent(cat)}`)).filter(x=>!dis.has(x.osm_id)&&!saved.has(x.name.toLowerCase()));
  r.forEach(x=>{x.why=why||`Cerca de esta zona · ${cat}`;x.dist=km(lat,lng,x.lat,x.lng)});r.sort((a,b)=>a.dist-b.dist);r=r.slice(0,quiet?4:8);
  if(!quiet){sugg=r;drawSugg()}$("#dmsg").textContent="";return r}
 catch{$("#dmsg").textContent="No pudimos cargar recomendaciones ahora";return[]}}
async function freeSearch(){const t=$("#dq").value.toLowerCase();if(!t)return;
 const cat=CATS.find(c=>t.includes(c.normalize("NFD").replace(/[\u0300-\u036f]/g,"").slice(0,4))||t.includes(c.slice(0,4)))||(t.includes("cafe")?"café":$("#dc").value);
 const hasZone=/\b(cerca de|en)\b/.test(t);
 const zone=t.replace(/.*\b(cerca de|en)\b/,"").trim()||t;
 try{
  if(!hasZone&&userPos){$("#dc").value=cat;map.setView([userPos.lat,userPos.lng],14);await explore(userPos.lat,userPos.lng,cat);return}
  const g=await api("geo?q="+encodeURIComponent(zone)+(userPos?"&lat="+userPos.lat+"&lng="+userPos.lng:""));
  if(!g.length)return toast("No encontré esa zona");
  $("#dc").value=cat;map.setView([g[0].lat,g[0].lng],14);await explore(g[0].lat,g[0].lng,cat)
 }catch{$("#dmsg").textContent="No pudimos cargar recomendaciones ahora"}}
function drawSugg(){sLayer.clearLayers();const c=around();
 $("#dlist").innerHTML=sugg.map((s,i)=>`<div class=card><h4>${esc(s.name)}</h4><span class=tag>${esc(s.category)}</span><span class=tag>${s.dist?s.dist.toFixed(1)+" km":""}</span>
 <div style="font-size:13px;color:#aaa;margin-top:6px">${esc(s.address)}<br>${s.hours?"🕒 "+esc(s.hours)+"<br>":""}<i>${esc(s.why)}</i></div>
 <div class=row><button class="btn sm" data-i=${i} data-a=a>Agregar a nuestra lista</button><a class="btn sm alt" target=_blank href="${gm(s)}">Abrir en Google Maps</a><button class="btn sm alt" data-i=${i} data-a=n>No me interesa</button></div></div>`).join("")||"<p>Sin sugerencias por ahora.</p>";
 $("#dlist").querySelectorAll("button[data-a]").forEach(b=>b.onclick=async()=>{const s=sugg[b.dataset.i];
  if(b.dataset.a==="a"){const by=myName;await api("api",{method:"POST",body:JSON.stringify({name:s.name,category:s.category,added_by:by,address:s.address,lat:s.lat,lng:s.lng,notes:"Sugerido por la app"})});toast("Agregado 🖤")}
  else await api("api?t=dismissed",{method:"POST",body:JSON.stringify({osm_id:s.osm_id,category:s.category})});
  sugg.splice(b.dataset.i,1);await load();render();drawSugg()});
 sugg.forEach(s=>L.marker([s.lat,s.lng],{icon:icon("🤍","s")}).addTo(sLayer).bindPopup(`<b>${esc(s.name)}</b><br><a target=_blank href="${gm(s)}">Abrir en Google Maps</a>`))}
function plan(){const base=around();const rs=[["café"],["parque"],["restaurante"]];
 Promise.all(rs.map(([c])=>api(`discover?lat=${base.lat}&lng=${base.lng}&cat=${c}&r=2000`).catch(()=>[]))).then(a=>{
  const stops=[];let ref=a[0][0];a.forEach(l=>{if(!l.length)return;const s=ref?l.sort((x,y)=>km(ref.lat,ref.lng,x.lat,x.lng)-km(ref.lat,ref.lng,y.lat,y.lng))[0]:l[0];stops.push(s);ref=s});
  if(stops.length<2)return toast("No pudimos armar el plan");
  const url=`https://www.google.com/maps/dir/${stops.map(s=>s.lat+","+s.lng).join("/")}`;
  $("#dlg").innerHTML=`<h3 class=serif>Plan de una cita</h3>${stops.map((s,i)=>`<p>${i+1}. ${esc(s.name)} <small>(${esc(s.category)})</small></p>`).join("")}<div class=row><a class=btn target=_blank href="${url}">Ver ruta en Google Maps</a><button class="btn alt" onclick="dlg.close()">Cerrar</button></div>`;$("#dlg").showModal()})}
function memories(){const v=places.filter(p=>p.visited).sort((a,b)=>(b.visited_date||"").localeCompare(a.visited_date||""));
 $("#mem").innerHTML=v.map(p=>`<div class=card><small>${p.visited_date||""}</small><h4>${esc(p.name)}</h4><div>${"♥".repeat(p.rating||0)}</div><p>${esc(p.memory||"")}</p></div>`).join("")||"<p>Aquí aparecerán sus recuerdos 🖤</p>"}
