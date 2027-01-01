try{document.documentElement.dataset.theme=(localStorage.temaEleccionNeralu&&localStorage.temaEleccionNeralu!=='vivo')?localStorage.temaEleccionNeralu:(localStorage.temaMundoNeralu||'neon');}catch(e){document.documentElement.dataset.theme='neon';}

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
  var a=el('a','btn-download','Bajar APK + · v'+info.version);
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
  var h3=el('h3','',info.name);
  var ver=el('span','verified');ver.setAttribute('role','img');
  ver.setAttribute('aria-label','App oficial verificada Mundo Neralu');
  var vs=document.createElementNS('http://www.w3.org/2000/svg','svg');
  vs.setAttribute('viewBox','0 0 24 24');vs.setAttribute('aria-hidden','true');
  var seal=document.createElementNS('http://www.w3.org/2000/svg','path');
  seal.setAttribute('class','v-seal');
  seal.setAttribute('d','M12 1.8l2.5 2 3.1-.5 1 3 3 1.2-1.2 3 1.2 3-3 1.2-1 3-3.1-.5-2.5 2-2.5-2-3.1.5-1-3-3-1.2 1.2-3L1.4 7.5l3-1.2 1-3 3.1.5z');
  var chk=document.createElementNS('http://www.w3.org/2000/svg','path');
  chk.setAttribute('class','v-check');chk.setAttribute('d','M8.2 12.4l2.5 2.5 5-5.4');
  vs.appendChild(seal);vs.appendChild(chk);ver.appendChild(vs);h3.appendChild(ver);
  card.appendChild(h3);
  card.appendChild(el('p','','Una estrella nueva en la constelación Neralu. Baja el APK oficial y pruébala; su historia completa llegará pronto al catálogo.'));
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
  var a=el('a','btn-download','Bajar APK +'+(info.version?' · v'+info.version:''));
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

/* ===== Liquid glass carousel, menú, cursor y preloader ===== */
(function(){
'use strict';
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches;

/* Preloader breve con contador */
var pre=document.getElementById('preloader'),count=document.getElementById('pre-count'),fill=document.getElementById('pre-bar-fill');
if(pre&&!reduce){
  var n=0,t0=performance.now();
  (function tick(t){
    n=Math.min(100,Math.round((t-t0)/9));
    if(count)count.textContent=n;
    if(fill)fill.style.width=n+'%';
    if(n<100)requestAnimationFrame(tick);
    else setTimeout(function(){pre.classList.add('done');},180);
  })(t0);
}else if(pre){pre.classList.add('done');}

/* Menú overlay editorial */
var overlay=document.getElementById('menu-overlay'),openBtn=document.getElementById('menu-open'),
    closeBtn=document.getElementById('menu-close'),lastFocus=null;
function setMenu(open){
  if(!overlay)return;
  if(open){lastFocus=document.activeElement;overlay.hidden=false;
    requestAnimationFrame(function(){overlay.classList.add('open');});
    document.body.classList.add('menu-lock');
    if(openBtn)openBtn.setAttribute('aria-expanded','true');
    if(closeBtn)closeBtn.focus();
  }else{
    overlay.classList.remove('open');document.body.classList.remove('menu-lock');
    if(openBtn)openBtn.setAttribute('aria-expanded','false');
    setTimeout(function(){overlay.hidden=true;},reduce?0:560);
    if(lastFocus&&lastFocus.focus)lastFocus.focus();
  }
}
if(openBtn)openBtn.addEventListener('click',function(){setMenu(true);});
if(closeBtn)closeBtn.addEventListener('click',function(){setMenu(false);});
if(overlay)overlay.querySelectorAll('a').forEach(function(a){
  a.addEventListener('click',function(){setMenu(false);});});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&overlay&&overlay.classList.contains('open'))setMenu(false);});

