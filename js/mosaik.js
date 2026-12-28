/* mosaik.js – Fotomosaik-Kern. Reines JavaScript ohne Abhängigkeiten: klassisches Skript (setzt Mosaik),
 * importScripts im Web Worker, require in Node. Gerechnet wird ohne DOM, nur male/pfad brauchen Canvas.
 *
 * Mosaik.merkmal(rgba, w, h, ar)   Merkmal eines Fotos (verkleinert, längste Seite 96 px), einmal je Foto
 * Mosaik.gleich(m1, m2)            Ähnlichkeit 0..1, ab etwa .97 praktisch dasselbe Foto
 * Mosaik.plane(auftrag, fortschritt)   Plan berechnen, synchron. auftrag wie im Auftrag beschrieben
 *     (breite, hoehe, ziel, merkmale, gewicht, form, kachel, fuge, farbe, durch, abstand, alle, spiegeln,
 *      klar, fest, nicht, seed, zeit). zeit ist eine Obergrenze, der Plan kann früher fertig sein.
 *     Ergebnis: { n, x, y, w, h, dreh, foto, spiegel, sx, sy, sw, sh, ton: {rgba, w, h}, nutzung, form, breite,
 *       hoehe, wert: { farbfehler, struktur, wiederholung, deckkraft, ungenutzt, nahe, ... },
 *       art (Uint8Array: Dreieck 0 = Spitze oben, 1 = unten; Puzzle: Nasen je Seite),
 *       fuge, kachel, rf (Foto-Rechteck = rf mal Kachel, nur Puzzle > 1), farbe (Uint8Array n*3: mittlere
 *       Farbe je Kachel als Platzhalter) }
 *     x, y, w, h sind das Rastermaß ohne Fugenabzug. Bei 'chaos' ist die Reihenfolge die Stapelreihenfolge.
 * Mosaik.pfad(ctx, form, w, h, nr, eck)   Umriss um (0,0), nur beginPath + Linien. form = Formname oder der Plan
 *     (bei 'puzzle' und 'dreieck' den Plan übergeben; mit bloßem Namen gilt der zuletzt geplante/gemalte Plan).
 *     eck 0..1 rundet die Ecken.
 * Mosaik.pfadSvg(form, w, h, nr, eck)     dasselbe als SVG-Pfad
 * Mosaik.male(ctx, plan, bild, o)  zeichnet. bild(fotonummer) liefert ein Bild oder null (dann Platzhalterfarbe).
 *     o = { k (px je mm), x, y (Versatz px), y0, y1 (Streifen in px des ctx), fuge (mm, sonst plan.fuge),
 *           eck 0..1, rahmen (mm), rahmenfarbe, schatten 0..1 (nur chaos), ton 0..1, loch (Path2D in mm) }
 *     Der Ton wirkt nur auf die Fotos, nicht auf Rahmen, Fugen und Hintergrund.
 * Mosaik.masse(plan, nr, fuge, rahmen, bildB, bildH)   gezeichnete Größe einer Kachel für eigenes SVG:
 *     { w, h, dy (Umriss und Versatz seiner Mitte), iw, ih, idy (Fotobereich im Rahmen), bw, bh (Rechteck des Fotos),
 *       sx, sy, sw, sh (Ausschnitt in px des Fotos, wenn bildB/bildH angegeben) }
 *     auftrag.labor = { ... } überschreibt interne Stellgrößen (nur für Versuche).
 *
 * Verfahren: Vergleich in Oklab auf einem 6x6-Raster je Kachel (Mittelwert plus gewichtete Kosinus-Anteile der
 * Zeichnung), bis zu 46 Ausschnitte je Foto (Zoom bis 1,6, Lage, Spiegelung), im gründlichen Lauf bis zu 120.
 * Helle Fotos dürfen abgedunkelt werden. Zuordnung gierig nach Wichtigkeit, danach Ersetzen und Tauschen.
 * Eine Wichtigkeitskarte des Hauptbilds (Zeichnung in Kachelgröße, Hautnähe, „Löcher“ in der Haut = Augen und
 * Mund, Mitte) steuert drei Dinge: wichtige Kacheln wählen zuerst und achten stärker auf die Zeichnung; ihre Farbe
 * wird genauer angeglichen; und die Zeichnung des Hauptbilds scheint dort stärker durch, in ruhigen Flächen kaum.
 * Der Ton arbeitet je Kachel mit Tonwertkurven (Faktor zum Abdunkeln, Gamma zum Aufhellen) statt mit einem
 * Farbschleier, trifft die Fernfarbe in linearem Licht und gleicht grobe Flecken (ab halber Kachelgröße) stärker
 * aus als feine Zeichnung. farbe = 0 und durch = 0 lassen die Fotos unverändert.
 */
