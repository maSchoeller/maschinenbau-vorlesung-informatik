/* =============================================================
   explorables-v14.js – interaktive Bausteine für Termin 14 (KI prüfen, Zählliste, Listen in Funktionen)
     data-explorable="daten"          „Daten und Ergebnis“: drei ausgedachte Datensätze (Lieder mit Tempo und Lautstärke, Klassen Lernen und Sport),
                                      acht Testlieder, die in keinem Datensatz vorkommen. Knopf „Testlieder prüfen“ lässt den nächsten Nachbarn
                                      (ein Nachbar, Abstand mit Math.hypot) jedes Testlied einordnen: Haken oder Kreuz je Lied und „Treffer: n von 8“.
                                      Im Ausgangszustand ist kein Datensatz gewählt: nur die Tabelle der Testlieder, keine Vorschläge, keine Zahl.
     data-explorable="zaehlliste"     „Die Zählliste“: sechs Knöpfe 1 bis 6 (Wurf eingeben), Wurfliste, Zählliste mit Plätzen 0 bis 5 und die Zeile
                                      haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1 mit eingesetztem Wert. Im Ausgangszustand nur sechs Nullen.
     data-explorable="listefunktion"  „Dieselbe Liste“: Funktion mit einer Zahl oder mit einer Liste, „Aufrufen“ läuft Zeile für Zeile, danach zeigt
                                      print im Hauptprogramm den Wert. Im Ausgangszustand ist nichts aufgerufen und kein Ergebnis sichtbar.
   Eigenständig wie alle explorables-vNN.js: keine Bibliothek, Texte per textContent.
   Der Rechenkern steht oben und ist ohne Browser prüfbar (module.exports, app/skripte/tests/explorables-v14.test.mjs).
   Alle Daten und Ergebnisse sind mit Python 3.13 nachgerechnet. Die Daten sind ausgedacht.
   Meldungstexte ohne Gedankenstrich. Zustand steht immer auch als Wort, Zeichen oder Linienstärke da, nie nur als Farbe.
   ============================================================= */
