/* NameYourFrame – Mosaik: rechnet das Mosaik neben der Seite her, damit sie bedienbar bleibt. Nichts davon verlässt den Browser. */
importScripts('mosaik.js' + self.location.search);
self.onmessage = function (e) {
  var q = e.data; try {
    if (q.art === 'merkmal') self.postMessage({ nr: q.nr, m: Mosaik.merkmal(q.rgba, q.w, q.h, q.ar) });
    else self.postMessage({ nr: q.nr, plan: Mosaik.plane(q.auftrag) });
  } catch (x) { self.postMessage({ nr: q.nr, fehler: String(x && x.message || x) }); }
};
