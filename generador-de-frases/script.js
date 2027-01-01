'use strict';
const FRASES={
 motivacion:['Empieza hoy, mejora mañana.','La constancia vence al talento sin práctica.','No esperes el momento perfecto: créalo.','Pequeños avances diarios, grandes resultados.','Lo que hoy parece lento, mañana es tu ventaja.','Hazlo simple, hazlo hoy, hazlo tuyo.','Cada intento te deja una lección o un logro.','Tu futuro se construye con lo que repites.'],
 codigo:['Cada proyecto terminado es una prueba de lo que sabes hacer.','Aprender a programar es aprender a resolver problemas.','Primero que funcione, luego que brille.','Un buen nombre hoy te ahorra una hora mañana.','Guarda tu avance: el yo de mañana te lo agradece.','El error también es documentación.','Publica, aprende, repite.','Tu portafolio habla cuando tú duermes.'],
 calma:['Respira: no todo urge al mismo tiempo.','Descansar también es avanzar.','Una cosa a la vez, bien hecha.','El silencio también ordena ideas.','Hoy basta con dar el siguiente paso.','Suelta lo que no controlas, cuida lo que sí.','La prisa rara vez mejora el resultado.','Tu ritmo también es válido.']
};
const o=document.getElementById('o'),catEl=document.getElementById('cat');
let bag=[],current='',favorites=[];
try{const f=JSON.parse(localStorage.getItem('frasesFavNeralu')||'[]');
  if(Array.isArray(f))favorites=f.filter(x=>typeof x==='string').slice(0,50).map(x=>x.slice(0,200));
}catch(e){}
function pool(){return catEl.value==='todas'?Object.values(FRASES).flat():FRASES[catEl.value]}
function refill(){bag=[...pool()];for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}}
function gen(){if(!bag.length)refill();current=bag.pop();o.textContent=current}
function daily(){
  const all=Object.values(FRASES).flat();
  const d=new Date();const seed=d.getFullYear()*372+(d.getMonth()+1)*31+d.getDate();
  document.getElementById('daily').textContent=all[seed%all.length];
}
function renderFavs(){
  const el=document.getElementById('favs');el.replaceChildren();
  favorites.forEach((f,i)=>{
    const li=document.createElement('li');
    const s=document.createElement('span');s.className='grow';s.textContent=f;
    const del=document.createElement('button');del.type='button';del.className='sec';del.textContent='✕';
    del.setAttribute('aria-label','Quitar favorita');
    del.addEventListener('click',()=>{favorites.splice(i,1);saveFavs();renderFavs()});
    li.append(s,del);el.appendChild(li);
  });
}
function saveFavs(){try{localStorage.setItem('frasesFavNeralu',JSON.stringify(favorites))}catch(e){}}
document.getElementById('genBtn').addEventListener('click',gen);
catEl.addEventListener('change',()=>{bag=[];gen()});
document.getElementById('favBtn').addEventListener('click',()=>{
  if(current&&!favorites.includes(current)){favorites.unshift(current);favorites=favorites.slice(0,50);saveFavs();renderFavs()}
});
document.getElementById('copyBtn').addEventListener('click',e=>{if(navigator.clipboard)navigator.clipboard.writeText(current).then(()=>{e.target.textContent='Copiado ✓';setTimeout(()=>e.target.textContent='Copiar',1200)}).catch(()=>{})});
document.getElementById('shareBtn').addEventListener('click',()=>{
  if(navigator.share)navigator.share({title:'Frase Mundo Neralu',text:current}).catch(()=>{});
  else if(navigator.clipboard)navigator.clipboard.writeText(current).catch(()=>{});
});
daily();renderFavs();gen();
