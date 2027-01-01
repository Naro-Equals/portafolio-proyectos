'use strict';
const display=document.getElementById('d'),keys=document.getElementById('k'),histEl=document.getElementById('hist'),memEl=document.getElementById('mem');
let expr='',memory=0,history=[];
function evaluate(source){
  if(!/^[0-9.+\-*/() %]+$/.test(source)||source.length>100)throw new Error('invalid');
  let pos=0;const peek=()=>source[pos];
  function parseExpr(){let v=parseTerm();while(peek()==='+'||peek()==='-'){const op=source[pos++];const r=parseTerm();v=op==='+'?v+r:v-r}return v}
  function parseTerm(){let v=parseFactor();while(peek()==='*'||peek()==='/'){const op=source[pos++];const r=parseFactor();if(op==='/'&&r===0)throw new Error('div0');v=op==='*'?v*r:v/r}return v}
  function parseFactor(){let v;
    if(peek()==='+'){pos++;v=parseFactor()}
    else if(peek()==='-'){pos++;v=-parseFactor()}
    else if(peek()==='('){pos++;v=parseExpr();if(peek()!==')')throw new Error('paren');pos++}
    else{const s=pos;while(pos<source.length&&/[0-9.]/.test(source[pos]))pos++;if(s===pos)throw new Error('number');v=Number(source.slice(s,pos));if(!Number.isFinite(v))throw new Error('number')}
    while(peek()==='%'){pos++;v=v/100}
    return v}
  const r=parseExpr();if(pos!==source.length||!Number.isFinite(r))throw new Error('invalid');return r;
}
function fmt(n){return String(Math.round(n*1e10)/1e10)}
function show(){display.textContent=expr||'0';memEl.textContent='Memoria: '+fmt(memory)}
function renderHist(){histEl.replaceChildren();history.forEach(h=>{const li=document.createElement('li');const s=document.createElement('span');s.className='grow';s.textContent=h;const b=document.createElement('button');b.type='button';b.className='sec';b.textContent='Usar';b.addEventListener('click',()=>{expr=h.split('=')[1].trim();show()});li.append(s,b);histEl.appendChild(li)})}
function press(key){
  if(key==='C')expr='';
  else if(key==='⌫')expr=expr==='Error'?'':expr.slice(0,-1);
  else if(key==='='){try{const r=fmt(evaluate(expr));history.unshift(expr+' = '+r);history=history.slice(0,20);expr=r;renderHist()}catch(e){expr='Error'}}
  else{if(expr==='Error')expr='';if(expr.length<100)expr+=key}
  show();
}
['C','(',')','/','7','8','9','*','4','5','6','-','1','2','3','+','0','.','%','⌫','='].forEach(key=>{
  const b=document.createElement('button');b.type='button';b.textContent=key;
  if(key==='C'||key==='⌫')b.className='sec';
  b.addEventListener('click',()=>press(key));keys.appendChild(b);
});
function currentValue(){try{return evaluate(expr||'0')}catch(e){return 0}}
document.getElementById('mc').addEventListener('click',()=>{memory=0;show()});
document.getElementById('mr').addEventListener('click',()=>{expr=fmt(memory);show()});
document.getElementById('mplus').addEventListener('click',()=>{memory+=currentValue();show()});
document.getElementById('mminus').addEventListener('click',()=>{memory-=currentValue();show()});
document.getElementById('copyBtn').addEventListener('click',e=>{if(navigator.clipboard)navigator.clipboard.writeText(display.textContent).then(()=>{e.target.textContent='Copiado ✓';setTimeout(()=>e.target.textContent='Copiar',1200)}).catch(()=>{})});
document.getElementById('clearHist').addEventListener('click',()=>{history=[];renderHist()});
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(/^[0-9.+\-*/()%]$/.test(e.key))press(e.key);
  else if(e.key==='Enter'||e.key==='='){e.preventDefault();press('=')}
  else if(e.key==='Backspace')press('⌫');
  else if(e.key==='Escape')press('C');
});
show();
