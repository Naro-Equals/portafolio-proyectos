const display=document.getElementById('d'),keys=document.getElementById('k');let expr='';
function evaluate(source){
  if(!/^[0-9.+\-*/() ]+$/.test(source)||source.length>100)throw new Error('invalid');
  let pos=0;const peek=()=>source[pos];
  function parseExpr(){let value=parseTerm();while(peek()==='+'||peek()==='-'){const op=source[pos++];const rhs=parseTerm();value=op==='+'?value+rhs:value-rhs}return value}
  function parseTerm(){let value=parseFactor();while(peek()==='*'||peek()==='/'){const op=source[pos++];const rhs=parseFactor();if(op==='/'&&rhs===0)throw new Error('div0');value=op==='*'?value*rhs:value/rhs}return value}
  function parseFactor(){if(peek()==='+'){pos++;return parseFactor()}if(peek()==='-'){pos++;return -parseFactor()}if(peek()==='('){pos++;const value=parseExpr();if(peek()!==')')throw new Error('paren');pos++;return value}const start=pos;while(pos<source.length&&/[0-9.]/.test(source[pos]))pos++;if(start===pos)throw new Error('number');const value=Number(source.slice(start,pos));if(!Number.isFinite(value))throw new Error('number');return value}
  const result=parseExpr();if(pos!==source.length||!Number.isFinite(result))throw new Error('invalid');return result;
}
['C','(',')','/','7','8','9','*','4','5','6','-','1','2','3','+','0','.','='].forEach(key=>{
  const button=document.createElement('button');button.type='button';button.textContent=key;
  button.addEventListener('click',()=>{
    if(key==='C')expr='';
    else if(key==='='){try{expr=String(Math.round(evaluate(expr)*1e10)/1e10)}catch{expr='Error'}}
    else{if(expr==='Error')expr='';if(expr.length<100)expr+=key}
    display.textContent=expr||'0';
  });
  keys.appendChild(button);
});
