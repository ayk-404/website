(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var still = document.documentElement.classList.contains('still');

  /* 0. Sternchen: folgen dezent der Maus, sprühen beim Klick und aus dem Hut -- */
  var sparkle = function () {};
  if (!still) (function () {
    var cv = document.createElement('canvas'), g = cv.getContext('2d'); if (!g) return;
    var STEP = 80; // alle wie viele Pixel Mausweg ein Sternchen entsteht
    var list = [], dpr, raf, last, way = 0;
    cv.id = 'sparks'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
    function add(x, y, speed, big, dark) {
      var a = Math.random() * 6.283, v = speed * (0.4 + Math.random() * 0.6);
      list.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: big * (0.6 + Math.random() * 0.6), t: performance.now(), ms: 450 + Math.random() * 350,
        c: Math.random() < 0.4 ? '#ff653f' : dark ? '#ffc85c' : '#3730aa' });
      if (!raf) raf = requestAnimationFrame(draw);
    }
    function draw(now) {
      raf = null;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      list = list.filter(function (p) { return now - p.t < p.ms; });
      list.forEach(function (p) {
        var u = Math.max(0, (now - p.t) / p.ms), r = p.r * (1 - u * 0.6);
        p.x += p.vx; p.y += p.vy + 0.25; p.vx *= 0.94; p.vy *= 0.94;
        g.globalAlpha = 1 - u * u; g.fillStyle = p.c; g.beginPath();
        for (var i = 0; i < 8; i++) { var q = i % 2 ? r * 0.28 : r, w = i * Math.PI / 4; g.lineTo(p.x + Math.sin(w) * q, p.y - Math.cos(w) * q); }
        g.fill();
      });
      if (list.length) raf = requestAnimationFrame(draw);
    }
    function dark(t) { return !!(t && t.closest && t.closest('.hero,.ask,footer,.bubble,.picks [aria-selected=true],.ba>div+div')); }
    sparkle = function (x, y, n) { while (n--) add(x, y, 7, 9, true); };
    addEventListener('resize', size); size();
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    addEventListener('pointermove', function (e) {
      if (last) way += Math.abs(e.clientX - last[0]) + Math.abs(e.clientY - last[1]);
      last = [e.clientX, e.clientY];
      if (way > STEP) { way = 0; add(e.clientX + 8, e.clientY + 10, 0.7, 5, dark(e.target)); }
    }, { passive: true });
    addEventListener('pointerdown', function (e) { for (var i = 0; i < 8; i++) add(e.clientX, e.clientY, 4, 6, dark(e.target)); });
  })();

  /* 1. Hero: Hokuspokus --------------------------------------------------- */
  // Tausende kleine Ziffern bilden ein Bild. Jedes Bild wird unsichtbar gezeichnet
  // (600 x 480), abgetastet, und die Ziffern fliegen zu den gefundenen Punkten.
  (function () {
    var cv = $('#dust'), cx = cv.getContext && cv.getContext('2d'), hero = $('.hero'), stage = $('.stage'), btn = $('#magic'), txt = $('#magicText');
    if (!cx) { stage.style.display = 'none'; return; }
    var W = 600, H = 480, seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

    function sheet(c, x, y, r, w) {
      var h = w * 1.35, i;
      c.save(); c.translate(x, y); c.rotate(r);
      c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1; c.fillRect(-w / 2, -h / 2, w, h);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 0.1; c.fillRect(-w / 2, -h / 2, w, h); c.globalAlpha = 1;
      c.lineWidth = 4; c.strokeRect(-w / 2, -h / 2, w, h); c.lineWidth = 3;
      for (i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-w * 0.34, -h * 0.25 + i * h * 0.15); c.lineTo(w * (i % 2 ? 0.1 : 0.34), -h * 0.25 + i * h * 0.15); c.stroke(); }
      c.restore();
    }
    function star(c, x, y, r) {
      c.beginPath();
      for (var i = 0; i < 8; i++) { var q = i % 2 ? r * 0.28 : r, w = i * Math.PI / 4; c.lineTo(x + Math.sin(w) * q, y - Math.cos(w) * q); }
      c.fill();
    }
    function line(c, pts, w) { c.lineWidth = w; c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); }

    var SHAPES = {
      chaos: function (c) {
        [[95, 110, -0.4], [235, 85, 0.25], [390, 105, -0.15], [520, 130, 0.5], [130, 250, 0.35], [290, 235, -0.5], [450, 260, 0.2], [85, 385, -0.15], [225, 385, 0.15], [365, 390, -0.3], [515, 385, 0.4]].forEach(function (p) { sheet(c, p[0], p[1], p[2], 108); });
      },
      hat: function (c) {
        // Zylinder, Öffnung nach oben
        c.globalAlpha = 0.5; c.beginPath(); c.moveTo(175, 265); c.lineTo(205, 450); c.quadraticCurveTo(300, 476, 395, 450); c.lineTo(425, 265); c.fill();
        c.globalAlpha = 0.95; c.beginPath(); c.moveTo(179, 290); c.quadraticCurveTo(300, 330, 421, 290); c.lineTo(415, 328); c.quadraticCurveTo(300, 366, 185, 328); c.fill();
        c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1; c.beginPath(); c.ellipse(300, 258, 205, 40, 0, 0, 7); c.fill();
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.85; c.lineWidth = 13; c.beginPath(); c.ellipse(300, 258, 205, 40, 0, 0, 7); c.stroke();
        c.globalAlpha = 0.28; c.beginPath(); c.ellipse(300, 258, 140, 22, 0, 0, 7); c.fill(); c.globalAlpha = 1;
        line(c, [[425, 60], [535, 190]], 9);
        star(c, 415, 48, 40); star(c, 300, 150, 30); star(c, 205, 95, 22); star(c, 250, 205, 14); star(c, 355, 205, 18); star(c, 130, 170, 13); star(c, 320, 60, 14);
      },
      offer: function (c) {
        c.globalAlpha = 0.07; c.fillRect(125, 8, 350, 462); c.globalAlpha = 1; c.lineWidth = 5; c.strokeRect(125, 8, 350, 462);
        c.font = '700 54px Bricolage'; c.fillText('Angebot', 152, 76);
        c.font = '600 27px Plex';
        [['3 Fenster', '1.920 €'], ['3 Rollläden', '1.170 €'], ['Montage', '780 €']].forEach(function (r, i) {
          var y = 142 + i * 58; c.textAlign = 'left'; c.fillText(r[0], 152, y); c.textAlign = 'right'; c.fillText(r[1], 448, y); line(c, [[152, y + 19], [448, y + 19]], 2);
        });
        c.textAlign = 'right'; c.font = '700 58px Bricolage'; c.fillStyle = '#ffc85c'; c.fillText('3.870 €', 448, 358); c.textAlign = 'left'; c.fillStyle = '#ff653f';
        c.fillRect(152, 396, 296, 48);
        c.fillStyle = '#16115e'; c.font = '600 26px Plex'; c.textAlign = 'center'; c.fillText('Freigeben', 300, 429);
      },
      board: function (c) {
        c.lineWidth = 5; c.strokeRect(25, 30, 550, 425); line(c, [[25, 72], [575, 72]], 4);
        [46, 66, 86].forEach(function (x) { c.beginPath(); c.arc(x, 51, 6, 0, 7); c.fill(); });
        c.font = '600 28px Plex'; c.fillText('Gewinn', 55, 122); c.font = '700 66px Bricolage'; c.fillText('81.000 €', 52, 188);
        [60, 85, 72, 110, 96, 135, 152, 190].forEach(function (h, i) { c.globalAlpha = i === 7 ? 1 : 0.45; c.fillStyle = i === 7 ? '#ff653f' : '#fff'; c.fillRect(58 + i * 62, 432 - h, 46, h); }); c.globalAlpha = 1;
      },
      roof: function (c) {
        var A = [60, 225], B = [410, 225], C = [545, 105], D = [195, 105], i, f;
        c.globalAlpha = 0.16; c.beginPath(); [A, B, C, D].forEach(function (p) { c.lineTo(p[0], p[1]); }); c.fill(); c.globalAlpha = 1;
        for (i = 0; i <= 6; i++) { f = i / 6 * 350; line(c, [[60 + f, 225], [195 + f, 105]], i % 6 ? 4 : 7); }
        line(c, [A, B], 12); line(c, [D, C], 7);
        [[66, 225, 400], [404, 225, 400], [540, 110, 285]].forEach(function (p) { line(c, [[p[0], p[1]], [p[0], p[2]]], 9); });
        c.globalAlpha = 0.7; line(c, [[66, 400], [404, 400], [540, 285]], 3); c.globalAlpha = 1;
        line(c, [[66, 432], [404, 432]], 3); line(c, [[66, 420], [66, 444]], 3); line(c, [[404, 420], [404, 444]], 3);
        c.textAlign = 'center'; c.font = '600 32px Plex'; c.fillText('5,0 m', 235, 472);
        line(c, [[440, 418], [568, 310]], 3); c.fillText('3,0 m', 540, 400);
      }
    };
    // Bild, Protokollzeilen dazu (Zeile 1 sofort, 2 beim Hut, 3 am Ende)
    var RESULTS = [
      ['offer', ['Anfrage gelesen', 'Preise herausgesucht', '✦ Angebot fertig']],
      ['board', ['Buchhaltung gelesen', 'Umsatz und Kosten sortiert', '✦ Zahlen im Blick']],
      ['roof', ['Kunde gibt seine Maße ein', 'Zeichnung erstellt', '✦ Anfrage komplett']]
    ];

    var pts = {}, P = [], sprites = [], N, k, ox, oy, dpr, gs, next = 0, cur = 'chaos', timer, raf, anim = null, busy = false, mouse = null, crisp = null;

    function build() {
      var off = document.createElement('canvas'); off.width = W; off.height = H;
      var c = off.getContext('2d', { willReadFrequently: true }), step = innerWidth < 700 ? 5 : 4;
      Object.keys(SHAPES).forEach(function (n) {
        c.save(); c.clearRect(0, 0, W, H); c.fillStyle = c.strokeStyle = '#fff'; c.lineJoin = 'round';
        SHAPES[n](c); c.restore();
        var d = c.getImageData(0, 0, W, H).data, list = [];
        for (var y = 0; y < H; y += step) for (var x = 0; x < W; x += step)
          if (rnd() < d[(y * W + x) * 4 + 3] / 255) list.push([x + rnd() - 0.5, y + rnd() - 0.5]);
        for (var i = list.length - 1; i > 0; i--) { var m = Math.floor(rnd() * (i + 1)), t = list[i]; list[i] = list[m]; list[m] = t; }
        pts[n] = list;
      });
      N = Math.max.apply(null, Object.keys(pts).map(function (n) { return pts[n].length; }));
      for (var i = 0; i < N; i++) P.push({ r: rnd(), g: Math.floor(rnd() * 13), x: 0, y: 0, a: 0 });
    }
    function layout() {
      var hb = hero.getBoundingClientRect(), sb = stage.getBoundingClientRect(), availH = sb.height - $('.stage-foot').offsetHeight - 24;
      dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = hb.width * dpr; cv.height = hb.height * dpr;
      k = Math.min(sb.width / W, availH / H) * 0.92;
      ox = sb.left - hb.left + (sb.width - W * k) / 2; oy = sb.top - hb.top + (availH - H * k) / 2;
      gs = Math.max(4.5, 7 * k);
      sprites = '0123456789€%+'.split('').map(function (g) {
        var s = document.createElement('canvas'); s.width = s.height = Math.ceil(gs * 1.4 * dpr);
        var c = s.getContext('2d'); c.fillStyle = g === '€' ? '#ff653f' : /[%+7]/.test(g) ? '#ffc85c' : '#fff'; c.font = '600 ' + gs * 1.15 * dpr + 'px Plex, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(g, s.width / 2, s.height / 2); return s;
      });
    }
    function target(i, name) {
      var l = pts[name];
      if (i < l.length) return [l[i][0], l[i][1], 1];
      // übrige Ziffern: ein paar als Staub, der Rest unsichtbar
      return [P[i].r * W, ((P[i].r * 97) % 1) * H, i % 14 ? 0 : 0.28];
    }
    // Scharfe Fassung eines Bildes, die am Ende über den Ziffern erscheint
    function sharpen(name) {
      var c = document.createElement('canvas'); c.width = W * k * dpr; c.height = H * k * dpr;
      var g = c.getContext('2d'); g.scale(k * dpr, k * dpr); g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = 'round';
      SHAPES[name](g);
      crisp = { name: name, img: c, t0: performance.now() };
    }
    function settle(name) { cur = name; P.forEach(function (p, i) { var t = target(i, name); p.x = t[0]; p.y = t[1]; p.a = t[2]; }); }
    function draw(now) {
      raf = null;
      var u = anim ? (now - anim.t0) / anim.ms : 1;
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
      var sz = gs * 1.4 * dpr, q = 0;
      if (crisp) q = crisp.out ? 1 - (now - crisp.out) / 250 : still ? 1 : (now - crisp.t0) / 600;
      q = Math.max(0, Math.min(1, q));
      for (var i = 0; i < N; i++) {
        var p = P[i], x = p.x, y = p.y, a = p.a;
        if (anim) {
          var v = Math.max(0, Math.min(1, u * 1.4 - p.r * 0.4)), e = v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
          x = p.fx + (p.tx - p.fx) * e; y = p.fy + (p.ty - p.fy) * e; a = p.fa + (p.ta - p.fa) * e;
          // Wirbel um die Hutöffnung
          var w = Math.sin(Math.PI * e), ang = w * (1.1 + p.r * 1.6), dx = x - 300, dy = y - 230, sc = 1 - w * 0.25;
          x = 300 + (dx * Math.cos(ang) - dy * Math.sin(ang)) * sc; y = 230 + (dx * Math.sin(ang) + dy * Math.cos(ang)) * sc;
          a = Math.max(a, w * 0.35);
        }
        if (a < 0.02) continue;
        var sx = ox + x * k, sy = oy + y * k;
        if (mouse) {
          var mx = sx - mouse[0], my = sy - mouse[1], d = Math.sqrt(mx * mx + my * my);
          if (d < 80 && d > 0.1) { var f = (1 - d / 80) * 26 / d; sx += mx * f; sy += my * f; }
        }
        cx.globalAlpha = a * (1 - q * 0.93); cx.drawImage(sprites[p.g], sx * dpr - sz / 2, sy * dpr - sz / 2);
      }
      if (q > 0) { cx.globalAlpha = q; cx.drawImage(crisp.img, ox * dpr, oy * dpr); }
      var fading = crisp && (crisp.out ? q > 0 : q < 1);
      if (crisp && crisp.out && !q) crisp = null;
      if (fading) repaint();
      if (anim) {
        if (u >= 1) { var done = anim.done; settle(anim.name); anim = null; if (done) done(); }
        repaint();
      }
    }
    function kick() { if (!raf && (anim || !draw.clean || mouse !== draw.m)) { draw.clean = true; draw.m = mouse; raf = requestAnimationFrame(draw); } }
    function repaint() { draw.clean = false; kick(); }
    function morph(name, ms, done) {
      P.forEach(function (p, i) { var t = target(i, name); p.fx = p.x; p.fy = p.y; p.fa = p.a; p.tx = t[0]; p.ty = t[1]; p.ta = t[2]; });
      anim = { name: name, ms: ms, t0: performance.now(), done: done }; kick();
    }
    function log(res, n) { txt.textContent = res[1].slice(0, n).join('\n'); }
    function trick() {
      if (busy) return;
      clearTimeout(timer);
      var res = RESULTS[next]; next = (next + 1) % RESULTS.length;
      if (still) { settle(res[0]); sharpen(res[0]); log(res, 3); hero.classList.add('tidy'); repaint(); return; }
      busy = true; if (crisp) crisp.out = performance.now(); log(res, 1);
      morph('hat', 1500, function () {
        log(res, 2);
        var b = hero.getBoundingClientRect(); sparkle(b.left + ox + 300 * k, b.top + oy + 230 * k, 28);
        timer = setTimeout(function () {
          morph(res[0], 1500, function () { busy = false; sharpen(res[0]); log(res, 3); hero.classList.add('tidy'); });
        }, 650);
      });
    }

    Promise.all(['700 54px Bricolage', '600 27px Plex'].map(function (f) { return document.fonts.load(f); })).catch(function () {}).then(function () {
      build(); layout(); settle('chaos'); repaint();
      btn.addEventListener('click', trick);
      if (still) trick(); else timer = setTimeout(trick, 1600);
      var size = '';
      new ResizeObserver(function () {
        var now = hero.offsetWidth + 'x' + hero.offsetHeight;
        if (now !== size) { size = now; layout(); if (crisp) sharpen(crisp.name); repaint(); }
      }).observe(hero);
      if (!still && matchMedia('(hover: hover)').matches) {
        hero.addEventListener('pointermove', function (e) { var b = hero.getBoundingClientRect(); mouse = [e.clientX - b.left, e.clientY - b.top]; kick(); });
        hero.addEventListener('pointerleave', function () { mouse = null; repaint(); });
      } else if (!still) {
        // Handy: Ziffern weichen dem Finger aus
        var touch = function (e) { var b = hero.getBoundingClientRect(), t = e.touches[0]; mouse = [t.clientX - b.left, t.clientY - b.top]; kick(); };
        hero.addEventListener('touchstart', touch, { passive: true }); hero.addEventListener('touchmove', touch, { passive: true });
        ['touchend', 'touchcancel'].forEach(function (n) { hero.addEventListener(n, function () { mouse = null; repaint(); }); });
      }
    });
  })();

  /* 1b. Zauberhut im Abschluss: Sterne erscheinen, sobald man ihn sieht */
  var hat = $('#hat'), see = new IntersectionObserver(function (es) {
    if (es.some(function (e) { return e.isIntersecting; })) { see.disconnect(); hat.classList.add('on'); }
  }, { threshold: 0.5 });
  see.observe(hat);

  /* 1c. Porträt: erst aus Zeichen, dann verwandelt es sich ins echte Foto */
  if (!still) (function () {
    var img = $('.photo img'), cv = $('#ascii'), RAMP = ' .:-=+17385%', COLS = 84;
    function paint() {
      var w = cv.parentNode.clientWidth, h = cv.parentNode.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), cw = w / COLS, ch = cw * 1.5, rows = Math.ceil(h / ch);
      var off = document.createElement('canvas'), o = off.getContext('2d', { willReadFrequently: true }), g = cv.getContext('2d');
      off.width = COLS; off.height = rows;
      // gleicher Ausschnitt wie object-fit: cover
      var sc = Math.max(w / img.naturalWidth, h / img.naturalHeight), sw = w / sc, sh = h / sc;
      o.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) * 0.2, sw, sh, 0, 0, COLS, rows);
      var d = o.getImageData(0, 0, COLS, rows).data;
      cv.width = w * dpr; cv.height = h * dpr; g.scale(dpr, dpr);
      g.font = ch + 'px PlexMono, monospace'; g.textBaseline = 'top';
      for (var y = 0; y < rows; y++) for (var x = 0; x < COLS; x++) {
        var q = (y * COLS + x) * 4, l = Math.pow(Math.min(1, (d[q] * 0.3 + d[q + 1] * 0.59 + d[q + 2] * 0.11) / 250), 0.8);
        g.fillStyle = l > 0.8 ? '#ffc85c' : '#c9c5f2'; g.globalAlpha = 0.2 + l * l * 0.8;
        g.fillText(RAMP[Math.floor(l * (RAMP.length - 1))], x * cw, y * ch);
      }
      cv.classList.add('ready');
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); cv.classList.add('real'); }
      }, { threshold: 0.5 });
      io.observe(cv.parentNode);
    }
    img.loading = 'eager';
    img.decode().then(paint).catch(function () {}); // ohne Effekt bleibt einfach das Foto
  })();

  /* 2. Reiter: Leistungen und Beispiel-Dashboard -------------------------- */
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

  /* 3. Terrassendach-Konfigurator ---------------------------------------- */
  var sB = $('#sB'), sT = $('#sT');
  function de(n) { return n.toFixed(1).replace('.', ','); }
  function drawRoof() {
    var b = +sB.value, t = +sT.value, u = 62;
    var w = b * u, dx = t * 26, dy = t * 22;
    var left = (640 - w - dx) / 2, frontY = 190 + dy / 2, ground = 372;
    var A = [left, frontY], B = [left + w, frontY], C = [left + w + dx, frontY - dy - 26], D = [left + dx, frontY - dy - 26];
    var ink = '#16115e', h = '';
    function line(x1, y1, x2, y2, sw) { h += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linecap="square"/>'; }
    // Boden und Hauswand
    h += '<polygon points="' + [A[0], ground, B[0], ground, C[0], ground - dy, D[0], ground - dy].join(' ') + '" fill="#c5ced8"/>';
    h += '<rect x="' + D[0] + '" y="' + D[1] + '" width="' + w + '" height="' + (ground - dy - D[1]) + '" fill="#fff"/>';
    h += '<rect x="' + (D[0] + w * 0.3) + '" y="' + (D[1] + 45) + '" width="' + w * 0.4 + '" height="' + (ground - dy - D[1] - 45) + '" fill="#9fabc9"/>';
    h += '<polygon points="' + A.concat(B, C, D).join(' ') + '" fill="rgba(55,48,170,.3)"/>';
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

  /* 4. Angebot freigeben ------------------------------------------------- */
  $('#approve').addEventListener('click', function () {
    var on = $('.offer').classList.toggle('approved');
    this.setAttribute('aria-pressed', on);
    this.textContent = on ? 'Zurückziehen' : 'Freigeben';
    $('.offer h4').textContent = on ? 'Angebot, freigegeben' : 'Angebot, Entwurf';
  });

  /* 5. BAFA: erst nach erfolgter Registrierung auf true setzen ------------ */
  var BAFA_REGISTERED = false;
  var bafa = $('#bafa');
  if (BAFA_REGISTERED) bafa.replaceWith(bafa.content);
})();
