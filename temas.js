/* Motor generativo de temas Mundo Neralu — automático, sin selector visible.
   El tema persiste entre refrescos y rota solo cada 45 s con la página abierta.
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
var CLAVE='temaVivoNeraluPersistente',INTERVALO=45000;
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
  try{localStorage.setItem(CLAVE,JSON.stringify({v:v,modo:modo,t:Date.now()}));}catch(e){}
}
function restaurar(){
  try{var d=JSON.parse(localStorage.getItem(CLAVE)||'null');
    if(d&&d.v&&Date.now()-d.t<INTERVALO){
      Object.keys(d.v).forEach(function(k){root.style.setProperty(k,d.v[k]);});
      root.dataset.modoVivo=d.modo;return true;
    }}catch(e){}
  return false;
}
/* Página de proyecto: solo barra de regreso, sin selector de temas. */
if(document.querySelector('script[src="../temas.js"]')){
  var bar=document.createElement('div');bar.className='neralu-bar';
  var back=document.createElement('a');back.href='../index.html';back.className='neralu-brand';
  back.textContent='← MUNDO NERALU® · Proyectos de Neralu';
  bar.appendChild(back);
  document.body.insertBefore(bar,document.body.firstChild);
}
/* Transición glitch VHS al cambiar de tema: ~640 ms de distorsión
   ondulada (feTurbulence + feDisplacementMap sobre el body, como señal
   analógica dañada), aberración cromática cian/magenta y franjas con
   scanlines (overlay sin texto, pointer-events:none, sin mix-blend-mode
   ni capas que dupliquen contenido). El tema nuevo entra en el pico del
   glitch (~200 ms) y todo termina limpio: clase fuera, filtro fuera,
   escala de desplazamiento en 0. Sin glitch en la carga inicial ni con
   prefers-reduced-motion; si la pestaña está oculta, cambio directo. */
var franjas=null,glitcheando=false,turb=null,disp=null;
function crearFiltroVHS(){
  var NS='http://www.w3.org/2000/svg';
  var svg=document.createElementNS(NS,'svg');
  svg.setAttribute('width','0');svg.setAttribute('height','0');
  svg.setAttribute('aria-hidden','true');
  svg.style.position='absolute';
  var defs=document.createElementNS(NS,'defs');
  var filtro=document.createElementNS(NS,'filter');
  filtro.setAttribute('id','neralu-vhs');
  filtro.setAttribute('x','-6%');filtro.setAttribute('y','-2%');
  filtro.setAttribute('width','112%');filtro.setAttribute('height','104%');
  turb=document.createElementNS(NS,'feTurbulence');
  turb.setAttribute('type','fractalNoise');
  /* Frecuencia baja en X y alta en Y: ondas horizontales que deforman
     la imagen por franjas, como señal VHS dañada. */
  turb.setAttribute('baseFrequency','0.0009 0.09');
  turb.setAttribute('numOctaves','1');
  turb.setAttribute('seed','7');
  turb.setAttribute('result','ruido');
  disp=document.createElementNS(NS,'feDisplacementMap');
  disp.setAttribute('in','SourceGraphic');
  disp.setAttribute('in2','ruido');
  disp.setAttribute('scale','0');
  disp.setAttribute('xChannelSelector','R');
  disp.setAttribute('yChannelSelector','G');
  filtro.appendChild(turb);filtro.appendChild(disp);
  defs.appendChild(filtro);svg.appendChild(defs);
  document.body.appendChild(svg);
}
function cambiarConGlitch(){
  if(reduced||glitcheando||document.hidden){generar();return;}
  glitcheando=true;
  if(!franjas){
    franjas=document.createElement('div');
    franjas.className='neralu-glitch-franjas';
    franjas.setAttribute('aria-hidden','true');
    document.body.appendChild(franjas);
    crearFiltroVHS();
  }
  turb.setAttribute('seed',String(1+Math.floor(Math.random()*97)));
  root.classList.add('neralu-glitch-cambio');
  var inicio=performance.now(),ultimoPaso=-1;
  function cuadro(ahora){
    var t=ahora-inicio;
    if(t>=640){
      disp.setAttribute('scale','0');
      document.body.style.filter='';
      root.classList.remove('neralu-glitch-cambio');
      glitcheando=false;
      return;
    }
    /* Pasos de ~45 ms: la señal salta, no fluye suave. */
    var paso=Math.floor(t/45);
    if(paso!==ultimoPaso){
      ultimoPaso=paso;
      var env=Math.sin(Math.PI*Math.min(t/640*1.12,1));
      var escala=Math.max(0,26*env+(Math.random()*10-5)*env);
      disp.setAttribute('scale',escala.toFixed(1));
      var rgb=(2+5*env).toFixed(1),signo=(paso%2===0)?1:-1;
      document.body.style.filter='url(#neralu-vhs) drop-shadow('+(signo*rgb)+'px 0 rgba(34,211,238,.55)) drop-shadow('+(-signo*rgb)+'px 0 rgba(240,171,252,.55)) saturate('+(1+.6*env).toFixed(2)+')';
    }
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);
  setTimeout(generar,200);
}
if(!restaurar())generar(); /* refrescar NO cambia el tema: persiste 45 s */
if(!reduced)setInterval(cambiarConGlitch,INTERVALO);
window.MundoNeraluTemas={generar:generar,cambiarConGlitch:cambiarConGlitch};
})();
