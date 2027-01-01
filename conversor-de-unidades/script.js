'use strict';
const CATS={
 'Longitud':{base:'m',units:{'Milímetros':.001,'Centímetros':.01,'Metros':1,'Kilómetros':1000,'Pulgadas':.0254,'Pies':.3048,'Yardas':.9144,'Millas':1609.344}},
 'Peso':{base:'kg',units:{'Gramos':.001,'Kilogramos':1,'Toneladas':1000,'Onzas':.028349523125,'Libras':.45359237}},
 'Volumen':{base:'L',units:{'Mililitros':.001,'Litros':1,'Galones (EE. UU.)':3.785411784,'Tazas':.236588}},
 'Velocidad':{base:'m/s',units:{'m/s':1,'km/h':1/3.6,'mph':.44704,'Nudos':.514444}},
 'Datos':{base:'B',units:{'Bytes':1,'KB':1000,'MB':1e6,'GB':1e9,'TB':1e12,'KiB':1024,'MiB':1048576,'GiB':1073741824}},
 'Tiempo':{base:'s',units:{'Segundos':1,'Minutos':60,'Horas':3600,'Días':86400,'Semanas':604800}},
 'Temperatura':{temp:true,units:{'Celsius':1,'Fahrenheit':1,'Kelvin':1}}
};
const catEl=document.getElementById('cat'),fromEl=document.getElementById('from'),toEl=document.getElementById('to'),vEl=document.getElementById('v'),o=document.getElementById('o');
let history=[];
function fill(sel,names){sel.replaceChildren();names.forEach(n=>{const op=document.createElement('option');op.value=n;op.textContent=n;sel.appendChild(op)})}
function convertTemp(x,from,to){let c=from==='Celsius'?x:from==='Fahrenheit'?(x-32)*5/9:x-273.15;return to==='Celsius'?c:to==='Fahrenheit'?c*9/5+32:c+273.15}
function convert(x,cat,from,to){const c=CATS[cat];if(c.temp)return convertTemp(x,from,to);return x*c.units[from]/c.units[to]}
function fmt(n){if(!Number.isFinite(n))return '—';return Math.abs(n)>=1e12||(Math.abs(n)<.0001&&n!==0)?n.toExponential(6):String(Math.round(n*1e8)/1e8)}
function renderHist(){const el=document.getElementById('hist');el.replaceChildren();history.forEach(h=>{const li=document.createElement('li');const s=document.createElement('span');s.className='grow';s.textContent=h;li.appendChild(s);el.appendChild(li)})}
function update(record){
  const x=Number(vEl.value);
  if(!Number.isFinite(x)){o.textContent='Escribe un número válido';return}
  const r=convert(x,catEl.value,fromEl.value,toEl.value);
  o.textContent=fmt(x)+' '+fromEl.value+' = '+fmt(r)+' '+toEl.value;
  if(record){history.unshift(o.textContent);history=history.slice(0,8);renderHist()}
}
function setCat(){const names=Object.keys(CATS[catEl.value].units);fill(fromEl,names);fill(toEl,names);toEl.selectedIndex=Math.min(1,names.length-1);update(false)}
fill(catEl,Object.keys(CATS));
catEl.addEventListener('change',setCat);
[fromEl,toEl].forEach(el=>el.addEventListener('change',()=>update(true)));
vEl.addEventListener('input',()=>update(false));
vEl.addEventListener('change',()=>update(true));
document.getElementById('swap').addEventListener('click',()=>{const a=fromEl.value;fromEl.value=toEl.value;toEl.value=a;update(true)});
document.getElementById('copyBtn').addEventListener('click',e=>{if(navigator.clipboard)navigator.clipboard.writeText(o.textContent).then(()=>{e.target.textContent='Copiado ✓';setTimeout(()=>e.target.textContent='Copiar resultado',1200)}).catch(()=>{})});
setCat();
