n.value=localStorage.notaMundoNeralu||'';n.oninput=()=>{localStorage.notaMundoNeralu=n.value;s.textContent='Guardado ✓'};function clearNote(){n.value='';localStorage.removeItem('notaMundoNeralu');s.textContent=''}
document.getElementById('clearBtn').addEventListener('click',clearNote);
