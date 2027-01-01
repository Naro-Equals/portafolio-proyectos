'use strict';
const EMOJI={piedra:'🪨',papel:'📄',tijera:'✂️'};
let st={win:0,lose:0,draw:0,streak:0,best:0,matchWin:0,matchLose:0};
try{const s=JSON.parse(localStorage.getItem('pptNeralu')||'{}');
  Object.keys(st).forEach(k=>{if(Number.isFinite(s[k]))st[k]=Math.max(0,Math.min(1e6,Math.round(s[k])))});
}catch(e){}
const o=document.getElementById('o'),sEl=document.getElementById('s'),stats=document.getElementById('stats'),hands=document.getElementById('hands');
function save(){try{localStorage.setItem('pptNeralu',JSON.stringify(st))}catch(e){}}
function render(){
  sEl.textContent='Tú '+st.win+' · computadora '+st.lose+' · empates '+st.draw;
  const total=st.win+st.lose+st.draw;
  stats.textContent='Racha actual: '+st.streak+' · mejor racha: '+st.best+(total?' · victorias: '+Math.round(st.win/total*100)+'%':'')+
    (document.getElementById('best5').checked?' · serie: '+st.matchWin+'–'+st.matchLose:'');
}
function play(x){
  const c=['piedra','papel','tijera'][Math.floor(Math.random()*3)];
  hands.textContent=EMOJI[x]+' 🤖 '+EMOJI[c];
  hands.classList.remove('shake');void hands.offsetWidth;hands.classList.add('shake');
  const win=(x==='piedra'&&c==='tijera')||(x==='papel'&&c==='piedra')||(x==='tijera'&&c==='papel');
  if(x===c){st.draw++;o.textContent='Empate: '+c}
  else if(win){st.win++;st.streak++;st.best=Math.max(st.best,st.streak);st.matchWin++;o.textContent='¡Ganaste! La computadora eligió '+c}
  else{st.lose++;st.streak=0;st.matchLose++;o.textContent='Perdiste, la computadora eligió '+c}
  if(document.getElementById('best5').checked&&(st.matchWin===3||st.matchLose===3)){
    o.textContent+=(st.matchWin===3?' · 🏆 ¡Ganaste la serie mejor de 5!':' · La computadora ganó la serie mejor de 5');
    st.matchWin=0;st.matchLose=0;
  }
  save();render();
}
document.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>play(b.dataset.choice)));
document.getElementById('best5').addEventListener('change',render);
document.getElementById('resetBtn').addEventListener('click',()=>{st={win:0,lose:0,draw:0,streak:0,best:0,matchWin:0,matchLose:0};save();render();o.textContent='Marcador reiniciado. Elige una opción'});
render();