(function (root) {
'use strict';

var M = {};
var G = 6, GG = G * G;        // Vergleichsraster je Kachel
var KB = 48;                  // längste Seite des Kleinbilds im Merkmal
var SK = 16384;               // Oklab → Int16
var MAXK = 16000;             // Obergrenze Kacheln
var PZ = 1.4;                 // Puzzle: Foto reicht so weit über das Quadrat hinaus (Nasen)
var NT = 0.075;               // Puzzle: Nasengröße
var RECHT = { quadrat: 1, quer: 1, hoch: 1, ziegel: 1, parkett: 1, detail: 1, chaos: 1 };
var FORMEN = ['quadrat', 'quer', 'hoch', 'ziegel', 'wabe', 'kreis', 'raute', 'dreieck', 'puzzle', 'herz', 'parkett', 'detail', 'chaos'];
var LETZT = null;

function klemm(v, a, b) { return v < a ? a : v > b ? b : v; }
function jetzt() { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); }
function zufall(seed) {
  var a = (seed >>> 0) || 1;
  return function () {
    a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// ---------- Farbe ----------
var LIN = new Float32Array(256), GAM = new Float32Array(4098);
(function () {
  var i, c;
  for (i = 0; i < 256; i++) { c = i / 255; LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  for (i = 0; i < 4098; i++) { c = i / 4096; GAM[i] = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; }
})();
function gam(v) { if (v <= 0) return 0; if (v >= 1) return 1; var f = v * 4096, k = f | 0; return GAM[k] + (GAM[k + 1] - GAM[k]) * (f - k); }
function lin(v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
var LINT = new Float32Array(2050);
(function () { for (var i = 0; i < 2050; i++) LINT[i] = lin(i / 2048); })();
function linT(v) { if (v <= 0) return 0; if (v >= 1) return 1; var f = v * 2048, k = f | 0; return LINT[k] + (LINT[k + 1] - LINT[k]) * (f - k); }
function lin2lab(r, g, b, o, p) {
  var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
      m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
      s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  o[p] = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  o[p + 1] = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  o[p + 2] = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
}
function lab2srgb(L, a, b, o, p) {
  var l = L + 0.3963377774 * a + 0.2158037573 * b, m = L - 0.1055613458 * a - 0.0638541728 * b, s = L - 0.0894841775 * a - 1.2914855480 * b;
  l = l * l * l; m = m * m * m; s = s * s * s;
  o[p] = gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
  o[p + 1] = gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
  o[p + 2] = gam(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
}

// ---------- Merkmal ----------
M.merkmal = function (rgba, w, h, ar) {
  var s = Math.max(w, h) > KB ? KB / Math.max(w, h) : 1;
  var tw = Math.max(1, Math.round(w * s)), th = Math.max(1, Math.round(h * s));
  var lab = new Int16Array(tw * th * 3), t3 = new Float32Array(3), x, y, xx, yy, p;
  var fl = new Float32Array(tw * th * 3);
  for (y = 0; y < th; y++) {
    var ya = y * h / th, yb = (y + 1) * h / th;
    for (x = 0; x < tw; x++) {
      var xa = x * w / tw, xb = (x + 1) * w / tw, r = 0, g = 0, b = 0, ws = 0;
      for (yy = Math.floor(ya); yy < yb && yy < h; yy++) {
        var wy = Math.min(yb, yy + 1) - Math.max(ya, yy);
        for (xx = Math.floor(xa); xx < xb && xx < w; xx++) {
          var wt = wy * (Math.min(xb, xx + 1) - Math.max(xa, xx)), al = rgba[(p = (yy * w + xx) * 4) + 3] / 255;
          r += wt * (LIN[rgba[p]] * al + 1 - al); g += wt * (LIN[rgba[p + 1]] * al + 1 - al); b += wt * (LIN[rgba[p + 2]] * al + 1 - al); ws += wt;
        }
      }
      lin2lab(r / ws, g / ws, b / ws, t3, 0);
      p = (y * tw + x) * 3;
      fl[p] = t3[0]; fl[p + 1] = t3[1]; fl[p + 2] = t3[2];
      lab[p] = Math.round(t3[0] * SK); lab[p + 1] = Math.round(t3[1] * SK); lab[p + 2] = Math.round(t3[2] * SK);
    }
  }
  // Mittel, Schwerpunkt der Zeichnung, Kurzsignatur
  var mi = new Float32Array(3), sw = 1e-4, sx = 0.5e-4, sy = 0.5e-4;
  for (y = 0; y < th; y++) for (x = 0; x < tw; x++) {
    p = (y * tw + x) * 3; mi[0] += fl[p]; mi[1] += fl[p + 1]; mi[2] += fl[p + 2];
    var e = Math.abs(fl[p] - fl[(y * tw + Math.min(tw - 1, x + 1)) * 3]) + Math.abs(fl[p] - fl[(Math.min(th - 1, y + 1) * tw + x) * 3]) + 0.004;
    sw += e; sx += e * (x + 0.5) / tw; sy += e * (y + 0.5) / th;
  }
  mi[0] /= tw * th; mi[1] /= tw * th; mi[2] /= tw * th;
  var sig = new Uint8Array(96), i, j, c;
  for (j = 0; j < 8; j++) for (i = 0; i < 8; i++) {
    var a0 = 0, a1 = 0, a2 = 0, n = 0;
    for (y = Math.floor(j * th / 8); y < Math.max(Math.floor(j * th / 8) + 1, Math.floor((j + 1) * th / 8)); y++)
      for (x = Math.floor(i * tw / 8); x < Math.max(Math.floor(i * tw / 8) + 1, Math.floor((i + 1) * tw / 8)); x++) {
        p = (Math.min(th - 1, y) * tw + Math.min(tw - 1, x)) * 3; a0 += fl[p]; a1 += fl[p + 1]; a2 += fl[p + 2]; n++;
      }
    sig[j * 8 + i] = klemm(Math.round(a0 / n * 255), 0, 255);
    c = (j >> 1) * 4 + (i >> 1);
    sig[64 + c] += klemm(Math.round((a1 / n + 0.5) * 255), 0, 255) >> 2;
    sig[80 + c] += klemm(Math.round((a2 / n + 0.5) * 255), 0, 255) >> 2;
  }
  return { v: 1, w: tw, h: th, ar: ar > 0 ? +ar : w / h, lab: lab, mittel: mi, sig: sig, schwer: new Float32Array([sx / sw, sy / sw]) };
};

M.gleich = function (a, b) {
  if (!a || !b) return 0;
  var s = 0, i, d;
  for (i = 0; i < 64; i++) { d = (a.sig[i] - b.sig[i]) / 255; s += d * d; }
  for (i = 64; i < 96; i++) { d = (a.sig[i] - b.sig[i]) / 255; s += 2 * d * d; }
  var v = 1 - 2.5 * Math.sqrt(s / 64) - 0.4 * Math.abs(Math.log(a.ar / b.ar));
  return v < 0 ? 0 : v;
};

// ---------- Umrisse ----------
// Befehle: 0 M x y | 1 L x y | 2 C x1 y1 x2 y2 x y | 3 Z
function eckig(p, eck) {
  var n = p.length / 2, c = [], i, j;
  if (!(eck > 0)) { for (i = 0; i < n; i++) c.push(i ? 1 : 0, p[2 * i], p[2 * i + 1]); c.push(3); return c; }
  var kl = Infinity;
  for (i = 0; i < n; i++) { j = (i + 1) % n; kl = Math.min(kl, Math.hypot(p[2 * j] - p[2 * i], p[2 * j + 1] - p[2 * i + 1])); }
  var t = Math.min(1, eck) * kl / 2, K4 = 0.5523;
  for (i = 0; i < n; i++) {
    var a = (i + n - 1) % n, b = (i + 1) % n, vx = p[2 * i], vy = p[2 * i + 1];
    var ax = p[2 * a] - vx, ay = p[2 * a + 1] - vy, la = Math.hypot(ax, ay), bx = p[2 * b] - vx, by = p[2 * b + 1] - vy, lb = Math.hypot(bx, by);
    var x1 = vx + ax / la * t, y1 = vy + ay / la * t, x2 = vx + bx / lb * t, y2 = vy + by / lb * t;
    c.push(i ? 1 : 0, x1, y1, 2, x1 + (vx - x1) * K4, y1 + (vy - y1) * K4, x2 + (vx - x2) * K4, y2 + (vy - y2) * K4, x2, y2);
  }
  c.push(3); return c;
}
var HERZ = [0.5, 1, 0.38, 0.9, 0, 0.72, 0, 0.34, 0, 0.13, 0.13, 0, 0.28, 0, 0.39, 0, 0.47, 0.06, 0.5, 0.12,
  0.53, 0.06, 0.61, 0, 0.72, 0, 0.87, 0, 1, 0.13, 1, 0.34, 1, 0.72, 0.62, 0.9, 0.5, 1];
function nase(c, x0, y0, x1, y1, nx, ny, typ) {
  if (!typ) { c.push(1, x1, y1); return; }
  var sg = typ === 1 ? 1 : -1, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) * sg, t = NT;
  function P(l, d) { c.push(x0 + dx * l + nx * d * len, y0 + dy * l + ny * d * len); }
  c.push(2); P(0.2, 0); P(0.5, -t); P(0.5 - t, t);
  c.push(2); P(0.5 - 2 * t, 3 * t); P(0.5 + 2 * t, 3 * t); P(0.5 + t, t);
  c.push(2); P(0.5, -t); P(0.8, 0); P(1, 0);
}
function befehle(form, w, h, art, eck) {
  var a = w / 2, b = h / 2, c, i, K4 = 0.5523;
  switch (form) {
    case 'wabe': return eckig([0, -b, a, -b / 2, a, b / 2, 0, b, -a, b / 2, -a, -b / 2], eck);
    case 'raute': return eckig([0, -b, a, 0, 0, b, -a, 0], eck);
    case 'dreieck': return eckig((art & 1) ? [-a, -b, a, -b, 0, b] : [0, -b, a, b, -a, b], eck);
    case 'kreis':
      return [0, a, 0, 2, a, b * K4, a * K4, b, 0, b, 2, -a * K4, b, -a, b * K4, -a, 0, 2, -a, -b * K4, -a * K4, -b, 0, -b, 2, a * K4, -b, a, -b * K4, a, 0, 3];
    case 'herz':
      c = [0, (HERZ[0] - 0.5) * w, (HERZ[1] - 0.5) * h];
      for (i = 2; i < HERZ.length; i += 6) c.push(2, (HERZ[i] - 0.5) * w, (HERZ[i + 1] - 0.5) * h, (HERZ[i + 2] - 0.5) * w, (HERZ[i + 3] - 0.5) * h, (HERZ[i + 4] - 0.5) * w, (HERZ[i + 5] - 0.5) * h);
      c.push(3); return c;
    case 'puzzle':
      c = [0, -a, -b];
      nase(c, -a, -b, a, -b, 0, -1, art & 3); nase(c, a, -b, a, b, 1, 0, (art >> 2) & 3);
      nase(c, a, b, -a, b, 0, 1, (art >> 4) & 3); nase(c, -a, b, -a, -b, -1, 0, (art >> 6) & 3);
      c.push(3); return c;
  }
  return eckig([-a, -b, a, -b, a, b, -a, b], eck);
}
function planVon(form, nr) {
  if (form && typeof form === 'object') return form;
  if (LETZT && LETZT.form === form && nr != null && nr < LETZT.n) return LETZT;
  return null;
}
M.pfad = function (ctx, form, w, h, nr, eck) {
  var pl = planVon(form, nr), c = befehle(pl ? pl.form : form, w, h, pl && pl.art ? pl.art[nr | 0] : 0, eck), i = 0;
  ctx.beginPath();
  while (i < c.length) {
    switch (c[i]) {
      case 0: ctx.moveTo(c[i + 1], c[i + 2]); i += 3; break;
      case 1: ctx.lineTo(c[i + 1], c[i + 2]); i += 3; break;
      case 2: ctx.bezierCurveTo(c[i + 1], c[i + 2], c[i + 3], c[i + 4], c[i + 5], c[i + 6]); i += 7; break;
      default: ctx.closePath(); i++;
    }
  }
};
M.pfadSvg = function (form, w, h, nr, eck) {
  var pl = planVon(form, nr), c = befehle(pl ? pl.form : form, w, h, pl && pl.art ? pl.art[nr | 0] : 0, eck), i = 0, s = '';
  function z(v) { return (Math.round(v * 1000) / 1000).toString(); }
  while (i < c.length) {
    switch (c[i]) {
      case 0: s += 'M' + z(c[i + 1]) + ' ' + z(c[i + 2]); i += 3; break;
      case 1: s += 'L' + z(c[i + 1]) + ' ' + z(c[i + 2]); i += 3; break;
      case 2: s += 'C' + z(c[i + 1]) + ' ' + z(c[i + 2]) + ' ' + z(c[i + 3]) + ' ' + z(c[i + 4]) + ' ' + z(c[i + 5]) + ' ' + z(c[i + 6]); i += 7; break;
      default: s += 'Z'; i++;
    }
  }
  return s;
};
// Umriss als Vieleck in Einheitsgröße (für Masken und Zugehörigkeit)
function vieleck(form, art) {
  var c = befehle(form, 1, 1, art, 0), p = [], i = 0, x = 0, y = 0, k, t, u;
  while (i < c.length) {
    if (c[i] === 0 || c[i] === 1) { x = c[i + 1]; y = c[i + 2]; p.push(x, y); i += 3; }
    else if (c[i] === 2) {
      for (k = 1; k <= 6; k++) {
        t = k / 6; u = 1 - t;
        p.push(u * u * u * x + 3 * u * u * t * c[i + 1] + 3 * u * t * t * c[i + 3] + t * t * t * c[i + 5],
               u * u * u * y + 3 * u * u * t * c[i + 2] + 3 * u * t * t * c[i + 4] + t * t * t * c[i + 6]);
      }
      x = c[i + 5]; y = c[i + 6]; i += 7;
    } else i++;
  }
  return new Float32Array(p);
}
function drin(p, x, y) {
  var n = p.length / 2, i, j = n - 1, r = false;
  for (i = 0; i < n; j = i++) {
    var yi = p[2 * i + 1], yj = p[2 * j + 1];
    if ((yi > y) !== (yj > y) && x < (p[2 * j] - p[2 * i]) * (y - yi) / (yj - yi) + p[2 * i]) r = !r;
  }
  return r;
}

// ---------- Vergleichsraum: Mittel + gewichtete Kosinus-Anteile ----------
var DCT = new Float64Array(GG), DIM = [], ND, D, D1 = 8, DCH, SGN;
(function () {
  var u, v, x, i;
  for (u = 0; u < G; u++) for (x = 0; x < G; x++) DCT[u * G + x] = Math.sqrt((u ? 2 : 1) / G) * Math.cos((2 * x + 1) * u * Math.PI / (2 * G));
  for (v = 0; v < G; v++) for (u = 0; u < G; u++) {
    var f2 = u * u + v * v, be = 1 / (1 + f2 / 8);
    DIM.push({ ch: 0, u: u, v: v, g: be, key: (f2 ? f2 : 1e3) + DIM.length * 1e-4 });
    if (u < 3 && v < 3) {
      DIM.push({ ch: 1, u: u, v: v, g: 0.6 * be, key: (f2 ? f2 + 3.5 : 1e3) + DIM.length * 1e-4 });
      DIM.push({ ch: 2, u: u, v: v, g: 0.6 * be, key: (f2 ? f2 + 3.5 : 1e3) + DIM.length * 1e-4 });
    }
  }
  DIM.sort(function (a, b) { return a.key - b.key; });
  ND = DIM.length; D = 3 + ND;
  DCH = new Uint8Array(ND); SGN = new Float32Array(D); SGN[0] = SGN[1] = SGN[2] = 1;
  for (i = 0; i < ND; i++) { DCH[i] = DIM[i].ch; SGN[3 + i] = (DIM[i].u & 1) ? -1 : 1; }
})();
function klasseBauen(ar, maske, P) {
  var w = new Float32Array(GG), s = 0, c, k, x, y, be = P ? P.beta : 8, ac = P ? P.ac : 1, cb = P ? P.bunt : 0.6;
  for (c = 0; c < GG; c++) { w[c] = maske ? maske[c] : 1; s += w[c]; }
  for (c = 0; c < GG; c++) w[c] /= s;
  var tm = new Float32Array(ND * GG);
  for (k = 0; k < ND; k++) for (y = 0; y < G; y++) for (x = 0; x < G; x++)
    tm[k * GG + y * G + x] = Math.sqrt(ac * (DIM[k].ch ? cb : 1) / (1 + (DIM[k].u * DIM[k].u + DIM[k].v * DIM[k].v) / be)) * DCT[DIM[k].u * G + x] * DCT[DIM[k].v * G + y] * Math.sqrt(w[y * G + x]);
  return { ar: ar, gew: w, tm: tm };
}
var RST = new Float32Array(GG * 3);
function beschreibe(z, zo, kl, m, out, o) {
  var w = kl.gew, tm = kl.tm, m0 = 0, m1 = 0, m2 = 0, c, k, s, r, ch;
  for (c = 0; c < GG; c++) { m0 += w[c] * z[zo + c]; m1 += w[c] * z[zo + GG + c]; m2 += w[c] * z[zo + 2 * GG + c]; }
  out[o] = m * m0; out[o + 1] = m * m1; out[o + 2] = m * m2;
  for (c = 0; c < GG; c++) { RST[c] = z[zo + c] - m0; RST[GG + c] = z[zo + GG + c] - m1; RST[2 * GG + c] = z[zo + 2 * GG + c] - m2; }
  for (k = 0; k < ND; k++) {
    ch = DCH[k] * GG; r = k * GG; s = 0;
    for (c = 0; c < GG; c++) s += tm[r + c] * RST[ch + c];
    out[o + 3 + k] = s;
  }
}

// ---------- Hauptbild ----------
function zielBauen(ziel) {
  var w = ziel.w || ziel.width, h = ziel.h || ziel.height, d = ziel.rgba || ziel.data, W1 = w + 1;
  var I = new Float64Array(W1 * (h + 1) * 4), x, y, p, q, voll = true;
  for (y = 0; y < h; y++) {
    var r = 0, g = 0, b = 0, m = 0;
    for (x = 0; x < w; x++) {
      p = (y * w + x) * 4;
      if (d[p + 3] >= 128) { r += LIN[d[p]]; g += LIN[d[p + 1]]; b += LIN[d[p + 2]]; m++; } else voll = false;
      q = ((y + 1) * W1 + x + 1) * 4;
      I[q] = I[q - W1 * 4] + r; I[q + 1] = I[q - W1 * 4 + 1] + g; I[q + 2] = I[q - W1 * 4 + 2] + b; I[q + 3] = I[q - W1 * 4 + 3] + m;
    }
  }
  return { w: w, h: h, I: I, voll: voll, d: d };
}
var IS = new Float64Array(16);
function isum(Z, x, y, o) {
  var w = Z.w, h = Z.h, W4 = (w + 1) * 4, I = Z.I;
  if (x < 0) x = 0; else if (x > w) x = w;
  if (y < 0) y = 0; else if (y > h) y = h;
  var xi = x | 0, yi = y | 0;
  if (xi >= w) xi = w - 1;
  if (yi >= h) yi = h - 1;
  var fx = x - xi, fy = y - yi, p = yi * W4 + xi * 4, q = p + W4;
  var a = (1 - fx) * (1 - fy), b = fx * (1 - fy), c = (1 - fx) * fy, d = fx * fy;
  IS[o] = I[p] * a + I[p + 4] * b + I[q] * c + I[q + 4] * d;
  IS[o + 1] = I[p + 1] * a + I[p + 5] * b + I[q + 1] * c + I[q + 5] * d;
  IS[o + 2] = I[p + 2] * a + I[p + 6] * b + I[q + 2] * c + I[q + 6] * d;
  IS[o + 3] = I[p + 3] * a + I[p + 7] * b + I[q + 3] * c + I[q + 7] * d;
}
// Mittel (linear) über ein Rechteck in Bildpunkten, Rückgabe = Anteil gültiger Fläche
function zielMittel(Z, x0, y0, x1, y1, out) {
  isum(Z, x1, y1, 0); isum(Z, x0, y1, 4); isum(Z, x1, y0, 8); isum(Z, x0, y0, 12);
  var m = IS[3] - IS[7] - IS[11] + IS[15], fl = (x1 - x0) * (y1 - y0);
  if (m < 1e-6) return 0;
  out[0] = (IS[0] - IS[4] - IS[8] + IS[12]) / m; out[1] = (IS[1] - IS[5] - IS[9] + IS[13]) / m; out[2] = (IS[2] - IS[6] - IS[10] + IS[14]) / m;
  return fl > 0 ? m / fl : 0;
}

function zielGanz(Z, x0, y0, x1, y1, out) {
  var W4 = (Z.w + 1) * 4, I = Z.I, a = y1 * W4 + x1 * 4, b = y1 * W4 + x0 * 4, c = y0 * W4 + x1 * 4, d = y0 * W4 + x0 * 4, m = I[a + 3] - I[b + 3] - I[c + 3] + I[d + 3];
  if (m < 0.5) return 0;
  out[0] = (I[a] - I[b] - I[c] + I[d]) / m; out[1] = (I[a + 1] - I[b + 1] - I[c + 1] + I[d + 1]) / m; out[2] = (I[a + 2] - I[b + 2] - I[c + 2] + I[d + 2]) / m;
  return m / ((x1 - x0) * (y1 - y0));
}

// ---------- Wichtigkeit ----------
// Weichzeichner auf einem Raster: r = 0 → Binom [1 2 1], sonst dreimal Kasten mit Halbbreite r
function weichR(a, w, h, r, tmp) {
  var x, y, i, p, s, d;
  if (!r) {
    for (y = 0; y < h; y++) { p = y * w; for (x = 0; x < w; x++) tmp[p + x] = (a[p + (x ? x - 1 : 0)] + 2 * a[p + x] + a[p + (x < w - 1 ? x + 1 : x)]) / 4; }
    for (y = 0; y < h; y++) { p = y * w; var po = (y ? y - 1 : 0) * w, pu = (y < h - 1 ? y + 1 : y) * w; for (x = 0; x < w; x++) a[p + x] = (tmp[po + x] + 2 * tmp[p + x] + tmp[pu + x]) / 4; }
    return;
  }
  d = 2 * r + 1;
  for (i = 0; i < 3; i++) {
    for (y = 0; y < h; y++) {
      p = y * w; s = 0;
      for (x = -r; x <= r; x++) s += a[p + (x < 0 ? 0 : x >= w ? w - 1 : x)];
      for (x = 0; x < w; x++) { tmp[p + x] = s / d; s += a[p + (x + r + 1 >= w ? w - 1 : x + r + 1)] - a[p + (x - r < 0 ? 0 : x - r)]; }
    }
    for (x = 0; x < w; x++) {
      s = 0;
      for (y = -r; y <= r; y++) s += tmp[(y < 0 ? 0 : y >= h ? h - 1 : y) * w + x];
      for (y = 0; y < h; y++) { a[y * w + x] = s / d; s += tmp[(y + r + 1 >= h ? h - 1 : y + r + 1) * w + x] - tmp[(y - r < 0 ? 0 : y - r) * w + x]; }
    }
  }
}
// Karte 0..1: wo das Auge hinsieht. Zeichnung in der Größenordnung einer Kachel (Augen, Mund, Kanten),
// verstärkt in Hautnähe (Gesicht) und zur Mitte hin. haut = Anteil Haut in der Umgebung.
function wichtigkeit(P, Z, K) {
  var q = 2.5 / K.pitch, w = Math.max(4, Math.round(P.B * q)), h = Math.max(4, Math.round(P.H * q));
  if (w * h > 16000) { q *= Math.sqrt(16000 / (w * h)); w = Math.max(4, Math.round(P.B * q)); h = Math.max(4, Math.round(P.H * q)); }
  var n = w * h, pp = q * K.pitch, L = new Float32Array(n), A = new Float32Array(n), Bb = new Float32Array(n), ok = new Float32Array(n), tmp = new Float32Array(n);
  var t4 = new Float64Array(4), l3 = new Float32Array(3), fx = Z.w / w, fy = Z.h / h, x, y, i, nOk = 0, mL = 0, mA = 0, mB = 0;
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
    i = y * w + x;
    if (zielMittel(Z, x * fx, y * fy, (x + 1) * fx, (y + 1) * fy, t4) > 0.3) { lin2lab(t4[0], t4[1], t4[2], l3, 0); L[i] = l3[0]; A[i] = l3[1]; Bb[i] = l3[2]; ok[i] = 1; nOk++; mL += l3[0]; mA += l3[1]; mB += l3[2]; }
  }
  if (nOk) { mL /= nOk; mA /= nOk; mB /= nOk; }
  if (nOk < n) for (i = 0; i < n; i++) if (!ok[i]) { L[i] = mL; A[i] = mA; Bb[i] = mB; }
  // Haut: Farbton und Buntheit im Bereich von Hauttönen
  var haut = new Float32Array(n), hf = new Float32Array(n), loch = new Float32Array(n), hs = new Float32Array(n), st;
  for (i = 0; i < n; i++) {
    var c = Math.hypot(A[i], Bb[i]), hu = Math.atan2(Bb[i], A[i]) * 57.2958;
    haut[i] = ok[i] * klemm((hu - 18) / 14, 0, 1) * klemm((84 - hu) / 14, 0, 1) * klemm((c - 0.018) / 0.02, 0, 1) * klemm((0.19 - c) / 0.04, 0, 1) * klemm((L[i] - 0.22) / 0.12, 0, 1) * klemm((0.97 - L[i]) / 0.05, 0, 1);
  }
  // Löcher in der Haut (Augen, Zähne, Nasenlöcher): keine Haut, aber ringsum Haut. Zwei Größen, bezogen auf das Bild
  hf.set(haut); weichR(hf, w, h, 0, tmp);
  for (st = 0; st < 2; st++) {
    hs.set(haut); weichR(hs, w, h, Math.max(1, Math.round(w * (st ? 0.05 : 0.025))), tmp);
    for (i = 0; i < n; i++) { var lo = klemm(hs[i] - hf[i], 0, 1) * klemm((hs[i] - 0.3) / 0.25, 0, 1); if (lo > loch[i]) loch[i] = lo; }
  }
  weichR(loch, w, h, 0, tmp);
  weichR(haut, w, h, Math.max(1, Math.round(pp * 1.3)), tmp);
  // Zeichnung: Unterschied zwischen fein und grob geglätteter Helligkeit (dazu abgeschwächt die Farbe)
  var E = new Float32Array(n), f = new Float32Array(n), g = new Float32Array(n), kan, rg = Math.max(1, Math.round(pp * 0.9));
  for (kan = 0; kan < 3; kan++) {
    var src = kan === 0 ? L : kan === 1 ? A : Bb, gw = kan === 0 ? 1 : 0.5;
    f.set(src); g.set(src);
    if (pp >= 3.2) weichR(f, w, h, 0, tmp);
    weichR(g, w, h, rg, tmp);
    for (i = 0; i < n; i++) { var d = f[i] - g[i]; E[i] += gw * d * d; }
  }
  weichR(E, w, h, Math.max(1, Math.round(pp * 0.35)), tmp);
  var V = new Float32Array(n), so = [];
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
    i = y * w + x;
    var dx = (x + 0.5) / w - 0.5, dy = (y + 0.5) / h - 0.5, hn = klemm((haut[i] - 0.12) / 0.45, 0, 1);
    haut[i] = hn;
    V[i] = ok[i] ? Math.sqrt(E[i]) * (0.5 + 0.8 * hn + P.wl * Math.min(1, 2.5 * loch[i])) * (0.7 + 0.6 * Math.exp(-(dx * dx + dy * dy) / 0.18)) : 0;
    if (ok[i]) so.push(V[i]);
  }
  var ref = Math.max(0.01, quant(Float32Array.from(so).sort(), P.wq)), mw = 0;
  for (i = 0; i < n; i++) { V[i] = Math.pow(klemm(V[i] / ref, 0, 1), P.wp); mw += V[i]; }
  return { a: V, haut: haut, w: w, h: h, mittel: nOk ? mw / nOk : 0 };
}
function karteBei(a, w, h, u, v) {
  var x = klemm(u * w - 0.5, 0, w - 1), y = klemm(v * h - 0.5, 0, h - 1), xi = Math.min(w - 2, x | 0), yi = Math.min(h - 2, y | 0), ax = x - xi, ay = y - yi, p = yi * w + xi;
  return (a[p] * (1 - ax) + a[p + 1] * ax) * (1 - ay) + (a[p + w] * (1 - ax) + a[p + w + 1] * ax) * ay;
}

// ---------- Raster der Formen ----------
function parkettLegen(Wn, Hn, rnd, pq) {
  var best = null, bw = Infinity, v, i;
  for (v = 0; v < 24; v++) {
    var hg = new Int32Array(Wn), li = [], schlecht = 0;
    for (;;) {
      var m = Infinity, i0 = 0;
      for (i = 0; i < Wn; i++) if (hg[i] < m) { m = hg[i]; i0 = i; }
      if (m >= Hn) break;
      var i1 = i0; while (i1 < Wn && hg[i1] === m) i1++;
      var r = i1 - i0, rest = Hn - m, quer;
      if (r < 2) { li.push(i0, m, 1, Math.min(rest, 3), 2); hg[i0] = m + Math.min(rest, 3); schlecht += 5; continue; }
      if (r === 2 || r === 4) quer = false; else if (r === 3) quer = true;
      else {
        quer = rnd() < pq;
        if (rest === 2 || rest === 4) quer = true; else if (rest === 3) quer = false;
      }
      var tw = quer ? 3 : 2, th = quer ? 2 : 3;
      if (th > rest) schlecht += (th - rest) * tw / (rest === 1 ? 1 : 3);
      li.push(i0, m, tw, th, quer ? 0 : 1);
      for (i = i0; i < i0 + tw; i++) hg[i] = m + th;
    }
    if (schlecht < bw) { bw = schlecht; best = li; if (!schlecht) break; }
  }
  return best;
}

function raster(P, Z, rnd, pq) {
  var B = P.B, H = P.H, k = P.kachel, f = P.form;
  var x = [], y = [], w = [], h = [], dr = [], art = [], kl = [], gi = [], gj = [];
  var klassen = [], cols = 0, rows = 0, i, j, tw, th, c0, c1, rf = 1, pitch;
  function ka(cx, cy, cw, ch, d, a, c, ii, jj) { x.push(cx); y.push(cy); w.push(cw); h.push(ch); dr.push(d); art.push(a); kl.push(c); gi.push(ii | 0); gj.push(jj | 0); }
  function maske(a) {
    var p = vieleck(f, a), m = new Float32Array(GG), cx, cy, sx, sy, n;
    for (cy = 0; cy < G; cy++) for (cx = 0; cx < G; cx++) {
      n = 0;
      for (sy = 0; sy < 4; sy++) for (sx = 0; sx < 4; sx++) if (drin(p, (cx + (sx + 0.5) / 4) / G - 0.5, (cy + (sy + 0.5) / 4) / G - 0.5)) n++;
      m[cy * G + cx] = n / 16 + 0.02;
    }
    return m;
  }
  function kls(ar, m) { klassen.push(klasseBauen(ar, m, P)); return klassen.length - 1; }
  function gitter(tw0, th0) {
    cols = Math.max(1, Math.round(B / tw0)); rows = Math.max(1, Math.round(H / th0)); tw = B / cols; th = H / rows;
  }
  switch (f) {
    case 'quer': case 'hoch': case 'quadrat': case 'puzzle':
      if (f === 'quer') gitter(k * Math.sqrt(1.5), k / Math.sqrt(1.5)); else if (f === 'hoch') gitter(k / Math.sqrt(1.5), k * Math.sqrt(1.5)); else gitter(k, k);
      if (f === 'puzzle') {
        rf = PZ;
        var pm = new Float32Array(GG);
        for (j = 0; j < G; j++) for (i = 0; i < G; i++) pm[j * G + i] = (Math.abs((i + 0.5) / G - 0.5) < 0.5 / PZ && Math.abs((j + 0.5) / G - 0.5) < 0.5 / PZ) ? 1 : 0.12;
        c0 = kls(tw / th, pm);
      } else c0 = kls(tw / th, null);
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) ka((i + 0.5) * tw, (j + 0.5) * th, tw, th, 0, 0, c0, i, j);
      break;
    case 'ziegel':
      gitter(k * Math.sqrt(1.5), k / Math.sqrt(1.5));
      c0 = kls(tw / th, null); c1 = kls(tw / 2 / th, null);
      for (j = 0; j < rows; j++) {
        if (j % 2 === 0) for (i = 0; i < cols; i++) ka((i + 0.5) * tw, (j + 0.5) * th, tw, th, 0, 0, c0);
        else {
          ka(tw / 4, (j + 0.5) * th, tw / 2, th, 0, 0, c1);
          for (i = 1; i < cols; i++) ka(i * tw, (j + 0.5) * th, tw, th, 0, 0, c0);
          ka(B - tw / 4, (j + 0.5) * th, tw / 2, th, 0, 0, c1);
        }
      }
      cols = rows = 0;
      break;
    case 'wabe':
      cols = Math.max(1, Math.round(B / (1.0746 * k))); tw = B / cols;
      rows = Math.max(1, Math.round(H / (0.75 * 1.1547 * tw))); th = H / rows / 0.75;
      c0 = kls(tw / th, maske(0));
      for (j = 0; j <= rows; j++) {
        if (j % 2 === 0) for (i = 0; i < cols; i++) ka((i + 0.5) * tw, j * 0.75 * th, tw, th, 0, 0, c0);
        else for (i = 0; i <= cols; i++) ka(i * tw, j * 0.75 * th, tw, th, 0, 0, c0);
      }
      cols = rows = 0;
      break;
    case 'kreis': case 'herz':
      var q = f === 'herz' ? 0.95 : 1, pv = f === 'herz' ? 0.72 : 0.8661;
      cols = Math.max(1, Math.round(B / ((f === 'herz' ? 1.21 : 1.0746) * k))); tw = B / cols; th = tw * q;
      rows = Math.max(1, (f === 'herz' ? Math.round((H - th) / (pv * th)) : Math.floor((H - th) / (pv * th) + 1e-6)) + 1);
      var py = rows > 1 ? (H - th) / (rows - 1) : 0;
      c0 = kls(tw / th, maske(0));
      for (var jr = 0; jr < rows; jr++) {
        j = f === 'herz' ? rows - 1 - jr : jr;
        var yy = rows > 1 ? th / 2 + j * py : H / 2;
        if (j % 2 === 0) for (i = 0; i < cols; i++) ka((i + 0.5) * tw, yy, tw, th, 0, 0, c0);
        else for (i = 0; i <= cols; i++) ka(i * tw, yy, tw, th, 0, 0, c0);
      }
      cols = rows = 0;
      break;
    case 'raute':
      gitter(k * Math.SQRT2, k * Math.SQRT2);
      c0 = kls(tw / th, maske(0));
      for (j = 0; j <= rows; j++) {
        if (j < rows) for (i = 0; i < cols; i++) ka((i + 0.5) * tw, (j + 0.5) * th, tw, th, 0, 0, c0);
        for (i = 0; i <= cols; i++) ka(i * tw, j * th, tw, th, 0, 0, c0);
      }
      cols = rows = 0;
      break;
    case 'dreieck':
      gitter(1.52 * k, 1.52 * k * 0.866);
      c0 = kls(tw / th, maske(0)); c1 = kls(tw / th, maske(1));
      for (j = 0; j < rows; j++) for (i = 0; i <= 2 * cols; i++) {
        var ab = (i + j) % 2;
        ka(i * tw / 2, (j + 0.5) * th, tw, th, 0, ab, ab ? c1 : c0);
      }
      cols = rows = 0;
      break;
    case 'parkett':
      var u0 = k / Math.sqrt(6), Wn = Math.max(2, Math.round(B / u0)), Hn = Math.max(2, Math.round(H / u0)), ux = B / Wn, uy = H / Hn;
      var li = parkettLegen(Wn, Hn, rnd, klemm(pq, 0.2, 0.8));
      c0 = kls(1.5 * ux / uy, null); c1 = kls(ux / uy / 1.5, null);
      var c2 = -1;
      for (i = 0; i < li.length; i += 5) {
        if (li[i + 4] === 2 && c2 < 0) c2 = kls(ux / (3 * uy), null);
        ka((li[i] + li[i + 2] / 2) * ux, (li[i + 1] + li[i + 3] / 2) * uy, li[i + 2] * ux, li[i + 3] * uy, 0, 0, li[i + 4] === 0 ? c0 : li[i + 4] === 1 ? c1 : c2);
      }
      break;
    case 'detail':
      gitter(2.45 * k, 2.45 * k);
      c0 = kls(tw / th, null);
      // Feinheit des Hauptbilds in einem 8x8-Raster je großer Zelle
      var nx = cols * 8, ny = rows * 8, Lm = new Float32Array(nx * ny), t4 = new Float64Array(4), l3 = new Float32Array(3), a, b;
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
        if (zielMittel(Z, i * Z.w / nx, j * Z.h / ny, (i + 1) * Z.w / nx, (j + 1) * Z.h / ny, t4) > 0) { lin2lab(t4[0], t4[1], t4[2], l3, 0); Lm[j * nx + i] = l3[0]; } else Lm[j * nx + i] = -1;
      }
      var streu = function (i0, j0, s) {
        var su = 0, sq = 0, n = 0, v, a, b;
        for (b = j0; b < j0 + s; b++) for (a = i0; a < i0 + s; a++) { v = Lm[b * nx + a]; if (v >= 0) { su += v; sq += v * v; n++; } }
        if (n < 2) return 0;
        var mx = (i0 + s / 2) / nx - 0.5, my = (j0 + s / 2) / ny - 0.5;
        return Math.sqrt(Math.max(0, sq / n - su * su / n / n)) * (0.75 + 0.5 * Math.exp(-(mx * mx + my * my) / 0.18));
      };
      var eg = [], em = [];
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
        eg.push(streu(i * 8, j * 8, 8));
        for (b = 0; b < 2; b++) for (a = 0; a < 2; a++) em.push(streu(i * 8 + a * 4, j * 8 + b * 4, 4));
      }
      var so = eg.slice().sort(function (p, q) { return p - q; }), t1 = so[Math.floor(so.length * 0.34)];
      so = em.slice().sort(function (p, q) { return p - q; }); var t2 = so[Math.floor(so.length * 0.72)];
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
        if (eg[j * cols + i] <= t1) { ka((i + 0.5) * tw, (j + 0.5) * th, tw, th, 0, 0, c0); continue; }
        for (b = 0; b < 2; b++) for (a = 0; a < 2; a++) {
          if (em[(j * cols + i) * 4 + b * 2 + a] <= t2) { ka((i + 0.25 + a * 0.5) * tw, (j + 0.25 + b * 0.5) * th, tw / 2, th / 2, 0, 1, c0); continue; }
          for (var d = 0; d < 2; d++) for (var c = 0; c < 2; c++) ka((i + a * 0.5 + 0.125 + c * 0.25) * tw, (j + b * 0.5 + 0.125 + d * 0.25) * th, tw / 4, th / 4, 0, 2, c0);
        }
      }
      cols = rows = 0;
      break;
    case 'chaos':
      gitter(k, k);
      var cm = new Float32Array(GG);
      for (j = 0; j < G; j++) for (i = 0; i < G; i++) cm[j * G + i] = (Math.abs((i + 0.5) / G - 0.5) < 0.34 && Math.abs((j + 0.5) / G - 0.5) < 0.34) ? 1 : 0.4;
      c0 = kls(4 / 3, cm); c1 = kls(3 / 4, cm);
      var gr = Math.max(tw, th), sc = 1.22, ord = [], lage = [];
      for (i = 0; i < cols * rows; i++) { ord.push(i); lage.push(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, rnd() < klemm(pq, 0.25, 0.75) ? 0 : 1); }
      for (i = ord.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); a = ord[i]; ord[i] = ord[j]; ord[j] = a; }
      for (var vers = 0; vers < 10; vers++) {
        x.length = y.length = w.length = h.length = dr.length = art.length = kl.length = gi.length = gj.length = 0;
        for (a = 0; a < ord.length; a++) {
          i = ord[a] % cols; j = (ord[a] / cols) | 0; b = ord[a] * 4;
          var ks = gr * sc, la = lage[b + 3] === 0;
          ka((i + 0.5 + lage[b] * 0.16) * tw, (j + 0.5 + lage[b + 1] * 0.16) * th, la ? ks * 1.3333 : ks, la ? ks : ks * 1.3333, lage[b + 2] * 0.36, 0, la ? c0 : c1);
        }
        var pr = besitz({ n: x.length, x: x, y: y, w: w, h: h, dreh: dr, art: art, form: f }, P, cols * 5, rows * 5), lo = 0;
        for (i = 0; i < pr.length; i++) if (pr[i] < 0) lo++;
        if (!lo) break;
        sc *= 1.05;
      }
      cols = rows = 0;
      break;
  }
  var n = x.length;
  pitch = Math.sqrt(B * H / Math.max(1, f === 'kreis' || f === 'herz' || f === 'wabe' || f === 'raute' || f === 'dreieck' ? n * 0.97 : n));
  return { n: n, x: new Float32Array(x), y: new Float32Array(y), w: new Float32Array(w), h: new Float32Array(h), dreh: new Float32Array(dr),
    art: new Uint8Array(art), klasse: new Uint8Array(kl), gi: gi, gj: gj, klassen: klassen, cols: cols, rows: rows, rf: rf, pitch: pitch, form: f };
}

