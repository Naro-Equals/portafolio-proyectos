const lengthInput=document.getElementById('n'),output=document.getElementById('o');
function gen(){const length=Math.min(64,Math.max(8,Number(lengthInput.value)||16));const chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%*';output.textContent=Array.from(crypto.getRandomValues(new Uint32Array(length))).map(x=>chars[x%chars.length]).join('')}
document.getElementById('genBtn').addEventListener('click',gen);
document.getElementById('copyBtn').addEventListener('click',()=>navigator.clipboard.writeText(output.textContent));
gen();
