(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* 1. Reiter: Leistungen und Beispiel-Dashboard -------------------------- */
  $$('[role=tablist]').forEach(function (list) {
    var tabs = $$('[role=tab]', list), stacked = list.classList.contains('picks');
    function show(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab, p = document.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        if (stacked) p.classList.toggle('off', !on); else p.hidden = !on;
      });
      if (focus) tab.focus({ preventScroll: true });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('keydown', function (e) {
        var d = /Right|Down/.test(e.key) ? 1 : /Left|Up/.test(e.key) ? -1 : 0;
        if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    show(tabs[0]);
  });

  /* 2. Terrassendach-Konfigurator ---------------------------------------- */
  var sB = $('#sB'), sT = $('#sT');
  function de(n) { return n.toFixed(1).replace('.', ','); }
  function drawRoof() {
    var b = +sB.value, t = +sT.value, u = 62;
    var w = b * u, dx = t * 26, dy = t * 22;
    var left = (640 - w - dx) / 2, frontY = 190 + dy / 2, ground = 372;
    var A = [left, frontY], B = [left + w, frontY], C = [left + w + dx, frontY - dy - 26], D = [left + dx, frontY - dy - 26];
    var ink = '#1c1b19', h = '';
    function line(x1, y1, x2, y2, sw) { h += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linecap="square"/>'; }
    // Boden und Hauswand
    h += '<polygon points="' + [A[0], ground, B[0], ground, C[0], ground - dy, D[0], ground - dy].join(' ') + '" fill="#e3dfd5"/>';
    h += '<rect x="' + D[0] + '" y="' + D[1] + '" width="' + w + '" height="' + (ground - dy - D[1]) + '" fill="#fff"/>';
    h += '<rect x="' + (D[0] + w * 0.3) + '" y="' + (D[1] + 45) + '" width="' + w * 0.4 + '" height="' + (ground - dy - D[1] - 45) + '" fill="#cfc9bc"/>';
    h += '<polygon points="' + A.concat(B, C, D).join(' ') + '" fill="rgba(60,102,82,.35)"/>';
    var n = Math.round(b / 0.8);
    for (var i = 0; i <= n; i++) { var f = i / n; line(A[0] + w * f, A[1], D[0] + w * f, D[1], i % n ? 3 : 6); }
    line(D[0], D[1], C[0], C[1], 5); line(A[0], A[1], B[0], B[1], 10);
    var posts = b > 5 ? 3 : 2;
    for (var p = 0; p < posts; p++) { var px = A[0] + 4 + (w - 8) * p / (posts - 1); line(px, A[1], px, ground, 8); }
    $('#roof').innerHTML = h;
    $('#oB').textContent = de(b) + ' m'; $('#oT').textContent = de(t) + ' m';
    $('#roofText').textContent = 'Anfrage Terrassendach, ' + de(b) + ' × ' + de(t) + ' m, ' + de(b * t) + ' m²';
  }
  sB.addEventListener('input', drawRoof); sT.addEventListener('input', drawRoof);
  drawRoof();

  /* 3. Angebot freigeben ------------------------------------------------- */
  $('#approve').addEventListener('click', function () {
    var on = $('.offer').classList.toggle('approved');
    this.setAttribute('aria-pressed', on);
    this.textContent = on ? 'Zurückziehen' : 'Freigeben';
    $('.offer h4').textContent = on ? 'Angebot, freigegeben' : 'Angebot, Entwurf';
  });

  /* 4. BAFA: erst nach erfolgter Registrierung auf true setzen ------------ */
  var BAFA_REGISTERED = false;
  var bafa = $('#bafa');
  if (BAFA_REGISTERED) bafa.replaceWith(bafa.content);
})();
