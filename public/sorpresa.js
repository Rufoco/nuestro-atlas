(()=>{
const LUGAR="Tarde o Temprano";
const MENSAJES=["Dania…","Este atlas lo hicimos para guardar los lugares que queremos conocer juntos.","Y hoy, justo aquí, quiero preguntarte algo."];
const PREGUNTA="¿Quieres conocerlos como mi novia?";
const TEST=location.hash==="#test";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const armed=d=>{const x=d.find(y=>/^sorpresa-(on|off)-/.test(y.osm_id));return !!x&&x.osm_id.startsWith("sorpresa-on")};
const used=d=>d.some(y=>y.osm_id==="sorpresa");
const st=document.createElement("style");
st.textContent=`#sx{position:fixed;inset:0;z-index:200;overflow:hidden;background:radial-gradient(700px 480px at 50% 38%,rgba(232,135,156,.28),transparent 70%),radial-gradient(500px 360px at 85% 100%,rgba(244,182,194,.12),transparent 70%),#09090b;display:flex;align-items:center;justify-content:center;padding:24px;animation:sxin .8s both}
@keyframes sxin{from{opacity:0}}
#sx .box{position:relative;z-index:2;width:min(92vw,460px);min-height:320px;padding:38px 26px;border-radius:26px;text-align:center;background:linear-gradient(180deg,rgba(28,28,34,.95),rgba(17,17,20,.98));border:1px solid rgba(232,135,156,.35);box-shadow:0 30px 90px rgba(0,0,0,.75),0 0 70px rgba(232,135,156,.16);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px}
#sx .h{font-size:46px;animation:sxbeat 1.4s ease-in-out infinite;filter:drop-shadow(0 0 14px rgba(232,135,156,.8))}
@keyframes sxbeat{50%{transform:scale(1.15)}}
#sx p{font-family:'Playfair Display',serif;font-style:italic;font-size:21px;line-height:1.5;color:#F4B6C2;margin:0;min-height:96px;display:flex;align-items:center;justify-content:center}
#sx h2{font-family:'Playfair Display',serif;font-style:italic;font-weight:500;font-size:34px;line-height:1.25;margin:0;background:linear-gradient(135deg,#fff,#F4B6C2 55%,#E8879C);-webkit-background-clip:text;background-clip:text;color:transparent;animation:sxpop .8s both}
@keyframes sxpop{from{opacity:0;transform:translateY(12px) scale(.96)}}
#sx .row{justify-content:center;position:relative;height:64px;width:290px;margin-top:6px}
#sx .btn{font-size:17px;padding:13px 32px;border-radius:999px}
#sxsi{position:absolute;left:0;box-shadow:0 8px 30px rgba(232,135,156,.5)}
#sxno{position:absolute;right:0;transition:transform .25s}
.sxf{position:absolute;bottom:-40px;opacity:0;z-index:1;pointer-events:none;animation:sxup linear infinite}
@keyframes sxup{10%{opacity:.5}to{transform:translateY(-115vh) rotate(25deg);opacity:0}}
.fall{z-index:300!important}`;
document.head.append(st);

let taps=[];
document.querySelector("header h1").addEventListener("click",async()=>{
 const n=Date.now();taps=taps.filter(t=>n-t<2500);taps.push(n);
 if(taps.length<5)return;taps=[];
 try{
  const d=await api("api?t=dismissed");
  if(used(d))return toast("La sorpresa ya se usó 🖤");
  const on=armed(d);
  if(confirm(on?"La sorpresa está ACTIVADA. ¿Desactivarla?":"La sorpresa está DESACTIVADA. ¿Activarla?")){
   await api("api?t=dismissed",{method:"POST",body:JSON.stringify({osm_id:"sorpresa-"+(on?"off":"on")+"-"+n,category:"_"})});
   await load();toast(on?"Sorpresa desactivada":"Sorpresa lista 🤫");
  }
 }catch{toast("No se pudo cambiar")}
});

async function show(id){
 const o=document.createElement("div");o.id="sx";
 for(let i=0;i<16;i++){const f=document.createElement("span");f.className="sxf";f.textContent=["🖤","💗","✨"][i%3];f.style.left=Math.random()*100+"%";f.style.fontSize=(14+Math.random()*20)+"px";f.style.animationDuration=(7+Math.random()*7)+"s";f.style.animationDelay=(Math.random()*8)+"s";o.append(f)}
 const box=document.createElement("div");box.className="box";box.innerHTML='<div class="h">🖤</div><p id="sxp"></p>';o.append(box);
 document.body.append(o);
 const p=document.querySelector("#sxp");
 for(const m of MENSAJES){p.textContent="";for(const ch of m){p.textContent+=ch;await sleep(45)}await sleep(1700)}
 box.innerHTML=`<div class="h">💗</div><h2>${PREGUNTA}</h2><div class="row"><button class="btn" id="sxsi">Sí 💗</button><button class="btn alt" id="sxno">No</button></div>`;
 const no=document.querySelector("#sxno");
 const run=()=>{no.style.transform=`translate(${(Math.random()-.5)*240}px,${(Math.random()-.5)*300}px)`};
 no.onmouseenter=run;no.onclick=run;no.ontouchstart=e=>{e.preventDefault();run()};
 document.querySelector("#sxsi").onclick=async()=>{
  hearts();setTimeout(hearts,900);
  box.innerHTML='<div class="h">🖤</div><h2>Sabía que dirías que sí</h2><p style="min-height:0">Te quiero muchísimo, Dania.</p><button class="btn alt" id="sxx">Cerrar</button>';
  document.querySelector("#sxx").onclick=()=>o.remove();
  if(TEST)return;
  try{
   await api("api?t=dismissed",{method:"POST",body:JSON.stringify({osm_id:"sorpresa",category:"_"})});
   const pl=places.find(x=>x.id===id);
   if(pl)await api("api?id="+id,{method:"PATCH",body:JSON.stringify({memory:((pl.memory||"")+"\n\nEse día me dijo que sí 💗 "+new Date().toLocaleDateString("es-MX")).trim()})});
   await load();render();
  }catch{}
 };
}

const orig=visitDlg;
visitDlg=function(p){
 orig(p);
 if(!p.name.toLowerCase().includes(LUGAR.toLowerCase()))return;
 const ok=document.querySelector("#ok"),prev=ok.onclick;
 ok.onclick=async()=>{
  let go=false;
  try{const d=await api("api?t=dismissed");go=TEST||(armed(d)&&!used(d))}catch{}
  await prev();
  if(go)setTimeout(()=>show(p.id),700);
 };
};
})();
