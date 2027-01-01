'use strict';
const THEMES={
 espacio:['🚀','🌙','⭐','🪐','☄️','🌎','👽','🛰️','🔭','🌌','☀️','🛸'],
 naturaleza:['🌲','🌸','🍀','🦋','🌊','🔥','🍄','🌵','🐝','🍂','❄️','🌈'],
 comida:['🍕','🍔','🌮','🍣','🍩','🍓','🥑','🍦','🍿','🧀','🍇','🥐'],
 musica:['🎸','🎹','🥁','🎺','🎻','🎧','🎤','🎷','🪕','🎼','📻','🔔']
};
const g=document.getElementById('g'),s=document.getElementById('s');
let first=null,lock=false,found=0,moves=0,pairs=8,startAt=0,timer=null,elapsed=0;
function fmt(sec){return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
function recordKey(){return 'memoriaNeralu-'+pairs}
function showRecord(){
  let r=null;try{r=JSON.parse(localStorage.getItem(recordKey())||'null')}catch(e){}
  document.getElementById('record').textContent=r&&Number.isFinite(r.time)?'Récord ('+pairs+' parejas): '+fmt(r.time)+' · '+r.moves+' movimientos':'Sin récord todavía en este nivel';
}
function status(){s.textContent='Movimientos: '+moves+' · parejas: '+found+'/'+pairs+' · tiempo: '+fmt(elapsed)}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function init(){
  pairs=Number(document.getElementById('level').value)||8;
  const icons=THEMES[document.getElementById('theme').value]||THEMES.espacio;
  g.replaceChildren();first=null;lock=false;found=0;moves=0;elapsed=0;startAt=0;
  clearInterval(timer);timer=null;
  g.style.gridTemplateColumns='repeat('+(pairs===12?6:4)+',1fr)';
  shuffle([...icons.slice(0,pairs),...icons.slice(0,pairs)]).forEach(icon=>{
    const b=document.createElement('button');b.type='button';b.textContent='?';
    b.setAttribute('aria-label','Carta oculta');
    b.addEventListener('click',()=>{
      if(lock||b.classList.contains('open'))return;
      if(!startAt){startAt=Date.now();timer=setInterval(()=>{elapsed=Math.floor((Date.now()-startAt)/1000);status()},500)}
      b.textContent=icon;b.classList.add('open');b.setAttribute('aria-label','Carta '+icon);
      if(!first){first=b;return}
      moves++;
      if(first.textContent===icon){
        found++;first.classList.add('matched');b.classList.add('matched');first=null;
        if(found===pairs){
          clearInterval(timer);elapsed=Math.floor((Date.now()-startAt)/1000);
          s.textContent='¡Ganaste en '+moves+' movimientos y '+fmt(elapsed)+'! 🎉';
          try{const prev=JSON.parse(localStorage.getItem(recordKey())||'null');
            if(!prev||elapsed<prev.time)localStorage.setItem(recordKey(),JSON.stringify({time:elapsed,moves:moves}));
          }catch(e){}
          showRecord();return;
        }
      }else{
        lock=true;const f=first;first=null;
        setTimeout(()=>{f.textContent='?';b.textContent='?';f.classList.remove('open');b.classList.remove('open');lock=false},700);
      }
      status();
    });
    g.appendChild(b);
  });
  status();showRecord();
}
document.getElementById('restartBtn').addEventListener('click',init);
document.getElementById('level').addEventListener('change',init);
document.getElementById('theme').addEventListener('change',init);
init();