// Welche Kachel liegt an einem Punkt der Fläche oben (-1 = keine)
function besitz(K, P, tw, th) {
  var own = new Int32Array(tw * th), sx = tw / P.B, sy = th / P.H, t, xx, yy, pg = {}, rund = !RECHT[K.form], gr = K.form === 'puzzle' ? PZ : 1, hg = gr / 2;
  for (t = 0; t < own.length; t++) own[t] = -1;
  for (t = 0; t < K.n; t++) {
    var w = K.w[t], h = K.h[t], d = K.dreh[t], cx = K.x[t], cy = K.y[t], co = d ? Math.cos(d) : 1, si = d ? Math.sin(d) : 0;
    var ex = (Math.abs(co) * w + Math.abs(si) * h) / 2 * gr, ey = (Math.abs(si) * w + Math.abs(co) * h) / 2 * gr;
    var x0 = Math.max(0, Math.floor((cx - ex) * sx)), x1 = Math.min(tw - 1, Math.ceil((cx + ex) * sx)), y0 = Math.max(0, Math.floor((cy - ey) * sy)), y1 = Math.min(th - 1, Math.ceil((cy + ey) * sy));
    var p = null;
    if (rund) { p = pg[K.art[t]]; if (!p) p = pg[K.art[t]] = vieleck(K.form, K.art[t]); }
    for (yy = y0; yy <= y1; yy++) for (xx = x0; xx <= x1; xx++) {
      var mx = (xx + 0.5) / sx - cx, my = (yy + 0.5) / sy - cy, lx = (mx * co + my * si) / w, ly = (-mx * si + my * co) / h;
      if (lx < -hg || lx >= hg || ly < -hg || ly >= hg) continue;
      if (p && !drin(p, lx, ly)) continue;
      own[yy * tw + xx] = t;
    }
  }
  return own;
}

// Kacheln streichen, die ganz außerhalb der Außenform oder ganz im klaren Bereich liegen
function filtern(K, P, Z) {
  var kl = P.klar, n = K.n, behalte = [], t, i, j, pg = {}, rund = !RECHT[K.form] && K.form !== 'puzzle';
  if (Z.voll && !kl) return K;
  for (t = 0; t < n; t++) {
    var p = null, nIn = 0, nOp = 0, nKl = 0, d = K.dreh[t], co = Math.cos(d), si = Math.sin(d);
    if (rund) { p = pg[K.art[t]]; if (!p) p = pg[K.art[t]] = vieleck(K.form, K.art[t]); }
    for (j = 0; j < 5; j++) for (i = 0; i < 5; i++) {
      var lx = (i - 2) * 0.24, ly = (j - 2) * 0.24;
      if (p && !drin(p, lx, ly)) continue;
      var mx = K.x[t] + (lx * co * K.w[t] - ly * si * K.h[t]), my = K.y[t] + (lx * si * K.w[t] + ly * co * K.h[t]);
      if (mx < 0 || my < 0 || mx >= P.B || my >= P.H) continue;
      nIn++;
      var px = Math.min(Z.w - 1, (mx / P.B * Z.w) | 0), py = Math.min(Z.h - 1, (my / P.H * Z.h) | 0);
      if (Z.d[(py * Z.w + px) * 4 + 3] >= 128) nOp++;
      if (kl && kl.a[Math.min(kl.h - 1, (my / P.H * kl.h) | 0) * kl.w + Math.min(kl.w - 1, (mx / P.B * kl.w) | 0)] >= 128) nKl++;
    }
    if (nIn && nOp > 0 && nKl < nIn) behalte.push(t);
  }
  var m = behalte.length, R = { n: m, x: new Float32Array(m), y: new Float32Array(m), w: new Float32Array(m), h: new Float32Array(m), dreh: new Float32Array(m),
    art: new Uint8Array(m), klasse: new Uint8Array(m), gi: [], gj: [], klassen: K.klassen, cols: K.cols, rows: K.rows, rf: K.rf, pitch: K.pitch, form: K.form };
  for (i = 0; i < m; i++) {
    t = behalte[i]; R.x[i] = K.x[t]; R.y[i] = K.y[t]; R.w[i] = K.w[t]; R.h[i] = K.h[t]; R.dreh[i] = K.dreh[t]; R.art[i] = K.art[t]; R.klasse[i] = K.klasse[t]; R.gi.push(K.gi[t]); R.gj.push(K.gj[t]);
  }
  return R;
}
function nasenVerteilen(K, rnd) {
  var cols = K.cols, rows = K.rows, da = new Int32Array(cols * rows), t, i, j;
  for (t = 0; t < da.length; t++) da[t] = -1;
  for (t = 0; t < K.n; t++) da[K.gj[t] * cols + K.gi[t]] = t;
  var re = new Uint8Array(cols * rows), un = new Uint8Array(cols * rows);
  for (t = 0; t < re.length; t++) { re[t] = rnd() < 0.5 ? 1 : 2; un[t] = rnd() < 0.5 ? 1 : 2; }
  for (t = 0; t < K.n; t++) {
    i = K.gi[t]; j = K.gj[t];
    var a = 0, q = j * cols + i;
    if (j > 0 && da[q - cols] >= 0) a |= (3 - un[q - cols]);
    if (i < cols - 1 && da[q + 1] >= 0) a |= re[q] << 2;
    if (j < rows - 1 && da[q + cols] >= 0) a |= un[q] << 4;
    if (i > 0 && da[q - 1] >= 0) a |= (3 - re[q - 1]) << 6;
    K.art[t] = a;
  }
}

