/* NamesToArt – Wortwolke aus einem Chat oder einem Text.
   Zählt die Wörter eines exportierten Chats (Textdatei, ZIP mit Textdatei oder JSON) oder eines beliebigen Textes.
   Alles geschieht im Browser, die Datei wird nirgendwohin übertragen und nicht gespeichert. */
(function (root) {
  'use strict';
  /* Füllwörter je Sprache. Welche Listen gelten, entscheidet der Text selbst: die Sprache mit den meisten Treffern und jede, die nah herankommt. */
  var STOP = {
    de: 'aber ab alle allem allen aller alles als also am an andere anderem anderen anderer anderes auch auf aus ausser außer bei beim bin bis bisschen bist bitte bloss bloß da dabei dadurch dafür dagegen daher dahin damals damit danach daneben dann daran darauf daraus darf darfst darin darum darunter das dass daß davon davor dazu dein deine deinem deinen deiner deines dem den denen denn der deren des deshalb dessen dich die dies diese diesem diesen dieser dieses dir doch dort drauf drin du durch durfte eben ebenso eh eher eigentlich ein eine einem einen einer eines einfach einige einmal er erst es etwa etwas euch euer eure eurem euren eurer falls fast für ganz gar gegen gehabt geht gehe gehen gehst gemacht genau gerade grad gern gerne gestern gewesen gibt gib gilt gleich gut gute guten guter gutes hab habe haben habt halt hast hat hatte hatten hattest hätte hätten heute hier hin hinter ich ihm ihn ihnen ihr ihre ihrem ihren ihrer ihres im immer in indem ins irgendwas irgendwie irgendwo ist jede jedem jeden jeder jedes jemand jene jenem jenen jener jenes jetzt kam kann kannst kein keine keinem keinen keiner keines klar komm komme kommen kommst kommt konnte konnten können könnt könnte könnten lass lassen lässt leider lieber los mach mache machen machst macht mag mal man manche manchem manchen mancher manches manchmal mehr mein meine meinem meinen meiner meines mich mir mit möchte möchtest mochte morgen muss musst müssen musste müsste nach nachher nämlich natürlich neben nein nicht nichts nie niemand noch nochmal nun nur ob oben oder oft ohne paar sag sage sagen sagst sagt sagte schon sehr sei seid sein seine seinem seinen seiner seines seit selber selbst sich sicher sie sind so sogar solche solchem solchen solcher solches soll sollen sollst sollte sollten sondern sonst soviel soweit später statt steht tun tut über überhaupt übrigens um und uns unser unsere unserem unseren unserer unseres unten unter viel viele vielen vielleicht voll vom von vor vorbei vorher wann war wäre wären waren warst warum was weg wegen weil weiss weiß weißt weiter welche welchem welchen welcher welches wem wen wenig wenn wer werde werden werdet weshalb wie wieder wieso will willst wir wird wirklich wirst wissen wo wobei woher wohin wohl wollen wollt wollte wollten worden wurde wurden würde würden würdest zu zum zur zusammen zwar zwischen',
    en: 'about above actually after again against ain all already also always and another any anyone anything are aren around ask away back because been before being below between both but came can can\'t cannot cant come comes coming could couldn couldn\'t cuz did didn didn\'t didnt does doesn doesn\'t doesnt doing don don\'t done dont down during each either else enough even ever every everyone everything few for from gave get gets getting give goes going gonna got gotta had hadn hadn\'t has hasn hasn\'t have haven haven\'t having he\'d he\'ll her here hers herself him himself his how however i\'d i\'ll i\'m i\'ve ill into isn isn\'t it\'d it\'ll its itself ive just keep kinda know knew least less let lets like little look looks lot lots made make makes many may maybe mean might mine more most much must my myself need needs never next nor not nothing now off often once one only onto other others our ours ourselves out over own please pretty put quite rather really said same saw say says see seems seen shall she\'d she\'ll should shouldn shouldn\'t since some someone something sometimes soon still stuff such sure take tell than that thats the their theirs them themselves then there these they they\'d they\'ll they\'re they\'ve thing things think this those though thought through till today together told tomorrow too took try two under until upon use used very via wanna want wants was wasn wasn\'t way we\'d we\'ll we\'re we\'ve well went were weren weren\'t what whatever when where whether which while who whom whose why will with within without won won\'t wont would wouldn wouldn\'t yeah yes yesterday yet you you\'d you\'ll you\'re you\'ve your youre yours yourself',
    es: 'acá ahí ahora algo alguien algún alguna algunas alguno algunos allá allí además antes aquel aquella aquellas aquello aquellos aquí así aún aunque ayer bien bueno buena buenas buenos cada casi claro como cómo con contra cosa cosas creo cual cuál cuales cuando cuándo cuanto cuánto dale dar debe decir del desde después dice dices dicho digo dijo donde dónde dos durante ella ellas ello ellos entonces entre era eran eras eres esa esas ese eso esos esta está estaba estaban estado estamos están estar estas estás este esto estos estoy fue fuera fueron fui había hace hacer haces hacia hago han has hasta hay haya hecho hemos hola hoy iba igual jamás las les luego mañana mas más mejor menos mientras mío mía mis mismo misma mucha muchas mucho muchos muy nada nadie ninguna ninguno nos nosotras nosotros nuestra nuestras nuestro nuestros nunca oye para parece pero poco pocos podemos poder podía porfa porque pues puede pueden puedes puedo que qué queda quien quién quienes quiere quieres quiero quizá quizás sabe sabes sea sean según ser será sería siempre sido sin sino sobre solo sólo somos son soy sus suya suyo tal tambien también tampoco tan tanto tengo tenemos tener tenía tiene tienen tienes toda todas todavía todo todos tras tus tuya tuyo una unas uno unos usted ustedes vale vamos van vas vaya ver vez voy vosotras vosotros vuestra vuestro yo',
    fr: 'afin ainsi alors après assez aucun aucune aujourd aussi autre autres aux avais avait avant avec avez avoir avons bah beaucoup ben bien bon bonne car cela celle celles celui cependant ces cest cet cette ceux chaque chez chose choses comme comment coucou crois dans déjà demain depuis des dès dessus deux devant dire dis dit dois doit donc dont elle elles encore enfin ensuite entre est estce êtes était étais étaient été être euh eux faire fais faisait fait faut fois font hein hier hui ici ils jai jamais jusqu juste les leur leurs lors lui mais mal mes même mêmes mieux moi moins mon non nos notre nous oui ouais où par parce parfois pas pendant personne peu peut peuvent peux plus plusieurs plutôt pour pourquoi pourtant près puis qqn quand que quel quelle quelles quelque quelques quels qui quoi rien sais sait salut sans sera serait ses seulement soit sommes son sont sous souvent suis sur tant tes toi ton toujours tous tout toute toutes très trop une vais vas vers veut veux voilà vont vos votre voulais vous vraiment',
    nl: 'aan achter al alle alleen allemaal alles als alsjeblieft altijd ander andere anders avond beetje ben bent beter bij bijna bijvoorbeeld binnen blijf daar daarna daarom dag dan dank dat denk dertig deze die dingen dit doe doei doen doet dood door dus echt een eens eerst eigenlijk elke emoji enne erg ergens eruit even gaan gaat ga geen gehad geef geweest gewoon goed goede goedemorgen graag had hadden hallo haar hebben hebt heb heeft heel heen helemaal hem hen het hetzelfde hier hij hoe hoeveel hoor hun iedereen iemand iets inderdaad jaar jij jou jouw jullie kan keer kijk klaar kom komen komt krijg kun kunnen kunt laat later leuk maak maar maken meer meest mee meteen met mij mijn min misschien moest moet moeten mogen mooi morgen naar nee neem net niemand niet niets niks nodig nog nooit nou ofzo omdat onder ons onze ook oke over paar per precies prima samen sinds soms snel straks tegen terug tijd toch toen tot tussen uit uur vaak van vanaf vanavond vandaag veel verder vind voor vond waar waarom wacht want waren was wat week weer weet wel welke welterusten werd weten wie wij wil willen wilt worden wordt zal zeg zeggen zegt zeker zelf zien ziet zich zijn zit zoals zonder zou zouden zullen',
    pt: 'acho agora aí ainda alguém algum alguma algo ali amanhã antes ao aos apenas aquela aquele aqui assim até bastante bem boa boas bom cada certo claro coisa coisas com como contigo comigo dá dar das dela dele deles depois desde deve dia dias diz dizer disse disso dois dos duas ela elas ele eles em então entre era eram essa esse esta está estamos estão estar estás estava este estes estive estou etc faz fazer fez ficar fica foi for fomos foram fui gente há haha hoje hora horas ir isso isto já lado lá lhe logo mais mas mesmo meu meus mim minha minhas momento muita muito muitos nada não nas nem nenhum nós nos nossa nosso num numa nunca obrigada obrigado oi olá onde ontem ora outra outro outros para parece pela pelo pena pode podem podemos pode-se podes pois por porque porquê posso pouco precisas precisa preciso pronto qual quando quanto quase que quem quer queres quero sabe sabes são se sei sem sempre sendo ser será seu seus sim sobre somos sou sua suas também talvez tanto tão tarde tás tem têm temos tempo tenho tens ter teu teus teve tinha tive toda todas todo todos tua tuas tudo uma umas uns vai vais vamos vão vem ver vez vezes vir você vocês vou'
  }, IMMER = 'img vid aud ptt stk doc pdf jpg jpeg png gif webp mp4 opus vcf http https www com org net null okay okey oki lol lool rofl omg btw idk tbh imo hdl hdgdl glg lg vlg mfg thx pls plz mdr ptdr tkt stp svp bcp tjs dsl jsp xoxo hmm hmpf pff puh uff tja naja nee nöö noo nope yep yup jup jep joa hey heyy hallo hello hola bonjour hihi'.split(' ');
  var SET = {}; for (var s in STOP) { SET[s] = Object.create(null); STOP[s].split(' ').forEach(function (w) { SET[s][w] = 1; }); }
  var FEST = Object.create(null); IMMER.forEach(function (w) { FEST[w] = 1; });
  /* Lachen und Laute: haha, hehe, jajaja, hihi, xD, mmh, ähm */
  var LAUT = /^(?:a?(?:ha|he|hi|ho|hä)+h?|(?:ja){2,}j?|(?:je){2,}|(?:ji){2,}|(?:ah|eh)+|x+d+|l+o+l+|[aäeou]+h+m*|h+m+|m+h+|o+k+|k+|ja|jo|na|ne|nö|no|si|sí|ok)$/;
  /* Zeilenanfang eines Chat-Exports: „30.12.26, 09:05 - Name: Text“ oder „[30.12.26, 09:05:12] Name: Text“ */
  var LEER = '[\\s\\u00a0\\u202f]', DATUM = '\\d{1,4}[./-]\\d{1,2}[./-]\\d{1,4}', ZEIT = '\\d{1,2}[:.]\\d{2}(?:[:.]\\d{2})?(?:' + LEER + '?[AaPp]\\.?' + LEER + '?[Mm]\\.?)?';
  var ZEILE_A = new RegExp('^[\\u200e\\u200f\\ufeff]*' + DATUM + ',?' + LEER + '+' + ZEIT + LEER + '+[-–]' + LEER + '+([\\s\\S]*)$'),
    ZEILE_I = new RegExp('^[\\u200e\\u200f\\ufeff]*\\[' + DATUM + ',?' + LEER + '+' + ZEIT + '\\]' + LEER + '+([\\s\\S]*)$');
  /* Platzhalter für Medien, gelöschte Nachrichten und Hinweise des Messengers */
  var OHNE = /(?:ausgeschlossen|weggelassen|(?:album|bild|foto|video|videonachricht|videonotiz|audio|sprachnachricht|sticker|gif|dokument|kontaktkarte) ausgelassen|omitted|omitido|omitida|omis|omise|omesso|weggelaten|oculta|oculto|ocultada|ocultado)>?\s*$|^<[^>]*>$|gel(?:ö|oe)scht\.?$|was deleted\.?$|deleted this message\.?$|eliminó este mensaje\.?$|eliminaste este mensaje\.?$|a été supprimé\.?$|supprimé ce message\.?$|bericht (?:is )?verwijderd\.?$|hebt dit bericht verwijderd\.?$|(?:esta )?mensagem (?:foi )?(?:apagada|eliminada)\.?$|(?:apagou|eliminou|apagaste|eliminaste) esta mensagem\.?$|ende-zu-ende|end-to-end|extremo a extremo|de bout en bout|eind-tot-eind|end-to-end-versleuteld|(?:ponta a ponta|ponto a ponto)|\((?:datei angehängt|file attached|archivo adjunto|fichier joint|bestand bijgevoegd|ficheiro anexado|arquivo anexado)\)\s*$|^(?:verpasster|missed|llamada perdida|appel (?:vocal|vidéo) manqué|gemiste (?:spraak|video|groeps)?-?oproep|(?:chamada|ligação)(?: de (?:voz|vídeo|video))? (?:perdida|não atendida))/i;
  var WEG = /\bhttps?:\/\/\S+|\bwww\.\S+|\S+@\S+\.\S+|@[\u2068\S]+|<[^>]{0,80}>|\S+\.(?:jpe?g|png|webp|gif|mp4|mov|opus|m4a|mp3|aac|ogg|pdf|vcf|docx?|xlsx?|pptx?|zip)\b/gi;
  var WORT; try { WORT = new RegExp("[\\p{L}\\p{M}]+(?:['’\\-][\\p{L}\\p{M}]+)*", 'gu'); } catch (e) { WORT = /[A-Za-zÀ-ÖØ-öø-ÿĀ-žẞ]+(?:['’\-][A-Za-zÀ-ÖØ-öø-ÿĀ-žẞ]+)*/g; }
  var ELISION = /^(?:c|d|j|l|m|n|s|t|qu|jusqu|lorsqu|puisqu)'(.+)$/i;

  function klein(t) { return t.toLocaleLowerCase(); }
  /* Name, wie er im Export steht: ohne Zeichen und Emojis, Telefonnummern fallen weg */
  function name(t) {
    t = String(t || '').replace(/[\u200e\u200f\u2068\u2069\ufeff]/g, '').replace(/^[~\s]+/, '');
    if (/\d{5}/.test(t.replace(/[\s().\/-]/g, ''))) return '';
    var m = t.match(WORT); return m ? m.join(' ').slice(0, 24).trim() : '';
  }
  /* JSON-Export: alle Einträge mit Absender und Text, gleich wie tief sie liegen */
  function ausJson(o, l) {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(function (x) { ausJson(x, l); }); return; }
    var wer = o.from || o.sender_name || o.sender || o.author || o.user, t = o.text !== undefined ? o.text : o.content !== undefined ? o.content : o.message !== undefined ? o.message : o.body;
    if (wer && typeof wer === 'object') wer = wer.name || wer.username || '';
    if (Array.isArray(t)) t = t.map(function (x) { return typeof x === 'string' ? x : x && typeof x.text === 'string' ? x.text : ''; }).join('');
    if (typeof t === 'string' && typeof wer === 'string' && (!o.type || o.type === 'message' || o.type === 'Generic')) l.push([wer, t]);
    else for (var k in o) if (o[k] && typeof o[k] === 'object') ausJson(o[k], l);
  }
  /* Manche JSON-Exporte liefern Umlaute doppelt verschlüsselt */
  function heil(t) { if (!/[\u00c2-\u00f4][\u0080-\u00bf]/.test(t)) return t; try { return decodeURIComponent(escape(t)); } catch (e) { return t; } }

  /* Text → Nachrichten [[Absender, Text]] und die Art der Quelle */
  function nachrichten(text) {
    var l = [], t = String(text || '').replace(/^\ufeff/, ''), a = t.replace(/^\s+/, '');
    if (a.charAt(0) === '{' || a.charAt(0) === '[') { try { ausJson(JSON.parse(a), l); } catch (e) { l = []; } if (l.length) return { art: 'chat', l: l.map(function (q) { return [heil(q[0]), heil(q[1])]; }) }; }
    var z = t.split(/\r\n|\n|\r/), n = 0, akt = null, frei = [];
    for (var i = 0; i < z.length; i++) {
      var m = ZEILE_A.exec(z[i]) || ZEILE_I.exec(z[i]);
      if (m) { n++; var r = m[1], k = r.indexOf(': '); if (k > 0 && k <= 60) { akt = [r.slice(0, k), r.slice(k + 2)]; l.push(akt); } else akt = null; }
      else if (akt) akt[1] += '\n' + z[i]; else frei.push(z[i]);
    }
    if (n >= 3 && n >= z.length * 0.02) return { art: 'chat', l: l };
    return { art: 'text', l: [['', t]] };
  }

  /* Zählt Wörter und Absender. Ergebnis: { art, nachrichten, wer:[{t,n}], woerter:[{t,k,n}], verschieden, sprachen } */
  function lies(text) {
    var q = nachrichten(text), wer = Object.create(null), reihe = [], z = Object.create(null), keys = [], nach = 0;
    q.l.forEach(function (m) {
      var t = String(m[1] || '');
      if (q.art === 'chat') { if (OHNE.test(t.replace(/[\u200e\u200f]/g, '').trim())) return; var nm = name(m[0]); if (nm) { if (!wer[nm]) { wer[nm] = 0; reihe.push(nm); } wer[nm]++; } nach++; }
      var w = t.normalize ? t.normalize('NFC') : t; w = w.replace(WEG, ' ').match(WORT); if (!w) return;
      for (var i = 0; i < w.length; i++) {
        var x = w[i].replace(/’/g, "'"), e = ELISION.exec(x); if (e) x = e[1]; x = x.replace(/'s$/i, '').replace(/^-+|-+$/g, '');
        var k = klein(x).replace(/(.)\1{2,}/g, '$1'); if (k.length < 3 || k.length > 28) continue;
        var o = z[k]; if (!o) { o = z[k] = { k: k, n: 0, v: Object.create(null) }; keys.push(k); } o.n++; o.v[x] = (o.v[x] || 0) + 1;
      }
    });
    /* Sprache: Treffer der Füllwörter zählen */
    var treffer = {}, best = 0, spr = []; for (var s in SET) { treffer[s] = 0; for (var i = 0; i < keys.length; i++) if (SET[s][keys[i]]) treffer[s] += z[keys[i]].n; if (treffer[s] > best) best = treffer[s]; }
    for (s in SET) if (best && treffer[s] >= best * 0.3) spr.push(s); if (!spr.length) spr = Object.keys(SET);
    var l = [];
    keys.forEach(function (k, i) {
      if (FEST[k] || LAUT.test(k) || spr.some(function (s) { return SET[s][k]; })) return;
      var o = z[k], v = Object.keys(o.v).sort(function (a, b) { return o.v[b] - o.v[a]; }), t = v[0];
      if (t.length > 4 && t === t.toLocaleUpperCase()) { var a = v.filter(function (x) { return x !== x.toLocaleUpperCase(); })[0]; if (a) t = a; }   /* GESCHRIEN gilt nur, wenn es keine andere Schreibweise gibt */
      if (t === klein(t)) t = t.charAt(0).toLocaleUpperCase() + t.slice(1);
      l.push({ t: t, k: k, n: o.n, i: i });
    });
    l.sort(function (a, b) { return b.n - a.n || a.i - b.i; });
    return { art: q.art, nachrichten: nach, wer: reihe.map(function (n) { return { t: n, n: wer[n] }; }).sort(function (a, b) { return b.n - a.n; }), woerter: l.slice(0, 400), verschieden: l.length, sprachen: spr };
  }

  /* Auswahl für das Motiv: [{t, p}] mit p 1 groß, 2 mittel, 3 klein. o: { zahl, namen, sperre(t) } */
  function wahl(e, o) {
    var zahl = Math.max(1, o.zahl || 40), sperre = o.sperre || function () { return false; }, teil = Object.create(null), aus = [];
    var namen = o.namen ? e.wer.filter(function (n) { return !sperre(n.t); }).slice(0, 40) : [];
    namen.forEach(function (n) { klein(n.t).split(/[\s-]+/).forEach(function (s) { teil[s] = 1; }); aus.push({ t: n.t, p: namen.length <= 6 ? 1 : 2 }); });
    var w = e.woerter.filter(function (x) { return !teil[x.k] && !sperre(x.t); }).slice(0, zahl), gross = Math.max(namen.length && namen.length <= 6 ? 1 : 2, Math.round(w.length * 0.08)), mittel = gross + Math.max(3, Math.round(w.length * 0.25));
    w.forEach(function (x, i) { aus.push({ t: x.t, p: i < gross ? 1 : i < mittel ? 2 : 3 }); });
    return aus;
  }

  /* Datei → Text. ZIP: die größte Textdatei darin. Braucht fflate nur für ZIP. */
  function text(buf) {
    var u = new Uint8Array(buf);
    if (u.length > 3 && u[0] === 0x50 && u[1] === 0x4b && u[2] === 3 && u[3] === 4) {
      if (!root.fflate) throw new Error('zip');
      var d = root.fflate.unzipSync(u, { filter: function (f) { return /\.(txt|json)$/i.test(f.name) && f.originalSize < 80e6; } }), b = null; for (var n in d) if (!b || d[n].length > b.length) b = d[n];
      if (!b) throw new Error('leer'); u = b;
    }
    if (u.length > 1 && u[0] === 0xff && u[1] === 0xfe) return new TextDecoder('utf-16le').decode(u);
    /* Bilder und andere Binärdateien sind kein Text */
    for (var i = 0, c = 0, m = Math.min(u.length, 4096); i < m; i++) if (u[i] < 9) c++; if (m && c > m * 0.02) throw new Error('leer');
    var t = new TextDecoder('utf-8').decode(u); if (t.indexOf('\ufffd') >= 0) t = new TextDecoder('windows-1252').decode(u); return t;
  }

  root.Chat = { lies: lies, wahl: wahl, text: text, nachrichten: nachrichten };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Chat;
})(typeof window !== 'undefined' ? window : globalThis);
