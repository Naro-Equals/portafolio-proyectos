const input=document.getElementById('i'),list=document.getElementById('l');
let tasks=[];try{const saved=JSON.parse(localStorage.getItem('tareas')||'[]');if(Array.isArray(saved))tasks=saved.filter(x=>x&&typeof x.text==='string').slice(0,100).map(x=>({text:x.text.slice(0,120),done:!!x.done}))}catch{tasks=[]}
function render(){list.replaceChildren();tasks.forEach((task,index)=>{const li=document.createElement('li');li.className=task.done?'done':'';const label=document.createElement('span');label.textContent=task.text+' ';const done=document.createElement('button');done.type='button';done.textContent='✓';done.addEventListener('click',()=>{task.done=!task.done;save()});const remove=document.createElement('button');remove.type='button';remove.textContent='✕';remove.addEventListener('click',()=>{tasks.splice(index,1);save()});li.append(label,done,remove);list.appendChild(li)})}
function save(){localStorage.setItem('tareas',JSON.stringify(tasks));render()}
function add(){const text=input.value.trim().slice(0,120);if(text&&tasks.length<100){tasks.push({text,done:false});input.value='';save()}}
document.getElementById('addBtn').addEventListener('click',add);
input.addEventListener('keydown',e=>{if(e.key==='Enter')add()});
render();
