/* Farbklecks über dem Entwurf: Unter dem Klecks wird das Motiv nicht gezeichnet. Was dort fehlt, steht in keiner Vorschau und keiner Entwurfsdatei.
   Ein Programm kann es deshalb nicht freilegen, nur erfinden. Das Original nach der Bezahlung entsteht ohne diesen Schritt. */
(function (root) {
  'use strict';
  var BUNT = ['#ff2e7e', '#ff8a00', '#ffd500', '#19c37d', '#00b8d9', '#7a3cff'];
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function zufall(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  /* Form für den Radius 1: Arme mit runden Enden, dazwischen Buchten, außen Tropfen. Gleicher Startwert, gleiche Form */
  var FORMEN = {};
  function form(seed) {
    if (FORMEN[seed]) return FORMEN[seed]; var z = zufall(seed * 7919 + 17), n = 11, A = [], T = [], i, a = z() * 6.28;
    for (i = 0; i < n; i++) { var lang = i % 2 ? 1 + z() * .1 : 1.22 + z() * .34; A.push({ a: a + (i + (z() - .5) * .42) / n * 6.2832, l: lang, d: .085 + z() * .06 + (lang < 1.15 ? .05 : 0), h: .84 + z() * .06, p: z() * 6.28 }); }
    for (i = 0; i < 9; i++) { var q = A[(i * 5 + 1) % n], r = .028 + z() * .05; T.push({ a: q.a + (z() - .5) * .22, l: q.l + .16 + z() * .3, r: i % 3 ? r : r * 1.6, p: z() * 6.28 }); }
    var F = []; for (i = 0; i < 9; i++) F.push({ a: i / 9 * 6.2832 + z() * .5, l: .5 + z() * .5, r: .46 + z() * .26, c: BUNT[i % BUNT.length], p: z() * 6.28 });
    return (FORMEN[seed] = { A: A, T: T, F: F });
  }
  /* geschlossene, weiche Kurve durch alle Punkte */
  function kurve(x, P) { var n = P.length, k = .5, i; x.beginPath(); x.moveTo(P[0][0], P[0][1]); for (i = 0; i < n; i++) { var a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; x.bezierCurveTo(b[0] + (c[0] - a[0]) * k / 3, b[1] + (c[1] - a[1]) * k / 3, c[0] - (d[0] - b[0]) * k / 3, c[1] - (d[1] - b[1]) * k / 3, c[0], c[1]); } x.closePath(); }
  /* t = Sekunden seit dem Aufprall, undefined = ruhendes Bild. weit > 1 schiebt den Rand etwas hinaus */
  function rand(f, t, weit) {
    var P = [], L = t !== undefined, auf = L ? feder(t) : 1; f.A.forEach(function (q, i) {
      var w = L ? 1 + .03 * (1 + Math.sin(t * 1.7 + q.p)) : 1, l = (.8 + (q.l - .8) * auf) * w * weit, h = q.h * (L ? .6 + .4 * Math.min(1, auf) : 1) * weit, nx = f.A[(i + 1) % f.A.length], da = nx.a - q.a; if (da < 0) da += 6.2832; var m = q.a + da / 2;
      function p(a, r) { P.push([Math.cos(a) * r, Math.sin(a) * r]); } var s = q.d / l; if (q.l < 1.15) { p(q.a - s * 1.1, l * .97); p(q.a, l * 1.02); p(q.a + s * 1.1, l * .97); p(m, h * .97); return; } p(q.a - s * 1.05, h + (l - h) * .5); p(q.a - s * 1.25, l * .955); p(q.a, l * 1.03); p(q.a + s * 1.25, l * .955); p(q.a + s * 1.05, h + (l - h) * .5); p(m, h * .97);
    }); return P;
  }
  /* Schwung beim Auftreffen: geht über das Ziel hinaus und beruhigt sich */
  function feder(t) { if (t <= 0) return 0; return 1 - Math.exp(-6.2 * t) * Math.cos(10.5 * t); }
  function koerper(x, f, t, weit) { kurve(x, rand(f, t, weit)); }
  function tropfen(x, f, t, weit) { var L = t !== undefined, q = L ? Math.min(1, t / .42) : 1, e = 1 - Math.pow(1 - q, 3); f.T.forEach(function (d) { var l = d.l * (.35 + .65 * e) * weit, r = d.r * weit * (L ? .5 + .5 * e : 1), X = Math.cos(d.a) * l, Y = Math.sin(d.a) * l; x.moveTo(X + r, Y); x.ellipse(X, Y, r * 1.18, r, d.a, 0, 6.2832); }); }
  /* Klecks um (X, Y) mit Radius R zeichnen, deckend */
  function male(x, X, Y, R, o) {
    o = o || {}; var f = form(o.seed || 3), t = o.t, z = t === undefined ? 1.3 : t, weit = o.weit || 1, i; x.save(); x.translate(X, Y); x.scale(R, R); if (o.dreh) x.rotate(o.dreh);
    function umriss() { koerper(x, f, t, weit); tropfen(x, f, t, weit); }
    if (o.schatten !== false) { x.save(); x.shadowColor = 'rgba(20,18,26,.42)'; x.shadowBlur = R * .09; x.shadowOffsetY = R * .045; umriss(); x.fillStyle = BUNT[0]; x.fill(); x.restore(); }
    x.save(); umriss(); x.fillStyle = BUNT[0]; x.fill(); x.clip();
    /* Farben laufen ineinander, sie wandern langsam */
    f.F.forEach(function (q, j) { var a = q.a + Math.sin(z * .23 + q.p) * .5, l = q.l * (1 + .12 * Math.sin(z * .31 + q.p * 2)), px = Math.cos(a) * l, py = Math.sin(a) * l, r = q.r * (1 + .1 * Math.sin(z * .4 + q.p)); x.fillStyle = q.c; x.beginPath(); for (var k = 0; k <= 72; k++) { var w = k / 72 * 6.2832, e = r * (1 + .16 * Math.sin(w * 3 + q.p + z * .35) + .09 * Math.sin(w * 5 - q.p + j)); x.lineTo(px + Math.cos(w) * e * 1.18, py + Math.sin(w) * e); } x.closePath(); x.fill(); });
    /* Schlieren */
    x.lineCap = 'round'; for (i = 0; i < 8; i++) { x.beginPath(); for (var k = 0; k <= 30; k++) { var s = k / 30, w = i * .79 + s * 2.5 + z * .05, r = .16 + i * .125 + .07 * Math.sin(s * 7 + i * 1.9 + z * .5); x.lineTo(Math.cos(w) * r * 1.12, Math.sin(w) * r); } x.strokeStyle = BUNT[(i * 5 + 2) % 6]; x.lineWidth = .026 + .02 * (i % 3); x.stroke(); }
    /* Tiefe: unten dunkler, oben heller Rand */
    x.lineWidth = .15; x.strokeStyle = 'rgba(40,0,50,.2)'; x.save(); x.translate(-.025, -.045); koerper(x, f, t, weit); x.stroke(); x.restore(); x.lineWidth = .05; x.strokeStyle = 'rgba(255,255,255,.38)'; x.save(); x.translate(.03, .05); koerper(x, f, t, weit); x.stroke(); x.restore(); x.restore();
    /* Glanz */
    x.fillStyle = 'rgba(255,255,255,.88)'; f.A.forEach(function (q, i) { if (q.l < 1.15) return; var w = t === undefined ? 1 : 1 + .03 * (1 + Math.sin(t * 1.7 + q.p)), l = (.8 + (q.l - .8) * (t === undefined ? 1 : feder(t))) * w * weit - q.d * .55, X = Math.cos(q.a) * l - q.d * .3, Y = Math.sin(q.a) * l - q.d * .38; x.beginPath(); x.ellipse(X, Y, q.d * .32, q.d * .17, -.6, 0, 6.2832); x.fill(); });
    x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = .05; x.beginPath(); x.arc(0, 0, .69 * weit, 3.62 + .05 * Math.sin(z), 4.35 + .05 * Math.sin(z)); x.stroke(); x.beginPath(); x.arc(0, 0, .69 * weit, 4.52, 4.6); x.stroke();
    if (o.dreh) x.rotate(-o.dreh); if (o.text !== false) schild(x, o, t); x.restore();
  }
  function schild(x, o, t) {
    var EN = document.documentElement.lang === 'en', a = EN ? 'DRAFT' : 'ENTWURF', b = EN ? 'Original without splash' : 'Original ohne Klecks', q = t === undefined ? 1 : Math.max(0, Math.min(1, (t - .28) / .3)), k = q === 1 ? 1 : 1 + .35 * Math.pow(1 - q, 2); if (q <= 0) return; x.save(); x.globalAlpha *= q; x.rotate(-.07); x.scale(k, k); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#1b1a1f'; x.fillRect(-.6, -.2, 1.2, .4); x.save(); x.scale(.01, .01); x.fillStyle = '#ffcf1a'; x.font = "400 " + (EN ? 19 : 17) + "px Dela,'Arial Black',sans-serif"; x.fillText(a, 0, -5.4, 112); x.fillStyle = '#ffffff'; x.font = '700 9.4px Figtree,Arial,sans-serif'; x.fillText(b, 0, 10.2, 112); x.restore(); x.restore();
  }
  /* Platz für den Klecks: Schwerpunkt der Form. Er wird so groß, dass mindestens ein Drittel der Form verdeckt ist. K = Raster { W, H, a } */
  var TEIL = .33;
  function platz(K) {
    if (K.kl) return K.kl; var n = 0, sx = 0, sy = 0, i, j; for (j = 0; j < K.H; j++) for (i = 0; i < K.W; i++) if (K.a[j * K.W + i]) { n++; sx += i + .5; sy += j + .5; } if (!n) return (K.kl = { x: .5, y: .5, r: .3 * Math.min(K.W, K.H) / Math.max(K.W, K.H) }); var mx = sx / n, my = sy / n, D = []; for (j = 0; j < K.H; j++) for (i = 0; i < K.W; i++) if (K.a[j * K.W + i]) D.push(Math.hypot(i + .5 - mx, j + .5 - my)); D.sort(function (a, b) { return a - b; });
    var r = D[Math.floor((D.length - 1) * TEIL)] / .95, M = Math.max(K.W, K.H); r = Math.max(M * .13, Math.min(M * .3, r)); return (K.kl = { x: mx / K.W, y: my / K.H, r: r / M });
  }
  function ort(K, X, Y, w, h) { var p = platz(K); return { x: X + p.x * w, y: Y + p.y * h, r: p.r * Math.max(w, h) }; }
  function pfad(x, X, Y, R) { x.save(); x.translate(X, Y); x.scale(R, R); koerper(x, form(3), undefined, 1); x.restore(); }
  /* Tropfen, der von oben fällt. q = 0..1 bis zum Aufprall */
  function fall(x, X, Y, R, q) { var y = Y - R * 3.1 * (1 - q * q), s = R * .2, l = 1 + 1.5 * q; x.save(); x.translate(X, y); x.fillStyle = BUNT[0]; x.beginPath(); x.moveTo(0, -s * 2.1 * l); x.bezierCurveTo(s * .3, -s * 1.1 * l, s, -s * .5, s, 0); x.arc(0, 0, s, 0, Math.PI); x.bezierCurveTo(-s, -s * .5, -s * .3, -s * 1.1 * l, 0, -s * 2.1 * l); x.fill(); x.fillStyle = BUNT[2]; x.beginPath(); x.arc(s * .2, s * .25, s * .5, 0, 6.2832); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(-s * .4, -s * .1, s * .14, s * .32, .3, 0, 6.2832); x.fill(); x.restore(); }
  root.Klecks = { male: male, pfad: pfad, fall: fall, ort: ort, platz: platz, mk: mk, feder: feder };
})(window);
