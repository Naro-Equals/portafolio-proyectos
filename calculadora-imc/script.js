'use strict';
const pEl=document.getElementById('p'),aEl=document.getElementById('a'),o=document.getElementById('o'),units=document.getElementById('units');
let history=[];
try{const h=JSON.parse(localStorage.getItem('imcNeralu')||'[]');
  if(Array.isArray(h))history=h.filter(x=>typeof x==='string').slice(0,20).map(x=>x.slice(0,120));
}catch(e){}
function category(imc){return imc<18.5?'Bajo peso':imc<25?'Saludable':imc<30?'Sobrepeso':'Obesidad'}
function renderHist(){const el=document.getElementById('hist');el.replaceChildren();history.forEach(h=>{const li=document.createElement('li');const s=document.createElement('span');s.className='grow';s.textContent=h;li.appendChild(s);el.appendChild(li)})}
function calc(record){
  let kg=Number(pEl.value),m=Number(aEl.value);
  if(units.value==='imperial'){kg=kg*0.45359237;m=m*0.0254}
  if(!(kg>0&&kg<1000&&m>0.3&&m<3)){o.textContent='Revisa peso y estatura';document.getElementById('detail').textContent='';return}
  const imc=kg/(m*m);
  const low=18.5*m*m,high=24.9*m*m,ideal=22*m*m;
  const imperial=units.value==='imperial';
  const conv=v=>imperial?(v/0.45359237).toFixed(1)+' lb':v.toFixed(1)+' kg';
  o.textContent='IMC '+imc.toFixed(1)+' · '+category(imc);
  document.getElementById('detail').textContent='Rango saludable para tu estatura: '+conv(low)+' – '+conv(high)+' · peso ideal aprox.: '+conv(ideal);
  document.getElementById('imcBar').style.width=Math.min(100,Math.max(2,(imc-12)/(42-12)*100))+'%';
  if(record){history.unshift(new Date().toLocaleDateString('es-MX')+' · IMC '+imc.toFixed(1)+' · '+category(imc));history=history.slice(0,20);
    try{localStorage.setItem('imcNeralu',JSON.stringify(history))}catch(e){}
    renderHist();}
}
units.addEventListener('change',()=>{
  const imperial=units.value==='imperial';
  document.getElementById('wLabel').textContent=imperial?'Peso (lb)':'Peso (kg)';
  document.getElementById('hLabel').textContent=imperial?'Estatura (pulgadas)':'Estatura (m)';
  pEl.value=imperial?154:70;aEl.value=imperial?67:1.70;calc(false);
});
document.getElementById('calcBtn').addEventListener('click',()=>calc(true));
[pEl,aEl].forEach(el=>el.addEventListener('input',()=>calc(false)));
document.getElementById('clearHist').addEventListener('click',()=>{history=[];try{localStorage.removeItem('imcNeralu')}catch(e){}renderHist()});
renderHist();calc(false);
