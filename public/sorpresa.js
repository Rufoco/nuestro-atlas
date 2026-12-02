(()=>{
const LUGAR="Tarde o Temprano";
const MENSAJES=["Dania…","Este atlas lo hicimos para guardar los lugares que queremos conocer juntos.","Y hoy, justo aquí, quiero preguntarte algo."];
const PREGUNTA="¿Quieres conocerlos como mi novia?";
const TEST=location.hash==="#test";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const armed=d=>{const x=d.find(y=>/^sorpresa-(on|off)-/.test(y.osm_id));return !!x&&x.osm_id.startsWith("sorpresa-on")};
const used=d=>d.some(y=>y.osm_id==="sorpresa");
const st=document.createElement("style");
st.textContent=`#sx{position:fixed;inset:0;z-index:200;background:radial-gradient(600px 400px at 50% 35%,rgba(232,135,156,.25),#09090b 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;padding:28px;text-align:center;animation:in .6s both}
#sx p{font-family:'Playfair Display',serif;font-style:italic;font-size:22px;color:#F4B6C2;max-width:420px;margin:0;min-height:30px}
#sx h2{font-family:'Playfair Display',serif;font-style:italic;font-size:34px;color:#fff;margin:0}
#sx .row{justify-content:center;position:relative;height:60px;width:260px}
#sx .btn{font-size:18px;padding:12px 26px}
#sxno{position:absolute;right:0;transition:transform .25s}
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
 const o=document.createElement("div");o.id="sx";o.innerHTML='<p id="sxp"></p>';document.body.append(o);
 const p=document.querySelector("#sxp");
 for(const m of MENSAJES){p.textContent="";for(const ch of m){p.textContent+=ch;await sleep(45)}await sleep(1600)}
 o.innerHTML=`<h2>${PREGUNTA}</h2><div class="row"><button class="btn" id="sxsi">Sí 💗</button><button class="btn alt" id="sxno">No</button></div>`;
 const no=document.querySelector("#sxno");
 const run=()=>{no.style.transform=`translate(${(Math.random()-.5)*240}px,${(Math.random()-.5)*300}px)`};
 no.onmouseenter=run;no.onclick=run;no.ontouchstart=e=>{e.preventDefault();run()};
 document.querySelector("#sxsi").onclick=async()=>{
  hearts();setTimeout(hearts,900);
  o.innerHTML='<h2>Sabía que dirías que sí 🖤</h2><p>Te quiero muchísimo, Dania.</p><button class="btn alt" id="sxx">Cerrar</button>';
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
