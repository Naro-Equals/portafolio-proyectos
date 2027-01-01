'use strict';
const o=document.getElementById('o'),phaseEl=document.getElementById('phase'),sessEl=document.getElementById('sessions');
let settings={focus:25,short:5,long:15,cycles:4,sound:true};
try{const s=JSON.parse(localStorage.getItem('pomodoroNeralu')||'{}');
  ['focus','short','long','cycles'].forEach(k=>{if(Number.isFinite(s[k]))settings[k]=Math.min(180,Math.max(1,Math.round(s[k])))});
  if(typeof s.sound==='boolean')settings.sound=s.sound;
}catch(e){}
let phase='focus',remaining=settings.focus*60,total=remaining,sessions=0,timer=null,endAt=0;
const NAMES={focus:'Enfoque',short:'Descanso corto',long:'Descanso largo'};
function saveSettings(){try{localStorage.setItem('pomodoroNeralu',JSON.stringify(settings))}catch(e){}}
function beep(){if(!settings.sound)return;try{const ctx=new (window.AudioContext||window.webkitAudioContext)();const osc=ctx.createOscillator(),g=ctx.createGain();osc.frequency.value=880;g.gain.setValueAtTime(.12,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.7);osc.connect(g).connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.7)}catch(e){}}
function show(){o.textContent=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');
  phaseEl.textContent=NAMES[phase];sessEl.textContent='Sesiones: '+sessions;
  document.getElementById('progBar').style.width=(total?100-remaining/total*100:0)+'%';
  document.title=o.textContent+' · '+NAMES[phase]+' — Pomodoro';}
function setPhase(p){phase=p;total=settings[p]*60;remaining=total;show()}
function nextPhase(){beep();
  if(phase==='focus'){sessions++;setPhase(sessions%settings.cycles===0?'long':'short')}
  else setPhase('focus');
  if(timer)start();
}
function start(){clearInterval(timer);endAt=Date.now()+remaining*1000;
  timer=setInterval(()=>{remaining=Math.max(0,Math.round((endAt-Date.now())/1000));show();if(remaining<=0){clearInterval(timer);nextPhase()}},250);}
function pause(){clearInterval(timer);timer=null}
document.getElementById('startBtn').addEventListener('click',start);
document.getElementById('pauseBtn').addEventListener('click',pause);
document.getElementById('skipBtn').addEventListener('click',()=>{pause();nextPhase()});
document.getElementById('resetBtn').addEventListener('click',()=>{pause();sessions=0;setPhase('focus')});
[['focusMin','focus',180],['shortMin','short',60],['longMin','long',90],['cycles','cycles',12]].forEach(([id,key,max])=>{
  const el=document.getElementById(id);el.value=settings[key];
  el.addEventListener('change',()=>{settings[key]=Math.min(max,Math.max(key==='cycles'?2:1,Math.round(Number(el.value)||settings[key])));el.value=settings[key];saveSettings();if(!timer)setPhase(phase)});
});
const soundEl=document.getElementById('sound');soundEl.checked=settings.sound;
soundEl.addEventListener('change',()=>{settings.sound=soundEl.checked;saveSettings()});
show();
