/* Motor generativo de temas Mundo Neralu — combinaciones vivas e irrepetibles.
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
var NOMBRES1=['Aurora','Nebulosa','Órbita','Cristal','Cometa','Eclipse','Prisma','Marea','Volcán','Galaxia','Relámpago','Océano'];
var NOMBRES2=['Viva','Eterna','Eléctrica','Secreta','Infinita','Danzante','Líquida','Estelar','Salvaje','Serena','Ardiente','Cósmica'];
var CLASICOS=['neon','editorial','brutal','glass','galeria','bento'];
var eleccion='vivo';
try{
  var guardada=localStorage.temaEleccionNeralu;
  if(guardada==='vivo'||CLASICOS.indexOf(guardada)>=0)eleccion=guardada;
  else if(CLASICOS.indexOf(localStorage.temaMundoNeralu)>=0)eleccion=localStorage.temaMundoNeralu;
}catch(e){}
var auto=(eleccion==='vivo'&&!reduced), timer=null, nombreEl=null, pausaBtn=null;
function persistir(){try{localStorage.temaEleccionNeralu=eleccion;
  if(eleccion!=='vivo')localStorage.temaMundoNeralu=eleccion;}catch(e){}}
function sincronizar(){
  document.querySelectorAll('button[data-theme]').forEach(function(b){
    var on=b.dataset.theme===eleccion;
    b.setAttribute('aria-pressed',String(on));
    if(b.classList)b.classList.toggle('activo',on);
  });
  if(pausaBtn){
    pausaBtn.textContent=eleccion!=='vivo'?'Reanudar temas vivos':(auto?'Pausar temas':'Reanudar temas');
    pausaBtn.setAttribute('aria-pressed',String(eleccion==='vivo'&&!auto));
  }
}
function limpiarVivo(){
  ['--bg','--card','--text','--muted','--accent','--accent2','--accent3','--border','--radius','--fuente','--densidad','--angulo','--brillo']
    .forEach(function(k){root.style.removeProperty(k);});
  delete root.dataset.modoVivo;
}
function elegirClasico(nombre,etiqueta){
  eleccion=nombre;auto=false;limpiarVivo();root.dataset.theme=nombre;persistir();
  if(nombreEl)nombreEl.textContent='Tema clásico: '+((etiqueta&&etiqueta.length<40)?etiqueta:nombre);
  sincronizar();programar();
}
function elegirVivo(){
  eleccion='vivo';auto=!reduced;persistir();generar();sincronizar();programar();
}
function hsl(h,s,l){return 'hsl('+((h%360+360)%360)+' '+s+'% '+l+'%)';}
function generar(){
  var h=Math.floor(rnd()*360), arm=pick(ARMONIAS), modo=pick(MODOS);
  var claro=(modo==='editorial');
  var a1=h+arm[0],a2=h+arm[1],a3=h+arm[2];
  var v={
    '--accent':hsl(a1,claro?85:95,claro?42:65),
    '--accent2':hsl(a2,90,claro?45:68),
    '--accent3':hsl(a3,90,claro?40:62),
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
  var nombre=pick(NOMBRES1)+' '+pick(NOMBRES2)+' · '+modo;
  if(nombreEl)nombreEl.textContent='Tema vivo: '+nombre;
  try{localStorage.temaVivoNeralu=JSON.stringify({v:v,modo:modo,nombre:nombre});}catch(e){}
  return nombre;
}
function aplicarGuardado(){
  try{
    var g=JSON.parse(localStorage.temaVivoNeralu||'null');
    if(!g||!g.v)return false;
    Object.keys(g.v).forEach(function(k){if(/^--/.test(k))root.style.setProperty(k,g.v[k]);});
    root.dataset.modoVivo=g.modo||'aurora';
    if(nombreEl&&g.nombre)nombreEl.textContent='Tema vivo: '+g.nombre;
    return true;
  }catch(e){return false;}
}
function programar(){
  if(timer)clearInterval(timer);
  if(auto&&!reduced)timer=setInterval(generar,18000);
}
function sorpresa(){elegirVivo();}
function alternarPausa(){
  if(eleccion!=='vivo'){elegirVivo();return;}
  auto=!auto;sincronizar();programar();
}
function boton(texto,fn){
  var b=document.createElement('button');b.type='button';b.className='tema-vivo-btn';b.textContent=texto;
  b.addEventListener('click',fn);return b;
}
function montarControles(){
  var host=document.querySelector('[data-temas-vivos]');
  if(!host){
    /* Página de proyecto: barra profesional Mundo Neralu */
    var bar=document.createElement('div');bar.className='neralu-bar';
    var back=document.createElement('a');back.href='../index.html';back.className='neralu-brand';
    back.textContent='← MUNDO NERALU® · Proyectos de Neralu';
    host=document.createElement('div');host.className='tema-vivo-controles';
    var chips=document.createElement('div');chips.className='themes neralu-chips';
    chips.setAttribute('role','group');chips.setAttribute('aria-label','Cambiar la piel del universo');
    [['vivo','Tema Vivo ✦'],['neon','Neón Aurora'],['editorial','Tinta & Papel'],
     ['brutal','Concreto Brutal'],['glass','Cristal Líquido'],['galeria','Museo Blanco'],
     ['bento','Mosaico Nocturno']].forEach(function(par){
      var c=document.createElement('button');c.type='button';c.dataset.theme=par[0];
      c.setAttribute('aria-pressed','false');c.textContent=par[1];chips.appendChild(c);});
    bar.appendChild(back);bar.appendChild(chips);bar.appendChild(host);
    document.body.insertBefore(bar,document.body.firstChild);
  }
  nombreEl=document.createElement('span');nombreEl.className='tema-vivo-nombre';nombreEl.setAttribute('aria-live','polite');
  pausaBtn=boton('Pausar temas',alternarPausa);
  host.appendChild(boton('Sorpréndeme ✦',sorpresa));
  host.appendChild(pausaBtn);
  host.appendChild(nombreEl);
}
/* Selector igual para todos: Tema Vivo y los 6 clásicos son chips
   equivalentes; elegir uno se respeta y el automático no lo pisa. */
document.querySelectorAll('button[data-theme]').forEach(function(b){
  b.addEventListener('click',function(){
    if(b.dataset.theme==='vivo')elegirVivo();
    else elegirClasico(b.dataset.theme,b.textContent.trim());
  });
});
montarControles();
/* Re-montar oyentes si montarControles creó chips (páginas de proyecto) */
document.querySelectorAll('.neralu-chips [data-theme]').forEach(function(b){
  b.addEventListener('click',function(){
    if(b.dataset.theme==='vivo')elegirVivo();
    else elegirClasico(b.dataset.theme,b.textContent.trim());
  });
});
if(eleccion==='vivo'){generar();} /* cada visita nace con una combinación nueva */
else{
  limpiarVivo();root.dataset.theme=eleccion;
  var activo=document.querySelector("button[data-theme='"+eleccion+"']");
  if(nombreEl)nombreEl.textContent='Tema clásico: '+(activo?activo.textContent.trim():eleccion);
}
sincronizar();
programar();
window.MundoNeraluTemas={generar:generar,aplicarGuardado:aplicarGuardado,elegirVivo:elegirVivo,elegirClasico:elegirClasico};
})();
