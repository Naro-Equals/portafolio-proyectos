'use strict';
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var pwd = $('pwd'), scoreEl = $('score'), bar = $('meter-bar'),
      verdict = $('verdict'), entropyEl = $('entropy'), status = $('status');
  var COMMON = ['123456', 'password', 'contrasena', 'qwerty', '123456789', '111111', 'abc123', 'letmein', 'admin', 'iloveyou', 'monkey', 'dragon', 'football', 'sunshine', 'princess', 'welcome', 'shadow', 'superman', 'michael', 'ninja', 'mustang', 'password1', '12345678', '12345', '123123'];
  function audit(value) {
    var checks = {
      len12: value.length >= 12,
      len16: value.length >= 16,
      upper: /[A-ZÁÉÍÓÚÑ]/.test(value),
      lower: /[a-záéíóúñ]/.test(value),
      digit: /[0-9]/.test(value),
      symbol: /[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9]/.test(value),
      variety: !/(123|234|345|456|567|678|789|abc|bcd|cde|qwerty|asdf|zxcv|111|222|333|444|555|666|777|888|999|000)/i.test(value),
      common: COMMON.indexOf(value.toLowerCase()) === -1 && value.length > 0
    };
    var pool = 0;
    if (checks.lower) pool += 26;
    if (checks.upper) pool += 26;
    if (checks.digit) pool += 10;
    if (checks.symbol) pool += 33;
    var entropy = pool && value.length ? Math.round(value.length * Math.log2(pool)) : 0;
    var score = 0;
    if (value.length) {
      score += Math.min(40, value.length * 2);
      ['upper', 'lower', 'digit', 'symbol'].forEach(function (k) { if (checks[k]) score += 10; });
      if (checks.len16) score += 10;
      if (checks.variety) score += 5;
      if (checks.common) score += 5;
      if (!checks.common) score = Math.min(score, 15);
      if (!checks.variety) score = Math.min(score, 55);
      score = Math.max(0, Math.min(100, score));
    }
    return { checks: checks, entropy: entropy, score: score };
  }
  function render() {
    var value = pwd.value || '';
    var r = audit(value);
    scoreEl.textContent = String(r.score);
    bar.style.width = r.score + '%';
    document.querySelectorAll('#checklist li').forEach(function (li) {
      li.classList.toggle('ok', !!r.checks[li.getAttribute('data-check')]);
    });
    if (!value) {
      verdict.textContent = 'Escribe una contraseña de prueba para auditarla.';
      entropyEl.textContent = '';
      return;
    }
    verdict.textContent = r.score >= 85 ? 'Excelente: larga, variada y difícil de adivinar.'
      : r.score >= 65 ? 'Buena: cumple lo importante; alárgala un poco más y queda blindada.'
      : r.score >= 40 ? 'Regular: se puede reforzar con más longitud y variedad.'
      : 'Débil: cámbiala por una larga y única para cada cuenta.';
    entropyEl.textContent = 'Entropía estimada: ~' + r.entropy + ' bits (orientativo, calculado localmente).';
  }
  pwd.addEventListener('input', render);
  $('toggle').addEventListener('click', function () {
    var show = pwd.type === 'password';
    pwd.type = show ? 'text' : 'password';
    this.textContent = show ? 'Ocultar' : 'Mostrar';
  });
  $('clear').addEventListener('click', function () { pwd.value = ''; render(); pwd.focus(); });
  var lenEl = $('gen-len'), lenVal = $('gen-len-val');
  lenEl.addEventListener('input', function () { lenVal.textContent = lenEl.value; });
  function generate() {
    var len = Math.max(12, Math.min(40, parseInt(lenEl.value, 10) || 20));
    var sets = ['abcdefghijkmnpqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ'];
    if ($('gen-numbers').checked) sets.push('23456789');
    if ($('gen-symbols').checked) sets.push('!@#$%^&*()-_=+[]{}<>?');
    var all = sets.join('');
    var bytes = new Uint32Array(len);
    crypto.getRandomValues(bytes);
    var chars = sets.map(function (set, i) { return set[bytes[i] % set.length]; });
    for (var i = sets.length; i < len; i++) chars.push(all[bytes[i] % all.length]);
    var shuffle = new Uint32Array(len);
    crypto.getRandomValues(shuffle);
    for (var j = chars.length - 1; j > 0; j--) {
      var k = shuffle[j] % (j + 1);
      var tmp = chars[j]; chars[j] = chars[k]; chars[k] = tmp;
    }
    var out = chars.join('');
    $('generated').value = out;
    pwd.value = out;
    render();
    status.textContent = 'Contraseña generada localmente y auditada arriba. Cópiala a tu gestor; no se guardó en ningún lado.';
  }
  $('generate').addEventListener('click', generate);
  $('copy-gen').addEventListener('click', function () {
    var v = $('generated').value;
    if (!v) { status.textContent = 'Primero genera una contraseña.'; return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(v).then(function () {
        status.textContent = 'Copiada. Pégala en tu gestor de contraseñas.';
      }, function () { status.textContent = 'No se pudo copiar; selecciónala manualmente.'; });
    } else {
      $('generated').select();
      status.textContent = 'Seleccionada: cópiala con Ctrl+C.';
    }
  });
  render();
})();
