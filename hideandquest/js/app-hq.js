(function () { 'use strict'; const { $, f, wert, warte, vorschau } = FAM, HQ = window.HQ, alle = FAM.T.quest; let keim = 1 + Math.floor(Math.random() * 1e9), bild = null;
  document.querySelectorAll('[data-bild]').forEach(e => { e.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${HQ.bild(e.dataset.bild, 0, 0, 100)}</svg>`; });
  const lies = () => ({ thema: wert('thema'), alter: +wert('alter'), dauer: +wert('dauer'), orte: wert('orte'), name: wert('kind').trim().slice(0, 24), kinder: Math.max(1, Math.min(12, +wert('kinder') || 6)), papier: wert('papier'), sprache: wert('setsprache'), keim, bild, bildform: wert('bildform'), bildort: wert('bildort') });
  const neu = (halten = true) => { const a = lies(), n = HQ.STATIONEN[a.dauer], z = a.orte.length, m = $('#ortstand'); $('#orttipp').textContent = f.ortetipp.replace('{n}', n); if (z < n) { m.textContent = f.zuwenig.replace('{n}', n - z); m.hidden = false; return; } m.hidden = true; const r = HQ.seiten(a, alle[a.sprache], null, { schutz: true }); vorschau(r.seiten, halten); };
  const spaet = warte(() => neu()); $('.famform').addEventListener('input', spaet); $('.famform').addEventListener('change', spaet); $('#neumischen').onclick = () => { keim = 1 + Math.floor(Math.random() * 1e9); neu(); };
  document.querySelectorAll('[data-thema]').forEach(e => e.addEventListener('click', () => { const q = $(`[name=thema][value=${e.dataset.thema}]`); q.checked = true; neu(false); }));
  FAM.bildwahl(b => { bild = b; neu(); });
  FAM.beiStart = () => neu(false); FAM.lies = lies; })();
