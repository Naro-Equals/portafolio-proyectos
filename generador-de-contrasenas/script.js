'use strict';
const n=document.getElementById('n'),o=document.getElementById('o');
const WORDS='luna rio cristal orbita bosque trueno coral veloz zorro nube piedra fuego viento mar estrella puente jardin flecha sombra aurora cometa raiz isla niebla sol faro eco cumbre duna perla tigre ola brisa canto ceniza diamante espuma flama gema hielo jaguar kiwi lago marea norte oceano palma quetzal roca selva tornado umbral valle yunque zafiro atomo brillo cobre delta ember'.split(' ');
let history=[];
function randInt(max){const a=new Uint32Array(1);const limit=Math.floor(4294967296/max)*max;let x;do{crypto.getRandomValues(a);x=a[0]}while(x>=limit);return x%max}
function entropyBits(pool,len){return Math.round(len*Math.log2(pool))}
function gen(){
  const len=Math.min(64,Math.max(8,Number(n.value)||16));
  document.getElementById('lenVal').textContent=len;
  let pw='',bits=0;
  if(document.getElementById('passphrase').checked){
    const words=Math.max(4,Math.round(len/4));
    pw=Array.from({length:words},()=>WORDS[randInt(WORDS.length)]).join('-')+'-'+randInt(100);
    bits=entropyBits(WORDS.length,words)+7;
  }else{
    let chars='';
    if(document.getElementById('upper').checked)chars+='ABCDEFGHJKLMNPQRSTUVWXYZ';
    if(document.getElementById('lower').checked)chars+='abcdefghijkmnpqrstuvwxyz';
    if(document.getElementById('nums').checked)chars+='23456789';
    if(document.getElementById('syms').checked)chars+='!@#$%*+-=?';
    if(!chars)chars='abcdefghijkmnpqrstuvwxyz';
    pw=Array.from({length:len},()=>chars[randInt(chars.length)]).join('');
    bits=entropyBits(chars.length,len);
  }
  o.textContent=pw;
  const label=bits<50?'Débil':bits<80?'Buena':bits<110?'Fuerte':'Excelente';
  document.getElementById('strength').textContent=label+' · ~'+bits+' bits de entropía';
  document.getElementById('strengthBar').style.width=Math.min(100,bits/1.4)+'%';
  history.unshift(pw);history=history.slice(0,8);renderHist();
}
function renderHist(){const el=document.getElementById('hist');el.replaceChildren();history.forEach(p=>{const li=document.createElement('li');const s=document.createElement('span');s.className='grow';s.textContent=p;li.appendChild(s);el.appendChild(li)})}
document.getElementById('genBtn').addEventListener('click',gen);
n.addEventListener('input',()=>document.getElementById('lenVal').textContent=n.value);
document.getElementById('copyBtn').addEventListener('click',e=>{if(navigator.clipboard)navigator.clipboard.writeText(o.textContent).then(()=>{e.target.textContent='Copiado ✓';setTimeout(()=>e.target.textContent='Copiar',1200)}).catch(()=>{})});
gen();
