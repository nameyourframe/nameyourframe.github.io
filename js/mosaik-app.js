/* NameYourFrame – Mosaik: Oberfläche. Gleicher Aufbau wie bei der Wortwolke, auf derselben Seite. Kennungen beginnen hier mit m-.
   H = Verbindung zur Seite: go(Adresse), kasse, da() sagt, ob das Mosaik gerade zu sehen ist */
window.MosaikStart = function (H) {
  'use strict';
  var WELT = document.getElementById('mosaikwelt'), $ = function (s, r) { return (r || WELT).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || WELT).querySelectorAll(s)); };
  function el(t, a, h) { var e = document.createElement(t); for (var k in a) if (a[k] !== undefined && a[k] !== false) e.setAttribute(k, a[k] === true ? '' : a[k]); if (h !== undefined) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* Sprache: Die englische Seite lädt vorher js/en.js, das alle Texte übersetzt */
  var LG = document.documentElement.lang, EN = LG !== 'de', T = window.TM || function (t) { return t; };
  function de(n, d) { return Number(n).toLocaleString({ de: 'de-DE', en: 'en-US', es: 'es-ES', fr: 'fr-FR' }[LG], { maximumFractionDigits: d === undefined ? 1 : d }); }
  /* ---------- Produkte ---------- */
  var PRODUCTS = [
    { id: 'leinwand', name: 'Leinwand', art: 'wand', icon: '<path d="M6 9h31v29H6zM37 9l5 4v29H11l-5-4M37 38l5 4"/>' },
    { id: 'poster', name: 'Poster', art: 'wand', icon: '<rect x="9" y="5" width="30" height="38"/><path d="M15 34l8-12 6 8 4-5"/>' },
    { id: 'acryl', name: 'Acrylglas', art: 'wand', icon: '<rect x="7" y="7" width="34" height="34"/><circle cx="12" cy="12" r="1.6"/><circle cx="36" cy="12" r="1.6"/><circle cx="12" cy="36" r="1.6"/><circle cx="36" cy="36" r="1.6"/><path d="M17 31l14-14"/>' },
    { id: 'metall', name: 'Metall', art: 'wand', icon: '<rect x="5" y="11" width="38" height="26"/><path d="M10 18h20M14 24h24M10 30h16"/>' },
    { id: 'tshirt', name: 'T-Shirt', art: 'kleidung', icon: '<path d="M17 8c2 4 12 4 14 0l10 6-4 9-5-2v20H16V21l-5 2-4-9z"/>' },
    { id: 'pulli', name: 'Pullover', art: 'kleidung', icon: '<path d="M17 8c2 4 12 4 14 0l8 4 5 25-6 1-5-17v20H15V21l-5 17-6-1 5-25zM15 37h18"/>' },
    { id: 'hoodie', name: 'Hoodie', art: 'kleidung', icon: '<path d="M16 12c0-10 16-10 16 0l7 3 5 22-6 1-5-15v19H15V23l-5 15-6-1 5-22zM16 12c2 8 14 8 16 0M20 34h8"/>' }
  ];
  function prod(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }
  function bild(p) { return '<svg viewBox="0 0 48 48" aria-hidden="true">' + p.icon + '</svg>'; }
  /* Übliche Formate im Handel, Breite x Höhe in cm. Querformate entstehen durch Tauschen. */
  var KLASSISCH = [['Seitenverhältnis 2 zu 3', '20x30 30x45 40x60 50x75 60x90 80x120 100x150 120x180'], ['Seitenverhältnis 3 zu 4', '30x40 45x60 60x80 75x100 90x120 105x140 120x160 135x180 150x200']],
    QUADRAT = ['Quadrat', '20x20 30x30 40x40 50x50 60x60 70x70 80x80 90x90 100x100 120x120 140x140 150x150'],
    PANORAMA = [['Panorama 1 zu 2', '30x60 40x80 50x100 60x120 70x140 80x160 100x200'], ['Panorama 1 zu 3', '20x60 30x90 40x120 50x150 60x180'], ['Panorama 1 zu 4', '20x80 25x100 30x120 35x140 40x160 50x200']],
    DINA = 'DIN A4=21x29.7 DIN A3=29.7x42 DIN A2=42x59.4 DIN A1=59.4x84.1 DIN A0=84.1x118.9';
  var FORMATE = {
    poster: [['Beliebt', '30x40 50x70 Maxiposter=61x91.5 70x100'], ['DIN A', DINA], ['DIN B', 'DIN B3=35.3x50 DIN B2=50x70.7 DIN B1=70.7x100 DIN B0=100x141.4'], ['Rahmenformate', '13x18 18x24 24x30 28x35 30x40 40x50 50x60 50x70 60x80 70x90 70x100 80x100 100x140']].concat(KLASSISCH, [QUADRAT], PANORAMA, [['Plakate', 'Filmplakat=68.6x101.6 Weltformat=89.5x128 City-Light=118.5x175'], ['Zollformate', '8 × 10 Zoll=20.3x25.4 11 × 14 Zoll=27.9x35.6 12 × 18 Zoll=30.5x45.7 16 × 20 Zoll=40.6x50.8 18 × 24 Zoll=45.7x61 24 × 36 Zoll=61x91.4']]),
    leinwand: [['Beliebt', '40x60 60x80 60x90 80x120 80x80']].concat(KLASSISCH, [['Weitere Keilrahmen', '18x24 24x30 40x50 50x60 50x70 60x70 70x90 70x100 80x100 100x120 100x140 120x150']], [['Seitenverhältnis 9 zu 16', '20x35 35x60 45x80 55x100 70x120 85x150']], [QUADRAT], PANORAMA),
    platte: [['Beliebt', '40x60 50x70 60x90 80x120 80x80']].concat(KLASSISCH, [['Weitere Standardformate', '13x18 40x50 50x60 50x70 70x90 70x100 80x100 100x140']], [['Seitenverhältnis 9 zu 16', '20x35 35x60 45x80 55x100 70x120 85x150']], [QUADRAT], PANORAMA, [['DIN A', DINA]])
  };
  function formatliste(p) {
    return (FORMATE[p] || FORMATE.platte).map(function (g) { return [g[0], g[1].split(/ (?=(?:DIN |Maxi|Film|Welt|City|\d+ × |[\d.]+x[\d.]+(?: |$)))/).map(function (t) { var q = t.split('='), m = q[q.length - 1].split('x'); return { b: +m[0], h: +m[1], n: q.length > 1 ? q[0] : '' }; })]; });
  }
  var CLOTH = [['#ffffff', 'Weiß'], ['#1c1c20', 'Schwarz'], ['#8d9096', 'Grau meliert'], ['#f1e8d6', 'Natur'], ['#1f2f55', 'Marineblau'], ['#2f6fb3', 'Blau'], ['#7a1f2b', 'Bordeaux'], ['#c62a22', 'Rot'], ['#23483f', 'Tannengrün'], ['#7f8f5a', 'Oliv'], ['#e2701e', 'Orange'], ['#ffcf1a', 'Gelb'], ['#e9b6c4', 'Rosa'], ['#5b3a7a', 'Violett']];
  var NAME = 'nameyourframe-mosaik', MIND = 30, HOECHST = 1000, ALT = {};
  /* Alles auf einer Seite: Kategorien zum Auf- und Zuklappen. „alle“ heißt: alles zugeklappt */
  var ALLE = ['produkt', 'haupt', 'fotos', 'kacheln', 'farben', 'datei', 'alle'], SICHT = { produkt: 'szene', haupt: 'motiv', fotos: 'motiv', kacheln: 'motiv', farben: 'motiv', datei: 'szene' };
  var KACHELN = [['quadrat', 'Quadrat'], ['quer', 'Querformat'], ['hoch', 'Hochformat'], ['ziegel', 'Ziegel'], ['parkett', 'Parkett'], ['detail', 'Groß und klein'], ['wabe', 'Wabe'], ['kreis', 'Kreis'], ['raute', 'Raute'], ['dreieck', 'Dreieck'], ['puzzle', 'Puzzle'], ['herz', 'Herz'], ['chaos', 'Hingeworfen']];
  var AUSSEN = [['rechteck', 'Rechteck'], ['rund', 'Abgerundet'], ['kreis', 'Kreis'], ['oval', 'Oval'], ['herz', 'Herz'], ['wabe', 'Sechseck'], ['stern', 'Stern'], ['blume', 'Blume'], ['haus', 'Haus'], ['wort', 'Zahl oder Wort']];
  var STIL = { natur: [.32, .06], mitte: [.55, .2], klar: [.8, .38] };
  var SCHRIFTEN = [['dela', 'Dela Gothic One', "Dela,'Arial Black',sans-serif"], ['figtree', 'Figtree', '700 Figtree,Arial,sans-serif']];

  /* ---------- Zustand ---------- */
  function defaults() {
    return { v: 1, merken: false, step: 'produkt', pw: false, product: 'poster', wcm: 80, hcm: 60, lagefest: false, margin: 0, frame: 'schwarz', room: 'wohnzimmer', wall: [0, 0], wandOut: '',
      who: 'frau', build: 'mittel', height: 'mittel', size: 'S', sizeFix: false, side: 'vorn', pos: { vorn: [0, 0], hinten: [0, 0] }, printW: 28, printAuto: true, gcolor: '#1c1c20', verh: 'quer',
      out: 'farbe', base: '#ffffff', base2: '', baseT: false, bmuster: 'papier', bw: 0, oz: 1, ox: 0.5, oy: 0.5, ob: 0, ok: 0, os: 0, ou: 0, oo: 1, oPad: 6, oRund: 4,
      hz: 1, hx: 0.5, hy: 0.5, hdreh: 0, hspiegel: false, hb: 0, hk: 0, hs: 0, hl: 'farbe', aussen: 'rechteck', wort: '50', kante: 'genau',
      klar: false, kx: 0.5, ky: 0.42, kr: 28, kw: 30, text: '', ts: 'dela', tg: 9, tc: '#ffffff', tk: 'auto', tp: 'unten',
      form: 'quadrat', kachel: 20, kFix: false, fuge: 0, eck: 0, rahmen: 0, schatten: 40, abstand: 4, alleF: true, spiegeln: true, seed: 1, farbe: 0.55, durch: 0.2, fl: 'farbe', auffuellen: true, dpi: 300, bleed: 0 };
  }
  var S = defaults(), R = { view: 'motiv', haupt: null, fotos: [], demo: [], plan: null, sig: '', fein: false, img2: null };
  try {
    var tab = null, fest0 = null; try { tab = sessionStorage.getItem(NAME); } catch (e) {} try { fest0 = localStorage.getItem(NAME); } catch (e) {} var old = JSON.parse(tab || fest0 || 'null'); if (old && fest0) old.merken = true; if (old && old.kachel && old.kFix === undefined) old.kFix = old.kachel !== 25;
    if (old && old.v === 1) for (var k0 in S) if (old[k0] !== undefined && typeof old[k0] === typeof S[k0]) S[k0] = old[k0]; if (S.out === 'bild') S.out = 'farbe'; S.margin = 0;
  } catch (e) { S = defaults(); }
  if (ALLE.indexOf(S.step) < 0) S.step = 'produkt';
  var saveT; function save() { clearTimeout(saveT); saveT = setTimeout(sichern, 400); }
  function sichern() { var j = JSON.stringify(S); try { sessionStorage.setItem(NAME, j); } catch (e) {} try { if (S.merken) localStorage.setItem(NAME, j); else localStorage.removeItem(NAME); } catch (e) {} }
  /* Rückgängig und Wiederholen */
  function snap() { var q = Object.assign({}, S); ['step', 'pw', 'merken'].forEach(function (k) { delete q[k]; }); return JSON.stringify(q); }
  window.addEventListener('pagehide', sichern);
  var hist = [], redo = [], histT, histLast = snap();
  function commit() { clearTimeout(histT); var j = snap(); if (j === histLast) return; hist.push(histLast); if (hist.length > 60) hist.shift(); redo = []; histLast = j; histButtons(); }
  function remember() { clearTimeout(histT); histT = setTimeout(commit, 450); }
  function histButtons() { $('#m-zurueckschritt').disabled = !hist.length; $('#m-vorschritt').disabled = !redo.length; }
  function travel(from, to) { commit(); if (!from.length) return; to.push(histLast); histLast = from.pop(); var alt = S; S = Object.assign(defaults(), JSON.parse(histLast)); S.step = alt.step; S.pw = alt.pw; S.merken = alt.merken; histButtons(); produktZeigen(); changed(true); }
  $('#m-zurueckschritt').onclick = function () { travel(hist, redo); }; $('#m-vorschritt').onclick = function () { travel(redo, hist); };
  document.addEventListener('keydown', function (e) { if (!H.da() || !(e.ctrlKey || e.metaKey) || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'radio' && e.target.type !== 'checkbox') return; var k = e.key.toLowerCase(); if (k === 'z' && !e.shiftKey) { e.preventDefault(); travel(hist, redo); } else if (k === 'y' || k === 'z' && e.shiftKey) { e.preventDefault(); travel(redo, hist); } });

  function isCloth() { return prod(S.product).art === 'kleidung'; }
  function haupt() { return R.haupt || R.hauptDemo; }
  /* Fotos, mit denen gerechnet wird: eigene, bei zu wenigen auf Wunsch mit Beispielfotos aufgefüllt */
  function fotos() { var e = R.fotos; return e.length && (e.length >= MIND || !S.auffuellen) ? e : e.concat(R.demo); }
  function nurDemo() { return !R.fotos.length; }

  /* ---------- Maße und Untergrund, alles in cm ---------- */
  function clothOpts() { return { product: S.product, who: S.who, build: S.build, height: S.height, size: S.size, side: S.side, pos: S.pos[S.side] }; }
  var VERH = { hoch: 3 / 4, quadrat: 1, quer: 4 / 3 };
  /* w, h = Fläche mit Untergrund, m = Rand, mw, mh = Mosaik */
  function layout(size) {
    if (isCloth()) { var a = VERH[S.verh], m = S.out === 'ohne' ? 0 : S.oPad / 100, o = clothOpts(); if (size) o.size = size; var g = Scene.garment(o), q = 1 + 2 * m, w = Math.min(S.printW, g.maxW, g.maxH * a), mw = w / q, mh = mw / a, r = mw * m; return { w: mw + 2 * r, h: mh + 2 * r, m: r, mw: mw, mh: mh, g: g }; }
    var rd = S.margin / 100 * Math.min(S.wcm, S.hcm); return { w: S.wcm, h: S.hcm, m: rd, mw: S.wcm - 2 * rd, mh: S.hcm - 2 * rd };
  }
  /* Kachelgröße passend zur Bildfläche (rund 1.200 Kacheln), bis man sie selbst einstellt */
  function kachelAuto() { if (S.kFix || isCloth()) return; var L = layout(); S.kachel = Math.max(12, Math.min(40, Math.round(Math.sqrt(L.mw * L.mh * 100 / 1200)))); }
  function autoPrint() { if (!isCloth() || !S.printAuto) return; var g = Scene.garment(clothOpts()), hood = S.product === 'hoodie' && S.side === 'vorn' ? 0.42 : 0.7; S.printW = Math.round(Math.min(g.half * 0.56, g.half * hood * VERH[S.verh]) * 2) / 2; }
  function grund() { return { art: S.out, c1: S.base, c2: S.base2, t1: S.baseT && S.out === 'verlauf', winkel: S.bw, muster: S.bmuster, b: S.ob, k: S.ok }; }
  function klar() { return S.out === 'verlauf' && (S.baseT || S.base2 === 'transparent') || S.out === 'bild' && S.oo < 1; }
  function back(x, X, Y, w, h, r) {
    x.save(); x.beginPath(); if (r && x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); x.clip(); if (S.out === 'bild' && R.img2) { var im = R.img2, q = decken(im.width, im.height, w, h, S.oz, S.ox, S.oy); x.imageSmoothingQuality = 'high'; x.drawImage(im, X + q.x, Y + q.y, q.w, q.h); } else Grund.male(x, grund(), X, Y, w, h); x.restore();
  }
  function backKey() { return [S.out, S.base, S.base2, S.baseT, S.bw, S.bmuster, S.oz, S.ox, S.oy, S.ob, S.ok, R.img2 && R.img2._id].join(); }
  /* Bild füllt die Fläche: Lage und Größe */
  function decken(iw, ih, w, h, z, fx, fy) { var k = Math.max(w / iw, h / ih) * z, W = iw * k, H = ih * k; return { x: (w - W) * fx, y: (h - H) * fy, w: W, h: H }; }

  var KASSE = H.kasse;
  function go(h) { H.go(h.replace(/^studio/, 'mosaik')); }

  /* ================= Studio ================= */
  /* Breite Fenster: Arbeitsbereich, Fotos und Vorschau nebeneinander. Sonst Vorschau oben, Fotos als eigener Punkt */
  var breit = matchMedia('(min-width:1100px)');
  function plaetze() {
    var box = $('#m-fotobox'), ziel = breit.matches ? $('#m-fotoplatz2') : $('#m-fotoplatz1'); if (box.parentNode !== ziel) ziel.appendChild(box); box.classList.toggle('kompakt', breit.matches);
    $('#m-studio').dataset.s = S.step; $('#m-studio').classList.toggle('wahl', S.step === 'produkt' && !S.pw); requestAnimationFrame(blattStand); var sz = $('#m-szenenwahl'), z = breit.matches ? $('#m-buehne') : $(isCloth() ? '#m-groessenplatz' : '#m-raumplatz'); if (sz.parentNode !== z) z.appendChild(sz);
  }
  breit.addEventListener('change', function () { if (breit.matches && S.step === 'fotos' && H.da()) go('studio'); plaetze(); kategorien(); vorschau(R.vor); });
  /* Schmale Fenster: Die Vorschau ist eingeklappt, die gelbe Leiste zeigt ein kleines Bild davon */
  function zu() { return !breit.matches && !R.vor && !document.documentElement.classList.contains('vollbild'); }
  function vorschau(an) { R.vor = !!an; $('#m-studio').classList.toggle('vzu', !R.vor); var b = $('#m-vorschauknopf'); b.setAttribute('aria-expanded', String(R.vor)); leiste(); if (R.plan) { stage.stop(); redraw(false); } }
  /* „Vorschau anzeigen“ und „Vorschau ausblenden“ stehen an derselben Stelle. In der großen Ansicht führt der Knopf dort zurück */
  function leiste() { var g = document.documentElement.classList.contains('vollbild'); $('#m-vorschautext').textContent = g ? 'Zurück' : R.vor ? 'Vorschau ausblenden' : 'Vorschau anzeigen'; }
  $('#m-vorschauknopf').onclick = function () { R.vorSelbst = true; if (document.documentElement.classList.contains('vollbild')) vollbild(false); else vorschau(!R.vor); };
  /* Tablet: Platz genug, die Vorschau steht von Anfang an offen */
  var tafel = matchMedia('(min-width:600px) and (max-width:1099px) and (min-height:501px)'); tafel.addEventListener('change', function () { vorschau(tafel.matches); }); if (tafel.matches) setTimeout(function () { vorschau(true); }, 0);
  var miniT; function mini() {
    clearTimeout(miniT); miniT = setTimeout(function () {
      if (!zu()) return; var c = $('#m-minibild'), t = document.createElement('canvas'); t.width = c.width; t.height = c.height; var fertigMini = function () { c.getContext('2d').drawImage(t, 0, 0); };
      if (R.view === 'szene') { var o = sceneOpts(); o.art = artwork(700); var P = Scene.printRect(o), f = Scene.fit(o, t.width, t.height), b = f.base, k = Math.min(t.height / (P.h * 1.35), Math.max(f.k, t.width / b.w)), w = t.width / k, h = t.height / k, X = Math.max(b.x, Math.min(b.x + b.w - w, P.x + P.w / 2 - w / 2)), Y = Math.max(b.y, Math.min(b.y + b.h - h, P.y + P.h / 2 - h / 2)); Scene.paint(t, o, { k: k, x: X, y: Y }).then(fertigMini, function () {}); }
      else { var v = motifView(true); v.paint(t, v.fit(t.width, t.height)); fertigMini(); }
    }, 60);
  }
  /* Szenen und Größen auf schmalen Fenstern: immer zwei, mit Pfeilen vor und zurück */
  function blattBahn() { return isCloth() ? $('#m-vergleich') : $('#m-raumwahl'); }
  function blattStand() {
    if (breit.matches) return; var u = blattBahn(), n = u.children.length; if (!n || !u.offsetParent) return; var s = u.scrollWidth / n, i = Math.round(u.scrollLeft / s); $('#m-blatttitel').textContent = isCloth() ? 'Kleidergröße' : 'Szene'; $('#m-blattzahl').textContent = (i + 1) + ' und ' + Math.min(n, i + 2) + ' von ' + n;
    $('#m-blattzurueck').disabled = u.scrollLeft < 8; $('#m-blattvor').disabled = u.scrollLeft + u.clientWidth > u.scrollWidth - 8; raumbilder(i);
  }
  function blaettern(r) { var u = blattBahn(), s = u.scrollWidth / u.children.length, i = Math.round(u.scrollLeft / s) + r * 2; u.scrollTo({ left: Math.max(0, i * s), behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); }
  $('#m-blattzurueck').onclick = function () { blaettern(-1); }; $('#m-blattvor').onclick = function () { blaettern(1); };
  var blattT; ['#m-raumwahl', '#m-vergleich'].forEach(function (s) { $(s).addEventListener('scroll', function () { clearTimeout(blattT); blattT = setTimeout(blattStand, 90); }, { passive: true }); });
  /* gewählte Szene in den sichtbaren Ausschnitt holen */
  function blattZu() { if (breit.matches) return; var u = blattBahn(), n = u.children.length, i = [].findIndex.call(u.children, function (l) { return l.getAttribute('aria-pressed') === 'true' || (l.firstChild && l.firstChild.checked); }); if (!n || i < 0 || !u.offsetParent) return; var s = u.scrollWidth / n, j = Math.round(u.scrollLeft / s); if (i < j || i > j + 1) u.scrollLeft = Math.max(0, i - i % 2) * s; blattStand(); }
  /* die beiden sichtbaren Räume mit dem eigenen Mosaik an der Wand */
  function raumbilder(i) {
    if (isCloth() || breit.matches || !R.plan) return; var A = null, basis = JSON.stringify([S.product, S.frame, S.wcm, S.hcm, S.margin, backKey(), motivKey()]);
    [i, i + 1].forEach(function (j) { var l = $('#m-raumwahl').children[j]; if (!l) return; var c = $('canvas', l) || $('span', l).insertBefore(el('canvas', { width: 480, height: 360 }), $('i', l)); if (c._k === basis) return; c._k = basis; A = A || artwork(900); var o = sceneOpts(), t = document.createElement('canvas'); t.width = c.width; t.height = c.height; o.room = $('input', l).value; o.wall = [0, 0]; o.art = A; var f = Scene.fit(o, t.width, t.height), Q = Scene.printRect(o), k = Math.max(t.width / f.base.w, t.height / f.base.h), oy = f.base.y + f.base.h - t.height / k; f = { k: k, x: f.base.x + f.base.w / 2 - t.width / k / 2, y: Math.max(f.base.y, Math.min(oy, Q.y - Q.h * 0.08)) }; Scene.paint(t, o, f).then(function () { c.getContext('2d').drawImage(t, 0, 0); c.classList.add('da'); }, function () { c._k = ''; }); });
  }
  $('#m-studio').classList.add('vzu');
  /* Kopf der Kategorie an den oberen Rand holen */
  function hinrollen(n, sanft) {
    var k = breit.matches ? $('.schritt[data-s=' + n + ']') : $('.stufen'), b = sanft && !Buehne.ruhig() ? 'smooth' : 'instant'; if (!k) return; if (!breit.matches && n === FOLGE[0]) { window.scrollTo({ top: 0, behavior: 'instant' }); return; } if (breit.matches) { var e = $('#m-eingaben'), y = k.offsetTop - e.offsetTop - 12, u = y + k.offsetHeight + 24; if (y < e.scrollTop || u > e.scrollTop + e.clientHeight) e.scrollTo({ top: Math.max(0, y), behavior: b }); return; }
    var v = $('#m-buehne'), K = document.querySelector('.kopf'), o = v.offsetParent ? v.getBoundingClientRect().height : 0, kopf = K.offsetParent && getComputedStyle(K).position === 'sticky' ? K.offsetHeight : 0; window.scrollTo({ top: Math.max(0, k.getBoundingClientRect().top + window.scrollY - kopf - o - 10), behavior: 'instant' });
  }
  function auf(n) { go(n && n !== 'alle' ? 'studio-' + n : 'studio'); }
  R.gesehen = {};
  function step(n) {
    if (ALLE.indexOf(n) < 0) n = 'alle'; if (n === 'alle' && !breit.matches) n = step.init ? FOLGE[0] : ALLE.indexOf(S.step) >= 0 && S.step !== 'alle' && S.pw ? S.step : FOLGE[0]; if (n === 'fotos' && breit.matches) n = 'alle'; var was = S.step, moved = was !== n; S.step = n; R.gesehen[was] = R.gesehen[n] = 1; karteZu();
    kategorien(moved && step.init); produktZeigen(); plaetze(); $('#m-buehne').dataset.s = n; if ((moved || !step.init) && SICHT[n]) R.view = SICHT[n];
    sync(); save(); blattZu(); if (moved || !step.init) { if (n !== 'alle') hinrollen(n, step.init); else if (moved && step.init && !breit.matches) hinrollen(was, false); } step.init = 1; rechnen();   /* beim ersten Öffnen bleibt die Seite oben, sonst verschwindet auf dem Tablet der Umschalter hinter der Vorschau */
  }
  /* Kopfzeilen der Kategorien: offen, erledigt, als Nächstes dran */
  var UNTER = { produkt: '', haupt: 'ausschnitt', kacheln: 'kachelart', farben: 'angleichung' };
  function kategorien(wechsel) {
    var n = S.step, dran = !S.pw ? 'produkt' : !R.haupt ? 'haupt' : !breit.matches && !R.fotos.length ? 'fotos' : ['kacheln', 'farben', 'datei'].filter(function (k) { return !R.gesehen[k]; })[0];
    $$('.schritt').forEach(function (s) {
      var k = s.dataset.s, on = k === n, b = $('.hauptkopf button', s), l = $('.hauptleib', s), war = !l.hidden; b.setAttribute('aria-expanded', String(on)); s.classList.toggle('offen', on); s.classList.toggle('dran', !on && k === dran); l.hidden = !on;
      if (on && !war) { l.classList.toggle('rein', !!wechsel); var u = k === 'produkt' ? (!S.pw ? 'produktart' : '') : k === 'haupt' && !R.haupt ? '' : UNTER[k]; $$('details.unter', l).forEach(function (d) { d.open = d.dataset.u === u; }); }
    }); fuss(n);
  }
  /* Fußleiste auf schmalen Fenstern: links immer zurück, rechts der nächste Punkt */
  var FOLGE = ALLE.slice(0, 6), PUNKT = { produkt: 'Produkt', haupt: 'Hauptbild', fotos: 'Fotos', kacheln: 'Kacheln', farben: 'Farben', datei: 'Druckdatei' };
  var stufen; function fuss(n) { if (n === 'alle') return; stufen = stufen || Stufen($('.schritt'), FOLGE, function (k) { return T(PUNKT[k]); }, auf); stufen(n); var nx = FOLGE[FOLGE.indexOf(n) + 1], f = $('#m-fertigknopf'); $('#m-menueknopf').textContent = n === FOLGE[0] ? 'Startseite' : 'Zurück'; f.hidden = false; f.textContent = nx ? 'Weiter: ' + T(PUNKT[nx]) : 'Original bestellen'; f.dataset.n = nx || ''; }
  $$('.hauptkopf button').forEach(function (b) { var n = b.id.slice(4); b.onclick = function () { if (breit.matches) auf(S.step === n ? '' : n); }; });
  $('#m-fertigknopf').onclick = function () { if (S.step === 'produkt' && !S.pw) { var w = $('.produktwahl'); w.classList.remove('stups'); void w.offsetWidth; w.classList.add('stups'); w.scrollIntoView({ block: 'center' }); return; } if (this.dataset.n) { auf(this.dataset.n); return; } var sp = $('#m-speichern'), z = $('#m-agbzeile'), a = $('#m-agbja'); if (sp && !sp.disabled && a.checked) { sp.click(); return; } z.classList.remove('stups'); void z.offsetWidth; z.classList.add('stups'); (a.checked ? sp : z).scrollIntoView({ block: 'center', behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); if (!a.checked) a.focus({ preventScroll: true }); }; $('#m-menueknopf').onclick = function () { var i = FOLGE.indexOf(S.step); if (i < 1) go('start'); else auf(FOLGE[i - 1]); };
  $$('details.unter').forEach(function (d) { d.addEventListener('toggle', function () {
    if (!d.open) return; $$('details.unter[open]', d.parentNode).forEach(function (o) { if (o !== d) o.open = false; }); var u = d.dataset.u; if (u === 'raum' || u === 'groesse') { blattZu(); blattStand(); if (isCloth()) sizes(); } if (u === 'raum' || u === 'groesse' || u === 'person') { if (R.view !== 'szene') { R.view = 'szene'; sync(); redraw(true); } }
    var L = d.closest('.hauptleib'); if (L && breit.matches) { var e = $('#m-eingaben'), y = d.getBoundingClientRect(), r = e.getBoundingClientRect(); if (y.bottom > r.bottom - 8) e.scrollBy({ top: Math.min(y.bottom - r.bottom + 16, y.top - r.top - 8), behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); }
  }); });
  function unter(u) { var d = $('details.unter[data-u=' + u + ']'); if (d) d.open = true; }

  /* ---------- 1 Produkt ---------- */
  PRODUCTS.forEach(function (p) { var b = el('button', { type: 'button', 'data-p': p.id }, bild(p) + '<span>' + p.name + '</span>'); b.onclick = function () { S.pw = true; set('product', p.id); produktZeigen(); plaetze(); kategorien(); unter(isCloth() ? 'stoff' : 'format'); hinrollen('produkt', true); var d = $('details.unter[open] summary', $('#m-l-produkt')); if (d) d.focus({ preventScroll: true }); }; $('#m-produktwahl').appendChild(b); });
  function produktZeigen() {
    $$('#m-produktwahl button').forEach(function (b) { b.setAttribute('aria-pressed', String(S.pw && b.dataset.p === S.product)); }); $('#m-hgtitel').textContent = isCloth() ? 'Fläche hinter dem Mosaik' : 'Hintergrund';
    $('#m-klartext span').textContent = 'Transparent heißt: Hier wird nichts gedruckt. ' + (isCloth() ? 'Rund um Dein Mosaik und in den Fugen siehst Du den Stoff.' : S.product === 'acryl' ? 'Rund um Dein Mosaik und in den Fugen bleibt das Glas durchsichtig.' : S.product === 'metall' ? 'Rund um Dein Mosaik und in den Fugen siehst Du das blanke Aluminium.' : 'Rund um Dein Mosaik und in den Fugen bleibt es weiß.');
  }
  Scene.rooms.forEach(function (r) { $('#m-raumwahl').appendChild(el('label', { title: r.name }, '<input type="radio" name="m-room" data-k="room" value="' + r.id + '"><span><img src="img/raum/klein/' + r.id + '.webp" alt="" width="360" height="270"><i>' + r.name + '</i></span>')); });
  Scene.sizes.forEach(function (s) { $('#m-groessen').appendChild(el('label', {}, '<input type="radio" name="m-size" data-k="size" value="' + s + '"><span>' + s + '</span>')); });
  CLOTH.forEach(function (c) { $('#m-stoffe').appendChild(el('label', { title: c[1] }, '<input type="radio" name="m-gcolor" data-k="gcolor" value="' + c[0] + '" aria-label="' + c[1] + '"><span style="background:' + c[0] + '"></span>')); });
  /* Person: Geschlecht, Körpergröße, Figur */
  [['frau', 'Frau'], ['mann', 'Mann']].forEach(function (q) { $('#m-wahlwho').appendChild(el('label', {}, '<input type="radio" name="m-who" data-k="who" value="' + q[0] + '"><span><img src="img/person/klein/' + q[0] + '_mittel.webp" alt="" width="240" height="319">' + q[1] + '</span>')); });
  [['klein', 'Klein', .74], ['mittel', 'Mittel', .87], ['gross', 'Groß', 1]].forEach(function (q) { $('#m-wahlheight').appendChild(el('label', {}, '<input type="radio" name="m-height" data-k="height" value="' + q[0] + '"><span><svg viewBox="0 0 40 84" aria-hidden="true"><path class="mass" d="M33 82V' + (82 - 78 * q[2]).toFixed(1) + 'M30 82h6M30 ' + (82 - 78 * q[2]).toFixed(1) + 'h6"/><g transform="translate(15 82) scale(' + q[2] + ')"><circle cx="0" cy="-70" r="7.500"/><path d="M-9-59h18l3 27h-5l-2-14v46h-4v-26h-2v26h-4v-46l-2 14h-5z"/></g></svg>' + q[1] + '</span>')); });
  [['schmal', 'Schmal'], ['mittel', 'Mittel'], ['korpulent', 'Korpulent']].forEach(function (q) { $('#m-wahlbuild').appendChild(el('label', {}, '<input type="radio" name="m-build" data-k="build" value="' + q[0] + '"><span><img data-figur="' + q[0] + '" alt="" width="240" height="319">' + q[1] + '</span>')); });
  function personen() { $$('[data-figur]').forEach(function (i) { var u = 'img/person/klein/' + S.who + '_' + i.dataset.figur + '.webp'; if (i.getAttribute('src') !== u) i.setAttribute('src', u); }); }
  function setProduct(p) {
    var alt = S.product, warStoff = isCloth(); S.product = p; if (alt === p) return; if (isCloth()) { S.side = 'vorn'; if (!warStoff) { S.wandOut = S.out; S.out = 'ohne'; if (!S.sizeFix) S.size = Scene.natural[S.who][S.build]; S.kachel = Math.min(S.kachel, 14); } } else if (warStoff) { if (S.wandOut) S.out = S.wandOut; if (S.kachel < 18) S.kachel = 20; } autoPrint();
  }
  /* Formate als Auswahlliste, dazu hoch oder quer. Eigene Maße stehen immer daneben, dann zeigt die Liste „Benutzerdefiniert“ */
  function formats() {
    if (isCloth()) return; var w = $('#m-formatwahl'), quer = S.wcm > S.hcm, lo = Math.min(S.wcm, S.hcm), hi = Math.max(S.wcm, S.hcm), k = S.product + quer; function mass(q) { return quer ? de(q.h) + ' × ' + de(q.b) : de(q.b) + ' × ' + de(q.h); }
    if (w._k !== k) { w._k = k; w.innerHTML = ''; formatliste(S.product).forEach(function (g) { var o = el('optgroup'); o.label = g[0]; g[1].forEach(function (q) { var p = el('option'); p.value = q.b + 'x' + q.h; p.textContent = mass(q) + ' cm' + (q.n ? ', ' + q.n : ''); o.appendChild(p); }); w.appendChild(o); }); var e = el('option'); e.value = 'eigen'; e.textContent = 'Benutzerdefiniert'; w.insertBefore(e, w.firstChild); }
    var v = lo + 'x' + hi, da = $$('option', w).some(function (o) { return o.value === v; }), eigen = !da || R.eigenmass; w.value = eigen ? 'eigen' : v; $('#m-lage').hidden = lo === hi; $$('#m-lage input').forEach(function (i) { i.checked = (i.value === 'quer') === quer; });
  }
  $('#m-formatwahl').onchange = function () { if (this.value === 'eigen') { R.eigenmass = true; sync(); $('#m-eigenmass input').focus({ preventScroll: true }); return; } R.eigenmass = false; var q = this.value.split('x').map(Number), quer = S.wcm > S.hcm; S.wcm = quer ? q[1] : q[0]; S.hcm = quer ? q[0] : q[1]; R.view = 'szene'; changed(); };
  $('#m-lage').onchange = function (e) { var quer = e.target.value === 'quer'; S.lagefest = true; if (quer !== S.wcm > S.hcm) { var t = S.wcm; S.wcm = S.hcm; S.hcm = t; } R.view = 'szene'; changed(); };
  function placements() { // übliche Lagen auf dem Stoff
    var b = $('#m-lagen'), g = Scene.garment(clothOpts()), l = S.side === 'vorn' ? [['Brust', 0, 0, 0], ['Kleines Logo', 9, g.half * 0.19, S.product === 'tshirt' ? 1 : 0], ['Tiefer', 0, 0, 8]] : [['Oben', 0, 0, 0], ['Mitte', 0, 0, S.product === 'hoodie' ? 4 : 9], ['Nacken', 9, 0, -20], ['Unten', 20, 0, 40]], key = S.side + S.product; if (b._k === key) return; b._k = key; b.innerHTML = ''; l.forEach(function (q) { var k = el('button', { type: 'button', class: 'knopf rand klein' }, q[0]); k.onclick = function () { if (q[1]) { S.printW = q[1]; S.printAuto = false; } else { S.printAuto = true; autoPrint(); } S.pos[S.side] = [q[2], q[3]]; clampPos(); changed(); }; b.appendChild(k); });
  }
  function clampPos() { if (!isCloth()) return; var m = layout(), o = clothOpts(); o.artW = m.w; o.artH = m.h; var g = Scene.garment(o); S.pos[S.side] = [Math.round(g.dxcm * 10) / 10, Math.round(g.dycm * 10) / 10]; return g; }
  $('#m-wandmitte').onclick = function () { S.wall = [0, 0]; changed(); };
  /* zehn fertige Hintergründe */
  Grund.muster.forEach(function (m) { var b = el('button', { type: 'button', 'data-m': m[0] }, '<canvas width="200" height="160"></canvas><span>' + m[1] + '</span>'); b.onclick = function () { set('bmuster', m[0]); }; $('#m-musterwahl').appendChild(b); });
  function musterBilder() { var k = [S.base, S.base2, S.ob, S.ok].join(), box = $('#m-musterwahl'); $$('button', box).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.m === S.bmuster)); }); if (box._k === k || S.out !== 'muster') return; box._k = k; $$('button', box).forEach(function (b) { var o = grund(); o.art = 'muster'; o.muster = b.dataset.m; Grund.male($('canvas', b).getContext('2d'), o, 0, 0, 420, 420); }); }


  /* ---------- Bilder laden ---------- */
  function lesen(f, max) { return createImageBitmap(f, { imageOrientation: 'from-image' }).catch(function () { return new Promise(function (ok, nein) { var i = new Image(), u = URL.createObjectURL(f); i.onload = function () { URL.revokeObjectURL(u); ok(i); }; i.onerror = function () { URL.revokeObjectURL(u); nein(new Error('Bild')); }; i.src = u; }); }).then(function (b) { var k = Math.min(1, max / Math.max(b.width, b.height)), c = Pfeil.mk(b.width * k, b.height * k), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, c.width, c.height); c._w = b.width; c._h = b.height; c._id = ++lesen.n; if (b.close) b.close(); return c; }); } lesen.n = 0;
  /* Vor dem ersten eigenen Bild bestätigen, dass es verwendet werden darf. Gilt bis zum Neuladen der Seite, wird nicht gespeichert. */
  var rechteOk = false, rechteFuer = null, rechteDlg = $('#m-rechte');
  function rechteFragen(inp) { rechteFuer = inp; $('#m-rechtefehler').textContent = ''; $('#m-rechteja').checked = rechteOk; $('#m-rechteweiter').textContent = !inp ? 'Verstanden' : inp.files && inp.files.length ? 'Bild verwenden' : 'Bild auswählen'; $('#m-rechtehaken').hidden = $('#m-rechtenein').hidden = !inp; rechteDlg.showModal(); $('#m-rt').focus(); }
  ['#m-hauptdatei', '#m-fotodateien', '#m-fotoordner', '#m-hintergrunddatei'].forEach(function (id) {
    var inp = $(id); inp.addEventListener('click', function (e) { if (!rechteOk) { e.preventDefault(); rechteFragen(inp); } });
    inp.addEventListener('change', function (e) { if (!rechteOk) { e.stopImmediatePropagation(); if (inp.files.length) rechteFragen(inp); } });
  });
  $$('[data-rechte]').forEach(function (b) { b.onclick = function () { rechteFragen(null); }; });
  $('#m-rechteja').onchange = function () { if (this.checked) $('#m-rechtefehler').textContent = ''; };
  $('#m-rechtenein').onclick = function () { rechteDlg.close(); };
  rechteDlg.addEventListener('close', function () { if (rechteFuer && !rechteOk) rechteFuer.value = ''; rechteFuer = null; });
  $('#m-rechteform').addEventListener('submit', function (e) {
    e.preventDefault(); var inp = rechteFuer; if (!inp) { rechteDlg.close(); return; }
    if (!$('#m-rechteja').checked) { $('#m-rechtefehler').textContent = 'Hochladen nur nach Bestätigung und Anerkennung der Nutzungsbedingungen möglich.'; $('#m-rechteja').focus(); return; }
    rechteOk = true; rechteDlg.close(); if (inp.files.length) inp.dispatchEvent(new Event('change', { bubbles: true })); else inp.click();
  });
  /* Dateien, die auf die Seite gezogen werden: eine auf das Hauptbild, viele zu den Fotos */
  function zieh(box, inp) { ['dragenter', 'dragover'].forEach(function (n) { box.addEventListener(n, function (e) { e.preventDefault(); box.classList.add('drueber'); }); }); ['dragleave', 'drop'].forEach(function (n) { box.addEventListener(n, function (e) { e.preventDefault(); box.classList.remove('drueber'); }); }); box.addEventListener('drop', function (e) { var d = e.dataTransfer; if (!d || !d.files.length) return; inp.files = d.files; inp.dispatchEvent(new Event('change', { bubbles: true })); }); }
  zieh($('#m-hauptfeld'), $('#m-hauptdatei')); zieh($('#m-fotobox'), $('#m-fotodateien')); ['dragover', 'drop'].forEach(function (n) { window.addEventListener(n, function (e) { if (H.da()) e.preventDefault(); }); });

  /* ---------- 2 Hauptbild ---------- */
  function meldung(id, t, bad) { var m = $(id); m.className = 'meldung' + (bad ? ' fehler' : ''); m.textContent = t; }
  var UNLESBAR = 'Dieses Bild kann Dein Browser nicht öffnen. Speichere es als JPG oder PNG und versuche es noch einmal.';
  $('#m-hauptdatei').addEventListener('change', function () { var f = this.files[0]; if (!f) return; meldung('#m-hauptmeldung', 'Bild wird geladen …'); this.value = ''; lesen(f, 3200).then(hauptNehmen).then(function () { meldung('#m-hauptmeldung', Math.max(R.haupt._w, R.haupt._h) < 900 ? 'Das Bild ist klein. Für ein Mosaik reicht es, für einen klaren Bereich nimm lieber ein größeres.' : lichtHinweis()); }).catch(function () { meldung('#m-hauptmeldung', UNLESBAR, true); }); });
  /* Zu dunkle oder flaue Hauptbilder werden im Mosaik schwer erkennbar */
  function lichtHinweis() {
    var c = Pfeil.mk(48, 48), x = c.getContext('2d', { willReadFrequently: true }), p, i, g, s = 0, q = 0, n = 2304; x.imageSmoothingQuality = 'high'; x.drawImage(R.haupt, 0, 0, 48, 48); p = x.getImageData(0, 0, 48, 48).data; for (i = 0; i < p.length; i += 4) { g = .3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2]; s += g; q += g * g; } s /= n; q = Math.sqrt(Math.max(0, q / n - s * s));
    return s < 62 ? 'Das Bild ist recht dunkel. Unter „Bild einstellen“ kannst Du es aufhellen.' : q < 30 ? 'Das Bild hat wenig Kontrast. Unter „Bild einstellen“ kannst Du ihn erhöhen.' : '';
  }
  function hauptNehmen(c) {
    R.haupt = c; S.hz = 1; S.hx = S.hy = 0.5; S.hdreh = 0; S.hspiegel = false; S.klar = false; S.hb = S.hk = S.hs = 0; var quer = c.width > c.height * 1.04, hoch = c.height > c.width * 1.04; if (!S.lagefest && (quer && S.hcm > S.wcm || hoch && S.wcm > S.hcm)) { var t = S.wcm; S.wcm = S.hcm; S.hcm = t; } S.verh = quer ? 'quer' : hoch ? 'hoch' : 'quadrat'; autoPrint();
    R.view = 'motiv'; R.neu = true; kategorien(); changed(true); if (S.step === 'haupt') { $$('#m-l-haupt details.unter').forEach(function (d) { d.open = d.dataset.u === 'ausschnitt'; }); }
  }
  /* Hauptbild auf die Mosaikfläche zuschneiden, drehen und einstellen */
  function hauptBild(w, h) {
    var im = haupt(), c = Pfeil.mk(w, h), x = c.getContext('2d', { willReadFrequently: true }), q = S.hdreh % 180 !== 0, iw = q ? im.height : im.width, ih = q ? im.width : im.height, d = decken(iw, ih, c.width, c.height, S.hz, S.hx, S.hy); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.save(); x.translate(d.x + d.w / 2, d.y + d.h / 2); if (S.hspiegel) x.scale(-1, 1); x.rotate(S.hdreh * Math.PI / 180); x.drawImage(im, -(q ? d.h : d.w) / 2, -(q ? d.w : d.h) / 2, q ? d.h : d.w, q ? d.w : d.h); x.restore(); return stellen(c, S.hb, S.hk, S.hs, S.hl);
  }
  /* Helligkeit, Kontrast, Sättigung und Farbstil */
  function stellen(c, b, k, s, l) {
    if (!b && !k && !s && l === 'farbe') return c; var x = c.getContext('2d', { willReadFrequently: true }), I = x.getImageData(0, 0, c.width, c.height), p = I.data, kk = k >= 0 ? 1 + k / 100 * 1.4 : 1 + k / 100 * .8, bb = b * 1.1, ss = l === 'farbe' ? s >= 0 ? 1 + s / 100 * 1.6 : 1 + s / 100 : 0, i, g, r, gr, bl, A = l === 'sepia' ? [38, 22, 10] : [22, 20, 26], B = l === 'sepia' ? [255, 238, 208] : [255, 214, 60];
    for (i = 0; i < p.length; i += 4) { r = (p[i] - 128) * kk + 128 + bb; gr = (p[i + 1] - 128) * kk + 128 + bb; bl = (p[i + 2] - 128) * kk + 128 + bb; g = .3 * r + .59 * gr + .11 * bl; if (l === 'sepia' || l === 'gelb') { g = Math.max(0, Math.min(1, g / 255)); p[i] = A[0] + (B[0] - A[0]) * g; p[i + 1] = A[1] + (B[1] - A[1]) * g; p[i + 2] = A[2] + (B[2] - A[2]) * g; } else { p[i] = g + (r - g) * ss; p[i + 1] = g + (gr - g) * ss; p[i + 2] = g + (bl - g) * ss; } } x.putImageData(I, 0, 0); return c;
  }
  $('#m-hdrehen').onclick = function () { S.hdreh = (S.hdreh + 90) % 360; changed(true); }; $('#m-hspiegeln').onclick = function () { S.hspiegel = !S.hspiegel; changed(true); }; $('#m-hzurueck').onclick = function () { S.hb = S.hk = S.hs = 0; S.hl = 'farbe'; changed(true); };
  /* Außenform: Umriss in einer Fläche von w mal h */
  function umriss(art, w, h) {
    var P = new Path2D(), m = Math.min(w, h), cx = w / 2, cy = h / 2, i, a, r; if (art === 'rund') { if (P.roundRect) P.roundRect(0, 0, w, h, m * .12); else P.rect(0, 0, w, h); } else if (art === 'kreis') P.arc(cx, cy, m / 2, 0, 7); else if (art === 'oval') P.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7);
    else if (art === 'herz') { var s = Math.min(w, h * 1.1), X = cx - s / 2, Y = cy - s / 2.2, q = function (u, v) { return [X + u * s, Y + v * s / 1.1]; }, b = function (p1, p2, p3) { P.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]); }, o = q(.5, .24); P.moveTo(o[0], o[1]); b(q(.42, .02), q(0, -.06), q(0, .34)); b(q(0, .62), q(.33, .78), q(.5, 1)); b(q(.67, .78), q(1, .62), q(1, .34)); b(q(1, -.06), q(.58, .02), q(.5, .24)); }
    else if (art === 'wabe') for (i = 0; i < 6; i++) { a = i / 6 * 6.2832; r = Math.min(w / 2, h / 1.7321); P[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    else if (art === 'stern') for (i = 0; i < 10; i++) { a = i / 10 * 6.2832 - 1.5708; r = Math.min(w / 1.902, h / 1.809) * (i % 2 ? .52 : 1); P[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.min(w / 1.902, h / 1.809) * .095 + Math.sin(a) * r); }
    else if (art === 'blume') for (i = 0; i <= 120; i++) { a = i / 120 * 6.2832; r = m / 2 * (.8 + .2 * Math.cos(6 * a)); P[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    else if (art === 'haus') { var e = Math.min(w, h * 1.05), l = cx - e / 2, t = cy - e / 2.1, u = e / 1.05; [[.5, 0], [1, .42], [.9, .42], [.9, 1], [.1, 1], [.1, .42], [0, .42]].forEach(function (p, j) { P[j ? 'lineTo' : 'moveTo'](l + p[0] * e, t + p[1] * u); }); }
    else P.rect(0, 0, w, h); P.closePath(); return P;
  }
  function formFuellen(x, w, h) { // Außenform als Fläche zeichnen
    if (S.aussen !== 'wort') { x.fill(umriss(S.aussen, w, h)); return; } var t = (Sperre.rein(S.wort.trim()) || '50').slice(0, 12); x.save(); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = '400 100px Dela'; var m = x.measureText(t), tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, k = Math.min(w / tw, h / th); x.translate(w / 2, h / 2); x.scale(k, k); x.fillText(t, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); x.restore();
  }
  function maske(w, h) { var c = Pfeil.mk(w, h), x = c.getContext('2d'); x.fillStyle = '#000'; formFuellen(x, c.width, c.height); return c; }
  AUSSEN.forEach(function (f) { var c = '<canvas width="96" height="96"></canvas>', b = el('button', { type: 'button', 'data-a': f[0] }, c + '<span>' + f[1] + '</span>'); b.onclick = function () { set('aussen', f[0]); if (f[0] === 'wort') $('#m-wortfeld input').focus({ preventScroll: true }); }; $('#m-aussenwahl').appendChild(b); });
  function aussenBilder() { $$('#m-aussenwahl button').forEach(function (b) { var c = $('canvas', b), k = b.dataset.a + (b.dataset.a === 'wort' ? S.wort : ''); if (c._k === k) return; c._k = k; var x = c.getContext('2d'), alt = S.aussen; x.clearRect(0, 0, 96, 96); x.save(); x.translate(8, b.dataset.a === 'rechteck' || b.dataset.a === 'rund' || b.dataset.a === 'oval' ? 18 : 8); x.fillStyle = '#1b1a1f'; S.aussen = b.dataset.a; try { formFuellen(x, 80, b.dataset.a === 'rechteck' || b.dataset.a === 'rund' || b.dataset.a === 'oval' ? 60 : 80); } finally { S.aussen = alt; } x.restore(); }); }

  /* ---------- 3 Fotos ---------- */
  var STERN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.300 6.900.7-5.200 4.600 1.500 6.800L12 17.400l-6.100 3.500 1.500-6.800L2.200 9.500l6.900-.7z"/></svg>', MUELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/></svg>';
  var ladeJob = 0;
  function ladeFotos(liste) {
    var L = [].filter.call(liste, function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif|avif|gif|bmp)$/i.test(f.name); }), platz = HOECHST - R.fotos.length, zuviel = Math.max(0, L.length - platz), kaputt = 0, i = 0, fertig = 0, job = ++ladeJob, bar = $('#m-fotofortschritt'); L = L.slice(0, platz); if (!L.length) { meldung('#m-fotomeldung', zuviel ? 'Mehr als 1.000 Fotos gehen nicht.' : 'Darin waren keine Bilder.', true); return; }
    var TH = R.fotos.length + L.length > 350 ? 176 : 256; bar.hidden = false; bar.value = 0; meldung('#m-fotomeldung', 'Fotos werden geladen …');
    function eins() { if (i >= L.length) return Promise.resolve(); var f = L[i++]; return lesen(f, TH).then(function (c) { if (job !== ladeJob && !R.fotos) return; var o = { id: 'f' + c._id, file: f, name: f.name, w: c._w, h: c._h, bild: c, g: 1 }; R.fotos.push(o); kachelDazu(o); return merkmal(o); }).catch(function () { kaputt++; }).then(function () { fertig++; bar.value = fertig / L.length; if (fertig % 12 === 0) fotoStand(); return new Promise(function (r) { setTimeout(r, 0); }).then(eins); }); }
    Promise.all([eins(), eins(), eins()]).then(function () { bar.hidden = true; doppelte(); meldung('#m-fotomeldung', (kaputt ? kaputt === 1 ? 'Ein Bild konnte Dein Browser nicht öffnen. ' : kaputt + ' Bilder konnte Dein Browser nicht öffnen. ' : '') + (zuviel ? 'Mehr als 1.000 Fotos gehen nicht, ' + zuviel + ' blieben draußen.' : ''), !!kaputt); fotoStand(); R.neu = true; kategorien(); changed(true); });
  }
  $('#m-fotodateien').addEventListener('change', function () { var l = [].slice.call(this.files); this.value = ''; if (l.length) ladeFotos(l); }); $('#m-fotoordner').addEventListener('change', function () { var l = [].slice.call(this.files); this.value = ''; if (l.length) ladeFotos(l); }); $('#m-ordnerknopf').hidden = !('webkitdirectory' in $('#m-fotoordner')) || matchMedia('(pointer:coarse)').matches;
  function licht(c) { var k = licht.c || (licht.c = Pfeil.mk(8, 8)), x = k.getContext('2d', { willReadFrequently: true }), p, i, s = 0; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, 8, 8); p = x.getImageData(0, 0, 8, 8).data; for (i = 0; i < 256; i += 4) s += .3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2]; return s / 64; }
  /* Ohne dunkle Fotos fehlen Haare und Schatten, ohne helle fehlt der Himmel */
  function mischung() { var n = R.fotos.length, d = R.fotos.filter(function (o) { return o.licht < 80; }).length / n, h = R.fotos.filter(function (o) { return o.licht > 160; }).length / n; return d < .05 ? 'Nimm noch ein paar dunkle Fotos dazu, zum Beispiel vom Abend oder aus dem Wald.' : h < .05 ? 'Nimm noch ein paar helle Fotos dazu, zum Beispiel Himmel, Schnee oder Strand.' : ''; }
  function kachelDazu(o) {
    var u = $('#m-fotoliste'), li = el('li', { 'data-id': o.id }), c = Pfeil.mk(112, 112), x = c.getContext('2d'), d = decken(o.bild.width, o.bild.height, 112, 112, 1, .5, .4); x.imageSmoothingQuality = 'high'; x.drawImage(o.bild, d.x, d.y, d.w, d.h); li.appendChild(c); o.licht = licht(c);
    var a = el('button', { type: 'button', class: 'lieb', 'aria-pressed': 'false', 'aria-label': 'Lieblingsfoto', title: 'Lieblingsfoto: kommt öfter vor' }, STERN), b = el('button', { type: 'button', class: 'fort', 'aria-label': 'Foto entfernen', title: 'Foto entfernen' }, MUELL); a.onclick = function () { o.g = o.g === 3 ? 1 : 3; a.setAttribute('aria-pressed', String(o.g === 3)); li.classList.toggle('liebling', o.g === 3); changed(true); }; b.onclick = function () { weg([o]); }; li.appendChild(a); li.appendChild(b); u.appendChild(li); o.li = li;
  }
  function weg(l) { l.forEach(function (o) { var i = R.fotos.indexOf(o); if (i >= 0) R.fotos.splice(i, 1); if (o.li) o.li.remove(); }); S.fest = []; doppelte(); fotoStand(); kategorien(); changed(true); }
  $('#m-fotosleeren').onclick = function () { if (R.fotos.length) weg(R.fotos.slice()); meldung('#m-fotomeldung', ''); };
  /* fast gleiche Bilder finden, sie stören im Mosaik */
  function doppelte() { var D = [], l = R.fotos, i, j; if (window.Mosaik && Mosaik.gleich) for (i = 1; i < l.length; i++) for (j = 0; j < i; j++) if (l[i].m && l[j].m && D.indexOf(l[j]) < 0 && Math.abs(l[i].w / l[i].h - l[j].w / l[j].h) < .02 && Mosaik.gleich(l[i].m, l[j].m) > .985) { D.push(l[i]); break; } R.doppelt = D; var b = $('#m-doppelt'); b.hidden = !D.length; $('span', b).textContent = D.length === 1 ? 'Ein Foto ist doppelt.' : D.length + ' Fotos sind doppelt.'; }
  $('#m-doppelt button').onclick = function () { weg(R.doppelt || []); };
  function fotoStand() {
    var n = R.fotos.length; $('#m-fotozahl2').textContent = n || ''; $('#m-fotoleer').hidden = !!n; $('#m-fotoliste').hidden = !n; $('#m-fotosleeren').hidden = !n; $('#m-auffuellen').hidden = !n || n >= MIND;
    $('#m-fotozahl').textContent = !n ? 'Noch Beispielfotos. Nimm mindestens 30 eigene.' : n < MIND ? 'Noch ' + (MIND - n) + ' bis zum Mindestmaß von 30' : mischung() || (n < 100 ? 'Gut. Ab 100 wird es abwechslungsreicher.' : 'Sehr gut, viel Abwechslung.');
  }

  /* ---------- 4 Kacheln ---------- */
  function kachelIcon(id) { // kleines Muster je Kachelform, 48 mal 48
    var d = '', i, j; function P(l) { d += 'M' + l.map(function (p) { return p.map(function (v) { return +v.toFixed(1); }).join(' '); }).join('L') + 'Z'; } function B(x, y, w, h) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]); } function K(x, y, r) { d += 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z'; }
    if (id === 'quadrat') for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) B(4 + i * 14, 4 + j * 14, 12, 12); else if (id === 'quer') for (i = 0; i < 2; i++) for (j = 0; j < 3; j++) B(4 + i * 21, 4 + j * 14, 19, 12); else if (id === 'hoch') for (i = 0; i < 3; i++) for (j = 0; j < 2; j++) B(4 + i * 14, 4 + j * 21, 12, 19); else if (id === 'ziegel') { [[4, 19], [25, 19]].forEach(function (q) { B(q[0], 4, q[1], 12); B(q[0], 32, q[1], 12); }); B(4, 18, 8.5, 12); B(14.5, 18, 19, 12); B(35.5, 18, 8.5, 12); }
    else if (id === 'parkett') { B(4, 4, 19, 12); B(25, 4, 12, 19); B(4, 18, 12, 26); B(18, 18, 5, 5); B(39, 4, 5, 19); B(18, 25, 26, 9); B(18, 36, 12, 8); B(32, 36, 12, 8); } else if (id === 'detail') { B(4, 4, 26, 26); B(32, 4, 12, 12); B(32, 18, 12, 12); for (i = 0; i < 3; i++) B(4 + i * 14, 32, 12, 12); }
    else if (id === 'wabe') [[14, 12], [34, 12], [4, 28.500], [24, 28.500], [44, 28.500]].forEach(function (q) { P([0, 1, 2, 3, 4, 5].map(function (n) { var a = n / 6 * 6.2832 + .5236; return [Math.max(2, Math.min(46, q[0] + Math.cos(a) * 10.500)), q[1] + Math.sin(a) * 10.500 + 4]; })); }); else if (id === 'kreis') [[11, 12], [24, 12], [37, 12], [17.500, 24], [30.500, 24], [11, 36], [24, 36], [37, 36]].forEach(function (q) { K(q[0], q[1], 5.900); });
    else if (id === 'raute') [[24, 10], [10, 24], [24, 38], [38, 24]].forEach(function (q) { P([[q[0], q[1] - 12.500], [q[0] + 12.500, q[1]], [q[0], q[1] + 12.500], [q[0] - 12.500, q[1]]]); }); else if (id === 'dreieck') { P([[4, 23], [15, 5], [26, 23]]); P([[17, 5], [39, 5], [28, 23]]); P([[30, 23], [41, 5], [44, 23]]); P([[4, 25], [26, 25], [15, 43]]); P([[17, 43], [28, 25], [39, 43]]); P([[30, 25], [44, 25], [41, 43]]); }
    else if (id === 'puzzle') return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 4h18v6a4 4 0 1 0 0 7v6h-6a4 4 0 1 0-7 0H4zM24 4h20v19h-7a4 4 0 1 1-7 0h-6v-4a6 6 0 1 0 0-11zM4 25h3a6 6 0 1 0 11 0h4v6a4 4 0 1 1 0 7v6H4zM24 25h4a6 6 0 1 0 11 0h5v19H24v-4a6 6 0 1 0 0-11z"/></svg>'; else if (id === 'herz') [[14, 14], [34, 14], [24, 34]].forEach(function (q) { d += 'M' + q[0] + ' ' + (q[1] + 9) + 'c-3-4-10-6-10-12 0-6 8-7 10-2 2-5 10-4 10 2 0 6-7 8-10 12Z'; });
    else return '<svg viewBox="0 0 48 48" aria-hidden="true"><g><rect x="5" y="7" width="20" height="16" transform="rotate(-9 15 15)"/><rect x="24" y="5" width="19" height="15" transform="rotate(7 33 12)"/><rect x="6" y="26" width="18" height="17" transform="rotate(6 15 34)"/><rect x="24" y="23" width="20" height="19" transform="rotate(-6 34 32)"/></g></svg>'; return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  KACHELN.forEach(function (k) { var b = el('button', { type: 'button', 'data-kf': k[0] }, kachelIcon(k[0]) + '<span>' + k[1] + '</span>'); b.onclick = function () { if (k[0] === 'chaos' && !S.rahmen) S.rahmen = 0.8; else if (S.form === 'chaos' && k[0] !== 'chaos' && S.rahmen === 0.8) S.rahmen = 0; set('form', k[0]); }; $('#m-kachelwahl').appendChild(b); });
  $('#m-neumischen').onclick = $('#m-neumischen2').onclick = function () { S.seed++; R.neu = true; changed(true); };
  /* Tippen auf eine Kachel: Foto ansehen, öfter zeigen, austauschen oder weglassen */
  S.fest = S.fest || [];
  function kachelBei(cx, cy) { var P = R.plan, L = layout(), x = (cx - L.m) * 10, y = (cy - L.m) * 10, best = -1, bd = 1e9; if (!P) return -1; for (var i = P.n - 1; i >= 0; i--) { var dx = Math.abs(x - P.x[i]) / (P.w[i] / 2), dy = Math.abs(y - P.y[i]) / (P.h[i] / 2), d = Math.max(dx, dy); if (d <= 1 && dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = i; if (S.form === 'chaos') break; } } return best; }
  function kachelRahmen(i) { var P = R.plan, L = layout(); return [L.m + (P.x[i] - P.w[i] / 2) / 10, L.m + (P.y[i] - P.h[i] / 2) / 10, P.w[i] / 10, P.h[i] / 10]; }
  function tippe(x, y, cx, cy) {
    if (R.view !== 'motiv') return; var i = kachelBei(x, y), F = R.planFotos, o = i >= 0 && F && F[R.plan.foto[i]]; if (!o || imPfeil(x, y)) { karteZu(); return; } stage.marke(kachelRahmen(i)); var eigen = R.fotos.indexOf(o) >= 0;
    karteAuf(eigen ? 'Dieses Foto' : 'Beispielfoto', function (b) {
      var c = Pfeil.mk(o.bild.width, o.bild.height); c.getContext('2d').drawImage(o.bild, 0, 0); c.className = 'grossfoto'; b.appendChild(c); var n = R.plan.nutzung[R.plan.foto[i]]; b.appendChild(el('p', { class: 'klein' }, n === 1 ? 'Kommt einmal vor.' : 'Kommt ' + n + '-mal vor.')); var r = el('div', { class: 'kartenknoepfe' }); b.appendChild(r);
      function k(t, f, rand) { var q = el('button', { type: 'button', class: 'knopf klein' + (rand ? ' rand' : '') }, t); q.onclick = f; r.appendChild(q); } var px = R.plan.x[i] / R.plan.breite, py = R.plan.y[i] / R.plan.hoehe;
      k('Hier ein anderes', function () { R.nicht = (R.nicht || []).concat([{ x: px, y: py, id: o.id }]); karteZu(); changed(true); }); if (eigen) { k(o.g === 3 ? 'Kein Lieblingsfoto mehr' : 'Lieblingsfoto', function () { $('.lieb', o.li).click(); karteZu(); }, true); k('Foto entfernen', function () { weg([o]); karteZu(); }, true); }
    }, null, cx, cy);
  }

  /* ---------- kleine Karte zum angetippten Teil ---------- */
  var karteVon = null;
  function karteZu(zurueck) { var k = $('#m-karte'); if (k.hidden) return; k.hidden = true; $$('.nk.offen').forEach(function (b) { b.classList.remove('offen'); }); $('#m-karteninhalt').innerHTML = ''; if (zurueck && karteVon && karteVon.focus) karteVon.focus(); karteVon = null; stage.marke(null); }
  function karteAuf(titel, bau, von, cx, cy) {
    var k = $('#m-karte'), box = $('#m-karteninhalt'); karteVon = von || null; $$('.nk.offen').forEach(function (b) { b.classList.remove('offen'); }); if (von && von.classList.contains('nk')) von.classList.add('offen'); $('#m-kartentitel').textContent = titel; box.innerHTML = ''; bau(box); k.hidden = false; k.classList.remove('da'); void k.offsetWidth; k.classList.add('da');
    if (!breit.matches) { k.style.left = k.style.top = ''; } else { var B = $('#m-bildflaeche').getBoundingClientRect(), b = k.offsetWidth, r = von && von.getBoundingClientRect(), sp = $('#m-fotoplatz2').getBoundingClientRect(), X = r ? (sp.width ? sp.left : r.left) - b - 12 : B.left - b - 12, Y = r ? r.top - 60 : cy - 120; k.style.left = Math.max(12, Math.min(innerWidth - b - 12, X)) + 'px'; k.style.top = Math.max(80, Math.min(innerHeight - k.offsetHeight - 12, Y)) + 'px'; }
    if (!$('input[type=text]', box)) $('#m-kartentitel').focus({ preventScroll: true });
  }
  $('#m-kartezu').onclick = function () { karteZu(true); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { karteZu(true); vollbild(false); } });
  document.addEventListener('pointerdown', function (e) { if (!$('#m-karte').hidden && !e.target.closest('#m-karte') && !e.target.closest('#m-bildflaeche') && !e.target.closest('.nk')) karteZu(); });
  function vollbild(an) { var d = document.documentElement; if (d.classList.contains('vollbild') === an) return; d.classList.toggle('vollbild', an); if (!an && !breit.matches) redraw(false); var b = $('#m-vollbild'); b.setAttribute('aria-pressed', String(an)); b.setAttribute('aria-label', an ? 'Vorschau wieder klein' : 'Vorschau groß zeigen'); leiste(); }
  $('#m-vollbild').onclick = function () { vollbild(!document.documentElement.classList.contains('vollbild')); };


  /* ---------- Farben ---------- */
  /* Farbreihe: Schwarz bis Weiß, darunter Farben, dann Transparent (wo es geht) und immer das Feld für jede andere Farbe */
  function tupfen(box, label, act, liste, cb, klar) {
    if (!box._t) { box._t = el('div', { class: 'tupfen' }); box._e = el('label', { class: 'eigen' }, '<input type="color" aria-label="' + label + ': eigene Farbe"><span>Eigene Farbe</span>'); box._i = $('input', box._e); box._i.addEventListener('input', function (e) { e.stopPropagation(); box._cb(this.value); }); box._i.addEventListener('change', function (e) { e.stopPropagation(); }); box.appendChild(box._t); }
    box._cb = cb; act = String(act).toLowerCase(); var neu = act !== 'transparent' && liste.indexOf(act) < 0, k = liste.join() + act + !!klar; if (document.activeElement !== box._i && act !== 'transparent') box._i.value = act; if (box._k === k) return; box._k = k; $$('button', box._t).forEach(function (b) { b.remove(); }); if (!box._e.parentNode) box._t.appendChild(box._e);
    liste.concat(klar ? ['transparent'] : [], neu ? [act] : []).forEach(function (c) { var t = c === 'transparent', b = el('button', { type: 'button', class: t ? 'klar' : neu && c === act ? 'meine' : undefined, title: t ? 'Transparent' : undefined, 'aria-label': t ? label + ' transparent' : label + ' ' + c, 'aria-pressed': String(c === act), style: t ? undefined : '--f:' + c }, t ? '<span>Transparent</span>' : ''); b.onclick = function () { cb(c); }; box._t.insertBefore(b, box._e); });
  }
  function farbtafel() {
    var v = S.out === 'verlauf', m = S.out === 'muster'; $('#m-basename').textContent = v ? 'Erste Farbe' : m ? 'Grundfarbe' : 'Farbe'; $('#m-base2name').textContent = m ? 'Farbe des Musters' : 'Zweite Farbe'; $('#m-okname').textContent = m ? 'Stärke des Musters' : 'Kontrast';
    $$('.farbzeile').forEach(function (z) { var k = z.dataset.farbe, a; if (z.hidden) return; a = k === 'base' && v && S.baseT ? 'transparent' : k === 'base2' && !S.base2 ? Grund.zweite(S.base, S.out) : S[k]; tupfen(z, $('span', z).textContent, a, Farben.reihe, function (c) { set(k, c); }, k === 'base' && !m || k === 'base2' && v); });
  }
  $('#m-hintergrunddatei').addEventListener('change', function () { var f = this.files[0]; this.value = ''; if (!f) return; meldung('#m-hintergrundmeldung', 'Bild wird geladen …'); lesen(f, 4000).then(function (c) { R.img2 = c; S.out = 'bild'; R.view = 'szene'; meldung('#m-hintergrundmeldung', ''); changed(); }).catch(function () { meldung('#m-hintergrundmeldung', UNLESBAR, true); }); });
  $$('#m-stilwahl input').forEach(function (i) { i.onchange = function () { S.farbe = STIL[i.value][0]; S.durch = STIL[i.value][1]; R.view = 'motiv'; changed(true); }; });

  /* ---------- Bindung der Felder ---------- */
  /* Diese Angaben verändern den Plan, alle anderen nur das Zeichnen */
  var PLAN = /^(hz|hx|hy|hb|hk|hs|hl|aussen|wort|klar|kx|ky|kr|form|kachel|fuge|abstand|alleF|spiegeln|farbe|durch|fl|margin|wcm|hcm|product|printW|verh|oPad|auffuellen|size|who|build|side)$/;
  function set(k, v) {
    if (k === 'base') { if (v === 'transparent') { if (S.out === 'verlauf') { S.baseT = true; if (S.base2 === 'transparent') S.base2 = ''; if (!S.base2) S.base2 = S.base; changed(); return; } k = 'out'; v = 'ohne'; } else S.baseT = false; }
    if (k === 'base2' && v === 'transparent') S.baseT = false;
    if (k === 'product') { setProduct(v); produktZeigen(); } else if (k === 'view') { R.view = v; sync(); stage.stop(); redraw(true); return; } else if (k === 'posX') { S.pos[S.side][0] = v; clampPos(); } else if (k === 'posY') { S.pos[S.side][1] = v; clampPos(); } else S[k] = v;
    if (k === 'size') S.sizeFix = true; if ((k === 'who' || k === 'build') && !S.sizeFix) S.size = Scene.natural[S.who][S.build]; if (k === 'printW') S.printAuto = false; else if (/^(who|build|side|verh)$/.test(k) && S.printAuto) autoPrint();
    if (/^(room|side|size|who|build|height|gcolor|product|out|base|base2|bmuster|bw|frame|wcm|hcm|margin)$/.test(k) && (k === 'room' || S.step === 'produkt')) R.view = 'szene'; else if (/^(h[zxybksl]|aussen|wort|kante|klar|k[xyrw]|text|t[sgckp]|form|kachel|fuge|eck|rahmen|schatten|abstand|alleF|spiegeln|farbe|durch|fl)$/.test(k)) R.view = 'motiv';
    if (k === 'out' && v === 'bild' && !R.img2) { sync(); save(); farbtafel(); return; } if (k === 'room') S.wall = [0, 0]; if (k === 'wcm' || k === 'hcm') S[k] = Math.max(10, Math.min(200, +v || 10)); if (k === 'base' && S.base2 !== 'transparent' && S.out !== 'verlauf') S.base2 = ''; if (k === 'form') R.neu = true; if (k === 'kachel') S.kFix = true; kachelAuto();
    changed(PLAN.test(k));
  }
  function onField(e) {
    if (!WELT.contains(e.target)) return;
    var t = e.target, k = t.dataset && t.dataset.k; if (!k) return; var txt = t.type === 'text'; if (t.type === 'number' && e.type === 'input') return; if (t.type !== 'number' && e.type === 'change' && t.type !== 'select-one') return; if (t.type === 'select-one' && e.type === 'input') return;
    var v = t.type === 'checkbox' ? t.checked : t.type === 'range' || t.dataset.t === 'n' ? parseFloat(String(t.value).replace(',', '.')) : t.value; if (t.type === 'number' && !(v > 0)) { sync(); return; } set(k, txt ? v.slice(0, 60) : v);
  }
  document.addEventListener('input', onField); document.addEventListener('change', onField);
  function sync() {
    var V = {}, cl = isCloth(), m = layout(); for (var k in S) V[k] = S[k]; V.view = R.view; V.art = cl ? 'kleidung' : 'wand'; V.flaeche = String(cl && S.out !== 'ohne'); V.posX = S.pos[S.side][0]; V.posY = S.pos[S.side][1]; V.klarda = String(S.klar); V.haupt = R.haupt ? 'ja' : 'nein'; V.textda = S.text.trim() ? 'ja' : 'nein'; V.eckig = /^(quadrat|quer|hoch|ziegel|parkett|detail|chaos)$/.test(S.form) ? 'ja' : 'nein';
    if (cl) { var o = clothOpts(); o.artW = m.w; o.artH = m.h; var g = Scene.garment(o); $$('input[data-k=printW]').forEach(function (i) { i.max = g.maxW; }); V.printW = Math.min(S.printW, g.maxW); var X = $('#m-posX'), Y = $('#m-posY'); X.min = -Math.round(g.maxDx * 2) / 2; X.max = Math.round(g.maxDx * 2) / 2; Y.min = Math.floor(g.minDy * 2) / 2; Y.max = Math.ceil(g.maxDy * 2) / 2; V.posX = g.dxcm; V.posY = g.dycm; $('#m-posXtext').textContent = Math.abs(g.dxcm) < 0.3 ? 'mittig' : de(Math.abs(g.dxcm)) + ' cm ' + (g.dxcm < 0 ? 'links' : 'rechts'); $('#m-posYtext').textContent = de(Math.max(0, g.fromNeck)) + ' cm unter dem Kragen';
      $('#m-drucktipp').textContent = 'Druck: ' + de(m.w) + ' × ' + de(m.h) + ' cm'; var M = Scene.chart[S.product][S.size]; $('#m-massegroesse').textContent = S.size + ' ist flach liegend ' + de(M[0]) + ' cm breit und ' + de(M[1]) + ' cm lang.'; placements(); personen(); }
    $$('[data-k]').forEach(function (i) { var v = V[i.dataset.k]; if (i.type === 'radio') i.checked = String(v) === i.value; else if (i.type === 'checkbox') i.checked = !!v; else if (document.activeElement !== i || (i.type !== 'number' && i.type !== 'text')) i.value = v; });
    $$('[data-o]').forEach(function (o) { var k = o.dataset.o, v = V[k]; if (!o._e) o._e = o.textContent; o.textContent = (k === 'kachel' ? de(v / 10) : k === 'farbe' || k === 'durch' ? Math.round(v * 100) : de(v)) + o._e; });
    $$('[data-merken]').forEach(function (i) { i.checked = S.merken; }); $$('[data-wenn]').forEach(function (b) { var q = b.dataset.wenn.split('='); b.hidden = q[1].split('|').indexOf(String(V[q[0]])) < 0; }); $$('.nuraussen').forEach(function (b) { b.hidden = !R.img2; });
    $$('#m-stilwahl input').forEach(function (i) { i.checked = Math.abs(STIL[i.value][0] - S.farbe) < .01 && Math.abs(STIL[i.value][1] - S.durch) < .01; }); $$('#m-kachelwahl button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.kf === S.form)); }); $$('#m-aussenwahl button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.a === S.aussen)); }); aussenBilder(); $$('.lagen button').length;
    $('#m-hauptfeld').classList.toggle('da', !!R.haupt); $('#m-hauptknopftext').textContent = R.haupt ? 'Anderes Hauptbild' : 'Hauptbild auswählen'; hauptMini(); fotoStand();
    $('#m-pngbgtext').textContent = cl ? (S.out === 'ohne' ? 'Mit der Stofffarbe, nur zum Ansehen' : 'Das Mosaik mit Deiner Fläche dahinter') : 'Für Poster und Leinwand'; var luecke = S.margin > 0 || S.fuge > 0 || S.aussen !== 'rechteck' || S.form === 'kreis' || S.form === 'herz' || cl, leer = luecke && (S.out === 'ohne' || klar()); $('#m-hgfehlt').hidden = !leer; $('#m-paketbg').classList.toggle('offen', leer); $('#m-hgfehlttext').textContent = klar() ? 'Er ist noch teilweise durchsichtig. Diese Stellen bleiben auch im PNG mit Hintergrund durchsichtig.' : cl ? 'Das PNG mit Hintergrund zeigt dann nur die Stofffarbe.' : 'Rand und Fugen werden im PNG mit Hintergrund dann einfach weiß.';
    if (S.step === 'produkt' || S.step === 'haupt') farbtafel(); werte(); musterBilder(); formats(); $('#m-wandmitte').hidden = cl || R.view !== 'szene' || !(Math.abs(S.wall[0]) > 0.5 || Math.abs(S.wall[1]) > 0.5); $('#m-kitag').hidden = !(R.view === 'szene' || nurDemo() || !R.haupt); $('#m-kitagtext').textContent = R.view === 'szene' ? 'Szene mit KI erzeugt' : 'Beispielfotos mit KI erzeugt';
    var dw = $('#m-dpiwahl'), pre = ['100', '150', '200', '300', '400', '600'].indexOf(String(S.dpi)) >= 0 && !dw._own; dw.value = pre ? String(S.dpi) : 'eigen'; $('#m-dpieigen').hidden = pre;
    $('#m-textsperre').hidden = !Sperre.treffer(S.text); $('#m-wortsperre').hidden = !Sperre.treffer(S.wort);
    var fehlt = !R.haupt ? 'haupt' : R.fotos.length < MIND ? 'fotos' : '', zu = $('#m-zuwenig'); zu.hidden = !fehlt; if (fehlt) { zu.innerHTML = (fehlt === 'haupt' ? 'Lade zuerst Dein eigenes Hauptbild hoch.' : R.fotos.length ? 'Es fehlen noch ' + (MIND - R.fotos.length) + ' eigene Fotos.' : 'Lade mindestens 30 eigene Fotos hoch.') + ' <button type="button" class="linkknopf">' + (fehlt === 'haupt' ? 'Zum Hauptbild' : 'Zu den Fotos') + '</button>'; $('button', zu).onclick = function () { if (fehlt === 'fotos' && breit.matches) $('#m-fotobox .knopf').focus(); else auf(fehlt); }; }
    var ja = $('#m-agbja').checked; $('#m-agbhinweis').hidden = ja; $('#m-speichern').disabled = !!fehlt || !ja || !R.plan; $('#m-entwurf').disabled = $('#m-teilen').disabled = !ja || !R.plan; if (S.step === 'datei') quality(); kachelText();
  }
  function hauptMini() { var c = $('#m-hauptmini'), k = [haupt() && haupt()._id, S.hdreh, S.hspiegel, S.hb, S.hk, S.hs, S.hl, S.hz, S.hx, S.hy, layout().mw / layout().mh].join(); if (c._k === k || !haupt()) return; c._k = k; var L = layout(), q = 220 / Math.max(L.mw, L.mh), b = hauptBild(L.mw * q, L.mh * q); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); }
  function kachelText() { var P = R.plan, t = $('#m-kacheltext'); if (!P || !R.planFotos) { t.textContent = ''; return; } var g = R.planFotos.filter(function (o, i) { return P.nutzung[i] > 0; }).length; t.textContent = de(P.n, 0) + ' Plätze, ' + de(g, 0) + ' verschiedene Fotos, jedes im Schnitt ' + de(P.n / Math.max(1, g), 1) + '-mal.'; }
  /* Was gewählt ist, steht rechts in jeder Kopfzeile */
  function probeF() { return [].slice.call(arguments).map(function (c) { return '<i class="f' + (c === 'transparent' ? ' klar' : '') + '" style="--f:' + (c === 'transparent' ? '#fff' : c) + '"></i>'; }).join(''); }
  function werte() {
    var cl = isCloth(), p = prod(S.product), cn = CLOTH.filter(function (c) { return c[0] === S.gcolor; })[0], n = R.fotos.length, W = {}, L = layout(), mass = de(S.wcm) + ' × ' + de(S.hcm) + ' cm', aus = S.out === 'ohne' ? 'Transparent' : S.out === 'farbe' ? probeF(Grund.stell(S.base, S.ob, S.ok)) : S.out === 'verlauf' ? probeF(S.baseT ? 'transparent' : S.base, S.base2 || Grund.zweite(S.base, 'verlauf')) + 'Verlauf' : S.out === 'muster' ? probeF(S.base) + esc((Grund.muster.filter(function (m) { return m[0] === S.bmuster; })[0] || ['', 'Muster'])[1]) : 'Eigenes Bild';
    function radio(k) { var i = $('input[data-k=' + k + ']:checked'); return i ? esc(i.nextElementSibling.textContent.trim()) : ''; } function name(l, id) { return (l.filter(function (q) { return q[0] === id; })[0] || ['', ''])[1]; }
    W.produktart = p.name; W.format = mass; W.stoff = probeF(S.gcolor) + (cn ? cn[1] : ''); W.groesse = S.size; W.person = radio('who') + ', ' + radio('build').toLowerCase(); W.druck = de(L.w) + ' cm'; W.hintergrund = aus; W.rahmen = radio('frame'); W.raum = (Scene.room(S.room) || {}).name || '';
    W.produkt = !S.pw ? 'Was möchtest Du bedrucken?' : p.name + ', ' + (cl ? 'Größe ' + S.size : mass); W.haupt = R.haupt ? de(R.haupt._w, 0) + ' × ' + de(R.haupt._h, 0) + ' Pixel' : 'Welches Bild soll entstehen?'; W.fotos = n ? n + ' Fotos' : 'Mindestens 30 hochladen';
    W.ausschnitt = S.hz > 1.01 ? de(S.hz * 100, 0) + ' %' : 'Ganzes Bild'; W.einstellung = S.hb || S.hk || S.hs || S.hl !== 'farbe' ? 'Verändert' : 'Original'; W.aussenform = S.aussen === 'wort' ? esc(S.wort) : name(AUSSEN, S.aussen); W.klarteil = S.klar ? 'An' : 'Aus'; W.textteil = S.text.trim() ? esc(S.text.trim().slice(0, 22)) : 'Ohne';
    W.kacheln = name(KACHELN, S.form) + ', ' + de(S.kachel / 10) + ' cm'; W.kachelart = name(KACHELN, S.form); W.kachelgroesse = de(S.kachel / 10) + ' cm'; W.fugenteil = S.fuge || S.rahmen || S.eck ? 'Verändert' : 'Ohne'; W.verteilung = 'Abstand ' + S.abstand; var st = Object.keys(STIL).filter(function (k) { return Math.abs(STIL[k][0] - S.farbe) < .01 && Math.abs(STIL[k][1] - S.durch) < .01; })[0]; W.angleichung = W.farben = st ? { natur: 'Natürlich', mitte: 'Ausgewogen', klar: 'Deutlich' }[st] : 'Eigene Mischung'; W.fotolook = radio('fl'); if (S.fl !== 'farbe') W.farben += ', ' + W.fotolook; W.datei = 'PNG und SVG, ' + S.dpi + ' dpi';
    $$('[data-wert]').forEach(function (e) { var v = W[e.dataset.wert]; if (v === undefined || e._v === v) return; e._v = v; e.innerHTML = v; }); $$('.schritt').forEach(function (e) { e.classList.toggle('fest', { produkt: S.pw, haupt: !!R.haupt, fotos: n >= MIND }[e.dataset.s] !== false); });
  }
  function changed(neuplan) { if (neuplan !== true) neuplan = false; try { sync(); } catch (e) { console.error(e); } kategorien(); save(); remember(); if (neuplan) rechnen(); redraw(); }

  /* ================= Mosaik berechnen ================= */
  /* Ein Helfer rechnet schnell für die Vorschau, ein zweiter danach gründlich. Alles bleibt im Browser. */
  function helfer() { var w = null; try { w = new Worker('js/mosaik-helfer.js?v=47'); } catch (e) {} return w; }
  var schnell = helfer(), fein = null, wartet = {}, nr = 0;
  if (schnell) schnell.onmessage = function (e) { var d = e.data, f = wartet[d.nr]; if (!f) return; delete wartet[d.nr]; f(d); };
  function frage(q) { return new Promise(function (ok) { q.nr = ++nr; if (schnell) { wartet[q.nr] = ok; schnell.postMessage(q); } else setTimeout(function () { ok(q.art === 'merkmal' ? { m: Mosaik.merkmal(q.rgba, q.w, q.h, q.ar) } : { plan: Mosaik.plane(q.auftrag) }); }, 0); }); }
  function kleinPixel(c, max) { var k = Math.min(1, max / Math.max(c.width, c.height)), t = Pfeil.mk(c.width * k, c.height * k), x = t.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, t.width, t.height); return x.getImageData(0, 0, t.width, t.height); }
  function look(o) { if (S.fl === 'farbe') return o.bild; if (!o.look || o.lookArt !== S.fl) { var c = Pfeil.mk(o.bild.width, o.bild.height); c.getContext('2d').drawImage(o.bild, 0, 0); o.look = stellen(c, 0, 0, 0, S.fl); o.lookArt = S.fl; } return o.look; }
  function merkmal(o) { o.mm = o.mm || {}; if (o.mm[S.fl]) { o.m = o.mm.farbe || o.mm[S.fl]; return Promise.resolve(o.mm[S.fl]); } var art = S.fl, I = kleinPixel(look(o), 96); return frage({ art: 'merkmal', rgba: I.data, w: I.width, h: I.height, ar: o.w / o.h }).then(function (d) { o.mm[art] = d.m; if (art === 'farbe') o.m = d.m; return d.m; }); }
  function planSig(F) { var L = layout(), h = haupt(); return JSON.stringify([h && h._id, +L.mw.toFixed(3), +L.mh.toFixed(3), S.hz, S.hx, S.hy, S.hdreh, S.hspiegel, S.hb, S.hk, S.hs, S.hl, S.aussen, S.aussen === 'wort' ? S.wort : 0, S.klar ? [S.kx, S.ky, S.kr] : 0, S.form, S.kachel, S.fuge, S.abstand, S.alleF, S.spiegeln, S.farbe, S.durch, S.fl, S.seed, F.map(function (o) { return o.id + (o.g === 1 ? '' : o.g); }).join(), R.nicht || 0]); }
  var rechT, rechJob = 0;
  function rechnen() { clearTimeout(rechT); rechT = setTimeout(rechne, R.plan ? 120 : 0); }
  function feinAus() { if (fein) { fein.terminate(); fein = null; } clearTimeout(feinT); }
  var feinT; function status(t) { $('#m-rechenstand').textContent = t || ''; }
  function rechne() {
    if ($('#m-ansicht-studio').hidden || !haupt()) return; var F = fotos(), s; if (!F.length) return; s = planSig(F); if (s === R.sig) { redraw(); return; } R.sig = s; var job = ++rechJob; feinAus(); $('#m-bildflaeche').classList.toggle('laedt', !R.plan); status(R.plan ? 'Mosaik wird berechnet …' : ''); warten(!R.plan);
    Promise.all(F.map(merkmal)).then(function (M) {
      if (job !== rechJob) return; var L = layout(), W = L.mw * 10, H = L.mh * 10, k = 900 / Math.max(W, H), b = hauptBild(W * k, H * k), x = b.getContext('2d', { willReadFrequently: true }); if (S.aussen !== 'rechteck') { x.globalCompositeOperation = 'destination-in'; x.drawImage(maske(b.width, b.height), 0, 0); } var I = x.getImageData(0, 0, b.width, b.height), kl = null; if (S.klar) { var c = Pfeil.mk(200 * Math.min(1, W / H), 200 * Math.min(1, H / W)), y = c.getContext('2d', { willReadFrequently: true }), q = kreis(c.width, c.height); y.beginPath(); y.arc(q.x, q.y, q.r * (1 - S.kw / 220), 0, 7); y.fill(); var J = y.getImageData(0, 0, c.width, c.height), a = new Uint8Array(c.width * c.height); for (var i = 0; i < a.length; i++) a[i] = J.data[i * 4 + 3]; kl = { a: a, w: c.width, h: c.height }; }
      var A = { breite: W, hoehe: H, ziel: { rgba: I.data, w: b.width, h: b.height }, merkmale: M, gewicht: Float32Array.from(F.map(function (o) { return o.g; })), form: S.form, kachel: S.kachel, fuge: S.fuge, farbe: S.farbe, durch: S.durch, abstand: S.abstand, alle: S.alleF, spiegeln: S.spiegeln, klar: kl, fest: [], nicht: (R.nicht || []).map(function (q) { var i = F.map(function (o) { return o.id; }).indexOf(q.id); return { x: q.x, y: q.y, foto: i }; }).filter(function (q) { return q.foto >= 0; }), seed: S.seed, zeit: 900 };
      return frage({ art: 'plan', auftrag: A }).then(function (d) { if (job !== rechJob) return; if (!d.plan) throw new Error(d.fehler || 'Plan'); nehmen(d.plan, F, false);
        feinT = setTimeout(function () { fein = helfer(); if (!fein) return; status('Wird noch feiner …'); A.zeit = 4200; fein.onmessage = function (e) { if (job === rechJob && e.data.plan) { nehmen(e.data.plan, F, true); } status(''); feinAus(); }; fein.postMessage({ art: 'plan', nr: 0, auftrag: A }); }, 900); });
    }).catch(function (e) { if (job !== rechJob) return; console.error(e); warten(false); status('Das hat nicht geklappt. Versuche es mit größeren Kacheln oder weniger Fotos.'); R.sig = ''; });
  }
  function nehmen(P, F, gruendlich) { var erst = !R.plan || R.neu; /* Handy: Sobald das erste Mosaik aus dem eigenen Hauptbild steht, geht die Vorschau einmal von selbst auf */ if (R.haupt && !R.vorSelbst && !R.vor && !breit.matches && H.da()) { R.vorSelbst = true; vorschau(true); } R.plan = P; R.planFotos = F; R.fein = gruendlich; R.stand = (R.stand || 0) + 1; art = {}; kaesten.k = ''; warten(false); status(''); $('#m-bildflaeche').classList.remove('laedt'); sync(); if (erst && R.view === 'motiv' && !zu() && !Buehne.ruhig() && !gruendlich) { R.neu = false; einfliegen(); } else redraw(gruendlich); }
  function warten(an) { $('#m-warten').hidden = !an; }
  function kreis(w, h) { return { x: S.kx * w, y: S.ky * h, r: S.kr / 100 * Math.min(w, h) }; }

  /* ================= Zeichnen ================= */
  /* Motiv in ein Bild zeichnen. k = Bildpunkte je cm, ox, oy = Lage der linken oberen Ecke des Mosaiks. Hintergrund bleibt durchsichtig */
  function motiv(w, h, ox, oy, k, quelle, streifen) {
    var c = Pfeil.mk(w, h), x = c.getContext('2d'), P = R.plan, L = layout(), F = R.planFotos; if (!P) return c;
    Mosaik.male(x, P, quelle || function (i) { return F[i] ? look(F[i]) : null; }, { k: k / 10, x: ox, y: oy, y0: 0, y1: c.height, fuge: S.fuge, eck: S.eck / 100, rahmen: S.rahmen, rahmenfarbe: '#ffffff', schatten: S.schatten / 100, ton: 1 });
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; var mw = L.mw * k, mh = L.mh * k;
    if (S.klar) { var q = kreis(mw, mh), r = q.r, X0 = Math.max(0, Math.floor(ox + q.x - r)), Y0 = Math.max(0, Math.floor(oy + q.y - r)), X1 = Math.min(c.width, Math.ceil(ox + q.x + r)), Y1 = Math.min(c.height, Math.ceil(oy + q.y + r)); if (X1 > X0 && Y1 > Y0) { var s = Math.min(1, 2600 / Math.max(mw, mh)), hb = hauptGross(mw * s, mh * s), t = Pfeil.mk(X1 - X0, Y1 - Y0), y = t.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(hb, ox - X0, oy - Y0, mw, mh); var g = y.createRadialGradient(ox + q.x - X0, oy + q.y - Y0, r * (1 - S.kw / 100), ox + q.x - X0, oy + q.y - Y0, r); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); y.globalCompositeOperation = 'destination-in'; y.fillStyle = g; y.fillRect(0, 0, t.width, t.height); x.drawImage(t, X0, Y0); } }
    if (S.aussen !== 'rechteck' && S.kante === 'genau') { x.globalCompositeOperation = 'destination-in'; var u = Pfeil.mk(c.width, c.height), z = u.getContext('2d'); z.translate(ox, oy); z.fillStyle = '#000'; formFuellen(z, mw, mh); x.drawImage(u, 0, 0); x.globalCompositeOperation = 'source-over'; } else if (S.form === 'chaos' || S.aussen === 'rechteck') { x.globalCompositeOperation = 'destination-in'; x.fillStyle = '#000'; x.fillRect(ox, oy, mw, mh); x.globalCompositeOperation = 'source-over'; }
    beschriften(x, ox, oy, mw, mh); return c;
  }
  var gross = { k: '' }; function hauptGross(w, h) { var k = [haupt()._id, Math.round(w), Math.round(h), S.hz, S.hx, S.hy, S.hdreh, S.hspiegel, S.hb, S.hk, S.hs, S.hl].join(); if (gross.k !== k) gross = { k: k, c: hauptBild(w, h) }; return gross.c; }
  /* Text über dem Mosaik, zum Beispiel Name und Datum */
  function textDaten(mw, mh) { var t = Sperre.rein(S.text.trim()); if (!t) return null; var x = textDaten.x || (textDaten.x = document.createElement('canvas').getContext('2d')), px = S.tg / 100 * mh, f = function (q) { return S.ts === 'dela' ? '400 ' + q + "px Dela,'Arial Black',sans-serif" : '700 ' + q + 'px Figtree,Arial,sans-serif'; }; x.font = f(100); var b = x.measureText(t).width / 100; if (b * px > mw * .92) px = mw * .92 / b; return { t: t, px: px, font: f(px), x: mw / 2, y: S.tp === 'oben' ? px * 1.05 : S.tp === 'mitte' ? mh / 2 + px * .36 : mh - px * .5, b: b * px }; }
  function kontur() { return S.tk === 'ohne' ? '' : Grund.mix(S.tc, '#000000', 0) && Scene.lum(S.tc) > .5 ? '#1b1a1f' : '#ffffff'; }
  function beschriften(x, ox, oy, mw, mh) { var d = textDaten(mw, mh); if (!d) return; x.save(); x.translate(ox, oy); x.font = d.font; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; var k = kontur(); if (S.tk === 'balken') { x.fillStyle = k; x.fillRect(d.x - d.b / 2 - d.px * .35, d.y - d.px * .98, d.b + d.px * .7, d.px * 1.3); } else if (k) { x.strokeStyle = k; x.lineWidth = d.px * .2; x.strokeText(d.t, d.x, d.y); } x.fillStyle = S.tc; x.fillText(d.t, d.x, d.y); x.restore(); }
  function motivKey() { return [R.stand, S.fuge, S.eck, S.rahmen, S.schatten, S.kante, S.kw, S.text, S.ts, S.tg, S.tc, S.tk, S.tp, S.fl, S.margin].join(); }
  /* Dartpfeil: Unter ihm wird das Mosaik ausgespart */
  function kaesten() { var L = layout(), k = [S.aussen, S.wort, L.mw / L.mh].join(); if (kaesten.k === k) return kaesten.K; var q = 96 / Math.max(L.mw, L.mh), m = maske(L.mw * q, L.mh * q), p = m.getContext('2d').getImageData(0, 0, m.width, m.height).data, a = new Uint8Array(m.width * m.height); for (var i = 0; i < a.length; i++) a[i] = p[i * 4 + 3] > 40 ? 1 : 0; kaesten.k = k; return (kaesten.K = { W: m.width, H: m.height, a: a, teil: .2 }); }
  function fleckOrt(ox, oy, k) { var L = layout(); return Pfeil.ort(kaesten(), ox, oy, L.mw * k, L.mh * k); }
  function imPfeil(x, y) { var L = layout(), p = fleckOrt(L.m, L.m, 1); return Math.hypot(x - p.x, y - p.y) < p.r * 1.1; }
  function verdecke(t, ox, oy, k) { var p = fleckOrt(ox, oy, k), x = t.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out'; Pfeil.pfad(x, p.x, p.y, p.r); x.fillStyle = '#000'; x.fill(); x.restore(); }
  function pfeile(c, ox, oy, k) { var p = fleckOrt(ox, oy, k), x = c.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); Pfeil.male(x, p.x, p.y, p.r, {}); x.restore(); }
  var SCHARF = 2400, art = {}; /* längste Seite des Mosaiks in der Vorschau, in Pixeln */
  /* Mosaik als Bild für Szenen, px = längste Seite. Bei Kleidung mit der Fläche dahinter */
  function artwork(px) { var L = layout(), cl = isCloth(), W = cl ? L.w : L.mw, H = cl ? L.h : L.mh, q = px / Math.max(W, H), o = cl ? L.m * q : 0, key = [motivKey(), px, cl && S.out !== 'ohne' ? backKey() + S.oRund : 0, W, H].join(); if (art.key === key) return art.c; var c = Pfeil.mk(W * q, H * q), x = c.getContext('2d'); if (cl && S.out !== 'ohne') back(x, 0, 0, c.width, c.height, S.oRund / 100 * Math.min(c.width, c.height)); var t = motiv(c.width, c.height, o, o, q); verdecke(t, o, o, q); x.drawImage(t, 0, 0); if (R.plan) pfeile(c, o, o, q); art = { key: key, c: c }; return c; }

  /* ---------- Bühne ---------- */
  var dragFrom = null, stage = Buehne.create({
    onTap: tippe, onHover: function (x, y) { if (R.view !== 'motiv' || !R.plan || imPfeil(x, y)) return null; var i = kachelBei(x, y); return i < 0 ? null : { rahmen: kachelRahmen(i) }; }, maxZoom: 8,
    box: $('#m-bildflaeche'), cv: $('#m-bild'), pfeil: $('#m-pfeil'), grip: $('#m-griff'), label: function (p) { $('#m-zoomwert').textContent = p + ' %'; $('#m-zoomminus').disabled = p <= 100; },
    onStart: function () { if (isCloth()) { clampPos(); dragFrom = S.pos[S.side].slice(); } else dragFrom = S.wall.slice(); },
    onMove: function (dx, dy, end) { if (!dragFrom) return; if (end) { if (isCloth()) clampPos(); else clampWall(); dragFrom = null; changed(); return; } if (isCloth()) { var x = dragFrom[0] + dx; if (Math.abs(x) < 0.7) x = 0; S.pos[S.side] = [x, dragFrom[1] + dy]; } else S.wall = [dragFrom[0] + dx, dragFrom[1] + dy]; },
    onSize: function (w, end) { if (end) { clampPos(); changed(true); return; } var g = Scene.garment(clothOpts()); S.printW = Math.round(Math.min(g.maxW, Math.max(5, w)) * 2) / 2; S.printAuto = false; }
  });
  function sceneFile() { return isCloth() ? 'person/' + S.product + '_' + S.who + '_' + S.build : 'raum/' + S.room; }
  function clampWall() { var o = sceneOpts(), P = Scene.placeOnWall(Scene.room(S.room), o.wcm, o.hcm, S.wall), q = Scene.room(S.room).px; S.wall = [(P.x - P.x0) / q, (P.y - P.y0) / q]; }
  $('#m-zoomplus').onclick = function () { stage.zoom(1.5); }; $('#m-zoomminus').onclick = function () { stage.zoom(1 / 1.5); }; $('#m-zoomwert').onclick = function () { stage.reset(true); };
  function sceneOpts() {
    var m = layout(), o; if (isCloth()) { o = clothOpts(); o.kind = 'person'; o.color = S.gcolor; o.artW = m.w; o.artH = m.h; return o; }
    var f = S.product === 'poster' && S.frame !== 'ohne' ? 2 * Math.max(1.1, Math.min(2.2, Math.min(S.wcm, S.hcm) * 0.03)) : 0; return { kind: 'wand', product: S.product, room: S.room, frame: S.frame, wall: S.wall, wcm: S.wcm + f, hcm: S.hcm + f, artW: m.mw, artH: m.mh, back: S.out === 'ohne' ? null : back, klar: klar(), backKey: backKey() };
  }
  function sceneView() {
    return { id: 'szene' + S.product + S.room, fit: function (W, H) { return Scene.fit(sceneOpts(), W, H, 1); }, rect: function () { return Scene.printRect(sceneOpts()); }, move: true, size: isCloth(), hint: function () { return S.step === 'produkt' && S.pw; }, guide: isCloth() ? function () { return Math.abs(S.pos[S.side][0]) < 0.05; } : null,
      paint: function (c, v, fast) { var o = sceneOpts(); o.art = artwork(fast && art.c ? Math.max(art.c.width, art.c.height) : 1500); return Scene.paint(c, o, v); } };
  }
  function untergrund(x, v) {
    var L = layout(), W = x.canvas.width, H = x.canvas.height, X = -v.x * v.k, Y = -v.y * v.k, w = L.w * v.k, h = L.h * v.k; x.setTransform(1, 0, 0, 1, 0, 0); if (isCloth()) { x.fillStyle = S.gcolor; x.fillRect(0, 0, W, H); if (S.out !== 'ohne') back(x, X, Y, w, h, S.oRund / 100 * Math.min(w, h)); return; }
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.save(); x.shadowColor = 'rgba(27,26,31,.28)'; x.shadowBlur = 26; x.shadowOffsetY = 8; x.fillStyle = '#fff'; x.fillRect(X, Y, w, h); x.restore();
    if (S.out === 'ohne' || klar()) { if (S.product === 'metall') { x.fillStyle = '#c6c9cc'; x.fillRect(X, Y, w, h); } else { x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.fillStyle = S.product === 'acryl' ? '#e2e2e6' : '#efeff1'; for (var i = 0, s = 14; i * s < w; i++) for (var j = 0; j * s < h; j++) if ((i + j) % 2) x.fillRect(X + i * s, Y + j * s, s, s); x.restore(); } } if (S.out !== 'ohne') back(x, X, Y, w, h);
  }
  function motifView(fest) {
    return { id: 'motiv', pfeil: function () { var L = layout(); return R.plan ? fleckOrt(L.m, L.m, 1) : null; }, fit: function (W, H) { var L = layout(), g = isCloth() && S.out === 'ohne' ? 0.86 : 0.93, k = Math.min(W * g / L.w, H * g / L.h), w = W / k, h = H / k, x = L.w / 2 - w / 2, y = L.h / 2 - h / 2; return { k: k, x: x, y: y, base: { x: x, y: y, w: w, h: h } }; },
      paint: function (c, v) { var x = c.getContext('2d'), L = layout(), q = Math.min(1, SCHARF / (v.k * Math.max(L.mw, L.mh))), k = v.k * q, ox = (L.m - v.x) * k, oy = (L.m - v.y) * k, t = motiv(c.width * q, c.height * q, ox, oy, k); untergrund(x, v); verdecke(t, ox, oy, k); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(t, 0, 0, c.width, c.height); if (fest && R.plan) pfeile(c, (L.m - v.x) * v.k, (L.m - v.y) * v.k, v.k); } };
  }
  /* Neues Mosaik: Die Fotos fliegen einzeln an ihren Platz */
  function einfliegen() {
    var mv = motifView(); stage.show(mv, { fade: false }).then(function () {
      var v = stage.sicht(), g = stage.size(), voll = Pfeil.mk(g[0], g[1]), leer = Pfeil.mk(g[0], g[1]), acc = Pfeil.mk(g[0], g[1]), ax = acc.getContext('2d'), P = R.plan, L = layout(); mv.paint(voll, v); untergrund(leer.getContext('2d'), v); ax.drawImage(leer, 0, 0); var n = P.n, o = [], z = 7; for (var i = 0; i < n; i++) o.push(i); o.sort(function (a, b) { return (Math.sin(a * 12.9898 + z) * 43758.5453 % 1) - (Math.sin(b * 12.9898 + z) * 43758.5453 % 1); }); var gelegt = 0, FL = Math.min(70, Math.max(12, n / 14 | 0)) / n;
      function ort(j) { var w = (P.w[j] / 10) * v.k, h = (P.h[j] / 10) * v.k; return [(L.m + P.x[j] / 10 - v.x) * v.k - w / 2, (L.m + P.y[j] / 10 - v.y) * v.k - h / 2, w, h]; }
      return stage.film(1500, function (x, t) { var q = Math.pow(t, 1.35) * (1 + FL), ab = Math.min(n, Math.floor((q - FL) * n)), bis = Math.min(n, Math.floor(q * n)); for (; gelegt < ab; gelegt++) { var r = ort(o[gelegt]); ax.drawImage(voll, r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2, r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2); } x.drawImage(acc, 0, 0); for (i = Math.max(0, gelegt); i < bis; i++) { var u = (q * n - i) / (FL * n), e = 1 - Math.pow(1 - Math.min(1, u), 3), s = ort(o[i]), f = 1 + (1 - e) * 2.4, X = s[0] + s[2] / 2, Y = s[1] + s[3] / 2 - (1 - e) * g[1] * .16; x.globalAlpha = Math.min(1, u * 2.2); x.drawImage(voll, s[0], s[1], s[2], s[3], X - s[2] * f / 2, Y - s[3] * f / 2, s[2] * f, s[3] * f); } x.globalAlpha = 1; });
    }).then(function () { redraw(false); }).catch(function (e) { console.warn(e); redraw(false); });
  }
  var raf = 0, wantFade = false; function redraw(fade) { wantFade = wantFade || fade; if (raf) return; raf = requestAnimationFrame(function () { raf = 0; var f = wantFade; wantFade = false; paint(f); }); }
  function paint(fade) {
    if ($('#m-ansicht-studio').hidden) return; if (zu()) { stage.stop(); mini(); if (isCloth()) sizes(); blattStand(); return; } if (stage.playing()) return; var sz = R.view === 'szene';
    stage.show(sz ? sceneView() : motifView(), { fade: fade !== false }).catch(function (e) { $('#m-bildunterschrift').textContent = e.message; }); $('#m-bildunterschrift').textContent = ''; if (isCloth()) sizes();
  }
  /* Größenvergleich: dieselbe Szene, nur mit anderer Kleidergröße */
  var sizeKey = '', sizeT; function sizes() {
    var box = $('#m-vergleich'), key = JSON.stringify([S.product, S.who, S.build, S.height, S.side, S.pos, S.printW, S.gcolor, backKey(), S.oPad, S.oRund, motivKey()]); if (!box.offsetParent) return; if (!box.children.length) Scene.sizes.forEach(function (s) { var b = el('button', { type: 'button', 'data-g': s }, '<canvas width="240" height="318"></canvas><span>' + s + '</span>'); b.onclick = function () { set('size', s); }; box.appendChild(b); });
    $$('button', box).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.g === S.size)); }); if (sizes.g !== S.size) { sizes.g = S.size; requestAnimationFrame(blattZu); } clearTimeout(sizeT); sizeT = setTimeout(function () { if (key === sizeKey) return; sizeKey = key; var A = artwork(1300), l = $$('button', box), i = 0; (function nextOne() { if (sizeKey !== key || i >= l.length) return; var b = l[i++], c = $('canvas', b), o = sceneOpts(), m = layout(b.dataset.g); o.size = b.dataset.g; o.artW = m.w; o.artH = m.h; o.art = A; var t = document.createElement('canvas'); t.width = c.width; t.height = c.height; var f = Scene.fit(o, t.width, t.height); Scene.paint(t, o, f).then(function () { c.getContext('2d').drawImage(t, 0, 0); setTimeout(nextOne, 0); }); })(); }, 420);
  }

  /* ================= Druckdatei ================= */
  function quality() {
    var L = layout(), a = $('#m-ampel'), P = R.plan, F = R.planFotos, W = Math.round((isCloth() ? L.w : S.wcm + S.bleed / 5) / 2.54 * S.dpi), H = Math.round((isCloth() ? L.h : S.hcm + S.bleed / 5) / 2.54 * S.dpi), c = '', t, ex = '', knapp = 0; if (!P) { a.textContent = ''; return; }
    var mm = S.kachel; F.forEach(function (o) { if (R.fotos.indexOf(o) >= 0 && Math.min(o.w, o.h) / 1.25 / (mm / 25.4) < 110) knapp++; }); if (S.dpi < 150) { c = 'schlecht'; t = 'Zu grob für den Druck'; ex = 'Nimm mindestens 200, besser 300 dpi. Sonst verschwimmen die kleinen Fotos.'; } else if (S.dpi < 250) { c = 'mittel'; t = 'Für große Wandbilder in Ordnung'; ex = 'Mit 300 dpi sind die kleinen Fotos schärfer.'; } else { t = 'Sehr gute Druckqualität'; ex = '300 dpi sind der übliche Wert für Druckereien.'; } if (S.dpi > 450) ex = 'Mehr als nötig. Die Datei wird groß, ohne dass man den Unterschied sieht.';
    if (mm < 12) { ex += ' Jedes Foto ist nur ' + de(mm / 10) + ' cm groß. Ab 2 cm erkennt man sie gut.'; if (!c) { c = 'mittel'; t = 'Die Fotos sind sehr klein'; } } if (knapp) { ex += ' ' + (knapp === 1 ? 'Ein Foto ist' : knapp + ' Fotos sind') + ' für diese Kachelgröße klein und ' + (knapp === 1 ? 'wirkt' : 'wirken') + ' weich.'; }
    a.className = 'ampel ' + c; a.innerHTML = '<b>' + t + '</b>' + ex + '<br>Datei: ' + de(isCloth() ? L.w : S.wcm) + ' × ' + de(isCloth() ? L.h : S.hcm) + ' cm, ' + de(W, 0) + ' × ' + de(H, 0) + ' Pixel.';
  }
  $('#m-dpiwahl').addEventListener('change', function () { this._own = this.value === 'eigen'; if (!this._own) S.dpi = +this.value; sync(); save(); });
  function fname(x) { return 'nameyourframe-' + T('mosaik') + '-' + S.form + x; }
  function msg(t, bad) { var m = $('#m-ladenmeldung'); m.className = 'meldung' + (bad ? ' fehler' : ''); m.textContent = t; }
  $('#m-agbja').onchange = function () { sync(); };
  function schau(px) { var L = layout(), k = px / Math.max(L.w, L.h), c = Pfeil.mk(L.w * k, L.h * k); motifView(true).paint(c, { k: k, x: 0, y: 0 }); return c; }
  /* Entwurf: klein und mit Dartpfeil. Eine Datei ohne Pfeil erzeugt nur der Bestellserver nach der Zahlung */
  $('#m-entwurf').onclick = function () { schau(1400).toBlob(function (b) { var n = fname('-entwurf.png'); Export.save(b, n); msg('Entwurf gespeichert: ' + n); }, 'image/png'); };
  $('#m-hgwahl').onclick = function () { auf('produkt'); setTimeout(function () { unter('hintergrund'); var d = $('details.unter[data-u=hintergrund]'); if (d) d.scrollIntoView({ block: 'nearest', behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); }, 120); };
  function szenenJpg() {
    var cv = document.createElement('canvas'), o = sceneOpts(), cl = isCloth(); cv.width = cl ? 1600 : 1800; cv.height = 1800; o.art = artwork(1500); var f = Scene.fit(o, cv.width, cv.height); if (!cl) { cv.height = Math.round(f.base.h * f.k); cv.width = Math.round(f.base.w * f.k); f = Scene.fit(o, cv.width, cv.height); }
    return Scene.paint(cv, o, f).then(function () { Schutz.ki(cv, T('Szene mit KI erzeugt. Dartpfeil nur im Entwurf.')); return new Promise(function (ok) { cv.toBlob(ok, 'image/jpeg', 0.92); }); }).then(Schutz.jpg);
  }
  /* Teilen über das Menü des Geräts, zum Beispiel an einen Messenger. Nur dort sichtbar, wo es das gibt. */
  (function () {
    var b = $('#m-teilen'), geht = false, bild = null; try { geht = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [new File([new Blob(['x'], { type: 'image/jpeg' })], 'x.jpg', { type: 'image/jpeg' })] })); } catch (e) {} if (!geht) return; b.hidden = false;
    b.onclick = function () { if (!R.plan) return; b.disabled = true; szenenJpg().then(function (q) { bild = new File([q], fname('-szene.jpg'), { type: 'image/jpeg' }); return navigator.share({ files: [bild] }); }).then(function () { msg('Bild geteilt.'); }).catch(function (e) { if (e && e.name !== 'AbortError' && bild) { Export.save(bild, bild.name); msg('Teilen hat nicht geklappt. Das Bild ist stattdessen gespeichert: ' + bild.name); } }).then(function () { b.disabled = false; }); };
  })();
  /* Mosaik als Vektorgrafik: Jedes Foto liegt einmal darin, die Kacheln verweisen darauf. Daraus rechnet der Bestellserver die PNG-Dateien. */
  /* liefert { svg, hintergrund: { kopf, bild } }: das freigestellte Mosaik und dazu Rahmen und Fläche der Fassung mit Hintergrund */
  function svgText(platz) {
    var P = R.plan, F = R.planFotos, L = layout(), W = P.breite, H = P.hoehe, cl = isCloth(), da = {}, max = 0, i, f2 = function (v) { return +v.toFixed(2); }; for (i = 0; i < P.n; i++) { da[P.foto[i]] = Math.max(da[P.foto[i]] || 0, Math.max(P.w[i] / P.sw[i], P.h[i] / P.sh[i]) * (P.rf || 1)); max = Math.max(max, da[P.foto[i]]); }
    var ids = Object.keys(da), B = {}, j = 0, bytes = 0, budget = (platz || 26e6) / ids.length;
    function holen() { if (j >= ids.length) return Promise.resolve(); var id = ids[j++], o = F[id], px = Math.min(1600, Math.ceil(da[id] / 25.4 * Math.min(S.dpi, 300))); return (o.file ? lesen(o.file, px) : Promise.resolve(o.bild)).then(function (c) { if (S.fl !== 'farbe') { var t = Pfeil.mk(c.width, c.height); t.getContext('2d').drawImage(c, 0, 0); c = stellen(t, 0, 0, 0, S.fl); } var q = .88, u; do { u = c.toDataURL('image/jpeg', q); q -= .12; } while (u.length > budget && q > .5); B[id] = [u, c.width / c.height]; bytes += u.length; return new Promise(function (r) { setTimeout(r, 0); }); }).then(holen); }
    return Promise.all([holen(), holen()]).then(function () {
      var defs = [], wolke = {}; function kopf(r) { return '<svg xmlns="http://www.w3.org/2000/svg" width="' + f2(W + 2 * r) + 'mm" height="' + f2(H + 2 * r) + 'mm" viewBox="' + [-r, -r, W + 2 * r, H + 2 * r].map(f2).join(' ') + '">'; } ids.forEach(function (id) { defs.push('<image id="f' + id + '" width="1" height="1" preserveAspectRatio="none" href="' + B[id][0] + '"/>'); });
      var FO = S.form === 'puzzle' || S.form === 'dreieck' ? P : S.form;
      function form(w, h, i) { var d = Mosaik.pfadSvg(FO, w, h, i, S.eck / 100); if (!wolke[d]) { wolke[d] = 'k' + Object.keys(wolke).length; defs.push('<clipPath id="' + wolke[d] + '"><path d="' + d + '"/></clipPath>'); } return wolke[d]; }
      var rand = L.m * 10 + (cl ? 0 : S.bleed), BW = W + 2 * rand, BH = H + 2 * rand, fl = ' x="' + f2(-rand) + '" y="' + f2(-rand) + '" width="' + f2(BW) + '" height="' + f2(BH) + '"', hin; if (S.out === 'ohne') hin = '<rect' + fl + ' fill="' + (cl ? S.gcolor : '#ffffff') + '"/>'; else { var gk = Math.min(6, 2400 / Math.max(BW, BH)), gc = Pfeil.mk(BW * gk, BH * gk), durch = cl || klar(); back(gc.getContext('2d'), 0, 0, gc.width, gc.height, cl ? S.oRund / 100 * Math.min(gc.width, gc.height) : 0); hin = '<image' + fl + ' preserveAspectRatio="none" href="' + gc.toDataURL(durch ? 'image/png' : 'image/jpeg', .92) + '"/>'; }
      var K = [], blut = S.fuge > 0 ? 0 : .12; for (i = 0; i < P.n; i++) {
        var m = Mosaik.masse(P, i, S.fuge, S.rahmen), id = P.foto[i], ar = B[id][1], sw = P.sw[i], sh = P.sh[i], sx = P.sx[i], sy = P.sy[i], ad = m.bw / m.bh, ac = sw * ar / sh, nn; if (ac > ad) { nn = sh * ad / ar; sx += (sw - nn) / 2; sw = nn; } else { nn = sw * ar / ad; sy += (sh - nn) / 2; sh = nn; }
        var iw = m.bw / sw, ih = m.bh / sh, tr = 'translate(' + f2(P.x[i]) + ' ' + f2(P.y[i]) + ')' + (P.dreh[i] ? ' rotate(' + f2(P.dreh[i] * 57.29578) + ')' : '') + (m.dy ? ' translate(0 ' + f2(m.dy) + ')' : '');
        var co = Math.abs(Math.cos(P.dreh[i])), si = Math.abs(Math.sin(P.dreh[i])), hh = f2((co * Math.max(m.bh, m.h) + si * Math.max(m.bw, m.w)) / 2 + Math.abs(m.dy || 0) + Math.abs(m.idy || 0)); if (S.rahmen) K.push('<path data-h="' + hh + '" transform="' + tr + '" fill="#fff" d="' + Mosaik.pfadSvg(FO, m.w, m.h, i, S.eck / 100) + '"/>');
        K.push('<g data-h="' + hh + '" transform="' + tr + (m.idy ? ' translate(0 ' + f2(m.idy) + ')' : '') + '" clip-path="url(#' + form(m.iw + blut, m.ih + blut, i) + ')"><use href="#f' + id + '" transform="' + (P.spiegel[i] ? 'scale(-1 1) ' : '') + 'translate(' + (-m.bw / 2 - sx * iw).toFixed(3) + ' ' + (-m.bh / 2 - sy * ih).toFixed(3) + ') scale(' + iw.toFixed(3) + ' ' + ih.toFixed(3) + ')"/></g>');
      }
      /* Ton: ein kleines Bild über allen Kacheln, begrenzt auf deren Fläche */
      var tc = Pfeil.mk(P.ton.w, P.ton.h); tc.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(P.ton.rgba), P.ton.w, P.ton.h), 0, 0); defs.push('<mask id="ton" maskUnits="userSpaceOnUse" x="0" y="0" width="' + f2(W) + '" height="' + f2(H) + '"><image width="' + f2(W) + '" height="' + f2(H) + '" preserveAspectRatio="none" href="' + flaeche().toDataURL('image/png') + '"/></mask>');
      var inhalt = '\n' + K.join('\n') + '\n<g mask="url(#ton)"><image width="' + f2(W) + '" height="' + f2(H) + '" preserveAspectRatio="none" href="' + tc.toDataURL('image/png') + '"/></g>';
      if (S.klar) { var q2 = kreis(W, H), hk = Math.min(1, 3000 / Math.max(W, H)), hb = hauptBild(W * Math.max(hk, 3000 / Math.max(W, H)), H * Math.max(hk, 3000 / Math.max(W, H))); defs.push('<radialGradient id="kg" gradientUnits="userSpaceOnUse" cx="' + f2(q2.x) + '" cy="' + f2(q2.y) + '" r="' + f2(q2.r) + '"><stop offset="' + (1 - S.kw / 100) + '" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="km" maskUnits="userSpaceOnUse" x="0" y="0" width="' + f2(W) + '" height="' + f2(H) + '"><rect width="' + f2(W) + '" height="' + f2(H) + '" fill="url(#kg)"/></mask>'); inhalt += '<g mask="url(#km)"><image width="' + f2(W) + '" height="' + f2(H) + '" preserveAspectRatio="none" href="' + hb.toDataURL('image/jpeg', .9) + '"/></g>'; }
      if (S.aussen !== 'rechteck' && S.kante === 'genau') { var mk = 3600 / Math.max(W, H), mc = Pfeil.mk(W * mk, H * mk), mx = mc.getContext('2d'); mx.fillStyle = '#000'; mx.fillRect(0, 0, mc.width, mc.height); mx.fillStyle = '#fff'; formFuellen(mx, mc.width, mc.height); defs.push('<mask id="form" maskUnits="userSpaceOnUse" x="0" y="0" width="' + f2(W) + '" height="' + f2(H) + '"><image width="' + f2(W) + '" height="' + f2(H) + '" preserveAspectRatio="none" href="' + mc.toDataURL('image/png') + '"/></mask>'); inhalt = '<g mask="url(#form)">' + inhalt + '</g>'; } else { defs.push('<clipPath id="fl"><rect width="' + f2(W) + '" height="' + f2(H) + '"/></clipPath>'); inhalt = '<g clip-path="url(#fl)">' + inhalt + '</g>'; }
      if (S.text.trim()) { var tk = 3600 / Math.max(W, H), t2 = Pfeil.mk(W * tk, H * tk); beschriften(t2.getContext('2d'), 0, 0, t2.width, t2.height); inhalt += '<image width="' + f2(W) + '" height="' + f2(H) + '" preserveAspectRatio="none" href="' + t2.toDataURL('image/png') + '"/>'; }
      return { svg: kopf(0) + '<defs>' + defs.join('') + '</defs>' + inhalt + '</svg>', hintergrund: { kopf: kopf(rand), bild: hin } };
    });
    /* weiße Fläche dort, wo Kacheln liegen: begrenzt den Ton */
    function flaeche() { var k = 1800 / Math.max(W, H), c = Pfeil.mk(W * k, H * k), x = c.getContext('2d'), w1 = Pfeil.mk(4, 4), y = w1.getContext('2d'); y.fillStyle = '#fff'; y.fillRect(0, 0, 4, 4); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); var t = Pfeil.mk(c.width, c.height); Mosaik.male(t.getContext('2d'), P, function () { return w1; }, { k: k, x: 0, y: 0, fuge: S.fuge, eck: S.eck / 100, rahmen: S.rahmen, rahmenfarbe: '#000000', schatten: 0, ton: 0 }); x.drawImage(t, 0, 0); return c; }
  }
  function bestelldaten(nurSchau, dazu) {
    var L = layout(), d = { shop: 'mosaik', titel: T('Fotomosaik'), masse: isCloth() ? de(L.w) + ' × ' + de(L.h) + ' cm' : de(S.wcm) + ' × ' + de(S.hcm) + ' cm', dpi: S.dpi, datei: T('mosaik') + '-' + S.form }; if (nurSchau) { d.vorschau = schau(480); return d; }
    return svgText(dazu && dazu.platz).then(function (a) { d.svg = a.svg; d.hintergrund = a.hintergrund; return d; });
  }
  $('#m-speichern').onclick = function () { if (!R.plan || !R.haupt || R.fotos.length < MIND || !$('#m-agbja').checked || !KASSE) return; KASSE.oeffnen(bestelldaten, 'mosaik'); H.zaehlen('Bestellfenster'); };
  function leeren() { clearTimeout(saveT); weg(R.fotos.slice()); R.haupt = null; R.nicht = []; S = defaults(); R.sig = ''; produktZeigen(); plaetze(); changed(true); clearTimeout(saveT); }
  $$('[data-merken]').forEach(function (i) { i.onchange = function () { S.merken = this.checked; $$('[data-merken]').forEach(function (o) { o.checked = S.merken; }); sichern(); }; });
  window.addEventListener('beforeunload', function (e) { if (R.fotos.length && !window.__still) { e.preventDefault(); e.returnValue = ''; } });

  /* ================= Startseite ================= */
  /* Beispiele: Bild = eines der Beispielfotos oder das große Porträt, dazu die Einstellungen */
  function beispiel(id) { var e = window.BEISPIELE.filter(function (q) { return q.id === id; })[0]; if (!e) return; var m = S.merken; S = Object.assign(defaults(), JSON.parse(JSON.stringify(e.s))); S.merken = m; S.kFix = !!e.s.kachel; S.pw = true; S.lagefest = false; R.nicht = []; demoLaden().then(function () { return e.bild === undefined ? R.portraet : Scene.load('img/mosaik/demo/m' + e.bild + '.webp').then(function (i) { var c = Pfeil.mk(i.naturalWidth, i.naturalHeight); c.getContext('2d').drawImage(i, 0, 0); c._id = 'm' + e.bild; c._w = c.width; c._h = c.height; return c; }); }).then(function (c) { if (!R.haupt) R.hauptDemo = c; R.sig = ''; R.neu = true; produktZeigen(); hist = []; histLast = snap(); histButtons(); sync(); go('studio'); }); }
  /* ---------- Welche Bilder eignen sich? ---------- */
  (function () {
    var tp = $('#m-tipps'); $$('[data-tipps]').forEach(function (b) { b.onclick = function () { var z = $('#m-tippinhalt'); if (!z.firstChild) { z.appendChild(document.querySelector('.eignungpaar').cloneNode(true)); z.appendChild(document.querySelector('.eignungkopf .bandki').cloneNode(true)); } tp.showModal(); z.scrollTop = 0; $('#m-tt').focus(); }; }); $('#m-tippszu').onclick = function () { tp.close(); }; tp.addEventListener('click', function (e) { if (e.target === tp) tp.close(); });
  })();
  /* Beispielfotos: ein Bogen mit 160 kleinen Bildern, alle mit KI erzeugt */
  var demoP; function demoLaden() {
    if (demoP) return demoP; demoP = Promise.all([Scene.load('img/mosaik/demo/bogen.webp'), Scene.load('img/mosaik/demo/haupt.webp')]).then(function (I) {
      var b = I[0], z = b.width / 16; for (var i = 0; i < 160; i++) { var c = Pfeil.mk(z, z); c.getContext('2d').drawImage(b, (i % 16) * z, (i / 16 | 0) * z, z, z, 0, 0, z, z); c._id = 'd' + i; R.demo.push({ id: 'd' + i, w: 900, h: 900, bild: c, gross: c, g: 1 }); } var p = Pfeil.mk(I[1].width, I[1].height); p.getContext('2d').drawImage(I[1], 0, 0); p._id = 'portraet'; p._w = p.width; p._h = p.height; R.portraet = p; R.hauptDemo = R.hauptDemo || p;
    }); demoP.catch(function (e) { demoP = null; $('#m-bildunterschrift').textContent = e.message; }); return demoP;
  }

  histButtons(); fotoStand();
  setTimeout(function () { Scene.load('img/' + sceneFile() + '.jpg').catch(function () {}); }, 1800);
  return { zeigen: function (n) { demoLaden().then(function () { step(ALLE.indexOf(n) >= 0 ? n : 'alle'); }).catch(function (e) { $('#m-bildunterschrift').textContent = e.message; }); }, beispiel: beispiel, schritt: function () { return S.step; }, leeren: leeren, merken: function (an) { S.merken = an; $$('[data-merken]').forEach(function (o) { o.checked = an; }); sichern(); } };
};