// ---------- Kacheln beschreiben ----------
var Z4 = new Float64Array(4), L3 = new Float32Array(3), ZG = new Float64Array((G + 1) * (G + 1) * 4);
function zielZellen(Z, P, K, t, out, o) {
  var dw = K.w[t] * K.rf, dh = K.h[t] * K.rf, d = K.dreh[t], co = d ? Math.cos(d) : 1, si = d ? Math.sin(d) : 0;
  var fx = Z.w / P.B, fy = Z.h / P.H, hx = Math.min(Z.w / 2, dw / G / 2 * fx), hy = Math.min(Z.h / 2, dh / G / 2 * fy);
  var ok = 0, s0 = 0, s1 = 0, s2 = 0, i, j, c;
  if (!d && K.x[t] - dw / 2 >= 0 && K.y[t] - dh / 2 >= 0 && K.x[t] + dw / 2 <= P.B && K.y[t] + dh / 2 <= P.H) {
    // ganz in der Fläche und nicht gedreht: Integralwerte auf einem Gitter, Zellen als Differenzen
    var G1 = G + 1, xa = (K.x[t] - dw / 2) * fx, ya = (K.y[t] - dh / 2) * fy, o0, o1, m;
    for (j = 0; j <= G; j++) for (i = 0; i <= G; i++) { isum(Z, xa + i * 2 * hx, ya + j * 2 * hy, 0); c = (j * G1 + i) * 4; ZG[c] = IS[0]; ZG[c + 1] = IS[1]; ZG[c + 2] = IS[2]; ZG[c + 3] = IS[3]; }
    for (j = 0; j < G; j++) for (i = 0; i < G; i++) {
      o0 = (j * G1 + i) * 4; o1 = o0 + G1 * 4; c = j * G + i;
      m = ZG[o1 + 7] - ZG[o1 + 3] - ZG[o0 + 7] + ZG[o0 + 3];
      if (m > 0.08 * hx * hy) {
        lin2lab((ZG[o1 + 4] - ZG[o1] - ZG[o0 + 4] + ZG[o0]) / m, (ZG[o1 + 5] - ZG[o1 + 1] - ZG[o0 + 5] + ZG[o0 + 1]) / m, (ZG[o1 + 6] - ZG[o1 + 2] - ZG[o0 + 6] + ZG[o0 + 2]) / m, L3, 0);
        out[o + c] = L3[0]; out[o + GG + c] = L3[1]; out[o + 2 * GG + c] = L3[2]; s0 += L3[0]; s1 += L3[1]; s2 += L3[2]; ok++;
      } else out[o + c] = -9;
    }
  } else for (j = 0; j < G; j++) for (i = 0; i < G; i++) {
    var lx = ((i + 0.5) / G - 0.5) * dw, ly = ((j + 0.5) / G - 0.5) * dh;
    var px = klemm((K.x[t] + lx * co - ly * si) * fx, hx, Z.w - hx), py = klemm((K.y[t] + lx * si + ly * co) * fy, hy, Z.h - hy);
    c = j * G + i;
    if (zielMittel(Z, px - hx, py - hy, px + hx, py + hy, Z4) > 0.02) {
      lin2lab(Z4[0], Z4[1], Z4[2], L3, 0);
      out[o + c] = L3[0]; out[o + GG + c] = L3[1]; out[o + 2 * GG + c] = L3[2]; s0 += L3[0]; s1 += L3[1]; s2 += L3[2]; ok++;
    } else out[o + c] = -9;
  }
  if (ok < GG) {
    if (ok) { s0 /= ok; s1 /= ok; s2 /= ok; } else s0 = 0.5;
    for (c = 0; c < GG; c++) if (out[o + c] === -9) { out[o + c] = s0; out[o + GG + c] = s1; out[o + 2 * GG + c] = s2; }
  }
  return ok;
}
function quant(sorted, q) { return sorted.length ? sorted[klemm(Math.round(q * (sorted.length - 1)), 0, sorted.length - 1)] : 0.5; }
// Sanfte Anpassung der Helligkeit des Hauptbilds an das, was die Fotos hergeben. Greift nur, wenn die Fotos den
// Umfang nicht abdecken (z. B. nur helle Fotos für ein dunkles Bild); km = so weit dürfen Fotos abgedunkelt werden.
function kurveBauen(zielL, fotoL, s, km) {
  var ku = new Float32Array(65), k;
  zielL.sort(); fotoL.sort();
  var tLo = quant(zielL, 0.03), tHi = quant(zielL, 0.97), fLo = quant(fotoL, 0.08) * km - 0.06, fHi = quant(fotoL, 0.92) + 0.11;
  var mid = (Math.max(tLo, fLo) + Math.min(tHi, fHi)) / 2;
  if (!(mid > tLo + 0.02 && mid < tHi - 0.02)) mid = (tLo + tHi) / 2;
  var dLo = Math.min(Math.max(0, fLo - tLo) * s, 0.5 * (mid - tLo), 0.07), dHi = Math.min(Math.max(0, tHi - fHi) * s, 0.5 * (tHi - mid), 0.07);
  for (k = 0; k <= 64; k++) {
    var L = k / 64, u;
    if (L < mid) { u = klemm((mid - L) / Math.max(1e-3, mid - tLo), 0, 1); ku[k] = L + dLo * u * u * (3 - 2 * u); }
    else { u = klemm((L - mid) / Math.max(1e-3, tHi - mid), 0, 1); ku[k] = L - dHi * u * u * (3 - 2 * u); }
  }
  return ku;
}
function kurve(ku, L) { var f = klemm(L, 0, 1) * 64, k = Math.min(63, f | 0); return ku[k] + (ku[k + 1] - ku[k]) * (f - k); }

function abfragen(P, Z, K, F, Wk) {
  var n = K.n, zl = new Float32Array(n * GG * 3), t, c, i, k;
  var zielL = new Float32Array(n);
  for (t = 0; t < n; t++) {
    zielZellen(Z, P, K, t, zl, t * GG * 3);
    var w = K.klassen[K.klasse[t]].gew, s = 0;
    for (c = 0; c < GG; c++) s += w[c] * zl[t * GG * 3 + c];
    zielL[t] = s;
  }
  var fl = [];
  for (i = 0; i < F.n; i++) { var g = Math.max(1, Math.round(F.gew[i] * 2)); while (g--) fl.push(F.L[i]); }
  var ku = kurveBauen(Float32Array.from(zielL), Float32Array.from(fl), P.anpassen, P.km);
  var q = new Float32Array(n * D), wi = new Float32Array(n), gu = new Float32Array(n), en = new Float32Array(n), fmax = 0;
  for (t = 0; t < n; t++) {
    var o = t * GG * 3, e = 0;
    for (c = 0; c < GG; c++) zl[o + c] = kurve(ku, zl[o + c]);
    beschreibe(zl, o, K.klassen[K.klasse[t]], P.m, q, t * D);
    for (k = 0; k < ND; k++) if (DCH[k] === 0) e += q[t * D + 3 + k] * q[t * D + 3 + k];
    en[t] = Math.sqrt(e);
    if (K.w[t] * K.h[t] > fmax) fmax = K.w[t] * K.h[t];
  }
  var so = Float32Array.from(en).sort(), e90 = quant(so, 0.9) || 1e-6, folge = new Int32Array(n), wk = new Float32Array(n), hk = new Float32Array(n), at = new Float32Array(n), a, b;
  for (t = 0; t < n; t++) {
    var dx = K.x[t] / P.B - 0.5, dy = K.y[t] / P.H - 0.5, ce = Math.exp(-(dx * dx + dy * dy) / 0.18), sw = 0, mw = 0, sh = 0;
    for (b = -1; b <= 1; b++) for (a = -1; a <= 1; a++) {
      var u = (K.x[t] + a * 0.3 * K.w[t]) / P.B, v = (K.y[t] + b * 0.3 * K.h[t]) / P.H, wv = karteBei(Wk.a, Wk.w, Wk.h, u, v);
      sw += wv; if (wv > mw) mw = wv; sh += karteBei(Wk.haut, Wk.w, Wk.h, u, v);
    }
    wk[t] = 0.5 * sw / 9 + 0.5 * mw; hk[t] = sh / 9; at[t] = 1 + P.wa * wk[t] + P.wah * hk[t];
    wi[t] = P.w1 * wk[t] + P.w2 * Math.min(1, en[t] / e90) + P.w3 * ce;
    gu[t] = 0.6 * ce + 0.4 * K.w[t] * K.h[t] / fmax;
    folge[t] = t;
  }
  Array.prototype.sort.call(folge, function (a, b) { return wi[b] - wi[a] || a - b; });
  return { q: q, wichtig: wi, gunst: gu, kurve: ku, folge: folge, wk: wk, hk: hk, at: at };
}

// ---------- Fotos ----------
function fotosOrdnen(au) {
  var me = au.merkmale || [], gw = au.gewicht, li = [], i;
  for (i = 0; i < me.length; i++) if (me[i] && me[i].lab && (!gw || gw[i] > 0)) li.push(i);
  li.sort(function (a, b) { return me[a].mittel[0] - me[b].mittel[0] || a - b; });
  var n = li.length, F = { n: n, nr: new Int32Array(li), gew: new Float32Array(n), L: new Float32Array(n), mL: new Float32Array(n), e: new Float32Array(n), platz: new Int32Array(me.length), sg: 0, quer: 0.5, gmax: 1 };
  var q = 0;
  for (i = 0; i < me.length; i++) F.platz[i] = -1;
  for (i = 0; i < n; i++) {
    var a = me[li[i]].ar;
    F.gew[i] = gw ? Math.min(10, gw[li[i]]) : 1; F.L[i] = me[li[i]].mittel[0]; F.platz[li[i]] = i; F.sg += F.gew[i];
    q += F.gew[i] * (a > 1.1 ? 1 : a < 0.9 ? 0 : 0.5);
    if (F.gew[i] > F.gmax) F.gmax = F.gew[i];
  }
  if (n) F.quer = q / F.sg;
  return F;
}
function ausschnitte(par, kar, nmax, sx, sy, out, SA, SO) {
  var bw, bh, n = 0, a, b;
  if (par > kar) { bw = kar / par; bh = 1; } else { bw = 1; bh = par / kar; }
  function dazu(z, fx, fy) {
    if (n >= nmax) return;
    var cw = bw / z, ch = bh / z, x = (1 - cw) * fx, y = (1 - ch) * fy, k;
    for (k = 0; k < n; k++) if (Math.abs(out[k * 5] - x) < 0.03 && Math.abs(out[k * 5 + 1] - y) < 0.03 && Math.abs(out[k * 5 + 2] - cw) < 0.03) return;
    var mx = x + cw / 2 - sx, my = y + ch / 2 - sy;
    out[n * 5] = x; out[n * 5 + 1] = y; out[n * 5 + 2] = cw; out[n * 5 + 3] = ch;
    out[n * 5 + 4] = SA * (1 - cw * ch) + SO * (mx * mx + my * my);
    n++;
  }
  function mitte(z) {
    var cw = bw / z, ch = bh / z;
    dazu(z, cw < 0.999 ? klemm((sx - cw / 2) / (1 - cw), 0, 1) : 0.5, ch < 0.999 ? klemm((sy - ch / 2) / (1 - ch), 0, 1) : 0.5);
  }
  mitte(1); mitte(1.3); dazu(1, 0, 0); dazu(1, 1, 1); mitte(1.6);
  dazu(1.6, 0, 0); dazu(1.6, 1, 0); dazu(1.6, 0, 1); dazu(1.6, 1, 1); dazu(1, 0.5, 0.5);
  for (b = 0; b < 3; b++) for (a = 0; a < 3; a++) dazu(1.3, a / 2, b / 2);
  for (b = 0; b < 3; b++) for (a = 0; a < 3; a++) dazu(1.6, a / 2, b / 2);
  dazu(1, 0.25, 0.25); dazu(1, 0.75, 0.75);
  for (b = 0; b < 3; b++) for (a = 0; a < 3; a++) dazu(1.15, a / 2, b / 2);
  for (b = 0; b < 3; b++) for (a = 0; a < 3; a++) dazu(1.45, a / 2, b / 2);
  for (b = 0; b < 4; b++) for (a = 0; a < 4; a++) dazu(1.6, a / 3, b / 3);
  if (nmax > 46) {
    for (b = 0; b < 5; b++) for (a = 0; a < 5; a++) dazu(1.3, a / 4, b / 4);
    for (b = 0; b < 5; b++) for (a = 0; a < 5; a++) dazu(1.45, a / 4, b / 4);
    for (b = 0; b < 6; b++) for (a = 0; a < 6; a++) dazu(1.6, a / 5, b / 5);
    for (b = 0; b < 3; b++) for (a = 0; a < 3; a++) dazu(1.08, a / 2, b / 2);
  }
  return n;
}
function fotoZellen(I, tw, th, x, y, w, h, Gi, out) {
  var W3 = (tw + 1) * 3, G1 = G + 1, i, j, c;
  for (j = 0; j <= G; j++) {
    var yy = klemm((y + h * j / G) * th, 0, th), yi = Math.min(th - 1, yy | 0), fy = yy - yi;
    for (i = 0; i <= G; i++) {
      var xx = klemm((x + w * i / G) * tw, 0, tw), xi = Math.min(tw - 1, xx | 0), fx = xx - xi, p = yi * W3 + xi * 3, q = p + W3, o = (j * G1 + i) * 3;
      var a = (1 - fx) * (1 - fy), b = fx * (1 - fy), cc = (1 - fx) * fy, d = fx * fy;
      Gi[o] = I[p] * a + I[p + 3] * b + I[q] * cc + I[q + 3] * d;
      Gi[o + 1] = I[p + 1] * a + I[p + 4] * b + I[q + 1] * cc + I[q + 4] * d;
      Gi[o + 2] = I[p + 2] * a + I[p + 5] * b + I[q + 2] * cc + I[q + 5] * d;
    }
  }
  var f = 1 / ((w * tw / G) * (h * th / G) * SK);
  for (j = 0; j < G; j++) for (i = 0; i < G; i++) {
    var o0 = (j * G1 + i) * 3, o1 = o0 + G1 * 3;
    c = j * G + i;
    out[c] = (Gi[o1 + 3] - Gi[o1] - Gi[o0 + 3] + Gi[o0]) * f;
    out[GG + c] = (Gi[o1 + 4] - Gi[o1 + 1] - Gi[o0 + 4] + Gi[o0 + 1]) * f;
    out[2 * GG + c] = (Gi[o1 + 5] - Gi[o1 + 2] - Gi[o0 + 5] + Gi[o0 + 2]) * f;
  }
}
function kandidaten(P, K, F, merk) {
  var nk = K.klassen.length, Na = F.n, sets = [], c, p, v, k, i, x, y;
  var nv = klemm(Math.floor(P.kand / (Na * nk)), 2, P.nvmax) | 0;
  var aus = new Float32Array(160 * 5), zel = new Float32Array(GG * 3), I = new Float64Array((KB + 1) * (KB + 1) * 3), Gi = new Float64Array((G + 1) * (G + 1) * 3);
  for (c = 0; c < nk; c++) sets.push({ n: 0, cand: new Float32Array(Na * nv * D), pre: new Float32Array(Na * nv * D1), sx: new Float32Array(Na * nv), sy: new Float32Array(Na * nv),
    sw: new Float32Array(Na * nv), sh: new Float32Array(Na * nv), strafe: new Float32Array(Na * nv), von: new Int32Array(Na + 1), kmin: new Float32Array(Na * 3), kmax: new Float32Array(Na * 3), hw: 0 });
  for (p = 0; p < Na; p++) {
    var m = merk[F.nr[p]], tw = m.w, th = m.h, W3 = (tw + 1) * 3, lab = m.lab;
    for (i = 0; i < W3; i++) I[i] = 0;
    for (y = 0; y < th; y++) {
      var r0 = 0, r1 = 0, r2 = 0, q = (y + 1) * W3;
      I[q] = I[q + 1] = I[q + 2] = 0;
      for (x = 0; x < tw; x++) {
        i = (y * tw + x) * 3; r0 += lab[i]; r1 += lab[i + 1]; r2 += lab[i + 2]; q += 3;
        I[q] = I[q - W3] + r0; I[q + 1] = I[q - W3 + 1] + r1; I[q + 2] = I[q - W3 + 2] + r2;
      }
    }
    for (c = 0; c < nk; c++) {
      var S = sets[c], kl = K.klassen[c], cnt = ausschnitte(m.ar, kl.ar, nv, m.schwer[0], m.schwer[1], aus, P.sa, P.so);
      S.von[p] = S.n;
      for (k = 0; k < 3; k++) { S.kmin[p * 3 + k] = Infinity; S.kmax[p * 3 + k] = -Infinity; }
      for (v = 0; v < cnt; v++) {
        fotoZellen(I, tw, th, aus[v * 5], aus[v * 5 + 1], aus[v * 5 + 2], aus[v * 5 + 3], Gi, zel);
        var o = S.n * D;
        beschreibe(zel, 0, kl, P.m, S.cand, o);
        for (k = 0; k < D1; k++) S.pre[S.n * D1 + k] = S.cand[o + k];
        for (k = 0; k < 3; k++) { if (S.cand[o + k] < S.kmin[p * 3 + k]) S.kmin[p * 3 + k] = S.cand[o + k]; if (S.cand[o + k] > S.kmax[p * 3 + k]) S.kmax[p * 3 + k] = S.cand[o + k]; }
        S.sx[S.n] = aus[v * 5]; S.sy[S.n] = aus[v * 5 + 1]; S.sw[S.n] = aus[v * 5 + 2]; S.sh[S.n] = aus[v * 5 + 3]; S.strafe[S.n] = aus[v * 5 + 4]; S.n++;
      }
      S.hw = Math.max(S.hw, F.mL[p] - S.kmin[p * 3], S.kmax[p * 3] - F.mL[p]);
    }
  }
  for (c = 0; c < nk; c++) sets[c].von[Na] = sets[c].n;
  return sets;
}

