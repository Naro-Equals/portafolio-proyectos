'use strict';
const listEl=document.getElementById('noteList'),titleEl=document.getElementById('title'),textEl=document.getElementById('n'),status=document.getElementById('s');
let notes=[],activeId=null;
try{const saved=JSON.parse(localStorage.getItem('notasNeralu')||'null');
  if(Array.isArray(saved))notes=saved.filter(x=>x&&typeof x.text==='string').slice(0,100).map((x,i)=>({
    id:Number.isFinite(x.id)?x.id:i+1,
    title:typeof x.title==='string'?x.title.slice(0,80):'Sin título',
    text:x.text.slice(0,20000),pinned:!!x.pinned}));
}catch(e){notes=[]}
if(!notes.length){
  let old='';try{old=localStorage.getItem('notaMundoNeralu')||''}catch(e){}
  notes=[{id:1,title:'Mi primera nota',text:old.slice(0,20000),pinned:false}];
}
activeId=notes[0].id;
function active(){return notes.find(n=>n.id===activeId)||notes[0]}
function save(){try{localStorage.setItem('notasNeralu',JSON.stringify(notes))}catch(e){status.textContent='No se pudo guardar (almacenamiento lleno)'}}
function counts(){const t=textEl.value;const words=t.trim()?t.trim().split(/\s+/).length:0;
  status.textContent='Guardado ✓ · '+words+' palabras · '+t.length+' caracteres'}
function renderList(){
  const q=document.getElementById('search').value.trim().toLowerCase();
  listEl.replaceChildren();
  [...notes].sort((a,b)=>(b.pinned-a.pinned)).forEach(note=>{
    if(q&&!(note.title+' '+note.text).toLowerCase().includes(q))return;
    const li=document.createElement('li');
    const b=document.createElement('button');b.type='button';b.className='sec grow';
    b.textContent=(note.pinned?'📌 ':'')+note.title;
    b.setAttribute('aria-pressed',String(note.id===activeId));
    b.addEventListener('click',()=>{activeId=note.id;openNote()});
    li.appendChild(b);listEl.appendChild(li);
  });
}
function openNote(){const n=active();titleEl.value=n.title;textEl.value=n.text;
  document.getElementById('pinBtn').textContent=n.pinned?'📌 Desfijar':'📌 Fijar';counts();renderList()}
function sync(){const n=active();n.title=titleEl.value.slice(0,80)||'Sin título';n.text=textEl.value.slice(0,20000);save();counts();renderList()}
titleEl.addEventListener('input',sync);
textEl.addEventListener('input',sync);
document.getElementById('search').addEventListener('input',renderList);
document.getElementById('newBtn').addEventListener('click',()=>{
  if(notes.length>=100)return;
  const note={id:Date.now(),title:'Nota nueva',text:'',pinned:false};
  notes.unshift(note);activeId=note.id;save();openNote();titleEl.focus();titleEl.select();
});
document.getElementById('pinBtn').addEventListener('click',()=>{const n=active();n.pinned=!n.pinned;save();openNote()});
document.getElementById('clearBtn').addEventListener('click',()=>{
  notes=notes.filter(n=>n.id!==activeId);
  if(!notes.length)notes=[{id:Date.now(),title:'Nota nueva',text:'',pinned:false}];
  activeId=notes[0].id;save();openNote();
});
document.getElementById('downloadBtn').addEventListener('click',()=>{
  const n=active();
  const blob=new Blob([n.title+'\n\n'+n.text],{type:'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=(n.title.replace(/[^\wáéíóúñ -]/gi,'').trim()||'nota')+'.txt';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
document.getElementById('copyBtn').addEventListener('click',e=>{if(navigator.clipboard)navigator.clipboard.writeText(textEl.value).then(()=>{e.target.textContent='Copiado ✓';setTimeout(()=>e.target.textContent='Copiar',1200)}).catch(()=>{})});
openNote();
