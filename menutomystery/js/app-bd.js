/* MenuToMystery – Bedienung: Gäste, Räume, Gestaltung und Fall lesen, Unterlagen zeichnen. Nichts wird übertragen oder gespeichert. */
(function () { 'use strict'; const { $, f, wert, warte, vorschau, T } = FAM, K = window.FALL, KEIM = { nachtisch: 11, hotel: 23, zug: 37, gans: 41, buero: 53 };
  let voll = null, keime = [0, 0, 0]; const los = () => crypto.getRandomValues(new Uint32Array(1))[0];
  const lies = () => ({ thema: wert('thema'), stufe: wert('stufe'), papier: wert('papier'), wann: wert('wann').trim(), beginn: wert('beginn'), wo: wert('wo').trim(), gang: [1, 2, 3].map(i => wert('gang' + i).trim()), raeume: wert(wert('ort') === 'firma' ? 'raeumef' : 'raeume'), look: STIL.lies(T.stile, wert), gaeste: K.namen(wert('gaeste')) });
  // Die Vorschau zeigt einen Beispielfall. Im Original wird gelost, bis jedes Heft auf sein Blatt passt
  const baue = (a, nr = 0) => voll ? K.seiten({ ...a, keim: keime[nr], original: true }, voll, '', T.l) : K.seiten({ ...a, keim: KEIM[a.thema] + a.gaeste.length * 7, taeter: 2 }, T.fall, T.a.schutz, T.l);
  const pruef = a => a.gaeste.length < 4 || a.gaeste.length > 10 ? f.zahlfehler.replace('{n}', a.gaeste.length) : a.raeume.length < 5 ? f.raumfehler.replace('{n}', a.raeume.length) : '';
  const neu = (halten = true) => { document.querySelectorAll('[data-ort]').forEach(e => { e.hidden = e.dataset.ort !== wert('ort'); }); $('#eigenfarben').hidden = wert('look') !== 'eigen'; const a = lies(), s = $('#stand'), zu = pruef(a);
    s.className = 'meldung' + (zu ? ' warnt' : ''); if (zu) { s.textContent = zu; vorschau([]); return; }
    const r = baue(a); s.textContent = f.stand.replace('{g}', a.gaeste.length).replace('{n}', r.seiten.length); $('[name=fall1]').value = a.thema; vorschau(r.seiten, halten); };
  const spaet = warte(() => neu(), 250); $('.famform').addEventListener('input', spaet); $('.famform').addEventListener('change', spaet);
  document.querySelectorAll('[data-thema]').forEach(e => e.addEventListener('click', () => { const q = $(`[name=thema][value=${e.dataset.thema}]`); if (q) q.checked = true; neu(false); }));
  document.querySelectorAll('[data-ding]').forEach(e => { e.innerHTML = K.bild(e.dataset.ding, 200, 120).replace(/width="\d+" height="\d+"/, 'width="100%"'); });
  // Bestellfenster: ein, zwei oder drei Pakete, je Paket ein Fall
  const anzahl = () => +$('[name=pakete]:checked').value; FAM.ware = () => 'krimi-' + anzahl(); FAM.ohneSeiten = () => anzahl() > 1; document.querySelectorAll('[name=pakete]').forEach(e => { e.addEventListener('change', () => { document.querySelectorAll('[data-paket]').forEach(q => { q.hidden = +q.dataset.paket > anzahl(); }); $('#paketsumme').textContent = e.closest('label').querySelector('strong').textContent; }); });
  FAM.beiFrei = async () => { voll = await FREI.daten('daten/' + T.l + '.bin'); keime = [los(), los(), los()]; neu(false); };
  // Je Paket zwei Dateien: Offenes zum Ansehen, Geheimes zum Drucken ohne Hinsehen
  FAM.hole = async () => { const a = lies(); if (pruef(a)) throw Error('Angaben'); const D = [], w = voll.worte, sauber = t => t.replace(/[^\p{L}\p{N} _-]/gu, '').trim(); for (let i = 1; i <= anzahl(); i++) { const thema = $(`[name=fall${i}]`).value, S = baue({ ...a, thema }, i - 1).seiten, j = S.findIndex(s => s.id === 'stopp'), n = `${i} ${sauber(voll.faelle[thema].titel)}`; for (const [t, l] of [[w.teil1, S.slice(0, j)], [w.teil2, S.slice(j)]]) D.push([`${n}/${n}, ${t}.pdf`, await FAM.pdf(l, `${voll.faelle[thema].titel}, ${t}`)]); } FREI.sichere(await FREI.zip(D), 'MenuToMystery.zip'); };
  FAM.beiStart = () => neu(false); })();