// ---------- Suche: je Kachel die besten Fotos ----------
// Ein Foto, das heller ist als die Kachel, darf abgedunkelt werden (Faktor kp auf alle Oklab-Werte, im Bild ein
// schwarzer Schleier). Das kostet wenig und macht aus jedem Foto ein mögliches dunkles Foto.
function suche(P, K, Q, C, F, bis, fort) {
  var n = K.n, Na = F.n, M1 = Math.min(Na, P.m1), Mx = Math.min(Na, P.mx), q = Q.q, sp = P.spiegeln, mL = F.mL, KM = P.km, LK = P.lk;
  var lF = new Int32Array(n * Mx), lC = new Int32Array(n * Mx), lD = new Float32Array(n * Mx), lK = new Float32Array(n * Mx), lN = new Uint16Array(n);
  var tD = new Float64Array(M1), tP = new Int32Array(M1), eD = new Float64Array(M1), eC = new Int32Array(M1), eK = new Float32Array(M1), ix = new Int32Array(M1);
  var qm = new Float32Array(D), ii, t, k, p, v, a, b, s, e, df, kp, c0, x, schnell = false, NV1 = P.nv1, t0 = jetzt(), stufe = 0;
  for (ii = 0; ii < n; ii++) {
    if ((ii & 63) === 0) {
      // nach den ersten Kacheln hochrechnen und den Aufwand so wählen, dass die Suche in ihrer Zeit bleibt
      var jz = jetzt();
      if (ii === 64) t0 = jz;                    // die ersten Kacheln nicht mitzählen (Anlauf)
      else if (ii === 192 || (ii & 1023) === 0 && ii) {
        var rest = (jz - t0) / (ii - 64) * (n - ii), frei = bis - jz;
        while (rest > frei && stufe < 3) { stufe++; rest *= 0.6; M1 = Math.max(20, Math.round(M1 * 0.8)); NV1 = Math.max(3, Math.round(NV1 * 0.7)); }
      }
      if (!schnell && jz > bis) schnell = true;
      if ((ii & 255) === 0) fort(0.2 + 0.4 * ii / n);
    }
    t = Q.folge[ii];
    var S = C[K.klasse[t]], pre = S.pre, von = S.von, kmin = S.kmin, kmax = S.kmax, hw = S.hw, o = t * D;
    for (k = 0; k < D; k++) qm[k] = q[o + k] * SGN[k];
    var q0 = q[o], q1 = q[o + 1], q2 = q[o + 2], q3 = q[o + 3], q4 = q[o + 4], q5 = q[o + 5], q6 = q[o + 6], q7 = q[o + 7], at = Q.at[t];
    var r3 = qm[3], r4 = qm[4], r5 = qm[5], r6 = qm[6], r7 = qm[7];
    var nt = 0, thr = Infinity, m1 = schnell ? Math.min(M1, 16) : M1;
    var lo = 0, hi = Na;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (mL[mid] < q0) lo = mid + 1; else hi = mid; }
    hi = lo; lo--;
    for (;;) {
      var bl = Infinity, bh = Infinity;
      if (lo >= 0) { x = q0 - mL[lo] - hw; bl = x > 0 ? x * x : 0; }
      if (hi < Na) { x = mL[hi] - hw - q0; bh = x > 0 ? (KM < 1 ? LK * x * x / ((q0 + x) * (q0 + x) + LK) : x * x) : 0; }
      if (bl <= bh) { if (bl >= thr) break; p = lo--; } else { if (bh >= thr) break; p = hi++; }
      b = p * 3;
      if (kmax[b] <= q0 || KM >= 1) {
        df = q0 < kmin[b] ? kmin[b] - q0 : q0 > kmax[b] ? q0 - kmax[b] : 0; e = df * df;
        df = q1 < kmin[b + 1] ? kmin[b + 1] - q1 : q1 > kmax[b + 1] ? q1 - kmax[b + 1] : 0; e += df * df;
        df = q2 < kmin[b + 2] ? kmin[b + 2] - q2 : q2 > kmax[b + 2] ? q2 - kmax[b + 2] : 0; e += df * df;
        if (e >= thr) continue;
      } else if (kmin[b] > q0) {
        x = kmin[b] - q0;
        if (LK * x * x / (kmin[b] * kmin[b] + LK) >= thr) continue;
      }
      var best = thr, v1 = Math.min(von[p + 1], von[p] + (schnell ? 2 : NV1));
      for (v = von[p]; v < v1; v++) {
        b = v * D1; c0 = pre[b];
        if (c0 > q0 && KM < 1) { kp = (c0 * q0 + LK) / (c0 * c0 + LK); if (kp < KM) kp = KM; e = LK * (1 - kp) * (1 - kp); } else { kp = 1; e = 0; }
        df = kp * c0 - q0; e += df * df; df = kp * pre[b + 1] - q1; e += df * df; df = kp * pre[b + 2] - q2; e += df * df;
        if (e >= best) continue;
        var a3 = kp * pre[b + 3], a4 = kp * pre[b + 4], a5 = kp * pre[b + 5], a6 = kp * pre[b + 6], a7 = kp * pre[b + 7];
        s = e + at * ((a3 - q3) * (a3 - q3) + (a4 - q4) * (a4 - q4) + (a5 - q5) * (a5 - q5) + (a6 - q6) * (a6 - q6) + (a7 - q7) * (a7 - q7));
        if (s < best) best = s;
        if (sp) {
          s = e + at * ((a3 - r3) * (a3 - r3) + (a4 - r4) * (a4 - r4) + (a5 - r5) * (a5 - r5) + (a6 - r6) * (a6 - r6) + (a7 - r7) * (a7 - r7));
          if (s < best) best = s;
        }
      }
      if (best < thr) {
        a = nt < m1 ? nt++ : m1 - 1;
        while (a > 0 && tD[a - 1] > best) { tD[a] = tD[a - 1]; tP[a] = tP[a - 1]; a--; }
        tD[a] = best; tP[a] = p;
        if (nt === m1) thr = tD[m1 - 1];
      }
    }
    var cand = S.cand, st = S.strafe;
    for (a = 0; a < nt; a++) {
      p = tP[a];
      var bd = Infinity, bc = -1, bk = 1, v2 = schnell ? Math.min(von[p + 1], von[p] + 2) : stufe > 1 ? Math.min(von[p + 1], von[p] + 2 * NV1) : von[p + 1];
      for (v = von[p]; v < v2; v++) {
        b = v * D; c0 = cand[b];
        if (c0 > q0 && KM < 1) { kp = (c0 * q0 + LK) / (c0 * c0 + LK); if (kp < KM) kp = KM; e = st[v] + LK * (1 - kp) * (1 - kp); } else { kp = 1; e = st[v]; }
        df = kp * c0 - q0; e += df * df; df = kp * cand[b + 1] - q1; e += df * df; df = kp * cand[b + 2] - q2; e += df * df;
        if (e >= bd) continue;
        s = e;
        for (k = 3; k < D; k++) { df = kp * cand[b + k] - q[o + k]; s += at * df * df; if (s >= bd) break; }
        if (s < bd) { bd = s; bc = v * 2; bk = kp; }
        if (sp) {
          s = e;
          for (k = 3; k < D; k++) { df = kp * cand[b + k] - qm[k]; s += at * df * df; if (s >= bd) break; }
          if (s < bd) { bd = s; bc = v * 2 + 1; bk = kp; }
        }
      }
      eD[a] = bd; eC[a] = bc; eK[a] = bk; ix[a] = a;
    }
    for (a = 1; a < nt; a++) { v = ix[a]; b = a; while (b > 0 && eD[ix[b - 1]] > eD[v]) { ix[b] = ix[b - 1]; b--; } ix[b] = v; }
    var cnt = Math.min(nt, Mx);
    lN[t] = cnt;
    var wt = 1 + P.wg * (Q.wichtig[t] - 0.5);
    for (a = 0; a < cnt; a++) { v = ix[a]; lF[t * Mx + a] = tP[v]; lC[t * Mx + a] = eC[v]; lD[t * Mx + a] = eD[v] * wt; lK[t * Mx + a] = eK[v]; }
  }
  return { mx: Mx, lF: lF, lC: lC, lD: lD, lK: lK, lN: lN, stufe: stufe };
}

function kachelBei(K, X, Y) {
  var t, bt = -1, bd = Infinity;
  for (t = K.n - 1; t >= 0; t--) {
    var d = K.dreh[t], co = Math.cos(d), si = Math.sin(d), mx = X - K.x[t], my = Y - K.y[t];
    var lx = (mx * co + my * si) / K.w[t], ly = (-mx * si + my * co) / K.h[t], e = lx * lx + ly * ly;
    if (Math.abs(lx) <= 0.5 && Math.abs(ly) <= 0.5 && (K.form === 'chaos' || e < 0.1)) return t;
    if (e < bd) { bd = e; bt = t; }
  }
  return bt;
}

// ---------- Zuordnung: gierig nach Wichtigkeit, dann Ersetzen und Tauschen ----------
function zuordnen(P, K, Q, C, Li, F, rnd, bis, fort) {
  var n = K.n, Na = F.n, Mx = Li.mx, lF = Li.lF, lC = Li.lC, lD = Li.lD, lK = Li.lK, lN = Li.lN, q = Q.q, sp = P.spiegeln, KM = P.km, LK = P.lk;
  var wF = new Int32Array(n), wC = new Int32Array(n), wD = new Float32Array(n), wK = new Float32Array(n), fix = new Uint8Array(n), nutz = new Int32Array(Na), orte = [];
  var tx = new Float32Array(n), ty = new Float32Array(n), t, p, i, j, a, d, v;
  for (t = 0; t < n; t++) { wF[t] = -1; tx[t] = K.x[t] / K.pitch; ty[t] = K.y[t] / K.pitch; }
  for (p = 0; p < Na; p++) orte.push([]);
  // bei gemischten Kachelgrößen zählt der Abstand im Verhältnis zur Größe der beiden Kacheln
  var gs = null;
  if (K.form === 'detail') { gs = new Float32Array(n); for (t = 0; t < n; t++) gs[t] = Math.sqrt(K.w[t] * K.h[t]) / K.pitch; }
  // weicher Mindestabstand (wird bei wenigen Fotos kleiner) und harter Abstand: nie direkt nebeneinander, auch nicht über Eck
  var dW = Math.min(P.abstand, Math.max(1.5, 0.55 * Math.sqrt(Na))), dH = Math.min(Na >= 6 ? 1.5 : Na >= 2 ? 1.1 : 0, dW);
  var dW2 = dW * dW, LU = P.lu, LP = P.lp, HART = 1, LF = P.lf, ALLE = 0, EPS = 1e-7;
  var e = F.e, gew = F.gew, gunst = Q.gunst, BON = LF * (F.gmax - 1), verbot = null, gC = 0, gD = 0, gK = 1;
  var soll = new Int32Array(Na);   // so oft soll ein Foto mindestens vorkommen (jedes einmal, Lieblingsfotos öfter)
  function uk(p, u) { return LU * u * u / e[p] + (u < soll[p] ? ALLE * (soll[p] - u) : 0); }
  function nah(p, t, aus) {
    var o = orte[p], s = 0, i, u, dx, dy, d2;
    for (i = 0; i < o.length; i++) {
      u = o[i];
      if (u === t || u === aus) continue;
      dx = tx[u] - tx[t]; dy = ty[u] - ty[t]; d2 = dx * dx + dy * dy;
      if (gs) d2 *= 4 / ((gs[u] + gs[t]) * (gs[u] + gs[t]));
      if (d2 < dW2) { d2 = Math.sqrt(d2); if (d2 < dH) s += HART; else s += LP * (dW - d2) / (dW - dH); }
    }
    return s;
  }
  function setze(t, p, c, d, kp) { wF[t] = p; wC[t] = c; wD[t] = d; wK[t] = kp; nutz[p]++; orte[p].push(t); }
  function loese(t) { var p = wF[t], o = orte[p], i = o.indexOf(t); o[i] = o[o.length - 1]; o.pop(); nutz[p]--; wF[t] = -1; }
  function verboten(t, p) { return verbot !== null && verbot[t] !== undefined && verbot[t].indexOf(p) >= 0; }
  function genau(t, p, grenze) {
    var S = C[K.klasse[t]], cand = S.cand, st = S.strafe, o = t * D, bd = grenze / (1 + P.wg * (Q.wichtig[t] - 0.5)), bc = -1, bk = 1, q0 = q[o], at = Q.at[t], v, k, s, df, b, c0, kp, e;
    for (v = S.von[p]; v < S.von[p + 1]; v++) {
      b = v * D; c0 = cand[b];
      if (c0 > q0 && KM < 1) { kp = (c0 * q0 + LK) / (c0 * c0 + LK); if (kp < KM) kp = KM; e = st[v] + LK * (1 - kp) * (1 - kp); } else { kp = 1; e = st[v]; }
      for (k = 0; k < 3; k++) { df = kp * cand[b + k] - q[o + k]; e += df * df; }
      if (e >= bd) continue;
      s = e;
      for (k = 3; k < D; k++) { df = kp * cand[b + k] - q[o + k]; s += at * df * df; if (s >= bd) break; }
      if (s < bd) { bd = s; bc = v * 2; bk = kp; }
      if (sp) {
        s = e;
        for (k = 3; k < D; k++) { df = kp * cand[b + k] - q[o + k] * SGN[k]; s += at * df * df; if (s >= bd) break; }
        if (s < bd) { bd = s; bc = v * 2 + 1; bk = kp; }
      }
    }
    if (bc < 0) return false;
    gC = bc; gD = bd * (1 + P.wg * (Q.wichtig[t] - 0.5)); gK = bk; return true;
  }
  function grob(S, p, t) {
    var b = S.von[p] * D1, o = t * D, c0 = S.pre[b], q0 = q[o], kp = 1, s = 0, k, df;
    if (c0 > q0 && KM < 1) { kp = (c0 * q0 + LK) / (c0 * c0 + LK); if (kp < KM) kp = KM; s = LK * (1 - kp) * (1 - kp); }
    for (k = 0; k < 3; k++) { df = kp * S.pre[b + k] - q[o + k]; s += df * df; }
    for (k = 3; k < D1; k++) { df = kp * S.pre[b + k] - q[o + k]; s += Q.at[t] * df * df; }
    return s * (1 + P.wg * (Q.wichtig[t] - 0.5));
  }
  function notwahl(t) {
    var S = C[K.klasse[t]], best = Infinity, bp = -1, p, s;
    for (p = 0; p < Na; p++) {
      if (verboten(t, p)) continue;
      s = uk(p, nutz[p] + 1) - uk(p, nutz[p]) + grob(S, p, t);
      if (s >= best) continue;
      s += nah(p, t, -1);
      if (s < best) { best = s; bp = p; }
    }
    return bp;
  }
  // beste Wahl aus der Liste der Kachel; p0 = jetziges Foto (wird übersprungen), grenze = zu unterbieten
  var bj = -1;
  function ausListe(t, p0, grenze) {
    var best = grenze, base = t * Mx, cnt = lN[t], j, p, d, v;
    bj = -1;
    for (j = 0; j < cnt; j++) {
      p = lF[base + j];
      if (p === p0) continue;
      d = lD[base + j];
      if (d - BON >= best) break;
      if (verboten(t, p)) continue;
      v = d - LF * (gew[p] - 1) * gunst[t] + uk(p, nutz[p] + 1) - uk(p, nutz[p]);
      if (v >= best) continue;
      v += nah(p, t, -1);
      if (v < best) { best = v; bj = j; }
    }
    return best;
  }
  // feste und verbotene Fotos
  for (i = 0; i < P.nicht.length; i++) {
    t = kachelBei(K, P.nicht[i].x * P.B, P.nicht[i].y * P.H); p = P.nicht[i].foto < F.platz.length ? F.platz[P.nicht[i].foto] : -1;
    if (t >= 0 && p >= 0) { if (!verbot) verbot = {}; (verbot[t] = verbot[t] || []).push(p); }
  }
  for (i = 0; i < P.fest.length; i++) {
    t = kachelBei(K, P.fest[i].x * P.B, P.fest[i].y * P.H); p = P.fest[i].foto < F.platz.length ? F.platz[P.fest[i].foto] : -1;
    if (t >= 0 && p >= 0 && genau(t, p, Infinity)) { if (wF[t] >= 0) loese(t); setze(t, p, gC, gD, gK); fix[t] = 1; }
  }
  // gierig
  var base, best;
  for (i = 0; i < n; i++) {
    t = Q.folge[i];
    if (wF[t] >= 0) continue;
    base = t * Mx;
    best = ausListe(t, -1, Infinity);
    if (bj >= 0 && best < HART) setze(t, lF[base + bj], lC[base + bj], lD[base + bj], lK[base + bj]);
    else {
      p = notwahl(t);
      if (p < 0) p = bj >= 0 ? lF[base + bj] : 0;
      genau(t, p, Infinity); setze(t, p, gC, gD, gK);
    }
  }
  // jedes Foto mindestens einmal, Lieblingsfotos mindestens halb so oft, wie ihr Gewicht erwarten lässt
  var einmal = P.alle && n >= Na, lieb = 0;
  for (p = 0; p < Na; p++) { soll[p] = einmal ? 1 : 0; if (gew[p] > 1.5) { soll[p] = Math.max(soll[p], Math.round(0.5 * e[p])); lieb++; } }
  function alleEinmal() {
    var p, t, s, a, c, tb = new Int32Array(6), ts = new Float64Array(6);
    for (p = 0; p < Na; p++) while (nutz[p] < soll[p]) {
      var nb = 0;
      for (t = 0; t < n; t++) {
        c = wF[t];
        if (fix[t] || c === p || nutz[c] <= soll[c] || verboten(t, p)) continue;
        s = grob(C[K.klasse[t]], p, t) - wD[t] - LF * (gew[p] - 1) * gunst[t];
        if (nb === 6 && s >= ts[5]) continue;
        a = nb < 6 ? nb++ : 5;
        while (a > 0 && ts[a - 1] > s) { ts[a] = ts[a - 1]; tb[a] = tb[a - 1]; a--; }
        ts[a] = s; tb[a] = t;
      }
      var bd = Infinity, bt = -1, bc = 0, bg = 0, bq = 1;
      for (a = 0; a < nb; a++) {
        t = tb[a]; c = wF[t];
        if (!genau(t, p, Infinity)) continue;
        s = gD - wD[t] - LF * (gew[p] - 1) * gunst[t] + nah(p, t, -1) - nah(c, t, -1) + uk(c, nutz[c] - 1) - uk(c, nutz[c]);
        if (s < bd) { bd = s; bt = t; bc = gC; bg = gD; bq = gK; }
      }
      if (bt < 0) break;
      loese(bt); setze(bt, p, bc, bg, bq);
    }
  }
  if (einmal || lieb) { alleEinmal(); ALLE = P.la; BON += ALLE; }
  fort(0.7);
  // verbessern bis zum Ende der Zeit
  var perm = new Int32Array(n), ge = 1, runde = 0, ii, zuEnde = false;
  for (t = 0; t < n; t++) perm[t] = t;
  while (ge && !zuEnde) {
    ge = 0; runde++;
    for (i = n - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); a = perm[i]; perm[i] = perm[j]; perm[j] = a; }
    for (ii = 0; ii < n; ii++) {
      if ((ii & 15) === 0 && jetzt() > bis) { zuEnde = true; break; }
      t = perm[ii];
      if (fix[t]) continue;
      var p0 = wF[t], u0 = nutz[p0], eig = -LF * (gew[p0] - 1) * gunst[t], n0 = nah(p0, t, -1);
      var c0 = wD[t] + eig + uk(p0, u0) - uk(p0, u0 - 1) + n0;
      base = t * Mx;
      ausListe(t, p0, c0 - EPS);
      if (bj >= 0) { j = bj; loese(t); setze(t, lF[base + j], lC[base + j], lD[base + j], lK[base + j]); ge++; continue; }
      // tauschen mit einer Kachel, die ein besser passendes Foto trägt
      var bdl = -EPS, bt2 = -1, bjj = -1, bk2 = -1, cnt = lN[t], lim = Math.min(cnt, 8);
      for (j = 0; j < lim; j++) {
        p = lF[base + j]; d = lD[base + j];
        if (d >= wD[t]) break;
        if (p === p0 || verboten(t, p)) continue;
        var ar = orte[p], am = Math.min(ar.length, 6), a0 = ar.length > 6 ? Math.floor(rnd() * ar.length) : 0;
        for (a = 0; a < am; a++) {
          var t2 = ar[(a0 + a) % ar.length];
          if (fix[t2] || t2 === t || verboten(t2, p0)) continue;
          // Obergrenze für die Kosten von p0 auf t2, damit sich der Tausch lohnen kann
          var rest = wD[t] + wD[t2] - d + LF * (gew[p] - 1) * (gunst[t] - gunst[t2]) + LF * (gew[p0] - 1) * (gunst[t2] - gunst[t]) + n0 + nah(p, t2, -1) - nah(p, t, t2) + bdl;
          if (rest <= 0) continue;
          // p0 muss in der Liste von t2 stehen, sonst passt es dort ohnehin schlecht
          var k2 = -1, b2 = t2 * Mx;
          for (v = 0; v < lN[t2]; v++) if (lF[b2 + v] === p0) { k2 = v; break; }
          if (k2 < 0 || lD[b2 + k2] >= rest) continue;
          var dl = lD[b2 + k2] + nah(p0, t2, t) - rest + bdl;
          if (dl < bdl) { bdl = dl; bt2 = t2; bjj = j; bk2 = k2; }
        }
      }
      if (bt2 >= 0) {
        p = lF[base + bjj];
        a = bt2 * Mx + bk2;
        loese(t); loese(bt2); setze(t, p, lC[base + bjj], lD[base + bjj], lK[base + bjj]); setze(bt2, p0, lC[a], lD[a], lK[a]); ge++;
      }
    }
    fort(Math.min(0.89, 0.7 + 0.03 * runde));
  }
  if (einmal || lieb) alleEinmal();
  var mind = 99, su = 0, nahe = 0;
  for (p = 0; p < Na; p++) {
    var o = orte[p];
    for (i = 0; i < o.length; i++) {
      var dn = 99;
      for (j = 0; j < o.length; j++) if (j !== i) { d = Math.hypot(tx[o[i]] - tx[o[j]], ty[o[i]] - ty[o[j]]); if (gs) d *= 2 / (gs[o[i]] + gs[o[j]]); if (d < dn) dn = d; }
      if (dn < mind) mind = dn;
      if (dn < P.abstand - 0.01) nahe++;
    }
  }
  var zs = 0;
  for (t = 0; t < n; t++) { su += wD[t]; zs += wD[t] - LF * (gew[wF[t]] - 1) * gunst[t] + nah(wF[t], t, -1) / 2; }
  for (p = 0; p < Na; p++) zs += uk(p, nutz[p]);
  return { zielwert: zs / n, nahe: nahe / n, wF: wF, wC: wC, wD: wD, wK: wK, nutz: nutz, mind: mind, runden: runde, kosten: su / n, dW: dW };
}

