/* NameYourFrame – Nahansicht auf der Startseite: Ein Tipp geht ganz nah heran, dann mit Finger oder Maus verschieben. Das große Bild lädt erst beim ersten Heranholen. */
(function () {
  'use strict';
  var MAX = 8;
  [].forEach.call(document.querySelectorAll('.nahbild'), function (f) {
    var feld = f.querySelector('.nahfeld'), bild = feld.querySelector('img'), reg = f.querySelector('input'), gross = null, z = 1, x = 0, y = 0, zug = null, lauf = 0, zeiger = {}, kneif = 0;
    function setzen() { var w = feld.clientWidth, h = feld.clientHeight; x = Math.min(0, Math.max(w - w * z, x)); y = Math.min(0, Math.max(h - h * z, y)); var t = 'translate(' + x + 'px,' + y + 'px) scale(' + z + ')'; bild.style.transform = t; if (gross) gross.style.transform = t; reg.value = Math.round(Math.log(z) / Math.log(MAX) * 100); f.classList.toggle('nahe', z > 1.02); }
    function holen() { if (gross) return; gross = new Image(); gross.alt = ''; gross.decoding = 'async'; gross.onload = function () { gross.classList.add('da'); }; gross.src = f.dataset.nah; feld.appendChild(gross); }
    function zu(n, px, py) { n = Math.min(MAX, Math.max(1, n)); x = px - (px - x) * n / z; y = py - (py - y) * n / z; z = n; if (z > 1.3) holen(); setzen(); }
    function fahrt(n, px, py) { cancelAnimationFrame(lauf); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return zu(n, px, py); if (n > 1.3) holen(); var a = z, t0 = 0; (function bildlauf(t) { if (!t0) t0 = t || performance.now(); var q = Math.min(1, ((t || t0) - t0) / 700); q = q * q * (3 - 2 * q); zu(a * Math.pow(n / a, q), px, py); if (q < 1) lauf = requestAnimationFrame(bildlauf); })(); }
    function mitte(fn, n) { fn(n, feld.clientWidth * .5, feld.clientHeight * .42); }
    reg.oninput = function () { cancelAnimationFrame(lauf); mitte(zu, Math.pow(MAX, reg.value / 100)); };
    [].forEach.call(f.querySelectorAll('[data-nahweg]'), function (b) { b.onclick = function () { mitte(fahrt, z * (b.dataset.nahweg > 0 ? 2 : .5)); }; });
    feld.addEventListener('pointerdown', function (e) { cancelAnimationFrame(lauf); zeiger[e.pointerId] = [e.clientX, e.clientY]; zug = { x: e.clientX, y: e.clientY, x0: x, y0: y, weit: 0 }; kneif = 0; if (z > 1.02) { try { feld.setPointerCapture(e.pointerId); } catch (q) {} f.classList.add('zieht'); } });
    feld.addEventListener('pointermove', function (e) {
      if (!zeiger[e.pointerId]) return; zeiger[e.pointerId] = [e.clientX, e.clientY]; var k = Object.keys(zeiger), r = feld.getBoundingClientRect();
      if (k.length === 2) { var a = zeiger[k[0]], b = zeiger[k[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (kneif) zu(z * d / kneif, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); kneif = d; if (zug) zug.weit = 99; return; }
      if (!zug) return; zug.weit = Math.max(zug.weit, Math.hypot(e.clientX - zug.x, e.clientY - zug.y)); if (z > 1.02 && zug.weit > 3) { x = zug.x0 + e.clientX - zug.x; y = zug.y0 + e.clientY - zug.y; setzen(); }
    });
    function los(e) { var r = feld.getBoundingClientRect(), tipp = zug && zug.weit < 8 && e.type === 'pointerup'; delete zeiger[e.pointerId]; kneif = 0; f.classList.remove('zieht'); if (tipp) fahrt(z > 1.6 ? 1 : MAX * .8, e.clientX - r.left, e.clientY - r.top); zug = null; }
    feld.addEventListener('pointerup', los); feld.addEventListener('pointercancel', los);
    feld.addEventListener('wheel', function (e) { if (!e.ctrlKey && z <= 1.02) return; e.preventDefault(); var r = feld.getBoundingClientRect(); zu(z * Math.pow(1.0018, -e.deltaY), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    window.addEventListener('resize', setzen); setzen();
  });
})();