/* Liquid glass carousel */
var track=document.getElementById('liquid-track');
function syncCarousel(){
  document.querySelectorAll('[data-carousel]').forEach(function(card){
    var slug=card.getAttribute('data-carousel');
    var src=document.querySelector("[data-app='"+slug+"'] [data-download] .btn-download");
    var dst=card.querySelector('[data-carousel-download]');
    if(src&&dst){dst.href=src.href;dst.textContent=src.textContent;}
  });
}
syncCarousel();
var grid=document.getElementById('apps-grid');
if(grid&&'MutationObserver' in window){
  new MutationObserver(function(){syncCarousel();})
    .observe(grid,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});
}
if(track){
  var cards=Array.prototype.slice.call(track.querySelectorAll('.glass-card')),raf=0;
  function paint(){
    raf=0;
    var mid=track.scrollLeft+track.clientWidth/2;
    cards.forEach(function(card){
      var c=card.offsetLeft+card.offsetWidth/2;
      var d=Math.max(-1,Math.min(1,(c-mid)/track.clientWidth));
      var a=Math.abs(d);
      card.style.transform=reduce?'':'perspective(1200px) rotateY('+(-d*26)+'deg) scale('+(1-a*.13)+') translateY('+(a*22)+'px)';
      card.style.opacity=String(1-a*.35);
    });
  }
  function queue(){if(!raf)raf=requestAnimationFrame(paint);}
  track.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  queue();
  function step(dir){
    var card=cards[0];if(!card)return;
    track.scrollBy({left:dir*(card.offsetWidth+26),behavior:reduce?'auto':'smooth'});
  }
  var prev=document.getElementById('liquid-prev'),next=document.getElementById('liquid-next');
  if(prev)prev.addEventListener('click',function(){step(-1);});
  if(next)next.addEventListener('click',function(){step(1);});
  track.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'){e.preventDefault();step(1);}
    if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}
  });
  if(fine){
    var down=false,startX=0,startScroll=0,moved=false;
    track.addEventListener('pointerdown',function(e){
      down=true;moved=false;startX=e.clientX;startScroll=track.scrollLeft;
      track.classList.add('dragging');track.setPointerCapture(e.pointerId);
    });
    track.addEventListener('pointermove',function(e){
      if(!down)return;
      var dx=e.clientX-startX;
      if(Math.abs(dx)>4)moved=true;
      track.scrollLeft=startScroll-dx;
    });
    function endDrag(){down=false;track.classList.remove('dragging');}
    track.addEventListener('pointerup',endDrag);
    track.addEventListener('pointercancel',endDrag);
    track.addEventListener('click',function(e){
      if(moved){e.preventDefault();moved=false;}
    },true);
    cards.forEach(function(card){
      card.addEventListener('pointermove',function(e){
        var r=card.getBoundingClientRect();
        card.style.setProperty('--gx',((e.clientX-r.left)/r.width*100)+'%');
        card.style.setProperty('--gy',((e.clientY-r.top)/r.height*100)+'%');
      });
    });
  }
}

/* Cursor cristal (solo desktop) */
if(fine&&!reduce){
  var dot=document.querySelector('.cursor-dot'),ring=document.querySelector('.cursor-ring');
  var cx=innerWidth/2,cy=innerHeight/2,rx=cx,ry=cy,craf=0;
  function cursorLoop(){
    rx+=(cx-rx)*.16;ry+=(cy-ry)*.16;
    if(ring)ring.style.translate=rx+'px '+ry+'px';
    if(Math.abs(cx-rx)>.5||Math.abs(cy-ry)>.5)craf=requestAnimationFrame(cursorLoop);
    else craf=0;
  }
  document.addEventListener('pointermove',function(e){
    cx=e.clientX;cy=e.clientY;
    if(dot){dot.style.translate=cx+'px '+cy+'px';dot.classList.add('on');}
    if(ring)ring.classList.add('on');
    if(!craf)craf=requestAnimationFrame(cursorLoop);
  },{passive:true});
  document.querySelectorAll('a,button,.glass-card').forEach(function(el){
    el.addEventListener('pointerenter',function(){if(ring)ring.classList.add('grow');});
    el.addEventListener('pointerleave',function(){if(ring)ring.classList.remove('grow');});
  });
}
})();

/* ===== Homepage gallery + project listing scroll (patrones propios) =====
   Scroll nativo intacto: solo transformaciones con lerp vía rAF. */
