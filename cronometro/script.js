'use strict';
const o=document.getElementById('o'),list=document.getElementById('l'),summary=document.getElementById('summary');
let ms=0,timer=null,lastLapAt=0,laps=[];
function fmt(v){const s=v/1000;return String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')+'.'+String(Math.floor(v%1000/10)).padStart(2,'0')}
function show(){o.textContent=fmt(ms)}
function start(){if(timer)return;let last=Date.now();timer=setInterval(()=>{const n=Date.now();ms+=n-last;last=n;show()},31)}
function pause(){clearInterval(timer);timer=null}
function renderLaps(){
  list.replaceChildren();
  const deltas=laps.map((v,i)=>v-(i?laps[i-1]:0));
  const best=deltas.length?Math.min(...deltas):0,worst=deltas.length?Math.max(...deltas):0;
  laps.forEach((v,i)=>{
    const li=document.createElement('li');
    const s=document.createElement('span');s.className='grow';
    s.textContent='Vuelta '+(i+1)+' · '+fmt(v)+' · parcial '+fmt(deltas[i])+(deltas.length>1&&deltas[i]===best?' · 🏆 mejor':deltas.length>1&&deltas[i]===worst?' · peor':'');
    li.appendChild(s);list.appendChild(li);
  });
  summary.textContent=laps.length?'Vueltas: '+laps.length+' · promedio parcial '+fmt(deltas.reduce((a,b)=>a+b,0)/deltas.length):'';
}
function lap(){if(ms===0)return;laps.push(ms);renderLaps()}
function reset(){pause();ms=0;laps=[];renderLaps();show()}
document.getElementById('startBtn').addEventListener('click',start);
document.getElementById('pauseBtn').addEventListener('click',pause);
document.getElementById('lapBtn').addEventListener('click',lap);
document.getElementById('resetBtn').addEventListener('click',reset);
document.getElementById('copyBtn').addEventListener('click',e=>{
  const deltas=laps.map((v,i)=>v-(i?laps[i-1]:0));
  const text='Cronómetro Mundo Neralu · total '+fmt(ms)+(laps.length?'\n'+laps.map((v,i)=>'Vuelta '+(i+1)+': '+fmt(v)+' (parcial '+fmt(deltas[i])+')').join('\n'):'');
  if(navigator.clipboard)navigator.clipboard.writeText(text).then(()=>{e.target.textContent='Copiado ✓';setTimeout(()=>e.target.textContent='Copiar tiempos',1200)}).catch(()=>{});
});
document.addEventListener('keydown',e=>{
  if(e.code==='Space'&&!/BUTTON|INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();timer?pause():start()}
  else if(e.key==='l'||e.key==='L')lap();
});
show();
