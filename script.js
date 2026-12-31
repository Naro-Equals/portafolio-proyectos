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
  phone.appendChild(el('span','phone-icon',info.name.split(/\s+/).map(function(w){return w[0];}).join('').slice(0,2).toUpperCase()));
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
if(typeof globalThis!=='undefined')globalThis.__neraluDescargas={parseTag:parseTag,groupReleases:groupReleases,validUrl:validUrl,fmtSize:fmtSize};
})();