(function(){
'use strict';
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
var tiles=Array.prototype.slice.call(document.querySelectorAll('.g-tile'));
var rows=Array.prototype.slice.call(document.querySelectorAll('.l-row'));
var preview=document.getElementById('l-preview');
var pImg=document.getElementById('l-preview-img');
var pTitle=document.getElementById('l-preview-title');
var bar=document.getElementById('scroll-progress-fill');
var lBar=document.getElementById('l-progress-fill');
var listing=document.querySelector('.listing');
if('IntersectionObserver' in window&&!reduce){
  var gio=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){e.target.classList.add('in');gio.unobserve(e.target);}
  });},{threshold:.18});
  tiles.forEach(function(t){gio.observe(t);});
}else{tiles.forEach(function(t){t.classList.add('in');});}
var active=null;
function setActive(row){
  if(!row||row===active)return;
  if(active)active.classList.remove('active');
  active=row;row.classList.add('active');
  if(pImg)pImg.src=row.getAttribute('data-icon');
  if(pTitle)pTitle.textContent=row.getAttribute('data-title');
}
rows.forEach(function(row){
  row.addEventListener('pointerenter',function(){setActive(row);if(preview&&fine)preview.classList.add('on');});
  row.addEventListener('focus',function(){setActive(row);});
});
if(listing)listing.addEventListener('pointerleave',function(){if(preview)preview.classList.remove('on');});
var mx=innerWidth*.68,my=innerHeight/2,px=mx,py=my;
if(fine)document.addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;},{passive:true});
var smooth=window.scrollY||0,vel=0,raf=0;
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function frame(){
  raf=0;
  var y=window.scrollY||0;
  var prev=smooth;
  smooth+=(y-smooth)*(reduce?1:.085);           /* inercia lerp */
  vel=vel*.82+(smooth-prev)*.18;
  var max=document.documentElement.scrollHeight-innerHeight;
  if(bar)bar.style.transform='scaleX('+(max>0?clamp(y/max,0,1):0)+')';
  if(listing&&lBar){
    var lr=listing.getBoundingClientRect();
    var lp=clamp((innerHeight-lr.top)/(lr.height+innerHeight),0,1);
    lBar.style.transform='scaleX('+lp+')';
  }
  if(!reduce){
    var mobile=innerWidth<=820,skew=clamp(vel*(mobile?-.012:-.03),-2.4,2.4);
    tiles.forEach(function(t){
      var r=t.getBoundingClientRect();
      if(r.bottom<-80||r.top>innerHeight+80)return;
      var d=(r.top+r.height/2-innerHeight/2)/innerHeight;
      var media=t.querySelector('.g-media');
      var speed=parseFloat(t.getAttribute('data-speed'))||0;
      if(media)media.style.transform='translateY('+(d*speed*420*(mobile?.5:1))+'px)';
      t.style.setProperty('--skew',skew+'deg');
      t.style.setProperty('--gscale',String(1-Math.min(Math.abs(vel)*.0012,.035)));
    });
    if(rows.length){
      var best=null,bd=1e9,mid=innerHeight*.52;
      rows.forEach(function(row){
        var r=row.getBoundingClientRect();
        var dist=Math.abs(r.top+r.height/2-mid);
        if(dist<bd){bd=dist;best=row;}
      });
      var lr2=listing?listing.getBoundingClientRect():null;
      if(lr2&&lr2.top<innerHeight&&lr2.bottom>0)setActive(best);
    }
    if(preview&&fine){
      px+=(mx+36-px)*.11;py+=(my-150-py)*.11;
      preview.style.translate=px+'px '+py+'px';
    }
  }
  if(Math.abs(y-smooth)>.4||Math.abs(vel)>.05||(preview&&preview.classList.contains('on')&&(Math.abs(mx+36-px)>.6||Math.abs(my-150-py)>.6)))
    raf=requestAnimationFrame(frame);
}
function queue(){if(!raf)raf=requestAnimationFrame(frame);}
window.addEventListener('scroll',queue,{passive:true});
window.addEventListener('resize',queue);
if(fine)document.addEventListener('pointermove',queue,{passive:true});
queue();
})();

