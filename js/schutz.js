/* NameYourFrame – Kennzeichnung und Abdeckung: KI-Zeichen in Szenen, Hinweise in Bilddateien, verdeckte Vorschau. Der Dartpfeil steht in pfeil.js */
(function (root) {
  'use strict';
  var WORT = 'NameYourFrame', FONT = "Dela,'Archivo Black',Arial Black,sans-serif";
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  /* KI-Zeichen fest ins Bild setzen, unten in der Mitte: So bleibt es auch, wenn jemand die Seiten abschneidet */
  function ki(c, text) {
    var x = c.getContext('2d'), k = Math.max(c.width, c.height) / 1000, h = 34 * k, r = 16 * k, LG = document.documentElement.lang, K = { de: 'KI', en: 'AI', nl: 'AI' }[LG] || 'IA', t = text === undefined ? { de: 'Szene mit KI erzeugt', en: 'Scene made with AI', es: 'Escena creada con IA', fr: 'Scène créée avec l’IA', nl: 'Sfeerbeeld gemaakt met AI', pt: 'Cena feita com IA' }[LG] : text; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.textBaseline = 'middle';
    x.font = '700 ' + 17 * k + 'px Figtree,Arial,sans-serif'; var b = t ? x.measureText(t).width + 22 * k : 0; x.font = '400 ' + 17 * k + 'px ' + FONT; var a = x.measureText(K).width + 20 * k, X = Math.round((c.width - a - b) / 2), Y = c.height - r - h;
    x.fillStyle = '#ffcf1a'; x.fillRect(X, Y, a, h); x.fillStyle = '#1b1a1f'; x.fillText(K, X + 10 * k, Y + h * 0.53); if (t) { x.fillRect(X + a, Y, b, h); x.fillStyle = '#ffcf1a'; x.font = '700 ' + 17 * k + 'px Figtree,Arial,sans-serif'; x.fillText(t, X + a + 11 * k, Y + h * 0.53); } x.restore(); return c;
  }
  /* Maschinenlesbarer Hinweis (XMP mit IPTC DigitalSourceType) in eine JPG-Datei */
  function xmp() {
    return '<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/compositeWithTrainedAlgorithmicMedia" xmp:CreatorTool="NameYourFrame" xmpRights:WebStatement="https://nameyourframe.github.io/#nutzungsbedingungen"><dc:description><rdf:Alt><rdf:li xml:lang="de">Raum und Person mit KI erzeugt. AI-generated scene.</rdf:li></rdf:Alt></dc:description></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>';
  }
  function jpg(blob) {
    return blob.arrayBuffer().then(function (b) { var d = new Uint8Array(b); if (d[0] !== 255 || d[1] !== 216) return blob; var t = new TextEncoder().encode('http://ns.adobe.com/xap/1.0/\0' + xmp()), n = t.length + 2, k = new Uint8Array([255, 225, n >> 8, n & 255]), i = d[2] === 255 && d[3] === 224 ? 4 + d[4] * 256 + d[5] : 2; return new Blob([d.subarray(0, i), k, t, d.subarray(i)], { type: 'image/jpeg' }); });
  }
  /* Bilder nicht per Rechtsklick oder Ziehen mitnehmen, Vorschau nicht mitdrucken (dazu @media print) */
  var ZONE = '.buehne,.bandspur,.bilderfolge,.variantenwahl,.filmbild,.karte';
  ['contextmenu', 'dragstart'].forEach(function (n) { document.addEventListener(n, function (e) { if (e.target.closest && e.target.closest(ZONE) && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.preventDefault(); }); });
  /* Vorschau verdecken, solange jemand ein Bildschirmfoto aufzieht, druckt, speichert oder in ein anderes Fenster wechselt */
  var zuT; function verdeckt(an, ms) { clearTimeout(zuT); document.documentElement.classList.toggle('verdeckt', an); if (an && ms) zuT = setTimeout(function () { if (document.hasFocus()) verdeckt(false); }, ms); }
  window.addEventListener('blur', function () { verdeckt(true); }); window.addEventListener('focus', function () { verdeckt(false); }); document.addEventListener('visibilitychange', function () { verdeckt(document.hidden || !document.hasFocus()); });
  document.addEventListener('pointerdown', function () { if (document.documentElement.classList.contains('verdeckt')) verdeckt(false); }, true);
  document.addEventListener('keydown', function (e) { var k = (e.key || '').toLowerCase(); if (k === 'printscreen' || (e.metaKey && e.shiftKey) || ((e.ctrlKey || e.metaKey) && (k === 'p' || k === 's')) || (e.ctrlKey && e.shiftKey && k === 's')) { verdeckt(true, 2500); if (k === 's' && !e.shiftKey && (e.ctrlKey || e.metaKey)) e.preventDefault(); } }, true);
  /* Druck-Taste: Das Bild ist dann schon in der Zwischenablage, dort ersetzt es ein kurzer Text */
  document.addEventListener('keyup', function (e) { if (e.key !== 'PrintScreen') return; verdeckt(true, 2500); var b = document.querySelector('.buehne'); if (b && b.offsetParent) try { navigator.clipboard.writeText('© ' + WORT).catch(function () {}); } catch (x) {} }, true); window.addEventListener('beforeprint', function () { verdeckt(true, 2500); });
  root.Schutz = { ki: ki, jpg: jpg, mk: mk };
})(window);