// ---------- Ton-Bild ----------
// Rechenkerne des Ton-Bilds als eigene, kleine Funktionen (werden schneller übersetzt als eine große)
// Grundton je Punkt: Schleier, Faktor und Gamma der Kachel auf das Foto anwenden; Summen je Kachel
function tonKurve(np, own, Pf, kV, kG, kY, mS, lP, Sb, LI) {
  var i, t, c, q, pb, sb;
  for (i = 0; i < np; i++) {
    t = own[i];
    if (t < 0) continue;
    for (c = 0; c < 3; c++) {
      q = t * 3 + c; pb = Pf[i * 3 + c];
      sb = kV[q] + (1 - kV[q]) * kG[q] * (kY[q] === 1 ? pb : Math.pow(pb, kY[q]));
      mS[q] += sb;
      if (Sb !== null) Sb[i * 3 + c] = sb; else if (LI) lP[q] += linT(sb);
    }
  }
}
// Unterschied zwischen der Zeichnung des Hauptbilds und der des getönten Fotos, je Punkt
function tonUnterschied(np, own, gut, Tz, sT, Sb, mS, Dd) {
  var i, t, q, p;
  for (i = 0; i < np; i++) {
    t = own[i];
    if (t < 0 || !gut[i]) continue;
    q = t * 3; p = i * 3;
    Dd[p] = (Tz[p] - sT[q]) - (Sb[p] - mS[q]); Dd[p + 1] = (Tz[p + 1] - sT[q + 1]) - (Sb[p + 1] - mS[q + 1]); Dd[p + 2] = (Tz[p + 2] - sT[q + 2]) - (Sb[p + 2] - mS[q + 2]);
  }
}
// Glätten innerhalb der Kachel (erst waagerecht, dann senkrecht)
function tonGrob(tw, th, own, gut, Dd, Dt, Dl, r) {
  var x, y, i, j, k, t, s0, s1, s2, sn, k0, k1;
  for (y = 0; y < th; y++) for (x = 0; x < tw; x++) {
    i = y * tw + x; t = own[i];
    if (t < 0) continue;
    s0 = 0; s1 = 0; s2 = 0; sn = 0; k0 = x - r < 0 ? 0 : x - r; k1 = x + r > tw - 1 ? tw - 1 : x + r;
    for (k = k0; k <= k1; k++) { j = y * tw + k; if (own[j] === t && gut[j] === 1) { s0 += Dd[j * 3]; s1 += Dd[j * 3 + 1]; s2 += Dd[j * 3 + 2]; sn++; } }
    if (sn > 0) { Dt[i * 3] = s0 / sn; Dt[i * 3 + 1] = s1 / sn; Dt[i * 3 + 2] = s2 / sn; }
  }
  for (y = 0; y < th; y++) for (x = 0; x < tw; x++) {
    i = y * tw + x; t = own[i];
    if (t < 0) continue;
    s0 = 0; s1 = 0; s2 = 0; sn = 0; k0 = y - r < 0 ? 0 : y - r; k1 = y + r > th - 1 ? th - 1 : y + r;
    for (k = k0; k <= k1; k++) { j = k * tw + x; if (own[j] === t) { s0 += Dt[j * 3]; s1 += Dt[j * 3 + 1]; s2 += Dt[j * 3 + 2]; sn++; } }
    if (sn > 0) { Dl[i * 3] = s0 / sn; Dl[i * 3 + 1] = s1 / sn; Dl[i * 3 + 2] = s2 / sn; }
  }
}
// Endwert je Punkt und daraus Farbe und kleinste Deckkraft des Tons
// ver = Nachstellwert je Kachel (oder null); lS = Summen der Fernfarbe je Kachel sammeln statt den Ton zu schreiben (oder null)
function tonPunkte(np, tw, th, own, gut, Pf, Sb, Dd, Dl, WA, Ww, Wh, dg, du, d0, d1, n0, n1, TL, TN, AMAX, rgba, Fs, aus, ver, lS) {
  var i, t, c, p, pb, sb, a, am, ab, gr, a8, aa, cq, dl, dn, wl, db, f, k, sA = 0, nA = 0, v0 = 0, v1 = 0, v2 = 0, x = 0, y = 0;
  for (i = 0; i < np; i++, x++) {
    if (x === tw) { x = 0; y++; }
    t = own[i];
    if (t < 0) continue;
    p = i * 3; am = 0; ab = 0; dl = 0; dn = 0;
    if (gut[i] === 1 && du > 0) {
      wl = karteBei(WA, Ww, Wh, (x + 0.5) / tw, (y + 0.5) / th);
      if (dg !== null) { db = dg[t]; dl = 1 - Math.pow(1 - db, d0 + (d1 - d0) * wl); dn = 1 - Math.pow(1 - db, n0 + (n1 - n0) * wl); if (dn < dl) dn = dl; }
      else { f = wl * 64; k = f | 0; if (k > 64) k = 64; f -= k; dl = TL[k] + (TL[k + 1] - TL[k]) * f; dn = TN[k] + (TN[k + 1] - TN[k]) * f; }
    }
    for (c = 0; c < 3; c++) {
      pb = Pf[p + c]; sb = Sb[p + c];
      a = sb > pb ? (sb - pb) / (1 - pb > 1e-4 ? 1 - pb : 1e-4) : (pb - sb) / (pb > 1e-4 ? pb : 1e-4);
      if (a > ab) ab = a;
      if (dn > 0) sb += dn * Dl[p + c] + dl * (Dd[p + c] - Dl[p + c]);
      if (ver !== null) sb += ver[t * 3 + c];
      sb = sb < 0 ? 0 : sb > 1 ? 1 : sb;
      if (c === 0) v0 = sb; else if (c === 1) v1 = sb; else v2 = sb;
      a = sb > pb ? (sb - pb) / (1 - pb > 1e-4 ? 1 - pb : 1e-4) : (pb - sb) / (pb > 1e-4 ? pb : 1e-4);
      if (a > am) am = a;
    }
    // die Zeichnung allein darf das Foto nie ganz ersetzen (der Grundton einer sehr dunklen oder hellen Fläche schon eher)
    gr = ab > AMAX ? (ab < 0.97 || AMAX >= 1 ? ab : 0.97) : AMAX;
    if (am > gr) { f = gr / am; v0 = Pf[p] + (v0 - Pf[p]) * f; v1 = Pf[p + 1] + (v1 - Pf[p + 1]) * f; v2 = Pf[p + 2] + (v2 - Pf[p + 2]) * f; am = gr; }
    if (lS !== null) { lS[t * 3] += linT(v0); lS[t * 3 + 1] += linT(v1); lS[t * 3 + 2] += linT(v2); continue; }
    a8 = Math.ceil(am * 255 - 1e-4);
    if (a8 > 255) a8 = 255; else if (a8 < 0) a8 = 0;
    aa = a8 / 255;
    rgba[i * 4 + 3] = a8;
    for (c = 0; c < 3; c++) {
      sb = c === 0 ? v0 : c === 1 ? v1 : v2;
      cq = a8 ? Math.round((Pf[p + c] + (sb - Pf[p + c]) / aa) * 255) : 0;
      if (cq < 0) cq = 0; else if (cq > 255) cq = 255;
      rgba[i * 4 + c] = cq;
      Fs[p + c] = (1 - aa) * Pf[p + c] + aa * cq / 255;
    }
    sA += aa; nA++;
  }
  aus[0] = sA; aus[1] = nA;
}
// Hauptbild in Tonauflösung: To = wie es ist, Tz = an die Fotos angepasst (Helligkeitskurve); gut = hier liegt Bild
function tonZiel(Z, tw, th, ku, Tz, To, gut) {
  var x, y, i;
  var fx = Z.w / tw, fy = Z.h / th, t4 = new Float64Array(4), l3 = new Float32Array(3);
  for (y = 0; y < th; y++) for (x = 0; x < tw; x++) {
    i = y * tw + x;
    if ((fx >= 2 && fy >= 2 ? zielGanz(Z, Math.round(x * fx), Math.round(y * fy), Math.round((x + 1) * fx), Math.round((y + 1) * fy), t4) : zielMittel(Z, x * fx, y * fy, (x + 1) * fx, (y + 1) * fy, t4)) > 0.05) {
      gut[i] = 1;
      To[i * 3] = gam(t4[0]); To[i * 3 + 1] = gam(t4[1]); To[i * 3 + 2] = gam(t4[2]);
      lin2lab(t4[0], t4[1], t4[2], l3, 0);
      lab2srgb(kurve(ku, l3[0]), l3[1], l3[2], Tz, i * 3);
    }
  }
}
// Foto jeder Kachel in Tonauflösung
function tonFoto(P, K, A, merk, own, tw, th, Pf) {
  var n = K.n, B = P.B, H = P.H, rf = K.rf, x, y, i, t;
  var co = new Float32Array(n), si = new Float32Array(n);
  for (t = 0; t < n; t++) { co[t] = Math.cos(K.dreh[t]); si[t] = Math.sin(K.dreh[t]); }
  var pw = B / tw, ph = H / th;
  for (y = 0; y < th; y++) for (x = 0; x < tw; x++) {
    i = y * tw + x; t = own[i];
    if (t < 0) continue;
    var mx = (x + 0.5) * pw - K.x[t], my = (y + 0.5) * ph - K.y[t], dw = K.w[t] * rf, dh = K.h[t] * rf;
    var u = klemm((mx * co[t] + my * si[t]) / dw + 0.5, 0, 1), v = klemm((-mx * si[t] + my * co[t]) / dh + 0.5, 0, 1);
    if (A.sp[t]) u = 1 - u;
    var m = merk[A.foto[t]], mw = m.w, mh = m.h, lab = m.lab;
    var cxp = (A.sx[t] + u * A.sw[t]) * mw, cyp = (A.sy[t] + v * A.sh[t]) * mh, hx = 0.5 * pw / dw * A.sw[t] * mw, hy = 0.5 * ph / dh * A.sh[t] * mh;
    var x0 = klemm(Math.floor(cxp - hx + 0.25), 0, mw - 1), x1 = klemm(Math.ceil(cxp + hx - 0.25), x0 + 1, mw), y0 = klemm(Math.floor(cyp - hy + 0.25), 0, mh - 1), y1 = klemm(Math.ceil(cyp + hy - 0.25), y0 + 1, mh);
    var a0 = 0, a1 = 0, a2 = 0, xx, yy, pp;
    for (yy = y0; yy < y1; yy++) for (xx = x0; xx < x1; xx++) { pp = (yy * mw + xx) * 3; a0 += lab[pp]; a1 += lab[pp + 1]; a2 += lab[pp + 2]; }
    var f = 1 / ((x1 - x0) * (y1 - y0) * SK);
    lab2srgb(a0 * f, a1 * f, a2 * f, Pf, i * 3);
  }
}
// Lücken zwischen Kacheln: Ton der Nachbarn fortsetzen, damit er am Rand nicht ausläuft
function tonLuecken(rgba, own, tw, th) {
  var np = tw * th, i, x, y;
  var voll = new Uint8Array(np), durchgang, neu;
  for (i = 0; i < np; i++) voll[i] = own[i] >= 0 ? 1 : 0;
  for (durchgang = 0; durchgang < 2; durchgang++) {
    neu = [];
    for (y = 0; y < th; y++) for (x = 0; x < tw; x++) {
      i = y * tw + x;
      if (voll[i]) continue;
      var r = 0, g = 0, b = 0, al = 0, cn = 0, dx, dy;
      for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) {
        var xn = x + dx, yn = y + dy, j;
        if (xn < 0 || yn < 0 || xn >= tw || yn >= th) continue;
        j = yn * tw + xn;
        if (voll[j] !== 1) continue;
        al += rgba[j * 4 + 3]; r += rgba[j * 4] * rgba[j * 4 + 3]; g += rgba[j * 4 + 1] * rgba[j * 4 + 3]; b += rgba[j * 4 + 2] * rgba[j * 4 + 3]; cn++;
      }
      if (!cn) continue;
      if (al > 0) { rgba[i * 4] = r / al; rgba[i * 4 + 1] = g / al; rgba[i * 4 + 2] = b / al; }
      rgba[i * 4 + 3] = al / cn; neu.push(i);
    }
    for (i = 0; i < neu.length; i++) voll[neu[i]] = 1;
  }
}
// Struktur: Übereinstimmung der feinen Helligkeitszeichnung von Mosaik (Fs) und Hauptbild (To)
function tonStruktur(own, gut, Fs, To, tw, th, n) {
  var np = tw * th, i, x, y;
  var rr = Math.max(2, Math.round(Math.sqrt(np / n))), W1 = tw + 1, IF = new Float64Array(W1 * (th + 1)), IT = new Float64Array(W1 * (th + 1)), IN = new Float64Array(W1 * (th + 1));
  var yf = new Float32Array(np), yt = new Float32Array(np);
  for (y = 0; y < th; y++) {
    var rf2 = 0, rt = 0, rn = 0;
    for (x = 0; x < tw; x++) {
      i = y * tw + x;
      if (own[i] >= 0 && gut[i]) {
        yf[i] = 0.2126 * Fs[i * 3] + 0.7152 * Fs[i * 3 + 1] + 0.0722 * Fs[i * 3 + 2]; yt[i] = 0.2126 * To[i * 3] + 0.7152 * To[i * 3 + 1] + 0.0722 * To[i * 3 + 2];
        rf2 += yf[i]; rt += yt[i]; rn++;
      }
      var qq = (y + 1) * W1 + x + 1;
      IF[qq] = IF[qq - W1] + rf2; IT[qq] = IT[qq - W1] + rt; IN[qq] = IN[qq - W1] + rn;
    }
  }
  var sff = 0, stt = 0, sft = 0;
  for (y = 0; y < th; y++) for (x = 0; x < tw; x++) {
    i = y * tw + x;
    if (!(own[i] >= 0 && gut[i])) continue;
    var xa = Math.max(0, x - rr), xb = Math.min(tw, x + rr + 1), ya = Math.max(0, y - rr), yb = Math.min(th, y + rr + 1);
    var q11 = yb * W1 + xb, q01 = yb * W1 + xa, q10 = ya * W1 + xb, q00 = ya * W1 + xa, nn = IN[q11] - IN[q01] - IN[q10] + IN[q00];
    var hf = yf[i] - (IF[q11] - IF[q01] - IF[q10] + IF[q00]) / nn, ht = yt[i] - (IT[q11] - IT[q01] - IT[q10] + IT[q00]) / nn;
    sff += hf * hf; stt += ht * ht; sft += hf * ht;
  }
  return sff > 0 && stt > 0 ? Math.max(0, sft / Math.sqrt(sff * stt)) : 0;
}
function tonBauen(P, Z, K, Q, A, merk, Wk) {
  var n = K.n, B = P.B, H = P.H, rf = K.rf, tw, th, i, t, c, x, y;
  var R = P.tonR || (P.zeit >= 2500 ? (n <= 1200 ? 8 : n <= 3500 ? 6 : n <= 8000 ? 5 : 4) : (n <= 1200 ? 6 : n <= 2500 ? 5 : 4));
  if (K.cols) {
    var arz = (B / K.cols) / (H / K.rows), rx = Math.max(2, Math.round(R * Math.sqrt(arz))), ry = Math.max(2, Math.round(R / Math.sqrt(arz)));
    while (K.cols * rx > 1100 && rx > 2) rx--;
    while (K.rows * ry > 1100 && ry > 2) ry--;
    tw = K.cols * rx; th = K.rows * ry;
  } else {
    var s = R / K.pitch;
    if (Math.max(B, H) * s > 1100) s = 1100 / Math.max(B, H);
    tw = Math.max(2, Math.round(B * s)); th = Math.max(2, Math.round(H * s));
  }
  var np = tw * th, own = besitz(K, P, tw, th), sv = new Float32Array(3), q;
  var Tz = new Float32Array(np * 3), To = new Float32Array(np * 3), Pf = new Float32Array(np * 3), gut = new Uint8Array(np);
  var l3 = new Float32Array(3);
  tonZiel(Z, tw, th, Q.kurve, Tz, To, gut);
  tonFoto(P, K, A, merk, own, tw, th, Pf);
  // je Kachel: Mittel von Foto und Ziel, dazu die Fernfarbe (Mittel in linearem Licht, so mischt das Auge aus der Entfernung)
  var sP = new Float64Array(n * 3), sT = new Float64Array(n * 3), sO = new Float64Array(n * 3), lP = new Float64Array(n * 3), lT = new Float64Array(n * 3), nP = new Int32Array(n), nT = new Int32Array(n);
  for (i = 0; i < np; i++) {
    t = own[i];
    if (t < 0) continue;
    nP[t]++;
    for (c = 0; c < 3; c++) { sP[t * 3 + c] += Pf[i * 3 + c]; lP[t * 3 + c] += linT(Pf[i * 3 + c]); }
    if (gut[i]) { nT[t]++; for (c = 0; c < 3; c++) { sT[t * 3 + c] += Tz[i * 3 + c]; sO[t * 3 + c] += To[i * 3 + c]; lT[t * 3 + c] += linT(Tz[i * 3 + c]); } }
  }
  var kS = new Float32Array(n * 3), fa = P.farbe, du = P.durch, kap = fa > 0 ? P.kappe * (1 - fa) / fa : 0;
  var fP = new Float32Array(n * 3), eK = new Float32Array(n * 3), eM = new Float32Array(n * 3), fS = new Float32Array(n * 3), dkk = new Float32Array(n), wk = Q.wk, LI = P.licht > 0;
  // Fehler je Kachel: Ziel minus (abgedunkeltes) Foto, in der Fernfarbe
  for (t = 0; t < n; t++) {
    if (!nP[t]) continue;
    var dk = nT[t] && A.kp ? Math.pow(A.kp[t], 1.36) : 1;
    dkk[t] = dk;
    for (c = 0; c < 3; c++) {
      sP[t * 3 + c] /= nP[t]; fP[t * 3 + c] = LI ? gam(lP[t * 3 + c] / nP[t]) : sP[t * 3 + c];
      if (nT[t]) { sT[t * 3 + c] /= nT[t]; eK[t * 3 + c] = (LI ? gam(lT[t * 3 + c] / nT[t]) : sT[t * 3 + c]) - dk * fP[t * 3 + c]; } else sT[t * 3 + c] = sP[t * 3 + c];
    }
  }
  // gemeinsamer Fehler der Umgebung (über etwa zwei Kacheln geglättet): ihn sieht man aus der Entfernung als Farbstich,
  // die Abweichung der einzelnen Kachel dagegen mittelt sich weg. Darum wird er stärker ausgeglichen.
  var gc = Math.round(B / K.pitch), gr = Math.round(H / K.pitch), ti = P.tief < 99 && gc >= 3 && gr >= 3;
  if (ti) {
    var gn = gc * gr, gk = [new Float32Array(gn), new Float32Array(gn), new Float32Array(gn)], gw = new Float32Array(gn), gt = new Float32Array(gn), ar;
    for (t = 0; t < n; t++) {
      if (!nT[t]) continue;
      q = klemm((K.y[t] / H * gr) | 0, 0, gr - 1) * gc + klemm((K.x[t] / B * gc) | 0, 0, gc - 1); ar = K.w[t] * K.h[t];
      gw[q] += ar; for (c = 0; c < 3; c++) gk[c][q] += ar * eK[t * 3 + c];
    }
    for (c = 0; c < 4; c++) { weichR(c < 3 ? gk[c] : gw, gc, gr, 0, gt); weichR(c < 3 ? gk[c] : gw, gc, gr, 0, gt); }
    for (t = 0; t < n; t++) {
      if (!nT[t]) continue;
      var gu = K.x[t] / B, gv = K.y[t] / H, gs = karteBei(gw, gc, gr, gu, gv);
      for (c = 0; c < 3; c++) eM[t * 3 + c] = gs > 1e-9 ? karteBei(gk[c], gc, gr, gu, gv) / gs : eK[t * 3 + c];
    }
  } else eM.set(eK);
  // Grundton je Kachel und Farbkanal als Tonwertkurve statt als Schleier: abdunkeln = Faktor (Schwarz bleibt schwarz),
  // aufhellen = Gamma (Schwarz und Weiß bleiben stehen), erst bei sehr großem Bedarf zusätzlich ein Schleier.
  // So sieht die Kachel aus wie ein anders belichtetes Foto, nicht wie ein Foto unter einer Farbfolie.
  var kG = new Float32Array(n * 3), kY = new Float32Array(n * 3), kV = new Float32Array(n * 3), YMIN = P.ymin, KU = P.kurven > 0;
  function grundton(t) {
    var c, pm, sm, y, mg;
    for (c = 0; c < 3; c++) {
      pm = sP[t * 3 + c]; sm = klemm(kS[t * 3 + c], 0, 1); kG[t * 3 + c] = 1; kY[t * 3 + c] = 1; kV[t * 3 + c] = 0;
      if (sm <= pm) kG[t * 3 + c] = pm > 1e-4 ? sm / pm : 1;
      else if (!KU || pm < 0.03 || sm > 0.995) kV[t * 3 + c] = (sm - pm) / Math.max(1e-4, 1 - pm);
      else {
        y = Math.log(sm) / Math.log(pm);
        if (y < YMIN) { y = YMIN; mg = Math.pow(pm, y); kV[t * 3 + c] = sm > mg ? (sm - mg) / Math.max(1e-4, 1 - mg) : 0; }
        kY[t * 3 + c] = y;
      }
    }
  }
  var fT = fa > 0 ? Math.pow(fa, P.tief < 99 ? P.tief : 1) : 0;
  for (t = 0; t < n; t++) {
    if (!nP[t]) continue;
    // Stärke: wichtige Kacheln (Gesicht, Augen, Kanten) genauer, der Rest bleibt näher am Foto
    var wf = Math.max(wk[t], P.wh * Q.hk[t]), fK = fa > 0 ? Math.pow(fa, P.fh0 + (P.fh1 - P.fh0) * wf) : 0, fM = Math.max(fK, fT), o3 = t * 3, rn = 0, en = 0;
    for (c = 0; c < 3; c++) { sv[c] = eK[o3 + c] - (fM * eM[o3 + c] + fK * (eK[o3 + c] - eM[o3 + c])); rn += sv[c] * sv[c]; en += eK[o3 + c] * eK[o3 + c]; }
    if (kap > 0 && fa < 1 && en > 1e-10 && rn > 1e-10) {
      // große Abweichungen stärker angleichen: der Rest nach dem Ton bleibt unter einer Kappe
      lin2lab(lin(dkk[t] * fP[o3]), lin(dkk[t] * fP[o3 + 1]), lin(dkk[t] * fP[o3 + 2]), l3, 0);
      var pl0 = l3[0], pl1 = l3[1], pl2 = l3[2];
      lin2lab(lin(klemm(dkk[t] * fP[o3] + eK[o3], 0, 1)), lin(klemm(dkk[t] * fP[o3 + 1] + eK[o3 + 1], 0, 1)), lin(klemm(dkk[t] * fP[o3 + 2] + eK[o3 + 2], 0, 1)), l3, 0);
      var de = Math.hypot(pl0 - l3[0], pl1 - l3[1], pl2 - l3[2]) * Math.sqrt(rn / en), kt = kap * (P.kw0 + (P.kw1 - P.kw0) * wf);
      if (de > kt) for (c = 0; c < 3; c++) sv[c] *= kt / de;
    }
    for (c = 0; c < 3; c++) { fS[o3 + c] = dkk[t] * fP[o3 + c] + eK[o3 + c] - sv[c]; kS[o3 + c] = sP[o3 + c] + fS[o3 + c] - fP[o3 + c]; }
    grundton(t);
  }
  // nachstellen: die Fernfarbe nach dem Ton soll den Sollwert treffen (der Ton mischt in sRGB, das Auge in Licht);
  // im letzten Durchlauf nur noch das erreichte Mittel und den Grundton je Punkt festhalten
  var durchlauf, mS = new Float32Array(n * 3), DL = P.zeit >= 2500 ? 2 : 1, Sb = new Float32Array(np * 3);
  for (durchlauf = 0; durchlauf <= DL; durchlauf++) {
    for (i = 0; i < n * 3; i++) { lP[i] = 0; mS[i] = 0; }
    tonKurve(np, own, Pf, kV, kG, kY, mS, lP, durchlauf === DL ? Sb : null, LI);
    for (t = 0; t < n; t++) {
      if (!nP[t]) continue;
      for (c = 0; c < 3; c++) { q = t * 3 + c; mS[q] /= nP[t]; if (durchlauf < DL) kS[q] = klemm(kS[q], 0, 1) + fS[q] - (LI ? gam(lP[q] / nP[t]) : mS[q]); }
      if (durchlauf < DL) grundton(t);
    }
  }
  // je Punkt: Grundton plus Zeichnung des Hauptbilds, wieder mit kleinster Deckkraft. Die Zeichnung scheint dort
  // stärker durch, wo das Auge sie braucht (Augen, Mund, klare Kanten), und in ruhigen Flächen kaum.
  // (bei gemischten Größen scheint in großen Kacheln mehr durch, in kleinen weniger)
  var dg = null, d0 = P.dm0, d1 = P.dm1, k;
  if (Wk.mittel > 1e-3 && d0 + (d1 - d0) * Wk.mittel > P.dmm) d1 = d0 + (P.dmm - d0) / Wk.mittel;
  if (K.form === 'detail' && du > 0 && du < 1) { dg = new Float32Array(n); for (t = 0; t < n; t++) dg[t] = 1 - Math.pow(1 - du, klemm(Math.sqrt(K.w[t] * K.h[t]) / K.pitch, 0.5, 3)); }
  var rgba = new Uint8ClampedArray(np * 4), Fs = new Float32Array(np * 3), Dd = new Float32Array(np * 3), Dl = new Float32Array(np * 3), aus2 = new Float64Array(2);
  if (du > 0) {
    tonUnterschied(np, own, gut, Tz, sT, Sb, mS, Dd);
    // grober Anteil des Unterschieds (Flecken von halber Kachelgröße aufwärts), innerhalb der Kachel geglättet.
    // Er entscheidet über die Fernwirkung und darf stärker ausgeglichen werden, ohne dass das Foto seine Zeichnung verliert.
    tonGrob(tw, th, own, gut, Dd, new Float32Array(np * 3), Dl, Math.max(1, Math.round(P.dr * Math.sqrt(np / n))));
  }
  // Stärke über der Wichtigkeit als Tabelle: fein (dl) und grob (dn)
  var TL = new Float32Array(66), TN = new Float32Array(66);
  for (k = 0; k < 66; k++) { TL[k] = du >= 1 ? 1 : du > 0 ? 1 - Math.pow(1 - du, d0 + (d1 - d0) * k / 64) : 0; TN[k] = du >= 1 ? 1 : du > 0 ? Math.max(TL[k], 1 - Math.pow(1 - du, P.dn0 + (P.dn1 - P.dn0) * k / 64)) : 0; }
  // die Zeichnung verändert die Fernfarbe der Kachel ein wenig (weniger Kontrast = dunkler im Licht): einmal nachstellen
  var ver = null, AM = fa >= 1 || du >= 1 ? 1 : P.amax;
  if (LI && du > 0 && fa > 0 && P.zeit >= 2500) {
    for (i = 0; i < n * 3; i++) lP[i] = 0;
    tonPunkte(np, tw, th, own, gut, Pf, Sb, Dd, Dl, Wk.a, Wk.w, Wk.h, dg, du, d0, d1, P.dn0, P.dn1, TL, TN, AM, rgba, Fs, aus2, null, lP);
    ver = new Float32Array(n * 3);
    for (t = 0; t < n; t++) if (nP[t] && nT[t]) for (c = 0; c < 3; c++) ver[t * 3 + c] = klemm(fS[t * 3 + c], 0, 1) - gam(lP[t * 3 + c] / nP[t]);
  }
  tonPunkte(np, tw, th, own, gut, Pf, Sb, Dd, Dl, Wk.a, Wk.w, Wk.h, dg, du, d0, d1, P.dn0, P.dn1, TL, TN, AM, rgba, Fs, aus2, ver, null);
  var sA = aus2[0], nA = aus2[1];
  tonLuecken(rgba, own, tw, th);
  // Kennwerte
  var fe = 0, nf = 0, la = new Float32Array(3), lb = new Float32Array(3), sF = new Float64Array(n * 3), farbe = new Uint8Array(n * 3);
  for (i = 0; i < np; i++) { t = own[i]; if (t >= 0 && gut[i]) { sF[t * 3] += Fs[i * 3]; sF[t * 3 + 1] += Fs[i * 3 + 1]; sF[t * 3 + 2] += Fs[i * 3 + 2]; } }
  for (t = 0; t < n; t++) {
    farbe[t * 3] = Math.round(sP[t * 3] * 255); farbe[t * 3 + 1] = Math.round(sP[t * 3 + 1] * 255); farbe[t * 3 + 2] = Math.round(sP[t * 3 + 2] * 255);
    if (!nT[t]) continue;
    lin2lab(lin(sF[t * 3] / nT[t]), lin(sF[t * 3 + 1] / nT[t]), lin(sF[t * 3 + 2] / nT[t]), la, 0);
    lin2lab(lin(sO[t * 3] / nT[t]), lin(sO[t * 3 + 1] / nT[t]), lin(sO[t * 3 + 2] / nT[t]), lb, 0);
    fe += Math.hypot(la[0] - lb[0], la[1] - lb[1], la[2] - lb[2]); nf++;
  }
  var struktur = tonStruktur(own, gut, Fs, To, tw, th, n);
  return { ton: { rgba: rgba, w: tw, h: th }, farbe: farbe, farbfehler: nf ? fe / nf * 100 : 0, struktur: struktur, deckkraft: nA ? sA / nA : 0 };
}

