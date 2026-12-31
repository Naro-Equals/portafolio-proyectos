document.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{document.documentElement.dataset.theme=b.dataset.theme;localStorage.temaMundoNeralu=b.dataset.theme});document.documentElement.dataset.theme=localStorage.temaMundoNeralu||'neon';

/* Descargas automáticas Mundo Neralu: lee las releases públicas oficiales y
   rellena cada tarjeta; una app nueva que publique APK aparece sola. */
(function(){
'use strict';
var API='https://api.github.com/repos/Naro-Equals/mundo-neralu-descargas/releases?per_page=100';
var PREFIX='https://github.com/Naro-Equals/mundo-neralu-descargas/';
function validUrl(u){return typeof u==='string'&&u.indexOf(PREFIX)===0&&u.indexOf('"')<0&&u.indexOf('<')<0;}
function parseTag(tag){
  var m=/^([a-z0-9][a-z0-9-]*?)-v(\d[\w.]*?)(?:-(\d+))?$/.exec(tag||'');
  return m?{slug:m[1],version:m[2]}:null;
}
function fmtSize(n){if(!n||n<0)return'';if(n<1024)return n+' B';if(n<1048576)return (n/1024).toFixed(0)+' KB';return (n/1048576).toFixed(2)+' MB';}
function groupReleases(list){
  var by={};
  (Array.isArray(list)?list:[]).forEach(function(r){
    if(!r||r.draft||r.prerelease)return;
    var p=parseTag(r.tag_name);if(!p)return;
    var apk=null,sum=null;
    (r.assets||[]).forEach(function(a){
      if(!a||!validUrl(a.browser_download_url))return;
      if(/\.apk$/i.test(a.name||''))apk=a;
      if((a.name||'')==='SHA256SUMS')sum=a;
    });
    if(!apk)return;
    var when=Date.parse(r.published_at||r.created_at||'')||0;
    if(!by[p.slug]||when>by[p.slug].when){
      by[p.slug]={slug:p.slug,version:p.version,when:when,apk:apk,sum:sum,
        name:String(r.name||p.slug).replace(/\s+v?\d[\w.]*$/,'')||p.slug};
    }
  });
  return by;
}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function fillDownload(box,info){
  box.textContent='';
  var a=el('a','btn-download','Descargar APK · v'+info.version);
  a.href=info.apk.browser_download_url;a.rel='noopener noreferrer';
  box.appendChild(a);
  var meta=fmtSize(info.apk.size);
  if(meta)box.appendChild(el('span','dl-meta',meta));
  if(info.sum){var s=el('a','dl-sum','SHA256SUMS');s.href=info.sum.browser_download_url;s.rel='noopener noreferrer';box.appendChild(s);}
}
function newCard(info){
  var card=el('article','app-card');card.dataset.app=info.slug;
  var phone=el('div','phone');phone.setAttribute('aria-hidden','true');
  phone.appendChild(el('span','phone-notch'));
  var ic=el('span','icon ic-nueva phone-icon');
  var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 48 48');svg.setAttribute('aria-hidden','true');
  [[9,9],[27,9],[9,27],[27,27]].forEach(function(xy){
    var r=document.createElementNS('http://www.w3.org/2000/svg','rect');
    r.setAttribute('x',xy[0]);r.setAttribute('y',xy[1]);
    r.setAttribute('width','13');r.setAttribute('height','13');r.setAttribute('rx','4');
    svg.appendChild(r);});
  ic.appendChild(svg);phone.appendChild(ic);
  phone.appendChild(el('span','phone-name',info.name));
  phone.appendChild(el('span','phone-bar'));phone.appendChild(el('span','phone-bar short'));
  card.appendChild(phone);
  card.appendChild(el('h3','',info.name));
  card.appendChild(el('p','','Nueva app Android Mundo Neralu. Descarga el APK oficial y pruébala; su descripción completa llegará pronto al catálogo.'));
  var badges=el('p','badges');
  ['Android','APK ofuscado R8','SHA-256'].forEach(function(b){badges.appendChild(el('span','',b));});
  card.appendChild(badges);
  var box=el('div','download');box.dataset.download='';
  fillDownload(box,info);card.appendChild(box);
  return card;
}
function apply(list){
  var by=groupReleases(list),grid=document.getElementById('apps-grid');
  if(!grid)return by;
  Object.keys(by).forEach(function(slug){
    var card=grid.querySelector("[data-app='"+slug+"']");
    if(card){var box=card.querySelector('[data-download]');if(box)fillDownload(box,by[slug]);}
    else grid.insertBefore(newCard(by[slug]),grid.children[5]||null);
  });
  return by;
}
if(typeof document!=='undefined'&&document.getElementById('apps-grid')&&typeof fetch==='function'){
  fetch(API,{headers:{'Accept':'application/vnd.github+json'}})
    .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
    .then(apply).catch(function(){/* queda el enlace de respaldo */});
}

/* Launchers: versión y enlace se actualizan solos desde su manifiesto OTA.
   Solo se acepta apkUrl con el prefijo oficial exacto de cada app. */
var OTA={
 'neralu-tv':{manifest:'https://naro-equals.github.io/neralu-tv-web/version.json',
   prefix:'https://naro-equals.github.io/neralu-tv-web/downloads/'},
 'neralu-l':{manifest:'https://naro-equals.github.io/neralu-l-web/version.json',
   prefix:'https://naro-equals.github.io/neralu-l-web/downloads/'}
};
function validOta(cfg,data){
  if(!cfg||!data||typeof data!=='object')return null;
  var url=data.apkUrl||data.latestApkUrl;
  if(typeof url!=='string'||url.indexOf(cfg.prefix)!==0)return null;
  if(!/\.apk$/i.test(url)||/[\s"'<>]/.test(url))return null;
  var v=String(data.versionName||'');
  if(!/^\d[\w.]*$/.test(v))v='';
  return {url:url,version:v};
}
function applyOta(slug,data){
  var info=validOta(OTA[slug],data);if(!info)return false;
  var card=document.querySelector("[data-ota='"+slug+"']");
  if(!card)return false;
  var box=card.querySelector('[data-download]');if(!box)return false;
  box.textContent='';
  var a=el('a','btn-download','Descargar APK'+(info.version?' · v'+info.version:''));
  a.href=info.url;a.rel='noopener noreferrer';box.appendChild(a);
  return true;
}
if(typeof document!=='undefined'&&typeof fetch==='function'){
  Object.keys(OTA).forEach(function(slug){
    fetch(OTA[slug].manifest,{cache:'no-cache'})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
      .then(function(d){applyOta(slug,d);})
      .catch(function(){/* queda el enlace fijo de respaldo */});
  });
}
if(typeof globalThis!=='undefined')globalThis.__neraluDescargas={parseTag:parseTag,groupReleases:groupReleases,validUrl:validUrl,fmtSize:fmtSize,validOta:validOta,OTA:OTA};
})();

/* ===== Efectos 3D Mundo Neralu: parallax, tilt y reveal (vanilla) ===== */
(function(){
'use strict';
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var cards=document.querySelectorAll('.tilt');
if('IntersectionObserver' in window&&!reduce){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},
    {threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});
}else{
  document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in');});
}
if(reduce)return;
var fine=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
if(fine){
  cards.forEach(function(card){
    var raf=0;
    card.addEventListener('pointermove',function(ev){
      if(raf)return;
      raf=requestAnimationFrame(function(){
        raf=0;
        var r=card.getBoundingClientRect();
        var x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height;
        card.style.setProperty('--mx',(x*100)+'%');
        card.style.setProperty('--my',(y*100)+'%');
        card.style.transform='rotateY('+((x-.5)*14)+'deg) rotateX('+((.5-y)*12)+'deg) translateY(-6px)';
      });
    });
    card.addEventListener('pointerleave',function(){card.style.transform='';});
  });
  var hero=document.querySelector('.hero'),scene=document.querySelector('.scene'),hraf=0;
  if(hero&&scene){
    hero.addEventListener('pointermove',function(ev){
      if(hraf)return;
      hraf=requestAnimationFrame(function(){
        hraf=0;
        var x=ev.clientX/window.innerWidth-.5,y=ev.clientY/window.innerHeight-.5;
        scene.style.transform='translateY(-50%) rotateY('+(x*22)+'deg) rotateX('+(-y*16)+'deg)';
      });
    });
  }
}
var ticking=false;
window.addEventListener('scroll',function(){
  if(ticking)return;ticking=true;
  requestAnimationFrame(function(){
    ticking=false;
    var s=document.querySelector('.scene');
    if(s)s.style.translate='0 '+(window.scrollY*.14)+'px';
  });
},{passive:true});
})();