/* «Lo que dicen»: rotación editorial de frases de cada app */
(function(){
'use strict';
var stage=document.getElementById('voices-stage');if(!stage)return;
var voices=[].slice.call(stage.querySelectorAll('.voice'));
var indexBtns=[].slice.call(document.querySelectorAll('[data-voice]'));
var count=document.getElementById('voices-count'),bar=document.getElementById('voices-progress');
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var DUR=5200,cur=0,timer=null,visible=false,paused=false;
function pad(n){return (n<10?'0':'')+n;}
function show(i){
  cur=(i+voices.length)%voices.length;
  voices.forEach(function(v,j){
    v.classList.toggle('is-active',j===cur);
    if(j===cur)v.removeAttribute('aria-hidden');else v.setAttribute('aria-hidden','true');
  });
  indexBtns.forEach(function(b,j){b.setAttribute('aria-pressed',String(j===cur));});
  stage.style.setProperty('--vh',voices[cur].getAttribute('data-hue')||190);
  count.textContent=pad(cur+1)+' / '+pad(voices.length);
  bar.style.transition='none';bar.style.transform='scaleX(0)';
  if(!reduce&&visible&&!paused){
    void bar.offsetWidth;
    bar.style.transition='transform '+DUR+'ms linear';
    bar.style.transform='scaleX(1)';
  }
}
function stop(){if(timer){clearInterval(timer);timer=null;}}
function play(){
  stop();
  if(reduce||!visible||paused||document.hidden)return;
  timer=setInterval(function(){show(cur+1);},DUR);
  show(cur);
}
document.getElementById('voice-prev').addEventListener('click',function(){show(cur-1);play();});
document.getElementById('voice-next').addEventListener('click',function(){show(cur+1);play();});
indexBtns.forEach(function(b){b.addEventListener('click',function(){show(Number(b.getAttribute('data-voice')));play();});});
stage.addEventListener('keydown',function(e){
  if(e.key==='ArrowRight'){show(cur+1);play();}
  if(e.key==='ArrowLeft'){show(cur-1);play();}
});
['pointerenter','focusin'].forEach(function(ev){stage.addEventListener(ev,function(){paused=true;stop();show(cur);});});
stage.addEventListener('pointerleave',function(){paused=false;play();});
stage.addEventListener('focusout',function(e){if(!stage.contains(e.relatedTarget)){paused=false;play();}});
document.addEventListener('visibilitychange',play);
new IntersectionObserver(function(es){es.forEach(function(e){visible=e.isIntersecting;play();});},{threshold:.25}).observe(stage);
show(0);
})();

/* ===== Inspiraciones nuevas: palabras, contador, magnéticos, marquee vivo ===== */
(function(){
'use strict';
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
/* 1. Titulares que se revelan palabra por palabra */
if(!reduce&&'IntersectionObserver' in window){
  var wio=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){e.target.classList.add('words-in');wio.unobserve(e.target);}});},{threshold:.35});
  document.querySelectorAll('h2').forEach(function(h){
    if(h.closest('.project')||h.textContent.trim().length<4)return;
    var idx=0;
    Array.prototype.slice.call(h.childNodes).forEach(function(node){
      if(node.nodeType!==3||!node.textContent.trim())return;
      var frag=document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function(part){
        if(!part.trim()){frag.appendChild(document.createTextNode(part));return;}
        var w=document.createElement('span');w.className='word';
        w.style.setProperty('--wi',idx++);w.textContent=part;frag.appendChild(w);
      });
      h.replaceChild(frag,node);
    });
    if(idx>1){h.classList.add('words');wio.observe(h);}
  });
}
/* 2. Contador de secciones de cristal */
var secs=Array.prototype.slice.call(document.querySelectorAll('main section,body>section'));
if(secs.length>1){
  var pill=document.createElement('div');pill.className='sec-counter';pill.setAttribute('aria-hidden','true');
  var num=document.createElement('b');num.textContent='01';
  var tot=document.createElement('span');tot.textContent='/ '+(secs.length<10?'0':'')+secs.length;
  pill.append(num,tot);document.body.appendChild(pill);
  var sio=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){var i=secs.indexOf(e.target)+1;num.textContent=(i<10?'0':'')+i;
      pill.classList.remove('tick');void pill.offsetWidth;pill.classList.add('tick');}});},
    {rootMargin:'-45% 0px -45% 0px'});
  secs.forEach(function(s){sio.observe(s);});
}
/* 3. Botones magnéticos */
if(fine&&!reduce)document.querySelectorAll('.btn-download,.btn,.wa-float').forEach(function(b){
  b.addEventListener('pointermove',function(e){
    var r=b.getBoundingClientRect();
    b.style.translate=((e.clientX-r.left-r.width/2)*.18)+'px '+((e.clientY-r.top-r.height/2)*.28)+'px';
  });
  b.addEventListener('pointerleave',function(){b.style.translate='';});
});
/* 4. Marquesina reactiva a la velocidad del scroll */
var mq=document.querySelector('.marquee');
if(mq&&!reduce){
  var lastY=scrollY,base=null;
  addEventListener('scroll',function(){
    var v=Math.min(Math.abs(scrollY-lastY),90);lastY=scrollY;
    mq.style.setProperty('--mq-boost',String(1+v/14));
    clearTimeout(base);base=setTimeout(function(){mq.style.setProperty('--mq-boost','1');},240);
  },{passive:true});
}
})();