// ---------- Plan ----------
function param(au) {
  var B = +au.breite > 0 ? +au.breite : 100, H = +au.hoehe > 0 ? +au.hoehe : 100, lb = au.labor || {};
  var P = {
    B: B, H: H, form: FORMEN.indexOf(au.form) >= 0 ? au.form : 'quadrat',
    kachel: +au.kachel > 0 ? +au.kachel : Math.sqrt(B * H / 2000), fuge: Math.max(0, +au.fuge || 0),
    farbe: au.farbe == null ? 0.5 : klemm(+au.farbe, 0, 1), durch: au.durch == null ? 0.2 : klemm(+au.durch, 0, 1),
    abstand: au.abstand == null ? 4 : Math.max(0, +au.abstand), alle: au.alle !== false, spiegeln: !!au.spiegeln,
    klar: au.klar && au.klar.a ? au.klar : null, fest: au.fest || [], nicht: au.nicht || [],
    seed: (au.seed | 0) || 1, zeit: +au.zeit > 0 ? +au.zeit : 1500
  };
  P.kachel = Math.max(P.kachel, Math.sqrt(B * H / MAXK));
  var f = P.farbe;
  P.m = 1;                                                // Gewicht des Mittelwerts gegenüber der Zeichnung
  P.anpassen = 0.5;                           // Stärke der Helligkeitsanpassung des Hauptbilds
  P.kand = 7000; P.nv1 = 9; P.nvmax = 46;                 // Ausschnitte insgesamt, je Foto in der Vorauswahl, höchstens je Foto
  if (P.zeit >= 2500) { P.kand = 20000; P.nvmax = 120; }  // gründlicher Lauf: feinere Lage der Ausschnitte (wird bei vielen Kacheln unten begrenzt)
  P.m1 = P.zeit >= 2500 ? 72 : 44; P.mx = P.zeit >= 2500 ? 56 : 32;   // Fotos je Kachel nach Vorauswahl und in der Liste
  P.lu = 0.003; P.lp = 0.04; P.lf = 0.004; P.la = 0.05; P.tonR = 0;   // Preise: Übernutzung, Nähe gleicher Fotos, Lieblingsfoto, Pflichtnutzung
  P.beta = 30; P.ac = 1; P.bunt = 0.6; P.kappe = 0.03;   // Gewichte der Zeichnung, Kappe für den Restfehler nach dem Ton
  P.wg = 0.5; P.sa = 0.001; P.so = 0.0007;                           // Strafen: kleiner Ausschnitt, Ausschnitt abseits der Zeichnung
  P.km = 1 - 0.5 * Math.min(1, 2 * f); P.lk = 0.016;   // stärkstes Abdunkeln (Oklab-Faktor) und sein Preis
  P.wl = 2.2; P.wq = 0.975; P.wp = 1.15;                  // Wichtigkeit: Gewicht der Löcher in der Haut, Bezugsquantil, Steilheit
  P.w1 = 0.45; P.w2 = 0.3; P.w3 = 0.25;                   // Rangfolge der Kacheln: Wichtigkeit, Zeichnung, Mitte
  P.wa = 1; P.wah = 0.3; P.wh = 0.6;                      // wichtige Kacheln und Haut: Zeichnung zählt beim Vergleich mehr; Haut zählt bei der Farbangleichung mit
  P.fh0 = 1.2; P.fh1 = 0.55; P.tief = 1;               // Farbangleichung: Hochzahl in ruhigen und in wichtigen Kacheln, für den gemeinsamen Fehler der Umgebung
  P.licht = 1; P.kurven = 1; P.ymin = 0.5; P.kw0 = 1; P.kw1 = 0.7;                               // Kappe für den Restfehler: in ruhigen Kacheln lockerer, in wichtigen strenger
  P.dm0 = 0.45; P.dm1 = 3.2; P.dmm = 1.15;                // Durchscheinen: Faktor in ruhigen Flächen und an wichtigen Stellen, Obergrenze im Mittel
  P.dn0 = 3.5; P.dn1 = 4; P.dr = 0.15; P.amax = 0.85;                  // dasselbe für den groben Anteil (Flecken ab halber Kachelgröße), Glättungsbreite in Kacheln
  for (var k in lb) if (Object.prototype.hasOwnProperty.call(lb, k)) P[k] = lb[k];
  return P;
}
M.plane = function (au, fort) {
  var t0 = jetzt(), i, t;
  fort = fort || function () {};
  if (!au || !au.ziel || !(au.ziel.rgba || au.ziel.data)) throw new Error('Mosaik.plane: ziel fehlt');
  var P = param(au), rnd = zufall(P.seed), F = fotosOrdnen(au), Z = zielBauen(au.ziel);
  var K = filtern(raster(P, Z, rnd, F.quer), P, Z);
  if (P.form === 'puzzle') nasenVerteilen(K, rnd);
  var n = F.n ? K.n : 0, Nm = (au.merkmale || []).length;
  var E = { n: n, x: K.x, y: K.y, w: K.w, h: K.h, dreh: K.dreh, foto: new Uint16Array(n), spiegel: new Uint8Array(n),
    sx: new Float32Array(n), sy: new Float32Array(n), sw: new Float32Array(n), sh: new Float32Array(n), ton: null,
    nutzung: new Uint16Array(Nm), form: P.form, breite: P.B, hoehe: P.H, wert: { farbfehler: 0, struktur: 0, wiederholung: 0 },
    art: K.art, fuge: P.fuge, kachel: P.kachel, rf: K.rf, farbe: new Uint8Array(n * 3) };
  if (!n) {
    E.x = E.y = E.w = E.h = E.dreh = new Float32Array(0); E.art = new Uint8Array(0); E.ton = { rgba: new Uint8ClampedArray(4), w: 1, h: 1 };
    E.wert = { farbfehler: 0, struktur: 0, wiederholung: 0, deckkraft: 0, ungenutzt: F.n, kosten: 0, zielwert: 0, nahe: 0, stufe: 0, runden: 0, abstand: 0, ms: [0, 0, 0, 0] };
    fort(1); return E;
  }
  for (i = 0; i < F.n; i++) { F.e[i] = n * F.gew[i] / F.sg; F.mL[i] = P.m * F.L[i]; }
  fort(0.05);
  var Wk = wichtigkeit(P, Z, K), Q = abfragen(P, Z, K, F, Wk), C = kandidaten(P, K, F, au.merkmale);
  fort(0.2);
  var t1 = jetzt();
  var Li = suche(P, K, Q, C, F, t0 + P.zeit * 0.5, fort);
  var t2 = jetzt();
  // Zeit für das Ton-Bild freihalten: es braucht etwa das 1,6-Fache der Vorbereitung
  var A = zuordnen(P, K, Q, C, Li, F, rnd, t0 + P.zeit - Math.max(60, 1.6 * (t1 - t0)), fort);
  var t3 = jetzt();
  fort(0.9);
  for (t = 0; t < n; t++) {
    var S = C[K.klasse[t]], c = A.wC[t] >> 1, nr = F.nr[A.wF[t]];
    E.foto[t] = nr; E.spiegel[t] = A.wC[t] & 1; E.sx[t] = S.sx[c]; E.sy[t] = S.sy[c]; E.sw[t] = S.sw[c]; E.sh[t] = S.sh[c];
    E.nutzung[nr]++;
  }
  var To = tonBauen(P, Z, K, Q, { foto: E.foto, sp: E.spiegel, sx: E.sx, sy: E.sy, sw: E.sw, sh: E.sh, kp: A.wK }, au.merkmale, Wk);
  E.ton = To.ton; E.farbe = To.farbe;
  var ung = 0;
  for (i = 0; i < F.n; i++) if (!A.nutz[i]) ung++;
  E.wert = { farbfehler: To.farbfehler, struktur: To.struktur, wiederholung: A.mind, deckkraft: To.deckkraft, ungenutzt: ung, kosten: A.kosten, zielwert: A.zielwert, nahe: A.nahe, stufe: Li.stufe, runden: A.runden,
    abstand: A.dW, ms: [t1 - t0, t2 - t1, t3 - t2, jetzt() - t3] };
  fort(1);
  LETZT = E;
  return E;
};

