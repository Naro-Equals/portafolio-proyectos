'use strict';
const o=document.getElementById('o'),f=document.getElementById('f');
let hour12=true,alarm='',alarmFired=false;
try{hour12=localStorage.getItem('relojNeralu12')!=='0'}catch(e){}
const ZONES=[['CDMX','America/Mexico_City'],['Nueva York','America/New_York'],['Los Ángeles','America/Los_Angeles'],['Madrid','Europe/Madrid'],['Londres','Europe/London'],['Tokio','Asia/Tokyo'],['Sídney','Australia/Sydney'],['UTC','UTC']];
const zoneEls=ZONES.map(([name,tz])=>{
  const div=document.createElement('div');div.className='panel';
  const h=document.createElement('div');h.className='hora';
  const n=document.createElement('p');n.className='muted';n.textContent=name;
  div.append(h,n);document.getElementById('zones').appendChild(div);
  return {tz,h};
});
function beep(){try{const ctx=new (window.AudioContext||window.webkitAudioContext)();[0,.35,.7].forEach(t=>{const osc=ctx.createOscillator(),g=ctx.createGain();osc.frequency.value=1046;g.gain.setValueAtTime(.14,ctx.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+t+.3);osc.connect(g).connect(ctx.destination);osc.start(ctx.currentTime+t);osc.stop(ctx.currentTime+t+.3)})}catch(e){}}
function tick(){
  const d=new Date();
  o.textContent=d.toLocaleTimeString('es-MX',{hour12:hour12});
  f.textContent=d.toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  zoneEls.forEach(z=>{try{z.h.textContent=d.toLocaleTimeString('es-MX',{timeZone:z.tz,hour:'2-digit',minute:'2-digit',hour12:hour12})}catch(e){z.h.textContent='—'}});
  const hhmm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  if(alarm&&hhmm===alarm&&!alarmFired){alarmFired=true;beep();document.getElementById('alarmState').textContent='⏰ ¡Alarma! '+alarm}
  if(alarm&&hhmm!==alarm)alarmFired=false;
}
document.getElementById('fmtBtn').addEventListener('click',e=>{
  hour12=!hour12;e.target.textContent=hour12?'Formato 24 h':'Formato 12 h';
  try{localStorage.setItem('relojNeralu12',hour12?'1':'0')}catch(err){}
  tick();
});
document.getElementById('fmtBtn').textContent=hour12?'Formato 24 h':'Formato 12 h';
document.getElementById('fsBtn').addEventListener('click',()=>{
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else document.documentElement.requestFullscreen().catch(()=>{});
});
document.getElementById('alarmBtn').addEventListener('click',()=>{
  const v=document.getElementById('alarmTime').value;
  if(/^\d{2}:\d{2}$/.test(v)){alarm=v;alarmFired=false;document.getElementById('alarmState').textContent='Alarma activada para las '+v+' (deja la pestaña abierta)'}
});
document.getElementById('alarmOff').addEventListener('click',()=>{alarm='';document.getElementById('alarmState').textContent='Sin alarma'});
tick();setInterval(tick,1000);
