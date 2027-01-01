'use strict';
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var nameEl = $('theme-name'), frameEl = $('c-frame'), toolbarEl = $('c-toolbar'),
      g1El = $('c-g1'), g2El = $('c-g2'), preview = $('preview'),
      out = $('manifest-out'), status = $('status'), tabName = $('tab-name');
  function hexToRgb(hex) {
    var h = String(hex || '#000000').replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) h = '000000';
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function polarity() {
    var r = document.querySelector('input[name="polarity"]:checked');
    return r ? r.value : 'oled';
  }
  function cleanName() {
    var n = String(nameEl.value || '').replace(/[<>"]/g, '').trim().slice(0, 60);
    return n || 'Tema Mundo Neralu';
  }
  function manifest() {
    var lum = polarity() === 'luminoso';
    var text = lum ? [17, 24, 39] : [248, 250, 252];
    var bgText = lum ? [71, 85, 105] : [203, 213, 225];
    return {
      manifest_version: 3,
      name: cleanName(),
      version: '1.0',
      description: 'Tema generado con Neralu Chrome Studio — Mundo Neralu',
      theme: {
        colors: {
          frame: hexToRgb(frameEl.value),
          frame_inactive: hexToRgb(frameEl.value),
          toolbar: hexToRgb(toolbarEl.value),
          tab_text: text,
          tab_background_text: bgText,
          bookmark_text: text,
          ntp_background: hexToRgb(g1El.value),
          ntp_text: text,
          ntp_link: hexToRgb(g2El.value),
          button_background: hexToRgb(toolbarEl.value)
        },
        tints: { buttons: [-1, -1, -1] }
      }
    };
  }
  function render() {
    var lum = polarity() === 'luminoso';
    preview.style.setProperty('--frame', frameEl.value);
    preview.style.setProperty('--toolbar', toolbarEl.value);
    preview.style.setProperty('--g1', g1El.value);
    preview.style.setProperty('--g2', g2El.value);
    preview.style.setProperty('--tabtext', lum ? '#111827' : '#ffffff');
    preview.style.setProperty('--tabbgtext', lum ? '#475569' : '#cbd5e1');
    preview.style.setProperty('--ntptext', '#ffffff');
    tabName.textContent = cleanName();
    out.textContent = JSON.stringify(manifest(), null, 2);
  }
  [nameEl, frameEl, toolbarEl, g1El, g2El].forEach(function (el) {
    el.addEventListener('input', render);
  });
  document.querySelectorAll('input[name="polarity"]').forEach(function (el) {
    el.addEventListener('change', render);
  });
  var presets = {
    instagram: { name: 'Neralu Instagram', frame: '#3b0764', toolbar: '#581c87', g1: '#f59e0b', g2: '#db2777', pol: 'oled' },
    aurora: { name: 'Neralu Aurora', frame: '#022c22', toolbar: '#064e3b', g1: '#059669', g2: '#2563eb', pol: 'oled' },
    oled: { name: 'Neralu OLED', frame: '#000000', toolbar: '#0a0a0a', g1: '#111827', g2: '#000000', pol: 'oled' },
    luminoso: { name: 'Neralu Luminoso', frame: '#e0e7ff', toolbar: '#ffffff', g1: '#fbcfe8', g2: '#bfdbfe', pol: 'luminoso' }
  };
  document.querySelectorAll('[data-preset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var p = presets[btn.getAttribute('data-preset')];
      if (!p) return;
      nameEl.value = p.name; frameEl.value = p.frame; toolbarEl.value = p.toolbar;
      g1El.value = p.g1; g2El.value = p.g2;
      document.querySelectorAll('input[name="polarity"]').forEach(function (r) {
        r.checked = r.value === p.pol;
      });
      render();
      status.textContent = 'Tema «' + p.name + '» aplicado. Descarga tu manifest.json cuando quieras.';
    });
  });
  $('download').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(manifest(), null, 2) + '\n'], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'manifest.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    status.textContent = 'manifest.json descargado. En Chrome: chrome://extensions → Modo desarrollador → Cargar descomprimida, dentro de una carpeta con este archivo.';
  });
  $('copy').addEventListener('click', function () {
    var text = JSON.stringify(manifest(), null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        status.textContent = 'JSON copiado al portapapeles.';
      }, function () { status.textContent = 'No se pudo copiar; selecciona el JSON de la vista previa.'; });
    } else {
      status.textContent = 'Tu navegador no permite copiar así; selecciona el JSON de la vista previa.';
    }
  });
  render();
})();