// ---------- Zeichnen ----------
function masse(form, w, h, art, fuge) {
  var s, r;
  if (form === 'chaos' || !(fuge > 0)) return [w, h, 0];
  if (RECHT[form] || form === 'puzzle') return [Math.max(w * 0.1, w - fuge), Math.max(h * 0.1, h - fuge), 0];
  if (form === 'raute') { r = w * h / (2 * Math.hypot(w, h)); s = Math.max(0.1, 1 - fuge / 2 / r); return [w * s, h * s, 0]; }
  if (form === 'dreieck') { r = (w * h / 2) / ((w + 2 * Math.hypot(w / 2, h)) / 2); s = Math.max(0.1, 1 - fuge / 2 / r); return [w * s, h * s, ((art & 1) ? -1 : 1) * h / 6 * (1 - s)]; }
  s = Math.max(0.1, (w - fuge) / w);
  return [w * s, h * s, 0];
}
function innen(form, zw, zh, art, rahmen) {
  var s;
  if (!(rahmen > 0)) return [zw, zh, 0];
  if (form === 'chaos') return [Math.max(zw * 0.3, zw - 2 * rahmen), Math.max(zh * 0.3, zh - 4.4 * rahmen), -1.2 * rahmen];
  if (RECHT[form]) return [Math.max(zw * 0.3, zw - 2 * rahmen), Math.max(zh * 0.3, zh - 2 * rahmen), 0];
  s = Math.max(0.3, 1 - 2 * rahmen / Math.min(zw, zh));
  return [zw * s, zh * s, form === 'dreieck' ? ((art & 1) ? -1 : 1) * zh / 6 * (1 - s) : 0];
}
// Gezeichnete Größe einer Kachel: w/h Umriss, dy Versatz der Mitte, iw/ih/idy Fotobereich im Rahmen, bw/bh Rechteck, in das das Foto gelegt wird
// Mit bildB/bildH (Größe des Fotos in px) kommt der Ausschnitt sx, sy, sw, sh in px dazu, passend zum Seitenverhältnis von bw:bh.
M.masse = function (plan, nr, fuge, rahmen, bildB, bildH) {
  var a = plan.art ? plan.art[nr] : 0, m = masse(plan.form, plan.w[nr], plan.h[nr], a, fuge == null ? plan.fuge : fuge), q = innen(plan.form, m[0], m[1], a, rahmen || 0), rf = plan.rf || 1;
  var r = { w: m[0], h: m[1], dy: m[2], iw: q[0], ih: q[1], idy: q[2], bw: q[0] * rf, bh: q[1] * rf };
  if (bildB > 0 && bildH > 0) { ausschnitt(plan, nr, bildB, bildH, r.bw / r.bh); r.sx = AS[0]; r.sy = AS[1]; r.sw = AS[2]; r.sh = AS[3]; }
  return r;
};
// Ausschnitt in Bildpunkten des Fotos, auf das Seitenverhältnis des Zielrechtecks gebracht (nichts wird verzerrt)
var AS = [0, 0, 0, 0];
function ausschnitt(plan, i, bw, bh, ad) {
  var sx = plan.sx[i] * bw, sy = plan.sy[i] * bh, sw = plan.sw[i] * bw, sh = plan.sh[i] * bh, nn;
  if (sw / sh > ad) { nn = sh * ad; sx += (sw - nn) / 2; sw = nn; } else { nn = sw / ad; sy += (sh - nn) / 2; sh = nn; }
  AS[0] = sx; AS[1] = sy; AS[2] = sw; AS[3] = sh;
}
var EB = null;
function flaeche(w, h) {
  if (!EB) {
    if (typeof document !== 'undefined' && document.createElement) EB = document.createElement('canvas');
    else EB = new OffscreenCanvas(w, h);
  }
  if (EB.width !== w) EB.width = w;
  if (EB.height !== h) EB.height = h;
  return EB;
}
function tonBild(plan) {
  if (plan._tb && plan._tbq === plan.ton) return plan._tb;
  var t = plan.ton, c, g, id;
  if (typeof document !== 'undefined' && document.createElement) { c = document.createElement('canvas'); c.width = t.w; c.height = t.h; } else c = new OffscreenCanvas(t.w, t.h);
  g = c.getContext('2d'); id = g.createImageData(t.w, t.h); id.data.set(t.rgba); g.putImageData(id, 0, 0);
  try { Object.defineProperty(plan, '_tb', { value: c, enumerable: false, writable: true, configurable: true }); Object.defineProperty(plan, '_tbq', { value: t, enumerable: false, writable: true, configurable: true }); } catch (e) { plan._tb = c; plan._tbq = t; }
  return c;
}
M.male = function (ctx, plan, bild, o) {
  o = o || {};
  if (!plan || !plan.n) return;
  LETZT = plan;
  var k = o.k || 1, ox = o.x || 0, oy = o.y || 0, n = plan.n, form = plan.form, rf = plan.rf || 1;
  var fuge = o.fuge != null ? +o.fuge : (plan.fuge || 0), eck = +o.eck || 0, rahmen = +o.rahmen || 0, rfarbe = o.rahmenfarbe || '#ffffff';
  var chaos = form === 'chaos', schatten = chaos ? klemm(+o.schatten || 0, 0, 1) : 0, tonF = o.ton != null ? klemm(+o.ton, 0, 1) : 1;
  var mitTon = !!(plan.ton && tonF > 0), cv = ctx.canvas, recht = !!RECHT[form];
  var T = ctx.getTransform ? ctx.getTransform() : { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }, gerade = !T.b && !T.c && T.a > 0 && T.d > 0;
  var BW = plan.breite * k, BH = plan.hoehe * k;
  var y0 = Math.max(oy, o.y0 != null ? +o.y0 : -Infinity), y1 = Math.min(oy + BH, o.y1 != null ? +o.y1 : Infinity);
  if (!(y1 > y0)) return;
  var ebene = mitTon || !!o.loch, g = ctx, L = null, gy0 = 0, gy1 = cv.height;
  if (ebene) {
    if (gerade) { gy0 = klemm(Math.floor(T.d * y0 + T.f) - 1, 0, cv.height); gy1 = klemm(Math.ceil(T.d * y1 + T.f) + 1, 0, cv.height); }
    if (gy1 <= gy0) return;
    L = flaeche(cv.width, gy1 - gy0); g = L.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.shadowColor = 'rgba(0,0,0,0)';
    g.clearRect(0, 0, L.width, L.height);
    g.setTransform(T.a, T.b, T.c, T.d, T.e, T.f - gy0);
  }
  var sBlur = 0.09 * plan.kachel * k * T.a, sOff = 0.035 * plan.kachel * k * T.d, sFarbe = 'rgba(0,0,0,' + (0.55 * schatten).toFixed(3) + ')', FERN = 30000;
  function rund(v, s, e, d) { return (Math.round(v * s + e + d) - e) / s; }
  // modus 0: alles in einem Zug, 1: nur Rahmen/Schatten, 2: nur Fotos (Ebene für den Ton)
  function lauf(g, modus) {
    var i, blut = fuge > 0 ? 0 : 0.7 / k;
    for (i = 0; i < n; i++) {
      var w = plan.w[i], h = plan.h[i], dr = plan.dreh[i], cx = ox + plan.x[i] * k, cy = oy + plan.y[i] * k, art = plan.art ? plan.art[i] : 0;
      var rad = ((dr || !recht) ? Math.hypot(w, h) * 0.5 * rf : h * 0.5) * k + 2 + (schatten ? sBlur * 2 + sOff : 0);
      if (cy + rad < y0 || cy - rad > y1) continue;
      var ms = masse(form, w, h, art, fuge), zw = ms[0], zh = ms[1], dy = ms[2], q = innen(form, zw, zh, art, rahmen), iw = q[0], ih = q[1], idy = q[2];
      var img = modus === 1 ? null : bild(plan.foto[i]), mf = 'rgb(' + plan.farbe[i * 3] + ',' + plan.farbe[i * 3 + 1] + ',' + plan.farbe[i * 3 + 2] + ')';
      var sx = 0, sy = 0, sw = 0, sh = 0, dw = iw * rf, dh = ih * rf;
      if (img) {
        ausschnitt(plan, i, img.naturalWidth || img.videoWidth || img.width, img.naturalHeight || img.videoHeight || img.height, dw / dh);
        sx = AS[0]; sy = AS[1]; sw = AS[2]; sh = AS[3];
      }
      if (recht && !eck && !dr && gerade && !schatten) {
        var X0, X1, Y0, Y1;
        if (modus !== 2 && rahmen > 0) {
          X0 = rund(cx - zw * k / 2, T.a, T.e, -0.02); X1 = rund(cx + zw * k / 2, T.a, T.e, 0.02); Y0 = rund(cy - zh * k / 2, T.d, T.f, -0.02); Y1 = rund(cy + zh * k / 2, T.d, T.f, 0.02);
          g.fillStyle = rfarbe; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
        }
        if (modus !== 1) {
          X0 = rund(cx - iw * k / 2, T.a, T.e, -0.02); X1 = rund(cx + iw * k / 2, T.a, T.e, 0.02); Y0 = rund(cy + (idy - ih / 2) * k, T.d, T.f, -0.02); Y1 = rund(cy + (idy + ih / 2) * k, T.d, T.f, 0.02);
          if (!img) { g.fillStyle = mf; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
          else if (plan.spiegel[i]) { g.save(); g.translate(X0 + X1, 0); g.scale(-1, 1); g.drawImage(img, sx, sy, sw, sh, X0, Y0, X1 - X0, Y1 - Y0); g.restore(); }
          else g.drawImage(img, sx, sy, sw, sh, X0, Y0, X1 - X0, Y1 - Y0);
        }
        continue;
      }
      if (modus === 2 && chaos && rahmen > 0) {
        // Platz des ganzen Abzugs freistellen (Rahmen liegt auf der unteren Ebene), vorher Schatten auf die Fotos darunter
        if (schatten) {
          g.save(); g.setTransform(T.a, T.b, T.c, T.d, T.e - FERN, T.f - gy0); g.translate(cx, cy + dy * k); if (dr) g.rotate(dr); g.scale(k, k);
          g.globalCompositeOperation = 'source-atop'; g.shadowColor = sFarbe; g.shadowBlur = sBlur; g.shadowOffsetX = FERN; g.shadowOffsetY = sOff;
          M.pfad(g, plan, zw, zh, i, eck); g.fillStyle = '#000'; g.fill(); g.restore();
        }
        g.save(); g.translate(cx, cy + dy * k); if (dr) g.rotate(dr); g.scale(k, k);
        g.globalCompositeOperation = 'destination-out'; M.pfad(g, plan, zw, zh, i, eck); g.fillStyle = '#000'; g.fill(); g.restore();
      }
      g.save(); g.translate(cx, cy + dy * k); if (dr) g.rotate(dr); g.scale(k, k);
      if ((modus !== 2 && (rahmen > 0 || schatten > 0)) || (modus === 2 && schatten > 0 && !(rahmen > 0))) {
        if (schatten) { g.shadowColor = sFarbe; g.shadowBlur = sBlur; g.shadowOffsetX = 0; g.shadowOffsetY = sOff; }
        M.pfad(g, plan, zw, zh, i, eck); g.fillStyle = rahmen > 0 ? rfarbe : mf; g.fill();
        g.shadowColor = 'rgba(0,0,0,0)';
      }
      if (modus !== 1) {
        if (idy) g.translate(0, idy);
        M.pfad(g, plan, iw + blut, ih + blut, i, eck);
        if (img) {
          g.clip();
          if (plan.spiegel[i]) g.scale(-1, 1);
          g.drawImage(img, sx, sy, sw, sh, -dw / 2 - blut, -dh / 2 - blut, dw + 2 * blut, dh + 2 * blut);
        } else { g.fillStyle = mf; g.fill(); }
      }
      g.restore();
    }
  }
  function schnitt(g) {
    g.beginPath(); g.rect(ox, y0, BW, y1 - y0);
    if (o.loch && g === ctx && typeof Path2D !== 'undefined') {
      var lp = new Path2D(); lp.rect(ox, y0, BW, y1 - y0); lp.addPath(o.loch, { a: k, b: 0, c: 0, d: k, e: ox, f: oy });
      g.clip(lp, 'evenodd');
    } else g.clip();
  }
  if (!ebene) { ctx.save(); schnitt(ctx); lauf(ctx, 0); ctx.restore(); return; }
  if (rahmen > 0) { ctx.save(); schnitt(ctx); lauf(ctx, 1); ctx.restore(); }
  g.save(); schnitt(g); lauf(g, rahmen > 0 ? 2 : 0);
  if (mitTon) {
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = tonF; g.imageSmoothingEnabled = true;
    try { g.imageSmoothingQuality = 'low'; } catch (e) {}
    // nur die Zeilen des Tons, die der Streifen braucht (mit Rand, damit das Weichzeichnen überall gleich rechnet)
    var tb = tonBild(plan), tz = plan.ton.h, ta = klemm(Math.floor((y0 - oy) / BH * tz) - 2, 0, tz - 1), te = klemm(Math.ceil((y1 - oy) / BH * tz) + 2, ta + 1, tz);
    g.drawImage(tb, 0, ta, plan.ton.w, te - ta, ox, oy + ta * BH / tz, BW, (te - ta) * BH / tz);
    g.globalAlpha = 1;
  }
  if (o.loch) { g.globalCompositeOperation = 'destination-out'; g.translate(ox, oy); g.scale(k, k); g.fillStyle = '#000'; g.fill(o.loch); }
  g.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L, 0, 0, L.width, L.height, 0, gy0, L.width, L.height); ctx.restore();
};

M.FORMEN = FORMEN;
M.version = '1.1';
M._intern = { wichtigkeit: wichtigkeit, zielZellen: zielZellen, befehle: befehle, vieleck: vieleck, drin: drin, raster: raster, besitz: besitz, zielBauen: zielBauen, param: param, fotosOrdnen: fotosOrdnen };

if (typeof module !== 'undefined' && module.exports) module.exports = M;
root.Mosaik = M;
})(typeof self !== 'undefined' ? self : typeof globalThis !== 'undefined' ? globalThis : this);