(function () {
  'use strict';

  function komma(x) { return String(x).replace('.', ','); }

  /* ── Rechenkern: Daten und Ergebnis ───────────────────────── */
  var LERNEN = 'Lernen', SPORT = 'Sport';
  function bsp(tempo, laut, klasse) { return { tempo: tempo, laut: laut, klasse: klasse }; }
  /* Die zehn Beispiele aus Termin 13; Nr 10 (2,6; 5,9) ist in Datensatz 1 richtig als Lernen eingeordnet, in Datensatz 3 falsch als Sport */
  var BASIS = [
    bsp(3.2, 3.6, LERNEN), bsp(4.7, 1.9, LERNEN), bsp(2.0, 1.8, LERNEN), bsp(1.4, 3.7, LERNEN), bsp(1.1, 1.3, LERNEN),
    bsp(8.5, 6.4, SPORT), bsp(7.0, 8.4, SPORT), bsp(5.9, 9.4, SPORT), bsp(6.9, 6.9, SPORT)
  ];
  var D2_LERNEN = [[3.8, 4.3], [2.3, 2.8], [1.1, 5.4], [4.8, 2.3], [1.6, 5.2], [1.5, 1.9], [0.8, 0.9], [2.0, 0.8],
    [3.7, 1.0], [1.4, 3.5], [2.6, 1.7], [0.8, 4.8], [2.8, 4.5], [4.4, 1.3], [0.7, 1.2], [6.1, 4.5]];
  var DATENSAETZE = [
    { id: 'd1', name: 'Datensatz 1: 10 Lieder', beispiele: BASIS.concat([bsp(2.6, 5.9, LERNEN)]) },
    { id: 'd2', name: 'Datensatz 2: 18 Lieder', beispiele: D2_LERNEN.map(function (p) { return bsp(p[0], p[1], LERNEN); }).concat([bsp(8.2, 9.2, SPORT), bsp(8.4, 9.0, SPORT)]) },
    { id: 'd3', name: 'Datensatz 3: 10 Lieder', beispiele: BASIS.concat([bsp(2.6, 5.9, SPORT)]) }
  ];
  /* richtig: so hat ein Mensch das Lied eingeordnet (Regel dahinter: Sport, wenn Tempo plus Lautstärke mindestens 11 ist; sie wird nicht gezeigt) */
  var TESTLIEDER = [
    { name: 'a', tempo: 8.9, laut: 5.1, richtig: SPORT }, { name: 'b', tempo: 3.2, laut: 3.0, richtig: LERNEN },
    { name: 'c', tempo: 3.9, laut: 2.2, richtig: LERNEN }, { name: 'd', tempo: 7.1, laut: 8.3, richtig: SPORT },
    { name: 'e', tempo: 8.1, laut: 4.4, richtig: SPORT }, { name: 'f', tempo: 9.4, laut: 3.1, richtig: SPORT },
    { name: 'g', tempo: 4.9, laut: 0.8, richtig: LERNEN }, { name: 'h', tempo: 1.0, laut: 6.3, richtig: LERNEN }
  ];
  function abstand(a, c) { return Math.hypot(a.tempo - c.tempo, a.laut - c.laut); }
  /* Klasse des nächsten Beispiels (ein Nachbar); bei genau gleichem Abstand gewinnt das erste in der Liste (kommt in den Daten nicht vor) */
  function naechster(beispiele, lied) {
    var best = null, d, i;
    for (i = 0; i < beispiele.length; i++) {
      d = abstand(beispiele[i], lied);
      if (best === null || d < best.abstand) best = { klasse: beispiele[i].klasse, abstand: d, index: i };
    }
    return best;
  }
  /* Prüft alle Testlieder: je Lied Vorschlag und ob er stimmt, dazu die Zahl der Treffer */
  function treffer(beispiele, tests) {
    var zeilen = [], n = 0;
    tests.forEach(function (t) {
      var v = naechster(beispiele, t), ok = v.klasse === t.richtig;
      if (ok) n++;
      zeilen.push({ name: t.name, vorschlag: v.klasse, richtig: t.richtig, ok: ok, abstand: v.abstand });
    });
    return { n: n, gesamt: tests.length, zeilen: zeilen };
  }
  function satzTreffer(n, gesamt) { return 'Treffer: ' + n + ' von ' + gesamt; }
  function satzDaten(datensatz, erg) {
    var fehl = erg.zeilen.filter(function (z) { return !z.ok; }).map(function (z) { return z.name; });
    return datensatz.name + '. ' + satzTreffer(erg.n, erg.gesamt) + '. ' + (fehl.length ? 'Falsch eingeordnet: ' + fehl.join(', ') + '.' : 'Alle richtig.');
  }
  var DATEN_START = 'Noch kein Datensatz gewählt. Die Tabelle zeigt, wie ein Mensch die acht Testlieder eingeordnet hat.';
  var MELDUNG_DATENSATZ = 'Wähle zuerst einen Datensatz.';
  function satzGewaehlt(datensatz) { return datensatz.name + ' gewählt. Die Testlieder sind noch nicht geprüft.'; }

  /* ── Rechenkern: Zählliste ────────────────────────────────── */
  var PLAETZE = 6, MAX_WUERFE = 12;
  var MELDUNG_VOLL = 'Höchstens 12 Würfe. Drück „Von vorn“, dann geht es neu los.';
  function neueZaehlliste() { return { wuerfe: [], liste: [0, 0, 0, 0, 0, 0], letzter: null }; }
  /* Ein Wurf w (1 bis 6) erhöht den Platz w - 1 */
  function wirf(z, w) {
    if (!(w >= 1 && w <= PLAETZE) || w !== Math.floor(w) || z.wuerfe.length >= MAX_WUERFE) return { zustand: z, geaendert: false };
    var liste = z.liste.slice(), platz = w - 1, vorher = liste[platz];
    liste[platz] = vorher + 1;
    return { zustand: { wuerfe: z.wuerfe.concat([w]), liste: liste, letzter: { w: w, platz: platz, vorher: vorher, nachher: vorher + 1 } }, geaendert: true };
  }
  var ZEILE_ALLGEMEIN = 'haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1';
  function zeileEingesetzt(l) { return 'haeufigkeit[' + l.w + ' - 1] = haeufigkeit[' + l.w + ' - 1] + 1'; }
  function zeileGerechnet(l) { return 'haeufigkeit[' + l.platz + '] = ' + l.vorher + ' + 1'; }
  function listeText(liste) { return '[' + liste.join(', ') + ']'; }
  var ZAEHL_START = 'Noch kein Wurf. Die Liste hat sechs Plätze, alle mit 0.';
  function satzZaehl(z) {
    if (!z.letzter) return ZAEHL_START;
    var l = z.letzter;
    return 'Wurf ' + l.w + ': Platz ' + l.platz + ' wird von ' + l.vorher + ' auf ' + l.nachher + ' erhöht. Die Liste ist ' + listeText(z.liste) + '.';
  }

  /* ── Rechenkern: Dieselbe Liste ───────────────────────────── */
  var VARIANTEN = [
    { id: 'zahl', name: 'Funktion mit einer Zahl', draussen: 'zahl', parameter: 'x',
      haupt: ['zahl = 5', 'erhoehe(zahl)', 'print(zahl)'],
      funktion: ['def erhoehe(x):', '    x = x + 1'] },
    { id: 'liste', name: 'Funktion mit einer Liste', draussen: 'punkte', parameter: 'werte',
      haupt: ['punkte = [5, 1, 4]', 'verdopple(punkte)', 'print(punkte)'],
      funktion: ['def verdopple(werte):', '    for i in range(len(werte)):', '        werte[i] = werte[i] * 2'] }
  ];
  function fr(ort, zeile, draussen, drinnen, ausgabe, satz) { return { ort: ort, zeile: zeile, draussen: draussen, drinnen: drinnen, ausgabe: ausgabe, satz: satz }; }
  /* Die Schritte eines Aufrufs. draussen und drinnen sind die Werte der Namen, null heißt: den Namen gibt es (noch) nicht */
  function lauf(id) {
    if (id === 'zahl') {
      return [
        fr('haupt', 0, '5', null, null, 'zahl ist 5.'),
        fr('haupt', 1, '5', '5', null, 'Der Aufruf: Der Parameter x bekommt den Wert von zahl, 5.'),
        fr('funktion', 1, '5', '6', null, 'In der Funktion wird x um 1 erhöht: x ist 6.'),
        fr('haupt', 2, '5', null, '5', 'Zurück im Hauptprogramm: x gibt es nicht mehr. print zeigt zahl.')
      ];
    }
    var d = ['[5, 1, 4]', '[10, 1, 4]', '[10, 2, 4]', '[10, 2, 8]'];
    return [
      fr('haupt', 0, d[0], null, null, 'punkte ist [5, 1, 4].'),
      fr('haupt', 1, d[0], d[0], null, 'Der Aufruf: Der Parameter werte bekommt die Liste von punkte.'),
      fr('funktion', 1, d[0], d[0], null, 'i ist 0.'),
      fr('funktion', 2, d[1], d[1], null, 'werte[0] wird 10.'),
      fr('funktion', 1, d[1], d[1], null, 'i ist 1.'),
      fr('funktion', 2, d[2], d[2], null, 'werte[1] wird 2.'),
      fr('funktion', 1, d[2], d[2], null, 'i ist 2.'),
      fr('funktion', 2, d[3], d[3], null, 'werte[2] wird 8.'),
      fr('haupt', 2, d[3], null, d[3], 'Zurück im Hauptprogramm: print zeigt punkte.')
    ];
  }
  function ergebnisLauf(id) { var f = lauf(id); return f[f.length - 1].ausgabe; }
  var LAUF_START = 'Noch nicht aufgerufen. Das Programm hat noch nichts gezeigt.';
  function satzEnde(id) {
    return id === 'zahl'
      ? 'print zeigt ' + ergebnisLauf('zahl') + '. Die Zahl draußen ist gleich geblieben: x war nur ein Wert für die Funktion.'
      : 'print zeigt ' + ergebnisLauf('liste') + '. Die Funktion hat dieselbe Liste geändert, keine Kopie.';
  }
  function variante(id) { return VARIANTEN.filter(function (v) { return v.id === id; })[0]; }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      komma: komma, LERNEN: LERNEN, SPORT: SPORT,
      DATENSAETZE: DATENSAETZE, TESTLIEDER: TESTLIEDER, abstand: abstand, naechster: naechster, treffer: treffer,
      satzTreffer: satzTreffer, satzDaten: satzDaten, DATEN_START: DATEN_START, MELDUNG_DATENSATZ: MELDUNG_DATENSATZ, satzGewaehlt: satzGewaehlt,
      PLAETZE: PLAETZE, MAX_WUERFE: MAX_WUERFE, MELDUNG_VOLL: MELDUNG_VOLL, neueZaehlliste: neueZaehlliste, wirf: wirf,
      ZEILE_ALLGEMEIN: ZEILE_ALLGEMEIN, zeileEingesetzt: zeileEingesetzt, zeileGerechnet: zeileGerechnet, listeText: listeText,
      ZAEHL_START: ZAEHL_START, satzZaehl: satzZaehl,
      VARIANTEN: VARIANTEN, lauf: lauf, ergebnisLauf: ergebnisLauf, LAUF_START: LAUF_START, satzEnde: satzEnde, variante: variante
    };
  }
  if (typeof document === 'undefined') return;

  /* ── DOM-Hilfen ───────────────────────────────────────────── */
  var nr = 0;
  var SVGNS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, kinder) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kinder || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function sv(tag, attrs, kinder) {
    var n = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); });
    (kinder || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function aktion(text, haupt) { return el('button', { type: 'button', class: 'b-knopf' + (haupt ? ' b-knopf--haupt' : ''), text: text }); }
  function sperre(b, aus) { b.setAttribute('aria-disabled', aus ? 'true' : 'false'); }
  /* Kartenfuß: links die Rückmeldung (zugleich die Ansage für Vorleseprogramme), rechts die Knöpfe */
  function fuss(sag, knoepfe) { return el('div', { class: 'k-karte__fuss k-karte__fuss--hoch' }, [sag, knoepfe.length ? el('div', { class: 'k-karte__knoepfe' }, knoepfe) : null]); }
  function sagEl(klasse) { return el('p', { class: 'k-karte__sag' + (klasse ? ' ' + klasse : ''), role: 'status', 'aria-live': 'polite' }); }
  function fuelle(n, kinder) { n.textContent = ''; kinder.forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); }
  function haenge(host, kinder) { kinder.forEach(function (c) { host.appendChild(c); }); }
  function reduziert() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  /* Umschalter: eins von mehreren, das gewählte ist „gedrückt“ */
  function umschalter(label, eintraege, aktiv, fn) {
    var knoepfe = eintraege.map(function (e) {
      var b = el('button', { type: 'button', class: 'v14-wahl__zeile', 'aria-pressed': 'false', text: e.text });
      b.addEventListener('click', function () { setze(e.wert); fn(e.wert); });
      return b;
    });
    function setze(wert) { eintraege.forEach(function (e, i) { knoepfe[i].setAttribute('aria-pressed', e.wert === wert ? 'true' : 'false'); }); }
    setze(aktiv);
    return el('div', { class: 'b-seg v14-wahl', role: 'group', 'aria-label': label }, knoepfe);
  }

  /* ── daten ────────────────────────────────────────────────── */
  var FELD = { l: 34, o: 10, seite: 260 };
  /* Buchstaben, die rechts oben auf ein anderes Zeichen oder den Rahmen treffen, stehen woanders */
  var NAMEN_ORT = { d: [8, 16, 'start'], e: [8, 16, 'start'], f: [-9, 5, 'end'] };
  function fx(v) { return FELD.l + v * FELD.seite / 10; }
  function fy(v) { return FELD.o + FELD.seite - v * FELD.seite / 10; }
  function initDaten(host) {
    var gewaehlt = -1, geprueft = false, erg = null;
    host.textContent = '';
    var sag = sagEl();
    var gruppe = umschalter('Datensatz', DATENSAETZE.map(function (d, i) { return { wert: i, text: d.name }; }), gewaehlt, waehle);
    var pruef = aktion('Testlieder prüfen', true);
    var trefferEl = el('strong', { class: 'v14-treffer', hidden: '' });
    /* Feld */
    var B = FELD.l + FELD.seite + 16, H = FELD.o + FELD.seite + 38;
    var svg = sv('svg', { class: 'v14-feld', viewBox: '0 0 ' + B + ' ' + H, role: 'img', 'aria-label': 'Feld mit Tempo nach rechts und Lautstärke nach oben, jeweils von 0 bis 10' });
    var t;
    svg.appendChild(sv('rect', { x: FELD.l, y: FELD.o, width: FELD.seite, height: FELD.seite, class: 'v14-feld__rahmen' }));
    for (t = 0; t <= 10; t += 5) {
      svg.appendChild(sv('text', { x: fx(t), y: FELD.o + FELD.seite + 17, class: 'v14-feld__skala', 'text-anchor': 'middle', text: String(t) }));
      svg.appendChild(sv('text', { x: FELD.l - 6, y: fy(t) + 4, class: 'v14-feld__skala', 'text-anchor': 'end', text: String(t) }));
    }
    svg.appendChild(sv('text', { x: FELD.l + FELD.seite / 2, y: H - 3, class: 'v14-feld__achse', 'text-anchor': 'middle', text: 'Tempo' }));
    svg.appendChild(sv('text', { x: 11, y: FELD.o + FELD.seite / 2, class: 'v14-feld__achse', 'text-anchor': 'middle', transform: 'rotate(-90 11 ' + (FELD.o + FELD.seite / 2) + ')', text: 'Lautstärke' }));
    var schichtB = sv('g', { class: 'v14-feld__beispiele' }), schichtT = sv('g', { class: 'v14-feld__tests' });
    svg.appendChild(schichtB); svg.appendChild(schichtT);
    var marken = [];
    TESTLIEDER.forEach(function (tl) {
      var x = fx(tl.tempo), y = fy(tl.laut);
      var raute = sv('polygon', { points: [x, y - 7, x + 7, y, x, y + 7, x - 7, y].join(','), class: 'v14-test' });
      var o = NAMEN_ORT[tl.name] || [8, -7, 'start'];
      var buchstabe = sv('text', { x: x + o[0], y: y + o[1], 'text-anchor': o[2], class: 'v14-test__name', text: tl.name });
      schichtT.appendChild(raute); schichtT.appendChild(buchstabe);
      marken.push({ raute: raute, name: buchstabe });
    });
    /* Tabelle */
    var koerper = el('tbody');
    var zeilenEl = TESTLIEDER.map(function (tl) {
      var vorschlag = el('td', { class: 'v14-vorschlag' });
      koerper.appendChild(el('tr', null, [
        el('th', { scope: 'row', text: tl.name }), el('td', { text: komma(tl.tempo) }), el('td', { text: komma(tl.laut) }),
        el('td', { text: tl.richtig }), vorschlag
      ]));
      return vorschlag;
    });
    var tabelle = el('div', { class: 'b-tafel v14-tafel' }, [el('table', { class: 'v14-tabelle' }, [
      el('caption', { class: 'k-sr', text: 'Die acht Testlieder' }),
      el('thead', null, [el('tr', null, [
        el('th', { scope: 'col', text: 'Testlied' }), el('th', { scope: 'col', text: 'Tempo' }), el('th', { scope: 'col', text: 'Lautstärke' }),
        el('th', { scope: 'col', text: 'richtig' }), el('th', { scope: 'col', text: 'Vorschlag des Verfahrens' })
      ])]), koerper
    ])]);
    function zeichneBeispiele() {
      schichtB.textContent = '';
      if (gewaehlt < 0) return;
      DATENSAETZE[gewaehlt].beispiele.forEach(function (b) {
        var x = fx(b.tempo), y = fy(b.laut);
        schichtB.appendChild(b.klasse === LERNEN
          ? sv('circle', { cx: x, cy: y, r: 5, class: 'v14-bsp v14-bsp--lernen' })
          : sv('rect', { x: x - 5, y: y - 5, width: 10, height: 10, class: 'v14-bsp v14-bsp--sport' }));
      });
    }
    function zeigeErgebnis() {
      zeilenEl.forEach(function (td, k) {
        if (!geprueft) { td.textContent = ''; td.className = 'v14-vorschlag'; marken[k].raute.setAttribute('class', 'v14-test'); marken[k].name.textContent = TESTLIEDER[k].name; return; }
        var z = erg.zeilen[k];
        td.textContent = z.vorschlag + (z.ok ? ' ✓ richtig' : ' ✗ falsch');
        td.className = 'v14-vorschlag ' + (z.ok ? 'is-ok' : 'is-falsch');
        marken[k].raute.setAttribute('class', 'v14-test ' + (z.ok ? 'is-ok' : 'is-falsch'));
        marken[k].name.textContent = TESTLIEDER[k].name + (z.ok ? ' ✓' : ' ✗');
      });
      trefferEl.hidden = !geprueft;
      trefferEl.textContent = geprueft ? satzTreffer(erg.n, erg.gesamt) : '';
    }
    function waehle(k) {
      gewaehlt = k; geprueft = false; erg = null;
      zeichneBeispiele(); zeigeErgebnis();
      fuelle(sag, [satzGewaehlt(DATENSAETZE[k]), trefferEl]);
    }
    pruef.addEventListener('click', function () {
      if (gewaehlt < 0) { fuelle(sag, [MELDUNG_DATENSATZ, trefferEl]); return; }
      var d = DATENSAETZE[gewaehlt];
      erg = treffer(d.beispiele, TESTLIEDER); geprueft = true;
      zeigeErgebnis();
      /* der Satz aus satzDaten, die Trefferzahl darin hervorgehoben */
      var vorn = d.name + '. ';
      fuelle(sag, [vorn, trefferEl, satzDaten(d, erg).slice(vorn.length + satzTreffer(erg.n, erg.gesamt).length)]);
    });
    zeigeErgebnis();
    fuelle(sag, [DATEN_START, trefferEl]);
    haenge(host, [
      el('div', { class: 'b-reihe' }, [gruppe]),
      el('div', { class: 'b-zwei v14-daten' }, [svg, tabelle]),
      el('p', { class: 'b-klein v14-legende', text: 'Kreis: Beispiel der Klasse Lernen. Quadrat: Beispiel der Klasse Sport. Raute mit Buchstaben: Testlied. Ausgedachte Daten, ein Nachbar, nur zwei Merkmale.' }),
      fuss(sag, [pruef])
    ]);
  }

  /* ── zaehlliste ───────────────────────────────────────────── */
  function initZaehlliste(host) {
    var z = neueZaehlliste();
    host.textContent = '';
    var wuerfeEl = el('p', { class: 'b-name v14-wuerfe' });
    var zellen = [], felder = el('div', { class: 'b-streifen v14-zellen', role: 'group', 'aria-label': 'Die Liste haeufigkeit mit sechs Plätzen' });
    var k;
    for (k = 0; k < PLAETZE; k++) {
      var inhalt = el('span', { class: 'v14-zelle__inhalt', text: '0' });
      var zelle = el('div', { class: 'b-kasten v14-zelle' }, [el('small', { class: 'v14-zelle__index', text: String(k) }), inhalt]);
      zellen.push({ zelle: zelle, inhalt: inhalt }); felder.appendChild(zelle);
    }
    function codeZeile() { return el('div', { class: 'b-zeile v14-code', hidden: '' }); }
    var zeile1 = codeZeile(), zeile2 = codeZeile(), zeile3 = codeZeile();
    var platzhalter = el('div', { class: 'b-zeile v14-platzhalter', text: 'Hier erscheint die Zeile.' });
    var sag = sagEl();
    var knoepfe = [];
    function zeige() {
      var l = z.letzter;
      zellen.forEach(function (c, i) {
        var aktiv = !!l && l.platz === i;
        c.inhalt.textContent = String(z.liste[i]);
        c.zelle.classList.toggle('is-aktiv', aktiv);
        c.zelle.classList.toggle('is-jetzt', aktiv);
      });
      wuerfeEl.textContent = 'Würfe: ' + (z.wuerfe.length ? z.wuerfe.join(', ') : '–');
      zeile1.hidden = zeile2.hidden = zeile3.hidden = !l;
      platzhalter.hidden = !!l;
      if (l) { zeile1.textContent = ZEILE_ALLGEMEIN; zeile2.textContent = zeileEingesetzt(l); zeile3.textContent = zeileGerechnet(l); }
      var voll = z.wuerfe.length >= MAX_WUERFE;
      knoepfe.forEach(function (bt) { sperre(bt, voll); });
      sperre(neu, !z.wuerfe.length);
      sag.textContent = satzZaehl(z);
    }
    for (k = 1; k <= PLAETZE; k++) {
      (function (w) {
        var bt = aktion(String(w));
        bt.classList.add('v14-wurf');
        bt.setAttribute('aria-label', 'Wurf ' + w + ' eingeben');
        bt.addEventListener('click', function () {
          var r = wirf(z, w);
          if (!r.geaendert) { sag.textContent = MELDUNG_VOLL; return; }
          z = r.zustand; zeige();
        });
        knoepfe.push(bt);
      })(k);
    }
    var neu = aktion('Von vorn');
    neu.addEventListener('click', function () { if (neu.getAttribute('aria-disabled') === 'true') return; z = neueZaehlliste(); zeige(); });
    zeige();
    haenge(host, [
      el('div', { class: 'b-reihe' }, [el('span', { class: 'b-name', text: 'Wurf eingeben' }), el('div', { class: 'v14-wurfreihe', role: 'group', 'aria-label': 'Wurf eingeben' }, knoepfe)]),
      wuerfeEl,
      el('div', { class: 'v14-liste' }, [el('span', { class: 'b-mono b-name', text: 'haeufigkeit' }), felder]),
      el('div', { class: 'b-code v14-codeblock' }, [el('div', { class: 'b-code__zeilen' }, [zeile1, zeile2, zeile3, platzhalter])]),
      fuss(sag, [neu])
    ]);
  }

  /* ── listefunktion ────────────────────────────────────────── */
  function initListefunktion(host) {
    var wahl = 'zahl', timer = null, schritt = -1, laeuft = false;
    host.textContent = '';
    var sag = sagEl();
    var gruppe = umschalter('Welche Funktion?', VARIANTEN.map(function (v) { return { wert: v.id, text: v.name }; }), wahl, wechsle);
    var aufruf = aktion('Aufrufen', true), neu = aktion('Von vorn');
    var hauptEl = el('div', { class: 'b-code__zeilen' }), funkEl = el('div', { class: 'b-code__zeilen' });
    var drausEl = el('p', { class: 'v14-name' }), drinEl = el('p', { class: 'v14-name' });
    var strich = el('div', { class: 'v14-strich', 'aria-hidden': 'true' });
    var ausgabe = el('pre', { class: 'b-aus v14-ausgabe is-leer' });
    var zeilenH = [], zeilenF = [];
    function baue() {
      var v = variante(wahl);
      function zeile(t) { return el('div', { class: 'b-zeile v14-zeile', text: t }); }
      zeilenH = v.haupt.map(zeile); zeilenF = v.funktion.map(zeile);
      fuelle(hauptEl, zeilenH); fuelle(funkEl, zeilenF);
    }
    function markiere(zeilen, j) {
      zeilen.forEach(function (p, i) {
        p.classList.toggle('is-jetzt', i === j);
        if (i === j) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current');
      });
    }
    function zeigeFrame(f) {
      var v = variante(wahl);
      markiere(zeilenH, f && f.ort === 'haupt' ? f.zeile : -1);
      markiere(zeilenF, f && f.ort === 'funktion' ? f.zeile : -1);
      drausEl.textContent = f && f.draussen !== null ? v.draussen + ' = ' + f.draussen : '';
      drinEl.textContent = f && f.drinnen !== null ? v.parameter + ' = ' + f.drinnen : '';
      strich.classList.toggle('is-an', !!f && f.drinnen !== null);
      var da = !!f && f.ausgabe !== null;
      ausgabe.classList.toggle('is-leer', !da);
      ausgabe.textContent = da ? 'Ausgabe: ' + f.ausgabe : 'Hier erscheint die Ausgabe.';
      sperre(neu, !f);
      sag.textContent = f ? f.satz : LAUF_START;
    }
    function stoppe() { if (timer) { clearTimeout(timer); timer = null; } laeuft = false; }
    function wechsle(neuId) {
      stoppe(); wahl = neuId; schritt = -1; baue(); zeigeFrame(null); sperre(aufruf, false);
    }
    function weiter(frames) {
      schritt++;
      zeigeFrame(frames[schritt]);
      if (schritt >= frames.length - 1) {
        laeuft = false; timer = null; sag.textContent = satzEnde(wahl); sperre(aufruf, true); return;
      }
      timer = setTimeout(function () { weiter(frames); }, 700);
    }
    aufruf.addEventListener('click', function () {
      if (aufruf.getAttribute('aria-disabled') === 'true' || laeuft) return;
      stoppe(); schritt = -1; laeuft = true; sperre(aufruf, true);
      var frames = lauf(wahl);
      if (reduziert()) schritt = frames.length - 2;
      weiter(frames);
    });
    neu.addEventListener('click', function () { if (neu.getAttribute('aria-disabled') === 'true') return; wechsle(wahl); });
    baue(); zeigeFrame(null); sperre(aufruf, false);
    haenge(host, [
      el('div', { class: 'b-reihe' }, [gruppe]),
      el('div', { class: 'v14-lf' }, [
        el('div', { class: 'b-spalte' }, [el('p', { class: 'b-titel', text: 'Hauptprogramm' }), el('div', { class: 'b-code' }, [hauptEl, ausgabe]), drausEl]),
        strich,
        el('div', { class: 'b-spalte' }, [el('p', { class: 'b-titel', text: 'Funktion' }), el('div', { class: 'b-code' }, [funkEl]), drinEl])
      ]),
      fuss(sag, [aufruf, neu])
    ]);
  }

  function init() {
    var map = { daten: initDaten, zaehlliste: initZaehlliste, listefunktion: initListefunktion };
    Object.keys(map).forEach(function (k) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-explorable="' + k + '"]'), function (host) {
        if (host._v14) return;
        host._v14 = true;
        map[k](host);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
