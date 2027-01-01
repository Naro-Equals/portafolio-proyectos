/* Motor generativo de temas Mundo Neralu — automático, sin selector visible.
   Cada visita/refresco nace con una combinación nueva y cambia solo cada 18 s.
   360 tonos × 6 armonías × 5 modos × 6 radios × 5 tipografías × 4 densidades
   × 8 ángulos × 4 brillos = 41,472,000 combinaciones base. */
(function(){
'use strict';
var root=document.documentElement;
var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var seed=(Date.now()%2147483647)^Math.floor(Math.random()*1e9);
function rnd(){seed=(seed*48271)%2147483647;return seed/2147483647;}
function pick(a){return a[Math.floor(rnd()*a.length)];}
var ARMONIAS=[[0,40,80],[0,120,240],[0,150,210],[0,30,180],[0,90,270],[0,60,300]];
var MODOS=['cristal','neon','editorial','aurora','medianoche'];
var RADIOS=[0,6,12,18,24,32];
var FUENTES=["Inter,system-ui,Arial,sans-serif","Georgia,'Times New Roman',serif","'Trebuchet MS',system-ui,sans-serif","Verdana,system-ui,sans-serif","'Courier New',monospace"];
var DENSIDAD=[0.85,1,1.12,1.25];
/* Limpiar cualquier tema clásico guardado: siempre arranca vivo. */
try{
  localStorage.removeItem('temaEleccionNeralu');
  localStorage.removeItem('temaMundoNeralu');
  localStorage.removeItem('temaVivoNeralu');
}catch(e){}
delete root.dataset.theme;
function hsl(h,s,l){return 'hsl('+((h%360+360)%360)+' '+s+'% '+l+'%)';}
function generar(){
  var h=Math.floor(rnd()*360), arm=pick(ARMONIAS), modo=pick(MODOS);
  var claro=(modo==='editorial');
  var v={
    '--accent':hsl(h+arm[0],claro?85:95,claro?42:65),
    '--accent2':hsl(h+arm[1],90,claro?45:68),
    '--accent3':hsl(h+arm[2],90,claro?40:62),
    '--radius':pick(RADIOS)+'px',
    '--fuente':pick(FUENTES),
    '--densidad':pick(DENSIDAD),
    '--angulo':(Math.floor(rnd()*8)*45)+'deg',
    '--brillo':(0.5+rnd()*0.5).toFixed(2)
  };
  if(claro){
    v['--bg']=hsl(h,55,94);v['--card']=hsl(h,60,99);v['--text']=hsl(h,35,12);
    v['--muted']=hsl(h,25,34);v['--border']=hsl(h,30,72);
  }else{
    v['--bg']=hsl(h,55,modo==='medianoche'?5:8);
    v['--card']=modo==='cristal'?hsl(h,60,18)+'cc':hsl(h,45,14);
    v['--text']=hsl(h,40,94);v['--muted']=hsl(h,30,74);v['--border']=hsl(h,40,30);
  }
  Object.keys(v).forEach(function(k){root.style.setProperty(k,v[k]);});
  root.dataset.modoVivo=modo;
}
/* Página de proyecto: solo barra de regreso, sin selector de temas. */
if(document.querySelector('script[src="../temas.js"]')){
  var bar=document.createElement('div');bar.className='neralu-bar';
  var back=document.createElement('a');back.href='../index.html';back.className='neralu-brand';
  back.textContent='← MUNDO NERALU® · Proyectos de Neralu';
  bar.appendChild(back);
  document.body.insertBefore(bar,document.body.firstChild);
}
/* Transición glitch al cambiar de tema: ~640 ms de cortes RGB y franjas
   (overlay sin texto, pointer-events:none, sin mix-blend-mode ni capas que
   dupliquen contenido). El tema nuevo entra en el pico del glitch (~200 ms)
   y todo termina limpio. Sin glitch en la carga inicial ni con
   prefers-reduced-motion; si la pestaña está oculta, cambio directo. */
var franjas=null,glitcheando=false;
function cambiarConGlitch(){
  if(reduced||glitcheando||document.hidden){generar();return;}
  glitcheando=true;
  if(!franjas){
    franjas=document.createElement('div');
    franjas.className='neralu-glitch-franjas';
    franjas.setAttribute('aria-hidden','true');
    document.body.appendChild(franjas);
  }
  root.classList.add('neralu-glitch-cambio');
  setTimeout(generar,200);
  setTimeout(function(){
    root.classList.remove('neralu-glitch-cambio');
    glitcheando=false;
  },640);
}
generar(); /* cada refresco, un tema nuevo (sin glitch al cargar) */
if(!reduced)setInterval(cambiarConGlitch,18000);
window.MundoNeraluTemas={generar:generar,cambiarConGlitch:cambiarConGlitch};
})();
