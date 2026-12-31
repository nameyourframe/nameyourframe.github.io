/* Chatthemen: findet, worüber in einem Chat gesprochen wird, und belegt jedes Thema mit den gefundenen Wörtern.
   So wird gezählt: Der Chat wird an Pausen über drei Stunden in Gespräche geteilt. Eindeutige Wörter zählen immer, mehrdeutige nur,
   wenn im selben Gespräch auch ein eindeutiges Wort desselben Themas steht. Ein Gespräch zählt, wenn mindestens zwei Nachrichten zum Thema gehören,
   bei kurzen Gesprächen bis sechs Nachrichten genügt eine, wenn kein anderes Thema öfter vorkommt. Gereiht wird nach der Zahl der Gespräche. Alles läuft auf dem Gerät. */
(function (W) {
  'use strict';
  // Eindeutige Wörter | mehrdeutige Wörter. x* Wortanfang, *x Wortende, _ steht für ein Leerzeichen
  const L = {
    arbeit: ['💼', {
      de: 'arbeit arbeiten arbeitet arbeitstag* arbeitsplatz* arbeitgeber* büro büros chef chefin chefs kollege kollegen kollegin kolleginnen feierabend homeoffice überstunde* dienstplan* spätschicht* frühschicht* nachtschicht* gehalt gehaltserhöhung* bewerbung* vorstellungsgespräch* kündigung* dienstreise* betriebsrat meeting* | termin* projekt* kunde kunden besprechung* schicht firma team job präsentation* deadline',
      en: 'office coworker* colleague* boss overtime salary meeting* deadline* job_interview workday night_shift late_shift paycheck resignation promotion homeoffice working_from_home | work working shift client* project* job team presentation* interview',
      es: 'oficina jefe jefa compañero_de_trabajo compañera_de_trabajo sueldo nómina horas_extra reunión reuniones entrevista_de_trabajo teletrabajo curro despido ascenso | trabajo trabajar trabajando turno proyecto* cliente* equipo presentación empresa',
      fr: 'bureau collègue* patron patronne salaire réunion* heures_sup* télétravail entretien_d’embauche boulot démission licenciement chef_de_projet | travail travailler travaille projet* client* équipe présentation* entreprise' }],
    liebe: ['❤️', {
      de: 'ich_liebe_dich liebe_dich lieb_dich hab_dich_lieb hdl hdgdl vermisse_dich vermiss_dich vermiss_dich_auch verliebt jahrestag heiratsantrag* verlobt verlobung* hochzeitstag* kuscheln küsschen | kuss küsse umarmung sehnsucht hochzeit* heiraten beziehung herz',
      en: 'i_love_you love_you miss_you in_love anniversary engagement engaged proposal cuddle cuddles kisses | kiss hug hugs wedding* marry relationship heart',
      es: 'te_quiero te_amo te_echo_de_menos te_extraño enamorad* aniversario pedida_de_mano besos besitos | beso abrazo boda* casarnos relación corazón',
      fr: 'je_t’aime tu_me_manques amoureux amoureuse anniversaire_de_mariage fiançailles bisous câlin câlins | bisou mariage* relation cœur marier' }],
    essen: ['🍕', {
      de: 'pizza* kaffee* nudeln pasta döner* sushi burger salat* kuchen lasagne schnitzel* pommes spargel* frühstück* mittagessen abendessen abendbrot kochen gekocht koche restaurant* lecker leckere leckeres rezept* brötchen grillen gegrillt suppe* curry schokolade eisdiele pfannkuchen waffeln bäcker* käse wein bier hunger | essen gegessen trinken reis brot tee eis küche lieferdienst',
      en: 'pizza* coffee pasta sushi burger* salad* cake lasagna* steak* fries breakfast lunch dinner restaurant* yummy delicious recipe* hungry barbecue bbq soup* curry chocolate pancakes waffles bakery cheese wine beer cooking tacos noodles | eat eating ate drink cook cooked rice bread tea food',
      es: 'pizza* café pasta sushi hamburguesa* ensalada* tarta lasaña* tortilla paella tacos desayuno desayunar almuerzo comida cena cenar restaurante* receta* hambre barbacoa sopa* chocolate panadería queso vino cerveza* cocinar croquetas churros | comer comido beber arroz pan té rico rica',
      fr: 'pizza* café pâtes sushi* burger* salade* gâteau* lasagnes frites petit-déjeuner petit-déj déjeuner dîner restaurant* resto recette* faim barbecue soupe* chocolat boulangerie fromage* vin bière* cuisiner crêpes raclette quiche apéro | manger mangé boire riz pain thé délicieux' }],
    reise: ['✈️', {
      de: 'urlaub* flughafen flug flüge hotel* ferienwohnung* strand campingplatz camping wohnmobil* koffer reise reisen reisepass* kreuzfahrt* städtetrip* abflug* handgepäck | ausflug meer ferien gebucht berge insel sehenswürdigkeit*',
      en: 'vacation* holiday_home airport flight* hotel* airbnb beach campsite camping suitcase* passport* cruise* boarding road_trip sightseeing luggage | trip travel travelling traveling holiday* booked island mountains',
      es: 'vacaciones aeropuerto vuelo* hotel* playa* camping autocaravana maleta* pasaporte* crucero* viaje viajes viajar embarque equipaje | excursión reservado isla montaña',
      fr: 'vacances aéroport hôtel* plage* camping-car camping valise* passeport* croisière* voyage* embarquement bagages | vol excursion réservé île montagne séjour' }],
    weg: ['🚆', {
      de: 'bahn zug stau verspätung* bahnhof* autobahn* haltestelle* tanken getankt tankstelle* führerschein* parkplatz parkhaus fahrrad* werkstatt winterreifen straßenbahn s-bahn u-bahn zugticket* | auto bus fahren fahre losfahren unterwegs gefahren reifen',
      en: 'train station traffic_jam traffic highway motorway gas_station petrol bus_stop driver’s_license parking_lot parking subway tube bike* delayed | car bus drive driving late road tires',
      es: 'tren atasco* autopista gasolinera gasolina parada_de_autobús carné_de_conducir aparcamiento aparcar metro bici bicicleta estación retraso* | coche autobús conducir carretera neumáticos',
      fr: 'train embouteillage* bouchons autoroute gare station-service essence arrêt_de_bus permis_de_conduire parking métro vélo retard | voiture bus conduire route pneus rouler' }],
    sport: ['⚽', {
      de: 'fußball* training trainieren trainiert fitness* fitnessstudio joggen gejoggt yoga schwimmbad tennis handball* volleyball* basketball* marathon* turnier* workout* bundesliga champions_league spieltag* wandern wanderung* sport sportverein* halbzeit elfmeter* tabellenführer* | spiel verein tor gewonnen verloren mannschaft trainer lauf laufen gym schwimmen',
      en: 'football soccer gym workout* jogging yoga tennis basketball volleyball baseball marathon* tournament* premier_league champions_league penalty halftime hiking hike sport sports training swimming_pool | match game team won lost coach goal run running swim',
      es: 'fútbol entrenamiento* entrenar gimnasio yoga tenis baloncesto voleibol maratón* torneo* champions_league penalti* senderismo deporte* partido_de_fútbol natación | partido equipo ganado perdido entrenador gol correr nadar',
      fr: 'football foot entraînement* musculation yoga tennis basket volley handball marathon* tournoi* ligue_des_champions penalty mi-temps randonnée* sport sports salle_de_sport natation footing | match équipe gagné perdu entraîneur but courir nager' }],
    politik: ['🗳️', {
      de: 'politik* politisch* bundestag* landtag* regierung* bundesregierung landesregierung* bundeskanzler* kanzler kanzlerin kanzlerkandidat* koalition* wahlkampf* bundestagswahl* landtagswahl* kommunalwahl* europawahl* stichwahl* wahllokal* briefwahl* wahlergebnis* wahlprogramm* minister ministerin ministerium ministerpräsident* bundesminister* finanzminister* innenminister* außenminister* abgeordnete* parlament* opposition* demokratie* demokratisch* afd cdu csu spd fdp bsw linkspartei rechtsextrem* populis* volksentscheid* gesetzentwurf* | partei parteien wahl wahlen wählen gewählt gesetz gesetze präsident* grünen demo steuern bürgermeister* reform reformen krieg sanktionen',
      en: 'politic* government* election elections congress senate senator* parliament* prime_minister white_house democrats republicans labour_party conservative_party tories democracy ballot* campaign_rally minister ministers opposition_party legislation referendum | president vote voting voted voter* party law laws tax taxes mayor war sanctions policy',
      es: 'política políticas político* gobierno* elecciones congreso senado parlament* ministro ministra ministros moncloa psoe vox sumar partido_popular democracia referéndum campaña_electoral diputad* coalición oposición | presidente presidenta votar voto votos partido partidos ley leyes impuestos alcalde alcaldesa guerra reforma*',
      fr: 'politique* gouvernement* élection élections législatives présidentielle* municipales assemblée_nationale sénat sénateur* parlement* ministre* premier_ministre démocrati* référendum campagne_électorale député* coalition macron | président présidente voter vote parti partis loi lois impôts maire guerre réforme*' }],
    kunst: ['🎨', {
      de: 'museum museen theater* ausstellung* gemälde galerie konzert* oper ballett musical* gedicht* roman romane lesung* bücherei bibliothek* leinwand gemalt malkurs* | kunst buch bücher gelesen autor autorin malen tickets bühne',
      en: 'museum* theater theatre exhibition* art_gallery gallery concert* opera ballet musical* poem* poetry novel* library canvas painting painted | art book books reading author paint tickets stage',
      es: 'museo* teatro* exposición exposiciones galería_de_arte concierto* ópera ballet musical* poema* poesía novela* biblioteca lienzo pintura | arte libro libros leído leyendo autor autora pintar entradas escenario',
      fr: 'musée* théâtre* exposition* expo galerie concert* opéra ballet comédie_musicale poème* poésie roman romans bibliothèque toile peinture | art livre livres lire auteur peindre billets scène' }],
    film: ['🎬', {
      de: 'film filme kino* serie serien staffel* soundtrack playlist* album schauspieler* song songs lied lieder trailer | folge folgen musik schauen geschaut band streamen',
      en: 'movie* film films cinema netflix episode* season_finale soundtrack playlist* album actor actress song songs trailer tv_show | season music watch watched watching band series',
      es: 'película* peli pelis cine serie series temporada* episodio* banda_sonora playlist* álbum actor actriz canción canciones tráiler | capítulo música ver visto grupo',
      fr: 'film films cinéma ciné série séries épisode* bande_originale playlist* album acteur* actrice* chanson* bande-annonce | saison musique regarder regardé groupe' }],
    zuhause: ['🏠', {
      de: 'wohnung* umzug* umziehen möbel* putzen geputzt staubsaugen garten gartenarbeit rasenmähen miete mietvertrag* vermieter* nachbar* balkon* waschmaschine spülmaschine aufräumen aufgeräumt renovieren renoviert sofa baumarkt heizung* hausverwaltung einziehen einzug | karton kartons kisten regal küche keller haus zimmer handwerker wäsche',
      en: 'apartment* landlord* moving_day moving_boxes furniture vacuuming cleaning lawn garden rent lease neighbor* neighbour* balcony washing_machine dishwasher laundry sofa couch renovat* hardware_store housewarming | moving boxes shelf kitchen basement house room flat plumber',
      es: 'piso alquiler casero casera mudanza* mudarnos mueble* limpiar limpieza jardín vecin* balcón terraza lavadora lavavajillas sofá reforma_del_piso calefacción | cajas estantería cocina casa habitación fontanero ordenar',
      fr: 'appartement* appart loyer propriétaire* déménag* emménag* meuble* ménage jardin voisin* balcon terrasse lave-linge lave-vaisselle canapé bricolage chauffage | cartons étagère cuisine maison chambre plombier ranger' }],
    familie: ['👨‍👩‍👧', {
      de: 'mama mutti papa vati oma opa omi großeltern eltern schwiegermutter schwiegervater schwiegereltern bruder schwester geschwister tante onkel cousin* cousine* neffe* nichte* enkel* familienfeier* familientreffen | kinder kind baby sohn tochter familie kleinen',
      en: 'mom mum dad grandma grandpa granny parents mother-in-law father-in-law in-laws brother sister siblings aunt uncle cousin* nephew* niece* grandchildren family_reunion | kids child baby son daughter family',
      es: 'mamá papá abuela abuelo abuelos padres suegra suegro suegros hermano hermana hermanos tía tío tíos prim* sobrin* nietos | niños niño niña bebé hijo hija familia',
      fr: 'maman papa mamie papi grand-mère grand-père grands-parents parents belle-mère beau-père beaux-parents frère* sœur* tante oncle cousin* neveu* nièce* petits-enfants | enfants enfant bébé fils fille famille' }],
    tiere: ['🐾', {
      de: 'hund hunde hündin welpe* katze katzen kätzchen tierarzt* tierheim gassi leckerli hamster kaninchen meerschweinchen wellensittich* pferd pferde reitstunde* aquarium katzenklo hundeschule | kater tier tiere futter fell vogel leine stall',
      en: 'dog dogs puppy puppies cat cats kitten* veterinarian animal_shelter dog_walk hamster* rabbit guinea_pig horse horses litter_box aquarium | vet pet pets animal* fur bird leash',
      es: 'perro perra perros cachorro* gato gata gatos gatito* veterinari* protectora hámster* conejo caballo* acuario | mascota* animal* pelo pájaro correa pasear',
      fr: 'chien chienne chiens chiot* chat_de chats chaton* vétérinaire* refuge_animal hamster* lapin cheval chevaux litière aquarium croquettes | animal animaux poils oiseau laisse promener' }],
    gesund: ['🩺', {
      de: 'arzt ärztin arzttermin* zahnarzt* hausarzt* krank krankenhaus kopfschmerzen kopfweh fieber husten schnupfen erkältet erkältung* grippe corona apotheke* medikament* tabletten impfung* geimpft operation* physiotherap* rückenschmerzen bauchschmerzen übelkeit migräne antibiotik* krankenschein krankmeldung* | schmerzen besserung praxis blutabnahme müde wehgetan',
      en: 'doctor* dentist* hospital sick headache* fever cough flu covid pharmacy medication medicine tablets vaccin* surgery physio* back_pain stomach_ache nausea migraine* antibiotic* | pain pills appointment blood tired better',
      es: 'médico médica dentista* hospital enfermo enferma dolor_de_cabeza fiebre tos gripe resfriado resfriada covid farmacia medicamento* pastillas vacuna* operación fisio* migraña* antibiótico* náuseas | dolor cita análisis cansado cansada',
      fr: 'médecin* dentiste* hôpital malade mal_de_tête mal_à_la_tête fièvre toux grippe rhume covid pharmacie médicament* comprimés vaccin* opération kiné* migraine* antibiotique* nausée* | douleur mal ordonnance prise_de_sang fatigué fatiguée' }],
    geld: ['🛍️', {
      de: 'einkaufen eingekauft einkauf supermarkt bezahlt bezahlen überweisen überwiesen überweisung* rechnung rechnungen kontostand rabatt* sonderangebot* paket pakete lieferung einkaufsliste* gutschein* schnäppchen shoppen | kaufen gekauft bestellt geld euro teuer billig angebot preis konto',
      en: 'shopping supermarket groceries paid invoice* bank_account discount* sale parcel package delivery voucher* bargain* shopping_list refund | buy bought pay order ordered money expensive cheap price bill',
      es: 'supermercado compras lista_de_la_compra pagado pagar factura* transferencia* descuento* rebajas paquete* entrega cupón* ganga* reembolso | comprar comprado pedido dinero euros caro cara barato precio cuenta',
      fr: 'courses supermarché payé payer facture* virement* réduction* soldes colis livraison bon_d’achat promo* remboursement* liste_de_courses | acheter acheté commandé argent euros cher prix compte' }],
    schule: ['📚', {
      de: 'schule grundschule* klausur* prüfung* hausaufgabe* uni universität* studium studieren studiert vorlesung* seminar* lehrer* elternabend* zeugnis* abitur abi mathearbeit bachelorarbeit* masterarbeit* hausarbeit* referat* semester* stundenplan* kita kindergarten | lernen gelernt note noten mathe klasse kurs bestanden',
      en: 'school exam* homework university college lecture* seminar* teacher* professor* semester* essay* graduation kindergarten midterm* thesis classroom | study studying class classes grade grades math course passed test',
      es: 'colegio cole instituto examen* exámenes deberes universidad uni clase_de profesor profesora seminario* semestre* selectividad trabajo_de_fin_de_grado guardería tesis | estudiar estudiando clase clases nota notas mates curso aprobado',
      fr: 'école collège lycée examen* devoirs université fac cours_magistral professeur* prof séminaire* semestre* bac partiels mémoire crèche maternelle maîtresse | réviser étudier cours classe note notes maths' }],
    feiern: ['🎉', {
      de: 'party partys geburtstag* silvester* weihnachten weihnachtsfeier* weihnachtsmarkt* weihnachtsgeschenk* heiligabend geschenk geschenke feiern gefeiert feier hochzeitsfeier* karneval fasching ostern einladung* glückwunsch* jubiläum* | fest eingeladen tanzen sekt kostüm*',
      en: 'party birthday* new_year’s_eve christmas thanksgiving halloween easter present presents gift gifts celebrate celebrating celebration* invitation* congratulations | invited dancing champagne costume*',
      es: 'fiesta fiestas cumpleaños nochevieja navidad* nochebuena reyes_magos carnaval semana_santa regalo* celebrar celebración invitación* felicidades | invitado invitada bailar cava disfraz*',
      fr: 'fête fêtes anniversaire* réveillon nouvel_an noël pâques carnaval cadeau* fêter célébrer invitation* félicitations | invité invitée danser champagne déguisement*' }],
    wetter: ['⛅', {
      de: 'wetter* regen regnet geregnet schneit schnee gewitter* hitzewelle* sonnig bewölkt hagel* orkan* glatteis regenschirm* sonnenschein unwetter* | sonne kalt heiß grad sturm wind nass warm',
      en: 'weather rain raining rainy snow snowing thunderstorm* heatwave sunny cloudy hail hurricane* umbrella forecast | sun cold hot degrees storm wind wet warm',
      es: 'lluvia llueve lloviendo nieve nieva nevando tormenta* ola_de_calor soleado nublado granizo paraguas pronóstico_del_tiempo hace_sol hace_calor hace_frío | sol frío calor grados viento',
      fr: 'météo pluie pleut neige orage* canicule ensoleillé nuageux grêle parapluie verglas il_fait_beau il_fait_froid il_fait_chaud | soleil froid chaud degrés vent' }],
    technik: ['📱', {
      de: 'handy handys laptop* computer* wlan internet router akku ladekabel passwort* drucker update updates software tablet festplatte* smartphone* bluetooth neustarten bildschirm* | app apps ladegerät download gerät speicher programm abgestürzt',
      en: 'laptop* computer* wifi internet router battery charger password* printer update updates software tablet hard_drive smartphone* bluetooth reboot | phone app apps download device storage screen crashed',
      es: 'portátil ordenador* wifi internet router batería cargador contraseña* impresora actualización software tableta disco_duro bluetooth reiniciar | móvil app aplicación descarga dispositivo memoria pantalla',
      fr: 'ordinateur* ordi wifi internet batterie chargeur mot_de_passe imprimante mise_à_jour logiciel* tablette disque_dur bluetooth redémarrer smartphone* | téléphone appli application télécharger appareil mémoire écran' }] };
  const norm = s => s.toLowerCase().replace(/'/g, '’'), Z = {}, WO = /[\p{L}\p{N}][\p{L}\p{M}\p{N}’'-]*/gu;
  // Wörterverzeichnis einer Sprache: genaue Wörter, Wortanfänge nach den ersten drei Buchstaben, feste Wendungen
  const lager = sp => { if (Z[sp]) return Z[sp]; const V = { g: new Map(), a: new Map(), p: [] }; for (const id in L) { const [st, sw] = L[id][1][sp].split('|'); [[st, 2], [sw, 1]].forEach(([l, k]) => (l || '').trim().split(/\s+/).filter(Boolean).forEach(w => { w = norm(w); const e = { id, k }; if (w.includes('_')) V.p.push({ ...e, w: w.replace(/_/g, ' ') }); else if (w.endsWith('*')) { const s = w.slice(0, -1), b = s.slice(0, 3); (V.a.get(b) || V.a.set(b, []).get(b)).push({ ...e, s }); } else (V.g.get(w) || V.g.set(w, []).get(w)).push(e); })); } return Z[sp] = V; };
  const treffer = (text, sp, ohne) => { const V = lager(sp), t = norm(text.replace(/https?:\/\/\S+/g, ' ')), o = []; for (const m of t.matchAll(WO)) { const w = m[0].replace(/[’-]+$/, ''); if (ohne && ohne.has(w)) continue; const hier = {}; for (const e of V.g.get(w) || []) hier[e.id] = Math.max(hier[e.id] || 0, e.k); for (const e of V.a.get(w.slice(0, 3)) || []) if (w.startsWith(e.s)) hier[e.id] = Math.max(hier[e.id] || 0, e.k); for (const id in hier) o.push({ id, k: hier[id], w }); } if (t.includes(' ')) for (const e of V.p) { const i = t.indexOf(e.w); if (i >= 0 && !/[\p{L}]/u.test(t[i - 1] || ' ') && !/[\p{L}]/u.test(t[i + e.w.length] || ' ')) o.push({ id: e.id, k: e.k, w: e.w }); } return o; };
  const oben = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, n);
  // N zeitlich sortiert: [{ d, n, t }]. Ergebnis: [{ id, z, n: Gespräche, m: Nachrichten, wer: [Name, Zahl], worte: [[Wort, Zahl], …] }], g: Gespräche insgesamt
  const finde = (N, name, sp) => { if (!L.arbeit[1][sp]) sp = 'en'; const namen = new Set([...new Set(N.map(q => q.n))].flatMap(n => norm(name(n) + ' ' + n).match(WO) || [])), G = []; N.forEach((q, i) => { if (!i || q.d - N[i - 1].d > 108e5) G.push([]); G[G.length - 1].push(q); });
    const T = {}; let g = 0; for (const l of G) { if (!l.some(q => q.t)) continue; g++; const hier = {}; for (const q of l) { if (!q.t) continue; const je = {}; for (const x of treffer(q.t, sp, namen)) (je[x.id] = je[x.id] || []).push(x); for (const id in je) (hier[id] = hier[id] || []).push({ q, x: je[id] }); }
      const fest = Object.values(hier).filter(h => h.some(z => z.x.some(x => x.k === 2))), meist = Math.max(0, ...fest.map(h => h.length)); for (const id in hier) { const h = hier[id]; if (!fest.includes(h)) continue; if (h.length < 2 && (l.length > 6 || meist > 1)) continue; const t = T[id] = T[id] || { n: 0, m: 0, wer: {}, worte: {}, tage: new Set() }; t.n++; t.m += h.length; t.tage.add(new Date(l[0].d).toDateString()); for (const z of h) { const p = name(z.q.n); t.wer[p] = (t.wer[p] || 0) + 1; for (const x of z.x) t.worte[x.w] = (t.worte[x.w] || 0) + 1; } } }
    return { g, l: Object.entries(T).filter(([, t]) => t.n >= 3 && t.tage.size >= 3).map(([id, t]) => ({ id, z: L[id][0], n: t.n, m: t.m, wer: oben(t.wer, 1)[0], worte: oben(t.worte, 6) })).sort((a, b) => b.n - a.n || b.m - a.m) }; };
  W.THEMEN = { finde, treffer, IDS: Object.keys(L), LISTE: L };
})(typeof window !== 'undefined' ? window : globalThis);
