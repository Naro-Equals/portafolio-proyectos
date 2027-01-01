'use strict';
const input=document.getElementById('i'),list=document.getElementById('l'),prio=document.getElementById('prio'),dateEl=document.getElementById('date');
let filter='todas',tasks=[];
try{const saved=JSON.parse(localStorage.getItem('tareasNeralu')||localStorage.getItem('tareas')||'[]');
  if(Array.isArray(saved))tasks=saved.filter(x=>x&&typeof x.text==='string').slice(0,200).map(x=>({
    text:x.text.slice(0,120),done:!!x.done,
    prio:['alta','media','baja'].includes(x.prio)?x.prio:'media',
    date:typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)?x.date:''}));
}catch(e){tasks=[]}
function save(){try{localStorage.setItem('tareasNeralu',JSON.stringify(tasks))}catch(e){}render()}
function render(){
  const done=tasks.filter(t=>t.done).length;
  document.getElementById('prog').textContent=tasks.length?done+' de '+tasks.length+' hechas · '+Math.round(done/tasks.length*100)+'%':'Sin tareas todavía';
  document.getElementById('progBar').style.width=(tasks.length?done/tasks.length*100:0)+'%';
  list.replaceChildren();
  tasks.forEach((task,index)=>{
    if(filter==='pendientes'&&task.done)return;
    if(filter==='hechas'&&!task.done)return;
    const li=document.createElement('li');li.className=task.done?'done':'';
    const label=document.createElement('span');label.className='grow';label.textContent=task.text+(task.date?' · 📅 '+task.date:'');
    const badge=document.createElement('span');badge.className='badge '+task.prio;badge.textContent=task.prio;
    const doneBtn=document.createElement('button');doneBtn.type='button';doneBtn.textContent=task.done?'↩':'✓';doneBtn.setAttribute('aria-label',task.done?'Reabrir':'Completar');
    doneBtn.addEventListener('click',()=>{task.done=!task.done;save()});
    const edit=document.createElement('button');edit.type='button';edit.className='sec';edit.textContent='Editar';
    edit.addEventListener('click',()=>{input.value=task.text;prio.value=task.prio;dateEl.value=task.date;tasks.splice(index,1);save();input.focus()});
    const remove=document.createElement('button');remove.type='button';remove.className='sec';remove.textContent='✕';remove.setAttribute('aria-label','Eliminar');
    remove.addEventListener('click',()=>{tasks.splice(index,1);save()});
    li.append(label,badge,doneBtn,edit,remove);list.appendChild(li);
  });
}
function add(){const text=input.value.trim().slice(0,120);if(text&&tasks.length<200){
  tasks.unshift({text,done:false,prio:prio.value,date:/^\d{4}-\d{2}-\d{2}$/.test(dateEl.value)?dateEl.value:''});
  input.value='';dateEl.value='';save();input.focus()}}
document.getElementById('addBtn').addEventListener('click',add);
input.addEventListener('keydown',e=>{if(e.key==='Enter')add()});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{
  filter=b.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  render();
}));
document.getElementById('clearDone').addEventListener('click',()=>{tasks=tasks.filter(t=>!t.done);save()});
render();
