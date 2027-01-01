/* HideToFind – Rätsel. Jedes Rätsel füllt ein Feld von 120 x 98 mm und führt zu genau einem Versteck. */
(function (W) {
  'use strict';
  const HQ = W.HQ = W.HQ || {}, S = '#1b1a1f', G = '#ffcf1a', BR = 120, HO = 98;
  // Zufall mit Startwert: gleiche Angaben und gleicher Startwert ergeben immer dasselbe Set
  const zufall = a => { a >>>= 0; const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.z = (a, b) => a + Math.floor(f() * (b - a + 1)); f.aus = l => l[Math.floor(f() * l.length)]; f.misch = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }; return f; };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const glatt = t => t.replace(/ß/g, 'SS').toUpperCase().replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/Œ/g, 'OE').normalize('NFD').replace(/[^A-Z ]/g, '');
  const eng = t => glatt(t).replace(/ /g, '');
  const txt = (x, y, t, gr, o = {}) => `<text x="${(+x).toFixed(2)}" y="${(+y).toFixed(2)}" font-size="${gr}" font-family="${o.dela ? 'Dela' : 'Figtree'},sans-serif"${o.fett ? ' font-weight="700"' : ''} text-anchor="${o.a || 'middle'}" fill="${o.f || S}"${o.x || ''}>${esc(t)}</text>`;
  const feld = (x, y, b, h, f = '#fff', d = .5, x2 = '') => `<rect x="${(+x).toFixed(2)}" y="${(+y).toFixed(2)}" width="${(+b).toFixed(2)}" height="${(+h).toFixed(2)}" fill="${f}" stroke="${S}" stroke-width="${d}"${x2}/>`;
  const bild = (...a) => HQ.bild(...a);
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', MORSE = '.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..'.split(' ');
  // Wort in Zeilen mit höchstens n Buchstaben aufteilen, Lücken zwischen Wörtern bleiben
  const zeilen = (wort, n) => { const t = glatt(wort).split(' '), aus = []; let z = ''; for (let w of t) { while (w.length > n) { if (z) { aus.push(z); z = ''; } aus.push(w.slice(0, n)); w = w.slice(n); } if (!w) continue; if ((z + ' ' + w).trim().length > n) { aus.push(z); z = w; } else z = (z + ' ' + w).trim(); } if (z) aus.push(z); return aus; };
  // Kästchenzeile: über jedem Kästchen steht etwas, darunter ist Platz für den Buchstaben
  const kaesten = (wort, y0, hoehe, oben, o = {}) => { const Z = zeilen(wort, o.n || 10), b = Math.min(o.max || 13, BR / Math.max(...Z.map(z => z.length))), aus = []; let nr = 0; Z.forEach((z, k) => { const x0 = (BR - z.length * b) / 2, y = y0 + k * (hoehe + b * .92 + 4); [...z].forEach((c, i) => { if (c === ' ') return; const x = x0 + i * b; aus.push(feld(x + b * .06, y + hoehe, b * .88, b * .88, '#fff', .55)); aus.push(oben(c, x + b / 2, y + hoehe / 2, b, nr)); nr++; }); }); return { svg: aus.join(''), h: Z.length * (hoehe + b * .92 + 4) }; };
  const zeichen = (i, x, y, g) => { const f = ['#fff', S, G, '#fff'][i % 4], p = i % 4 === 3 ? `<circle cx="${x}" cy="${y}" r="${g * .12}" fill="${S}"/>` : '', a = g * .42, st = `fill="${f}" stroke="${S}" stroke-width="${g * .07}" stroke-linejoin="round"`; const F = [`<circle cx="${x}" cy="${y}" r="${a}" ${st}/>`, `<rect x="${x - a * .88}" y="${y - a * .88}" width="${a * 1.76}" height="${a * 1.76}" ${st}/>`, `<path d="M${x} ${y - a * 1.02}L${x + a * 1.05} ${y + a * .82}H${x - a * 1.05}Z" ${st}/>`, `<path d="M${x} ${y - a * 1.12}L${x + a * 1.12} ${y}L${x} ${y + a * 1.12}L${x - a * 1.12} ${y}Z" ${st}/>`, `<path d="M${x - a * .36} ${y - a}h${a * .72}v${a * .64}h${a * .64}v${a * .72}h${-a * .64}v${a * .64}h${-a * .72}v${-a * .64}h${-a * .64}v${-a * .72}h${a * .64}z" ${st}/>`]; return F[Math.floor(i / 4) % 5] + p; };
  // Buchstabenvorrat: alle aus dem Wort, dazu falsche Fährten
  const vorrat = (wort, n, z) => { const d = [...new Set(eng(wort))], r = z.misch([...ABC].filter(c => !d.includes(c) && !'QXYZ'.includes(c))); while (d.length < n && r.length) d.push(r.pop()); return d.sort(); };
  // Pfeil mit Mitte x y, Richtung 0 rechts, 1 unten, 2 links, 3 oben
  const pfeil = (x, y, r, g) => `<path transform="translate(${(+x).toFixed(2)} ${(+y).toFixed(2)}) rotate(${r * 90}) scale(${g})" d="M-.5-.13H.06V-.36L.5 0 .06.36V.13H-.5Z" fill="${S}"/>`;
  // Text in Marken zerlegen: Buchstaben, Apostroph bleibt am Buchstaben davor, Lücke wird zum Punkt
  const marken = t => { const aus = []; for (const c of t.replace(/ß/g, 'SS').toUpperCase().replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/Œ/g, 'OE').normalize('NFD').replace(/[’']/g, "'").replace(/[^A-Z ']/g, '')) { if (c === "'") { if (aus.length) aus[aus.length - 1] += '’'; } else aus.push(c === ' ' ? '·' : c); } return aus; };
  // Winkelschrift: zwei Gitter und zwei Kreuze, die zweiten jeweils mit Punkt
  const winkel = c => { const i = ABC.indexOf(c); if (i < 18) { const k = i % 9; return { art: 0, x: k % 3, y: Math.floor(k / 3), p: i >= 9 }; } return { art: 1, k: (i - 18) % 4, p: i >= 22 }; };
  const wz = (c, cx, cy, g) => { const q = winkel(c), a = g / 2, f = v => (+v).toFixed(2); let d = '', px = cx, py = cy; if (!q.art) { if (q.x < 2) d += `M${f(cx + a)} ${f(cy - a)}V${f(cy + a)}`; if (q.x > 0) d += `M${f(cx - a)} ${f(cy - a)}V${f(cy + a)}`; if (q.y < 2) d += `M${f(cx - a)} ${f(cy + a)}H${f(cx + a)}`; if (q.y > 0) d += `M${f(cx - a)} ${f(cy - a)}H${f(cx + a)}`; } else { d = [`M${f(cx - a)} ${f(cy - a * .55)}L${f(cx)} ${f(cy + a * .6)}L${f(cx + a)} ${f(cy - a * .55)}`, `M${f(cx - a * .55)} ${f(cy - a)}L${f(cx + a * .6)} ${f(cy)}L${f(cx - a * .55)} ${f(cy + a)}`, `M${f(cx + a * .55)} ${f(cy - a)}L${f(cx - a * .6)} ${f(cy)}L${f(cx + a * .55)} ${f(cy + a)}`, `M${f(cx - a)} ${f(cy + a * .55)}L${f(cx)} ${f(cy - a * .6)}L${f(cx + a)} ${f(cy + a * .55)}`][q.k]; px += [0, -a * .3, a * .3, 0][q.k]; py += [-a * .3, 0, 0, a * .3][q.k]; } return `<path d="${d}" fill="none" stroke="${S}" stroke-width="${f(g * .13)}" stroke-linecap="round" stroke-linejoin="round"/>` + (q.p ? `<circle cx="${f(px)}" cy="${f(py)}" r="${f(g * .11)}" fill="${S}"/>` : ''); };
  // Winkeralphabet: zwei Arme, Richtungen 0 oben, dann im Uhrzeigersinn in Achtelschritten
  const FLAGGE = { A: [4, 5], B: [4, 6], C: [4, 7], D: [4, 0], E: [4, 1], F: [4, 2], G: [4, 3], H: [5, 6], I: [5, 7], J: [0, 2], K: [5, 0], L: [5, 1], M: [5, 2], N: [5, 3], O: [6, 7], P: [6, 0], Q: [6, 1], R: [6, 2], S: [6, 3], T: [7, 0], U: [7, 1], V: [0, 3], W: [1, 2], X: [1, 3], Y: [7, 2], Z: [3, 2] };
  const winker = (c, cx, cy, g) => { const f = v => (+v).toFixed(2), sy = cy - g * .1; let s = ''; for (const r of FLAGGE[c]) { const w = r * 45 - 90; s += `<g transform="translate(${f(cx)} ${f(sy)}) rotate(${w})"><path d="M0 0H${f(g * .3)}" stroke="${S}" stroke-width="${f(g * .06)}" stroke-linecap="round"/><rect x="${f(g * .26)}" y="${f(-g * .11)}" width="${f(g * .22)}" height="${f(g * .22)}" fill="${G}" stroke="${S}" stroke-width="${f(g * .035)}" stroke-linejoin="round"/><path d="M${f(g * .26)} ${f(-g * .11)}L${f(g * .48)} ${f(g * .11)}H${f(g * .26)}Z" fill="${S}"/></g>`; } return s + `<circle cx="${f(cx)}" cy="${f(cy - g * .27)}" r="${f(g * .085)}" fill="${S}"/><path d="M${f(cx - g * .1)} ${f(cy + g * .2)}L${f(cx)} ${f(cy - g * .17)}L${f(cx + g * .1)} ${f(cy + g * .2)}Z" fill="${S}"/>`; };
  // Laufweiten der fetten Figtree je Zeichen, als Anteil der Schriftgröße
  const LW = {" ":0.238,",":0.257,"A":0.714,"B":0.612,"C":0.725,"D":0.7,"E":0.589,"F":0.554,"G":0.743,"H":0.75,"I":0.289,"J":0.552,"K":0.666,"L":0.537,"M":0.857,"N":0.773,"O":0.787,"P":0.603,"Q":0.789,"R":0.645,"S":0.607,"T":0.584,"U":0.704,"V":0.722,"W":0.985,"X":0.679,"Y":0.647,"Z":0.632,"À":0.714,"Á":0.714,"Ç":0.725,"È":0.589,"É":0.589,"Í":0.289,"Î":0.289,"Ó":0.787,"’":0.219}, lauf = t => [...t].reduce((q, c) => q + (LW[c] || .66), 0);
  const andere = (ziel, orte, z, n) => z.misch(orte.filter(o => o.id !== ziel.id)).slice(0, n);

  // Irrgarten mit drei Ausgängen, von denen nur einer erreichbar ist
  const irrgarten = (z, ziel, orte, stufe) => {
      const nx = [11, 15, 20, 24][stufe], ny = [7, 10, 13, 15][stufe], gr = Math.min(120 / nx, 68 / ny), x0 = (120 - nx * gr) / 2, y0 = 6, id = (x, y) => y * nx + x, offen = new Set(), k = (a, b) => a < b ? a + '-' + b : b + '-' + a, da = new Set(), st = [[z.z(0, nx - 1), 0]]; const ein = st[0][0]; da.add(id(ein, 0));
      while (st.length) { const [x, y] = st[z() < .82 ? st.length - 1 : z.z(0, st.length - 1)], w = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < nx && b < ny && !da.has(id(a, b))); if (!w.length) { st.splice(st.findIndex(q => q[0] === x && q[1] === y), 1); continue; } const [a, b] = z.aus(w); offen.add(k(id(x, y), id(a, b))); da.add(id(a, b)); st.push([a, b]); }
      const weg = zu => { const v = new Map([[id(ein, 0), -1]]), q = [id(ein, 0)]; while (q.length) { const a = q.shift(); if (a === zu) { const r = []; for (let c = a; c !== -1; c = v.get(c)) r.unshift(c); return r; } const x = a % nx, y = Math.floor(a / nx); for (const [b, c] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (b >= 0 && c >= 0 && b < nx && c < ny && offen.has(k(a, id(b, c))) && !v.has(id(b, c))) { v.set(id(b, c), a); q.push(id(b, c)); } } return null; };
      const P = z.misch([ziel, ...andere(ziel, orte, z, 2)]), aus = [Math.floor(nx * .14), Math.floor(nx / 2), Math.ceil(nx * .86) - 1], zi = P.findIndex(o => o.id === ziel.id), gut = weg(id(aus[zi], ny - 1)), gs = new Set(gut);
      aus.forEach((a, i) => { if (i === zi) return; const w = weg(id(a, ny - 1)); if (!w) return; const erste = w.findIndex(c => !gs.has(c)), m = erste + Math.floor((w.length - erste) * (.35 + z() * .5)); offen.delete(k(w[Math.max(erste, Math.min(m, w.length - 1)) - 1], w[Math.max(erste, Math.min(m, w.length - 1))])); });
      let d = ''; const X = x => (x0 + x * gr).toFixed(2), Y = y => (y0 + y * gr).toFixed(2);
      for (let x = 0; x < nx; x++) { if (x !== ein) d += `M${X(x)} ${Y(0)}H${X(x + 1)}`; if (!aus.includes(x)) d += `M${X(x)} ${Y(ny)}H${X(x + 1)}`; }
      d += `M${X(0)} ${Y(0)}V${Y(ny)}M${X(nx)} ${Y(0)}V${Y(ny)}`;
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { if (x < nx - 1 && !offen.has(k(id(x, y), id(x + 1, y)))) d += `M${X(x + 1)} ${Y(y)}V${Y(y + 1)}`; if (y < ny - 1 && !offen.has(k(id(x, y), id(x, y + 1)))) d += `M${X(x)} ${Y(y + 1)}H${X(x + 1)}`; }
      const ex = x0 + (ein + .5) * gr; let s = `<path d="${d}" fill="none" stroke="${S}" stroke-width="${stufe ? .9 : 1.2}" stroke-linecap="square"/><path d="M${ex - 2.6} .4h5.200l-2.600 4.400z" fill="${G}" stroke="${S}" stroke-width=".6" stroke-linejoin="round"/>`;
      const yb = y0 + ny * gr; P.forEach((o, i) => { const x = Math.max(11.5, Math.min(108.5, x0 + (aus[i] + .5) * gr)); s += feld(x - 11, yb + 2, 22, 22, '#fff', .7) + bild(o.id, x - 9, yb + 4, 18); });
      return { svg: s, pruef: () => !!weg(id(aus[zi], ny - 1)) && aus.every((a, i) => i === zi || !weg(id(a, ny - 1))), loesung: gut.map(c => [x0 + (c % nx + .5) * gr, y0 + (Math.floor(c / nx) + .5) * gr]) };
    };

  const R = {
    // ---------- ab 5: ohne Lesen
    wege(z, ziel, orte) {
      const n = 4, xs = [15, 45, 75, 105], P = z.misch([ziel, ...andere(ziel, orte, z, n - 1)]), start = z.z(0, 3); let perm, reihen;
      do { reihen = [[0, 1, 2, 3], z.misch([0, 1, 2, 3]), z.misch([0, 1, 2, 3]), z.misch([0, 1, 2, 3]), z.misch([0, 1, 2, 3])]; perm = reihen[4]; } while (P[perm[start]].id !== ziel.id || reihen.slice(1).some((r, i) => r.filter((v, k) => v === reihen[i][k]).length > 1));
      const ys = [21, 33, 45, 57, 69]; let s = '';
      for (const i of [...[0, 1, 2, 3].filter(i => i !== start), start]) { let d = `M${xs[i]} ${ys[0]}`; for (let k = 1; k < 5; k++) { const a = xs[reihen[k - 1][i]], b = xs[reihen[k][i]], m = (ys[k] - ys[k - 1]) * .55; d += `C${a} ${ys[k - 1] + m} ${b} ${ys[k] - m} ${b} ${ys[k]}`; } s += `<path d="${d}" fill="none" stroke="#fff" stroke-width="4.6"/><path d="${d}" fill="none" stroke="${S}" stroke-width="1.7"/>`; }
      xs.forEach((x, i) => { s += i === start ? bild('stern', x - 9, 1, 18) : `<circle cx="${x}" cy="13" r="5.5" fill="#fff" stroke="${S}" stroke-width=".9"/>`; });
      P.forEach((o, i) => { s += feld(xs[i] - 13, 70, 26, 26, '#fff', .7) + bild(o.id, xs[i] - 11, 72, 22); });
      return { svg: s, pruef: () => P[perm[start]].id === ziel.id };
    },
    labyrinth(...a) { for (let i = 0; i < 60; i++) { const r = irrgarten(...a); if (r.pruef() && r.loesung.length > [14, 24, 40, 52][a[3]]) return r; } return null; },
    zaehlen(z, ziel, orte, stufe, motive) {
      const M = z.misch(motive).slice(0, 3), n = z.z(4, 8), z2 = z.z(3, 5), z3 = 18 - n - z2, l = z.misch([...Array(n).fill(M[0]), ...Array(z2).fill(M[1]), ...Array(z3).fill(M[2])]); let s = feld(0, 0, 120, 58, '#fff', .7);
      l.forEach((m, i) => { const x = i % 6, y = Math.floor(i / 6); s += bild(m, 3.5 + x * 19.4 + z() * 3, 2 + y * 18.6 + z() * 2, 14.5, { dreh: z.z(-18, 18) }); });
      const zahl = z.misch([n, ...z.misch([3, 4, 5, 6, 7, 8, 9].filter(q => q !== n)).slice(0, 3)]).sort((a, b) => a - b), P = andere(ziel, orte, z, 3); let i = 0;
      zahl.forEach((q, k) => { const o = q === n ? ziel : P[i++], x = k * 30.6; s += feld(x, 64, 28, 34, '#fff', .7) + feld(x, 64, 28, 10, G, .7) + txt(x + 14, 71.8, q, 7.4, { dela: 1 }) + bild(o.id, x + 4, 76, 20); });
      return { svg: s, frage: M[0], pruef: () => l.filter(m => m === M[0]).length === n };
    },
    einzel(z, ziel, orte) {
      const A = andere(ziel, orte, z, 7), l = z.misch([ziel, ...A, ...A]); let s = '';
      l.forEach((o, i) => { const x = (i % 5) * 24.4, y = Math.floor(i / 5) * 33; s += feld(x, y, 22.4, 31, '#fff', .7) + bild(o.id, x + 1.7, y + 6, 19); });
      return { svg: s, pruef: () => l.filter(o => o.id === ziel.id).length === 1 && A.every(a => l.filter(o => o.id === a.id).length === 2) };
    },
    schatten(z, ziel, orte) {
      const P = z.misch([ziel, ...andere(ziel, orte, z, 5)]); let s = feld(0, 0, 44, 98, G, .7) + bild(ziel.id, 5, 32, 34, { schatten: 1, dreh: z.aus([90, 180, 270]) });
      P.forEach((o, i) => { const x = 48 + (i % 2) * 37, y = Math.floor(i / 2) * 33.2; s += feld(x, y, 35, 31.500, '#fff', .7) + bild(o.id, x + 4.500, y + 2.700, 26); });
      return { svg: s, pruef: () => P.filter(o => o.id === ziel.id).length === 1 };
    },
    reihe(z, ziel, orte, stufe, motive) {
      const M = z.misch(motive).slice(0, 3), mu = z.aus([[0, 1], [0, 0, 1], [0, 1, 2], [0, 1, 1]]), n = z.z(6, 7), lsg = mu[n % mu.length], b = 120 / (n + 1), P = andere(ziel, orte, z, 2), opt = z.misch([0, 1, 2]), zu = []; let s = '', i = 0;
      for (let k = 0; k < n; k++) s += feld(k * b + .6, 4, b - 1.2, b - 1.2, '#fff', .6) + bild(M[mu[k % mu.length]], k * b + 1.800, 5.200, b - 3.600);
      s += feld(n * b + .6, 4, b - 1.2, b - 1.2, G, .9) + txt(n * b + b / 2, 4 + b * .7, '?', b * .6, { dela: 1 });
      opt.forEach((m, k) => { const o = m === lsg ? ziel : P[i++], x = 5 + k * 38.500; zu.push(o.id); s += feld(x, 30, 33, 66, '#fff', .7) + feld(x, 30, 33, 28, G, .7) + bild(M[m], x + 5, 32, 23) + pfeil(x + 16.500, 62.500, 1, 7) + bild(o.id, x + 4, 68, 25); });
      return { svg: s, pruef: () => zu[opt.indexOf(mu[n % mu.length])] === ziel.id && zu.filter(q => q === ziel.id).length === 1 && new Set(zu).size === 3 };
    },
    gross(z, ziel, orte) {
      const P = z.misch([ziel, ...andere(ziel, orte, z, 5)]), kl = z.misch([15, 18, 21, 24, 27]), gr = {}; let i = 0, s = feld(0, 0, 120, 98, '#fff', .7);
      P.forEach((o, k) => { const g = o.id === ziel.id ? 37 : kl[i++]; gr[o.id] = g; const cx = 21 + (k % 3) * 39 + (z() - .5) * 4, cy = 26 + Math.floor(k / 3) * 46 + (z() - .5) * 4; s += bild(o.id, cx - g / 2, cy - g / 2, g, { dreh: z.z(-8, 8) }); });
      return { svg: s, pruef: () => P.length === 6 && P.every(o => o.id === ziel.id || gr[o.id] <= gr[ziel.id] - 9) };
    },
    pfeile(z, ziel, orte, stufe) {
      const nx = 6, ny = 4, c = 18, x0 = 6, y0 = 24, L = stufe ? z.z(8, 10) : z.z(5, 6), R4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      for (let v = 0; v < 300; v++) {
        let x = z.z(0, nx - 1), y = z.z(0, ny - 1); const weg = [[x, y]], zug = [];
        while (zug.length < L) { const m = z.misch([0, 1, 2, 3]).find(r => { const a = x + R4[r][0], b = y + R4[r][1]; return a >= 0 && b >= 0 && a < nx && b < ny && !weg.some(q => q[0] === a && q[1] === b); }); if (m === undefined) break; x += R4[m][0]; y += R4[m][1]; weg.push([x, y]); zug.push(m); }
        if (zug.length < L) continue; const frei = z.misch([...Array(nx * ny).keys()].filter(i => !weg.some(q => q[1] * nx + q[0] === i))).slice(0, 4); if (frei.length < 4) continue;
        const P = andere(ziel, orte, z, 4); let s = '';
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) s += feld(x0 + i * c, y0 + j * c, c, c, (i + j) % 2 ? '#fff' : '#fff6cf', .4);
        s += `<rect x="${x0}" y="${y0}" width="${nx * c}" height="${ny * c}" fill="none" stroke="${S}" stroke-width=".9"/>` + bild('stern', x0 + weg[0][0] * c + 2.500, y0 + weg[0][1] * c + 2, c - 5) + bild(ziel.id, x0 + x * c + 1.500, y0 + y * c + 1.500, c - 3);
        P.forEach((o, i) => { s += bild(o.id, x0 + (frei[i] % nx) * c + 1.500, y0 + Math.floor(frei[i] / nx) * c + 1.500, c - 3); });
        const lauf = []; zug.forEach(m => { const l = lauf[lauf.length - 1]; if (stufe && l && l[0] === m) l[1]++; else lauf.push([m, 1]); });
        const pb = Math.min(stufe ? 16 : 13, 120 / lauf.length), p0 = (120 - lauf.length * pb) / 2; lauf.forEach(([m, n], i) => { const px = p0 + i * pb; s += feld(px + .5, 2, pb - 1, 16, i % 2 ? '#fff' : G, .5) + (stufe ? txt(px + pb * .3, 12.600, n, 7, { dela: 1 }) + pfeil(px + pb * .68, 10, m, Math.min(7, pb * .46)) : pfeil(px + pb / 2, 10, m, Math.min(9, pb * .7))); });
        const zx = x, zy = y;
        return { svg: s, pruef: () => { let a = weg[0][0], b = weg[0][1]; for (const [m, n] of lauf) for (let i = 0; i < n; i++) { a += R4[m][0]; b += R4[m][1]; if (a < 0 || b < 0 || a >= nx || b >= ny) return false; } return a === zx && b === zy && !frei.includes(b * nx + a) && new Set([...frei, zy * nx + zx, weg[0][1] * nx + weg[0][0]]).size === 6; } };
      }
      return null;
    },
    // ---------- ab 7: mit Buchstaben und Zahlen
    geheim(z, ziel, orte, stufe) {
      const v = vorrat(ziel.wort, stufe > 1 ? 18 : 14, z), sym = z.misch([...Array(20).keys()]).slice(0, v.length), sp = v.length > 14 ? 9 : 7, b = 120 / sp; let s = '';
      v.forEach((c, i) => { const x = (i % sp) * b, y = Math.floor(i / sp) * 21; s += feld(x + .6, y, b - 1.2, 19.5, '#fff', .5) + zeichen(sym[i], x + b / 2, y + 6.600, 9) + txt(x + b / 2, y + 17.600, c, 5.800, { fett: 1 }); });
      const k = kaesten(ziel.wort, 50, 11, (c, x, y, br) => zeichen(sym[v.indexOf(c)], x, y - .6, Math.min(10, br * .86)));
      return { svg: s + k.svg, pruef: () => new Set(sym).size === v.length && [...eng(ziel.wort)].every(c => v.includes(c)) };
    },
    rechnen(z, ziel, orte, stufe) {
      const v = vorrat(ziel.wort, 14, z), zahlen = z.misch([...Array(stufe > 1 ? 60 : 17).keys()].map(i => i + (stufe > 1 ? 12 : 4)).filter(q => stufe < 2 || q % 4 === 0 || q % 6 === 0 || q % 7 === 0 || q % 9 === 0)).slice(0, v.length), b = 120 / 7; let s = '';
      v.forEach((c, i) => { const x = (i % 7) * b, y = Math.floor(i / 7) * 17; s += feld(x + .6, y, b - 1.2, 15.500, '#fff', .5) + feld(x + .6, y, b - 1.2, 7, G, .5) + txt(x + b / 2, y + 5.500, zahlen[i], 5.200, { fett: 1 }) + txt(x + b / 2, y + 13.400, c, 5.600, { fett: 1 }); });
      const aufgabe = e => { if (stufe > 1) { const t = [4, 6, 7, 8, 9, 3].filter(q => e % q === 0 && e / q <= 12 && e / q > 1); if (t.length && z() < .7) { const a = z.aus(t); return [`${a} × ${e / a}`, a * (e / a)]; } const a = z.z(11, 39); return [`${e + a} − ${a}`, e]; } if (z() < .5) { const a = z.z(1, e - 1); return [`${a} + ${e - a}`, e]; } const a = z.z(1, 9); return [`${e + a} − ${a}`, e]; };
      let ok = true; const k = kaesten(ziel.wort, 40, 8, (c, x, y, br) => { const e = zahlen[v.indexOf(c)], [t, w] = aufgabe(e); if (w !== e) ok = false; return txt(x, y + 1.600, t, Math.min(4.500, br * .3), { fett: 1 }); }, { n: 7, max: 17 });
      return { svg: s + k.svg, pruef: () => ok && new Set(zahlen).size === v.length };
    },
    spiegel(z, ziel) {
      const t = ziel.wo, w = t.split(' '), Z = []; let q = ''; for (const a of w) { if ((q + ' ' + a).trim().length > 13 && q) { Z.push(q); q = a; } else q = (q + ' ' + a).trim(); } Z.push(q); const lang = Math.max(...Z.map(a => a.length)), gr = Math.min(17, 176 / lang), h = gr * 1.3, y0 = 49 - (Z.length * h) / 2 + gr * .82;
      return { svg: feld(0, 0, 120, 98, '#fff', .7) + `<g transform="translate(120 0) scale(-1 1)">${Z.map((a, i) => txt(60, y0 + i * h, a, gr, { fett: 1 })).join('')}</g>`, pruef: () => Z.join(' ') === t };
    },
    salat(z, ziel) {
      const w = eng(ziel.wort), a = [...w]; let m, i = 0; do { m = z.misch(a); i++; } while (m.join('') === w && i < 50); let s = '';
      m.forEach((c, i) => { const sp = Math.min(6, m.length), b = 120 / sp, r = Math.ceil(m.length / sp), x = (i % sp) * b + b / 2 + (z() - .5) * 3, y = 10 + Math.floor(i / sp) * 18 + (z() - .5) * 3; s += `<g transform="rotate(${z.z(-22, 22)} ${x} ${y})"><rect x="${x - 7.500}" y="${y - 7.500}" width="15" height="15" fill="${i % 3 ? '#fff' : G}" stroke="${S}" stroke-width=".8"/>${txt(x, y + 3.800, c, 10.500, { fett: 1 })}</g>`; });
      const k = kaesten(ziel.wort, 60, 0, (c, x, y, b, nr) => nr ? '' : txt(x, y + b * .66, c, b * .62, { fett: 1, f: '#77747e' }));
      return { svg: s + k.svg, pruef: () => m.slice().sort().join('') === a.slice().sort().join('') };
    },
    gitter(z, ziel, orte, stufe) {
      const gross = stufe > 1 ? 12 : 10, hoch = stufe > 1 ? 11 : 9, kurz = o => eng(o.wort), P = andere(ziel, orte.filter(o => kurz(o).length <= gross - 1 && kurz(o).length > 2 && !kurz(o).includes(kurz(ziel)) && !kurz(ziel).includes(kurz(o))), z, 5), ri = stufe > 1 ? [[1, 0], [0, 1], [1, 1], [1, -1]] : [[1, 0], [0, 1]]; let F;
      const finde = (F, w) => { for (let y = 0; y < hoch; y++) for (let x = 0; x < gross; x++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]]) { let i = 0; while (i < w.length && F[y + b * i] && F[y + b * i][x + a * i] === w[i]) i++; if (i === w.length) return true; } return false; };
      const sperre = ['SEX', 'NAZI', 'FICK', 'FUCK', 'SHIT', 'ARSCH', 'HURE', 'PUTA', 'PUTE', 'MERDA', 'MERDE', 'KACK', 'PISS', 'CON', 'CUL', 'ASS', 'TOD', 'KKK', 'SS', 'HH', 'DICK', 'COCK', 'TIT', 'POLLA', 'COJON', 'SALOPE', 'BITE', 'FAG', 'NIG'].filter(w => !P.some(o => kurz(o).includes(w)));
      for (let v = 0; v < 400; v++) { F = Array.from({ length: hoch }, () => Array(gross).fill('')); let gut = true; for (const o of P.slice().sort((a, b) => kurz(b).length - kurz(a).length)) { const w = kurz(o); let da = false; for (let t = 0; t < 120 && !da; t++) { const [a, b] = z.aus(ri), x = z.z(0, gross - 1), y = z.z(0, hoch - 1), ex = x + a * (w.length - 1), ey = y + b * (w.length - 1); if (ex < 0 || ey < 0 || ex >= gross || ey >= hoch) continue; if ([...w].some((c, i) => F[y + b * i][x + a * i] && F[y + b * i][x + a * i] !== c)) continue; [...w].forEach((c, i) => { F[y + b * i][x + a * i] = c; }); da = true; } if (!da) { gut = false; break; } } if (!gut) continue; const L = [...new Set([...P, ziel].map(kurz).join(''))]; for (const r of F) for (let x = 0; x < gross; x++) if (!r[x]) r[x] = z.aus(L); if (!finde(F, kurz(ziel)) && !sperre.some(w => finde(F, w))) break; F = null; }
      if (!F) return null; const c = 82 / gross, y0 = (98 - hoch * c) / 2; let s = feld(0, y0 - 1, 84, hoch * c + 2, '#fff', .8);
      F.forEach((r, y) => r.forEach((b, x) => { s += txt(1 + (x + .5) * c, y0 + (y + .72) * c, b, c * .66, { fett: 1 }); }));
      z.misch([ziel, ...P]).forEach((o, i) => { const y = 1 + i * 16.300; s += `<rect x="89" y="${y + 3.500}" width="5" height="5" fill="#fff" stroke="${S}" stroke-width=".6"/>` + bild(o.id, 97, y, 12) + txt(120, y + 15, kurz(o), Math.min(3, 30 / kurz(o).length * 1.4), { fett: 1, a: 'end' }); });
      return { svg: s, pruef: () => !finde(F, kurz(ziel)) && P.length === 5 && P.every(o => finde(F, kurz(o))) };
    },
    abc(z, ziel) {
      const b = 120 / 13, w = eng(ziel.wort); let s = '';
      for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const q = r * 13 + i, x = i * b, y = r * 17; s += feld(x + .3, y, b - .6, 15.500, '#fff', .4) + feld(x + .3, y, b - .6, 7, G, .4) + txt(x + b / 2, y + 5.400, q + 1, 4.600, { fett: 1 }) + txt(x + b / 2, y + 13.200, ABC[q], 5.400, { fett: 1 }); }
      const zahl = [], k = kaesten(ziel.wort, 43, 10, (c, x, y, br) => { zahl.push(ABC.indexOf(c) + 1); return txt(x, y + 2.800, ABC.indexOf(c) + 1, Math.min(7.500, br * .52), { fett: 1 }); }, { max: 15 });
      return { svg: s + k.svg, pruef: () => zahl.map(q => ABC[q - 1]).join('') === w && w.length > 1 };
    },
    schnecke(z, ziel, orte, stufe) {
      const t = marken(ziel.wo), n = Math.max(4, Math.ceil(Math.sqrt(t.length))), c = Math.min(15, 92 / n), x0 = 62 - n * c / 2, y0 = (98 - n * c) / 2, bahn = []; let a = 0, e = n - 1, o = 0, u = n - 1;
      while (a <= e && o <= u) { for (let x = a; x <= e; x++) bahn.push([x, o]); for (let y = o + 1; y <= u; y++) bahn.push([e, y]); if (o < u) for (let x = e - 1; x >= a; x--) bahn.push([x, u]); if (a < e) for (let y = u - 1; y > o; y--) bahn.push([a, y]); a++; e--; o++; u--; }
      let s = feld(x0, y0, n * c, n * c, '#fff', .9), d = ''; const M = ([x, y]) => [x0 + (x + .5) * c, y0 + (y + .5) * c];
      bahn.forEach((q, i) => { const [cx, cy] = M(q); d += (i ? 'L' : 'M') + cx.toFixed(2) + ' ' + cy.toFixed(2); });
      if (stufe < 2) s += `<path d="${d}" fill="none" stroke="${G}" stroke-width="${(c * .56).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>`; else for (let i = 1; i < n; i++) s += `<path d="M${(x0 + i * c).toFixed(2)} ${y0.toFixed(2)}v${(n * c).toFixed(2)}M${x0.toFixed(2)} ${(y0 + i * c).toFixed(2)}h${(n * c).toFixed(2)}" stroke="${S}" stroke-width=".25" fill="none"/>`;
      bahn.forEach((q, i) => { const [cx, cy] = M(q), m = t[i]; if (m === undefined) s += i === t.length ? bild('stern', cx - c * .32, cy - c * .34, c * .64) : ''; else if (m === '·') s += `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(c * .07).toFixed(2)}" fill="${S}"/>`; else s += txt(cx, cy + c * .23, m, c * (m.length > 1 ? .5 : .62), { fett: 1 }); });
      s += pfeil(x0 - 6.500, y0 + c / 2, 0, 9);
      return { svg: s, pruef: () => bahn.length === n * n && new Set(bahn.map(q => q.join())).size === n * n && t.length <= n * n && t.join('').replace(/[·’]/g, '') === eng(ziel.wo) };
    },
    streifen(z, ziel, orte, stufe) {
      const w = ziel.wo.toUpperCase().split(' '), Z = []; let q = ''; for (const a of w) { if ((q + ' ' + a).trim().length > 12 && q) { Z.push(q); q = a; } else q = (q + ' ' + a).trim(); } Z.push(q);
      const gr = Math.min(16, 95 / Math.max(...Z.map(lauf))), h = gr * 1.28, n = stufe > 1 ? 7 : 5, bb = 100 / n, lu = stufe > 1 ? 2.800 : 4, hh = Math.max(34, Z.length * h + 12), x0 = (120 - n * bb - (n - 1) * lu) / 2, y0 = (98 - hh) / 2, id = 'sf' + z.z(1, 999999999); let perm, v = 0;
      do { perm = z.misch([...Array(n).keys()]); } while (perm.some((p2, i) => p2 === i || (i && p2 === perm[i - 1] + 1)) && v++ < 200);
      const inhalt = Z.map((a, i) => txt(50, (hh - Z.length * h) / 2 + gr * .9 + i * h, a, gr, { fett: 1 })).join(''); let s = '';
      perm.forEach((von, k) => { const x = x0 + k * (bb + lu); s += `<clipPath id="${id}${k}"><rect x="${x.toFixed(2)}" y="${y0.toFixed(2)}" width="${bb.toFixed(2)}" height="${hh.toFixed(2)}"/></clipPath><rect x="${x.toFixed(2)}" y="${y0.toFixed(2)}" width="${bb.toFixed(2)}" height="${hh.toFixed(2)}" fill="#fff"/><g clip-path="url(#${id}${k})"><g transform="translate(${(x - von * bb).toFixed(2)} ${y0.toFixed(2)})">${inhalt}</g></g><rect x="${x.toFixed(2)}" y="${y0.toFixed(2)}" width="${bb.toFixed(2)}" height="${hh.toFixed(2)}" fill="none" stroke="${S}" stroke-width=".4" stroke-dasharray="2 1.500"/>`; });
      return { svg: s, pruef: () => perm.slice().sort((a, b) => a - b).every((p2, i) => p2 === i) && perm.some((p2, i) => p2 !== i) && Z.join(' ') === ziel.wo.toUpperCase() };
    },
    // ---------- ab 9
    caesar(z, ziel, orte, stufe, motive) {
      const k = z.z(3, 8), m = z.aus(motive), b = 120 / 13; let s = feld(0, 0, 120, 17, '#fff', .7); for (let i = 0; i < k; i++) s += bild(m, 60 - k * 7 + i * 14 + .5, 2, 13);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const q = r * 13 + i, x = i * b, y = 23 + r * 12; s += feld(x + .3, y, b - .6, 10, q % 2 ? '#fff' : G, .4) + txt(x + b / 2, y + 7, ABC[q], 5.600, { fett: 1 }); }
      const kk = kaesten(ziel.wort, 53, 10, (c, x, y, br) => txt(x, y + 2.500, ABC[(ABC.indexOf(c) + k) % 26], Math.min(8, br * .66), { fett: 1 }));
      return { svg: s + kk.svg, pruef: () => k > 0 && k < 26 };
    },
    koordinaten(z, ziel) {
      const n = 6, w = eng(ziel.wort), pl = z.misch([...Array(n * n).keys()]), F = Array(n * n).fill(''), ort = []; [...w].forEach((c, i) => { F[pl[i]] = c; ort.push(pl[i]); }); for (let i = 0; i < n * n; i++) if (!F[i]) F[i] = z.aus([...'ABDEFGHIKLMNOPRSTUVW']); const c = 8.700, x0 = 60 - (n * c) / 2 + 3; let s = '';
      for (let i = 0; i < n; i++) s += txt(x0 + (i + .5) * c, 4.600, ABC[i], 5, { dela: 1 }) + txt(x0 - 4, 6 + (i + .7) * c, i + 1, 5, { dela: 1 });
      F.forEach((b, i) => { const x = i % n, y = Math.floor(i / n); s += feld(x0 + x * c, 6 + y * c, c, c, (x + y) % 2 ? '#fff' : '#fff1b8', .4) + txt(x0 + (x + .5) * c, 6 + (y + .72) * c, b, 5.800, { fett: 1 }); });
      const k = kaesten(ziel.wort, 63, 6, (q, x, y, br, nr) => txt(x, y + 1.400, ABC[ort[nr] % n] + (Math.floor(ort[nr] / n) + 1), Math.min(4.600, br * .42), { fett: 1 }));
      return { svg: s + k.svg, pruef: () => ort.map(o => F[o]).join('') === w };
    },
    morse(z, ziel) {
      const v = vorrat(ziel.wort, 18, z), b = 20, mo = (t, x, y, g) => { const br = [...t].reduce((a, q) => a + (q === '.' ? 1 : 2.600) * g + g * .7, -g * .7); let q0 = x - br / 2, s = ''; for (const q of t) { const l = (q === '.' ? 1 : 2.600) * g; s += `<rect x="${q0.toFixed(2)}" y="${(y - g / 2).toFixed(2)}" width="${l.toFixed(2)}" height="${g}" rx="${g / 2}" fill="${S}"/>`; q0 += l + g * .7; } return s; }; let s = '';
      v.forEach((c, i) => { const x = (i % 6) * b, y = Math.floor(i / 6) * 11.500; s += feld(x + .5, y, b - 1, 10, '#fff', .45) + txt(x + 4, y + 7, c, 5.600, { fett: 1 }) + mo(MORSE[ABC.indexOf(c)], x + 13, y + 5, 1.150); });
      const k = kaesten(ziel.wort, 40, 8, (c, x, y, br) => mo(MORSE[ABC.indexOf(c)], x, y + .6, Math.min(1.250, br / 12)), { n: 7, max: 17 });
      return { svg: s + k.svg, pruef: () => [...eng(ziel.wort)].every(c => v.includes(c)) };
    },
    winkel(z, ziel) {
      let s = ''; const g = 8, f = v => (+v).toFixed(2);
      [0, 1].forEach(k => { const x = 4 + k * 30, y = 3; s += `<path d="M${x + g} ${y}v${3 * g}M${x + 2 * g} ${y}v${3 * g}M${x} ${y + g}h${3 * g}M${x} ${y + 2 * g}h${3 * g}" fill="none" stroke="${S}" stroke-width=".8" stroke-linecap="round"/>`; for (let i = 0; i < 9; i++) { const cx = x + (i % 3 + .5) * g, cy = y + (Math.floor(i / 3) + .5) * g; s += txt(cx - (k ? .9 : 0), cy + 1.900, ABC[k * 9 + i], 5, { fett: 1 }) + (k ? `<circle cx="${f(cx + 2.500)}" cy="${f(cy + 1.200)}" r=".8" fill="${S}"/>` : ''); } });
      [0, 1].forEach(k => { const x = 66 + k * 28, y = 3, m = 12; s += `<path d="M${x} ${y}l${2 * m} ${2 * m}M${x + 2 * m} ${y}l${-2 * m} ${2 * m}" fill="none" stroke="${S}" stroke-width=".8" stroke-linecap="round"/>`; [[m, 6], [5, m + 1.900], [2 * m - 5, m + 1.900], [m, 2 * m - 2.500]].forEach(([dx, dy], i) => { s += txt(x + dx, y + dy, ABC[18 + k * 4 + i], 5, { fett: 1 }) + (k ? `<circle cx="${f(x + dx + [0, 3.300, -3.300, 0][i])}" cy="${f(y + dy + [3, -1.800, -1.800, -6.500][i])}" r=".8" fill="${S}"/>` : ''); }); });
      const k = kaesten(ziel.wort, 38, 12, (c, x, y, br) => wz(c, x, y - .5, Math.min(8.500, br * .62)));
      return { svg: s + k.svg, pruef: () => new Set([...ABC].map(c => JSON.stringify(winkel(c)))).size === 26 };
    },
    flaggen(z, ziel) {
      const v = vorrat(ziel.wort, 14, z), b = 120 / 7; let s = '';
      v.forEach((c, i) => { const x = (i % 7) * b, y = Math.floor(i / 7) * 18.500; s += feld(x + .5, y, b - 1, 17.300, '#fff', .45) + winker(c, x + b / 2 - 2.500, y + 8.500, 12.500) + txt(x + b - 3.600, y + 15.300, c, 5, { fett: 1 }); });
      const k = kaesten(ziel.wort, 39, 13, (c, x, y, br) => winker(c, x, y + .3, Math.min(11.500, br * .95)));
      return { svg: s + k.svg, pruef: () => [...eng(ziel.wort)].every(c => v.includes(c)) && new Set(Object.values(FLAGGE).map(q => q.slice().sort().join())).size === 26 };
    },
    // ---------- mit Lupe
    lupe(z, ziel, orte, stufe) {
      if (stufe < 2) { const wo = z.z(0, 5); let s = ''; for (let k = 0; k < 6; k++) { const cx = 20 + (k % 3) * 40, cy = 24 + Math.floor(k / 3) * 49.500, P = [], tx = cx + (z() - .5) * 18, ty = cy + (z() - .5) * 18; s += `<circle cx="${cx}" cy="${cy}" r="18.500" fill="#fff" stroke="${S}" stroke-width=".9"/>`; for (let v = 0; v < 900 && P.length < 74; v++) { const w = z() * 6.283, r = Math.sqrt(z()) * 16.500, x = cx + r * Math.cos(w), y = cy + r * Math.sin(w), g = .5 + z() * .8; if (P.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2] + g + .5) || (k === wo && Math.hypot(tx - x, ty - y) < 4.400 + g)) continue; P.push([x, y, g]); s += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${g.toFixed(2)}" fill="${z() < .3 ? G : S}"/>`; } if (k === wo) s += bild(ziel.id, tx - 2.800, ty - 2.800, 5.600); } return { svg: s, pruef: () => (s.match(/<g /g) || []).length >= 1 && wo < 6 }; }
      const t = marken(ziel.wo).join('').replace(/·/g, ' '), gr = 1.500, eine = t + '   ', n = Math.max(2, Math.floor(108 / (lauf(eine) * gr))), wo = z.z(0, 2), M = z.misch(orte).slice(0, 6); let s = feld(0, 0, 120, 98, '#fff', .7);
      for (let k = 0; k < 3; k++) { const y = 17 + k * 32; s += bild('lupe', 4, y - 10, 12) + bild('lupe', 104, y - 10, 12, { dreh: 90 }); if (k === wo) { const w = lauf(eine) * gr, x0 = 60 - (Math.min(n, Math.floor(84 / w)) || 1) * w / 2; for (let i = 0; i < (Math.min(n, Math.floor(84 / w)) || 1); i++) s += txt(x0 + i * w, y + gr * .36, t, gr, { a: 'start', fett: 1 }); } else { let x = 18; while (x < 101) { const n = z.z(2, 9); for (let i = 0; i < n && x < 101; i++) { const v = z.z(0, 3), h = gr * .7, y1 = y - h / 2; s += v === 0 ? `<path d="M${x.toFixed(2)} ${(y1 + h).toFixed(2)}V${y1.toFixed(2)}M${(x + .55).toFixed(2)} ${(y1 + h).toFixed(2)}V${y1.toFixed(2)}" stroke="${S}" stroke-width=".22" fill="none"/>` : v === 1 ? `<path d="M${x.toFixed(2)} ${(y1 + .1).toFixed(2)}H${(x + .7).toFixed(2)}M${x.toFixed(2)} ${(y1 + h - .1).toFixed(2)}H${(x + .7).toFixed(2)}" stroke="${S}" stroke-width=".22" fill="none"/>` : v === 2 ? `<path d="M${x.toFixed(2)} ${(y1 + h).toFixed(2)}L${(x + .6).toFixed(2)} ${y1.toFixed(2)}" stroke="${S}" stroke-width=".24" fill="none"/>` : `<path d="M${(x + .3).toFixed(2)} ${(y1 + h).toFixed(2)}V${y1.toFixed(2)}" stroke="${S}" stroke-width=".26" fill="none"/>`; x += v === 3 ? .75 : 1.02; } x += .8; } } }
      return { svg: s, pruef: () => t.replace(/[ ’]/g, '') === eng(ziel.wo) && lauf(t) * gr < 84 };
    },
    // ---------- ab 12
    binaer(z, ziel) {
      const w = [...eng(ziel.wort)], zeil = Math.max(4, Math.ceil(w.length / 2)), hz = Math.min(9.500, 58 / zeil), W5 = [16, 8, 4, 2, 1]; let s = '', gut = true;
      for (let k = 0; k < 2; k++) { const x0 = 2 + k * 60; if (!w[k * zeil]) continue; W5.forEach((q, i) => { s += feld(x0 + i * 8.600 + .3, 0, 8, 6.800, G, .4) + txt(x0 + i * 8.600 + 4.300, 5, q, 4.400, { fett: 1 }); }); for (let i = 0; i < zeil; i++) { const c = w[k * zeil + i]; if (!c) break; const v = ABC.indexOf(c) + 1, y = 8.500 + i * hz; let sum = 0; W5.forEach((q, j) => { const an = !!(v & q); if (an) sum += q; s += `<circle cx="${(x0 + j * 8.600 + 4.300).toFixed(2)}" cy="${(y + hz / 2).toFixed(2)}" r="${Math.min(3.100, hz * .38).toFixed(2)}" fill="${an ? S : '#fff'}" stroke="${S}" stroke-width=".6"/>`; }); if (sum !== v) gut = false; s += feld(x0 + 46, y + .5, hz - 1, hz - 1, '#fff', .55); } }
      const b = 120 / 13; for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const q = r * 13 + i, x = i * b, y = 70 + r * 14.500; s += feld(x + .3, y, b - .6, 13.300, '#fff', .4) + feld(x + .3, y, b - .6, 6, '#fff1b8', .4) + txt(x + b / 2, y + 4.600, q + 1, 4, { fett: 1 }) + txt(x + b / 2, y + 11.600, ABC[q], 5, { fett: 1 }); }
      return { svg: s, pruef: () => gut && 8.500 + zeil * hz <= 68.500 };
    },
    tasten(z, ziel) {
      const TA = ['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ'], zu = c => { const i = TA.findIndex(q => q.includes(c)); return [i + 1, TA[i].indexOf(c) + 1]; }; let s = '';
      TA.forEach((q, i) => { const x = 21 + (i % 3) * 26.500, y = Math.floor(i / 3) * 15.500; s += feld(x, y, 25, 14, i ? '#fff' : '#e9e6da', .7) + txt(x + 6, y + 9.900, i + 1, 8, { dela: 1 }) + txt(x + 17, y + 9, q, 4.600, { fett: 1 }); });
      const k = kaesten(ziel.wort, 51, 12, (c, x, y, br) => { const [t, n] = zu(c), g = Math.min(1, br / 12); let q = txt(x, y + .6, t, 7.500 * g, { dela: 1 }); for (let i = 0; i < n; i++) q += `<circle cx="${(x + (i - (n - 1) / 2) * 2.500 * g).toFixed(2)}" cy="${(y + 3.700).toFixed(2)}" r="${(.85 * g).toFixed(2)}" fill="${S}"/>`; return q; });
      return { svg: s + k.svg, pruef: () => [...eng(ziel.wort)].every(c => { const [t, n] = zu(c); return TA[t - 1][n - 1] === c; }) };
    },
    logik(z, ziel, orte, stufe, motive, T) {
      const w = o => eng(o.wort);
      for (let v = 0; v < 300; v++) {
        const P = z.misch([ziel, ...andere(ziel, orte, z, 5)]), zw = w(ziel); let rest = P.filter(o => o.id !== ziel.id); const satz = [];
        const moegl = z.misch([...[4, 5, 6, 7, 8].map(n => [T.laenger.replace('{n}', n), q => q.length > n]), ...[5, 6, 7, 8, 9].map(n => [T.kuerzer.replace('{n}', n), q => q.length < n]), ...[...'AEIORSTLNU'].map(c => [T.mit.replace('{x}', c), q => q.includes(c)]), ...[...'AEIORSTLNU'].map(c => [T.ohne.replace('{x}', c), q => !q.includes(c)]), ...[...new Set(P.map(o => w(o)[0]))].map(c => [T.beginnt.replace('{x}', c), q => q[0] !== c])]).filter(([, f]) => f(zw));
        for (const [t, f] of moegl) { const n = rest.filter(o => f(w(o))); if (n.length < rest.length && rest.length - n.length <= 2) { satz.push([t, f]); rest = n; } if (!rest.length || satz.length === 5) break; }
        if (rest.length || satz.length < 3) continue; let s = '';
        P.forEach((o, i) => { const x = (i % 3) * 40.700, y = Math.floor(i / 3) * 27; s += feld(x, y, 38.600, 25, '#fff', .7) + bild(o.id, x + 11, y + 1.500, 16.500) + txt(x + 19.300, y + 22.600, w(o), Math.min(4.300, 52 / w(o).length), { fett: 1 }); });
        satz.forEach(([t], i) => { const y = 59.500 + i * 8.600; s += `<rect x="0" y="${y}" width="6.600" height="6.600" fill="${S}"/>` + txt(3.300, y + 4.900, i + 1, 4.400, { dela: 1, f: G }) + txt(10, y + 4.800, t, Math.min(4.500, 214 / t.length), { a: 'start' }); });
        return { svg: s, pruef: () => P.filter(o => satz.every(([, f]) => f(w(o)))).map(o => o.id).join() === ziel.id };
      }
      return null;
    }
  };
  // Welche Rätsel zu welchem Alter gehören. Stufe 0 = 5 bis 6, 1 = 7 bis 8, 2 = 9 bis 10, 3 = 11 bis 12 Jahre. Spiegel, Lupe und Streifen kommen nur mit dem passenden Gegenstand
  HQ.PLAN = [['wege', 'zaehlen', 'labyrinth', 'einzel', 'schatten', 'reihe', 'gross', 'pfeile'], ['geheim', 'gitter', 'labyrinth', 'salat', 'rechnen', 'abc', 'pfeile', 'schnecke', 'schatten'], ['caesar', 'gitter', 'koordinaten', 'logik', 'morse', 'labyrinth', 'rechnen', 'geheim', 'winkel', 'flaggen', 'schnecke', 'tasten'], ['caesar', 'binaer', 'tasten', 'logik', 'morse', 'winkel', 'flaggen', 'gitter', 'labyrinth', 'schnecke', 'koordinaten']];
  HQ.R = R; HQ.zufall = zufall; HQ.eng = eng; HQ.esc = esc; HQ.txt = txt; HQ.feld = feld; HQ.RB = BR; HQ.RH = HO;
})(typeof window !== 'undefined' ? window : globalThis);
