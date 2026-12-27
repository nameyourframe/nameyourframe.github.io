/* NameYourFrame – Sperrliste: Bekannte verbotene Parolen und Namen aus dem Nationalsozialismus und von Terrorgruppen werden nicht gezeichnet.
   Verglichen wird ohne Groß- und Kleinschreibung, Leerzeichen, Zeichen und Ziffern anstelle von Buchstaben. Die Eingabe bleibt auf dem Gerät. */
(function (root) {
  'use strict';
  var L = ['siegheil', 'heilhitler', 'hitler', 'heinrichhimmler', 'josephgoebbels', 'josefgoebbels', 'hermanngoering', 'blutundehre', 'bloodandhonour', 'bloodandhonor', 'meineehreheissttreue', 'allesfuerdeutschland', 'deutschlanderwache', 'combat18', 'nsdap', 'waffenss', 'schutzstaffel', 'judenraus', 'whitepower', 'auslaenderraus', 'islamischerstaat'];
  function klein(t) { return String(t || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var Z = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i', '€': 'e' };
  function treffer(t) { var a = klein(t), b = a.replace(/[013457@$!€]/g, function (c) { return Z[c]; }); a = a.replace(/[^a-z0-9]/g, ''); b = b.replace(/[^a-z0-9]/g, ''); return L.some(function (w) { return a.indexOf(w) >= 0 || b.indexOf(w) >= 0; }); }
  root.Sperre = { treffer: treffer, rein: function (t) { return treffer(t) ? '' : t; } };
})(typeof window === 'undefined' ? globalThis : window);
