/* =============================================================
   explorables-v13.js – interaktive Bausteine für Termin 13 (KI aus Beispielen, Listen durchgehen)
     data-explorable="nachbar"  „Nächster Nachbar“: zehn ausgedachte Lieder (Tempo, Lautstärke, Klasse Lernen oder Sport) im Feld von 0 bis 10,
                                zwei Regler oder ein Klick ins Feld setzen das neue Lied, Umschalter 1 oder 3 Nachbarn, Linien mit Abstand,
                                darunter der Vorschlag. Im Ausgangszustand ist kein neues Lied gesetzt, es gibt keinen Vorschlag.
     data-explorable="merker"   „Der Merker“: eine Liste von Zahlen Element für Element durchgehen, der Merker kleinste und der Zähler
                                „neu gesetzt“. Im Ausgangszustand ist der Merker leer, der Zähler steht auf 0, ein Ergebnis fehlt.
     data-explorable="wort"     „Das nächste Wort“: Mini-Sprachmodell, das nur aufs letzte Wort schaut. Trainingstext mit sechs Sätzen immer
                                sichtbar, Startwort wählen, Wort für Wort oder ganzen Satz ziehen, Balken mit Anzahl und Prozent, Zähler
                                „Sätze: n, davon falsch: m“. Im Ausgangszustand ist kein Startwort gewählt.
   Eigenständig wie alle explorables-vNN.js: keine Bibliothek, Texte per textContent.
   Der Rechenkern steht oben und ist ohne Browser prüfbar (module.exports, app/skripte/tests/explorables-v13.test.mjs).
   Alle Daten sind ausgedacht. Echte Systeme nutzen sehr viele Beispiele, viele Merkmale und viel mehr Text.
   Meldungstexte ohne Gedankenstrich. Zustand steht immer auch als Wort, Form oder Linienstärke da, nie nur als Farbe.
   ============================================================= */
(function () {
  'use strict';

  var MINUS = '−';
  function komma(x, stellen) { return x.toFixed(stellen).replace('.', ','); }

  /* ── Rechenkern: nächster Nachbar ─────────────────────────── */
  /* Zehn ausgedachte Lieder, Beispiel 10 ist falsch einsortiert (langsam, aber bei Sport gelandet) */
  var BEISPIELE = [
    { nr: 1, tempo: 3.2, laut: 3.6, klasse: 'Lernen' },
    { nr: 2, tempo: 4.7, laut: 1.9, klasse: 'Lernen' },
    { nr: 3, tempo: 2.0, laut: 1.8, klasse: 'Lernen' },
    { nr: 4, tempo: 1.4, laut: 3.7, klasse: 'Lernen' },
    { nr: 5, tempo: 1.1, laut: 1.3, klasse: 'Lernen' },
    { nr: 6, tempo: 8.5, laut: 6.4, klasse: 'Sport' },
    { nr: 7, tempo: 7.0, laut: 8.4, klasse: 'Sport' },
    { nr: 8, tempo: 5.9, laut: 9.4, klasse: 'Sport' },
    { nr: 9, tempo: 6.9, laut: 6.9, klasse: 'Sport' },
    { nr: 10, tempo: 2.6, laut: 5.9, klasse: 'Sport' }
  ];
  var KLASSEN = ['Lernen', 'Sport'];
  var MAX_WERT = 10;
  var HINWEIS_NACHBAR = 'Ausgedachte Lieder. Echte Systeme haben sehr viele Beispiele und viele Merkmale statt zwei.';
  var NACHBAR_START = 'Noch kein neues Lied gesetzt. Stell Tempo und Lautstärke ein oder klick ins Feld.';
  function abstand(b, punkt) { return Math.hypot(b.tempo - punkt.tempo, b.laut - punkt.laut); }
  function ganzGrenze(x) {
    var n = Math.round(Number(x));
    if (!isFinite(n)) return 0;
    return Math.max(0, Math.min(MAX_WERT, n));
  }
  /* Die k nächsten Beispiele (bei gleichem Abstand gewinnt die kleinere Nummer) und die Mehrheit ihrer Klassen. k ist 1 oder 3, also nie Gleichstand. */
  function vorschlag(beispiele, punkt, k) {
    var sortiert = beispiele.map(function (b) { return { b: b, d: abstand(b, punkt) }; });
    sortiert.sort(function (a, c) { return a.d - c.d || a.b.nr - c.b.nr; });
    var nachbarn = sortiert.slice(0, k).map(function (x) { return { nr: x.b.nr, klasse: x.b.klasse, abstand: x.d, tempo: x.b.tempo, laut: x.b.laut }; });
    var stimmen = {};
    nachbarn.forEach(function (n) { stimmen[n.klasse] = (stimmen[n.klasse] || 0) + 1; });
    var klasse = KLASSEN[0];
    KLASSEN.forEach(function (c) { if ((stimmen[c] || 0) > (stimmen[klasse] || 0)) klasse = c; });
    return { klasse: klasse, nachbarn: nachbarn, stimmen: stimmen };
  }
  function abstandText(x) { return komma(x, 2); }
  function satzVorschlag(v) { return 'Vorschlag: ' + v.klasse; }
  function satzNachbarn(v, k) {
    var teile = v.nachbarn.map(function (n) { return 'Beispiel ' + n.nr + ' (' + n.klasse + '), Abstand ' + abstandText(n.abstand); });
    return (k === 1 ? 'Der nächste Nachbar ist ' : 'Die drei nächsten Nachbarn sind ') + teile.join('; ') + '.';
  }

  /* ── Rechenkern: der Merker ───────────────────────────────── */
  var LISTEN = [
    { schluessel: 'gemischt', name: 'gemischt', werte: [5, 3, 8, 1, 9, 2] },
    { schluessel: 'aufsteigend', name: 'aufsteigend', werte: [1, 2, 3, 5, 8, 9] },
    { schluessel: 'absteigend', name: 'absteigend', werte: [9, 8, 5, 3, 2, 1] },
    { schluessel: 'doppelt', name: 'mit Doppeltem', werte: [5, 3, 8, 3, 9, 1] }
  ];
  var MERKER_START = 'Noch nicht gestartet. Der Merker ist leer.';
  function listeVon(schluessel) {
    for (var i = 0; i < LISTEN.length; i++) if (LISTEN[i].schluessel === schluessel) return LISTEN[i];
    return LISTEN[0];
  }
  /* Zustand vor dem ersten Schritt: noch kein Element angesehen, Merker leer */
  function merkerNeu(werte) { return { werte: werte.slice(), index: -1, merker: null, zaehler: 0, neu: false, fertig: false }; }
  /* Ein Schritt: Das erste Element wird der Merker (zählt nicht), danach nur bei einem kleineren Wert (<, nicht <=) */
  function merkerSchritt(s) {
    if (s.fertig) return s;
    var i = s.index + 1, w = s.werte[i], merker = s.merker, zaehler = s.zaehler, neu = false;
    if (i === 0) merker = w;
    else if (w < merker) { merker = w; zaehler += 1; neu = true; }
    return { werte: s.werte, index: i, merker: merker, zaehler: zaehler, neu: neu, fertig: i === s.werte.length - 1 };
  }
  function merkerLauf(werte) {
    var s = merkerNeu(werte);
    while (!s.fertig) s = merkerSchritt(s);
    return s;
  }
  function malWort(n) { return n === 1 ? '1-mal' : n + '-mal'; }
  function satzZaehler(n) { return 'Der Merker wurde ' + malWort(n) + ' neu gesetzt'; }
  function satzMerker(s) {
    if (s.index < 0) return MERKER_START;
    var w = s.werte[s.index], t;
    if (s.index === 0) t = 'Das erste Element ' + w + ' wird der Merker.';
    else if (s.neu) t = w + ' ist kleiner als der Merker. Der Merker ist jetzt ' + s.merker + '.';
    else t = w + ' ist nicht kleiner als der Merker ' + s.merker + '. Der Merker bleibt.';
    if (s.fertig) t += ' Die Liste ist zu Ende. Die kleinste Zahl ist ' + s.merker + '. ' + satzZaehler(s.zaehler) + '.';
    return t;
  }

  /* ── Rechenkern: das nächste Wort ─────────────────────────── */
  var TEXT = [
    'Paris ist die Hauptstadt von Frankreich .',
    'Berlin ist die Hauptstadt von Deutschland .',
    'Rom ist die Hauptstadt von Italien .',
    'Paris ist eine große Stadt .',
    'Berlin ist eine große Stadt .',
    'Rom ist eine große Stadt .'
  ];
  var STARTWORTE = ['Paris', 'Berlin', 'Rom'];
  var PAARE = { Paris: 'Frankreich', Berlin: 'Deutschland', Rom: 'Italien' };
  var ENDE = '.';
  var HINWEIS_WORT = 'Ausgedachter Text. Echte Sprachmodelle lesen sehr viel mehr Text und schauen auf viele Wörter davor. Das Urteil stimmt oder stimmt nicht kommt vom Baustein, nicht vom Modell.';
  var WORT_START = 'Noch kein Startwort gewählt.';
  function woerter(satz) { return satz.split(' '); }
  /* modell: je Wort die Folgewörter mit Anzahl, in der Reihenfolge ihres ersten Auftretens */
  function zaehleModell(saetze) {
    var m = {};
    saetze.forEach(function (satz) {
      var w = woerter(satz), i, a, b, liste, j, gefunden;
      for (i = 0; i < w.length - 1; i++) {
        a = w[i]; b = w[i + 1];
        if (!Object.prototype.hasOwnProperty.call(m, a)) m[a] = [];
        liste = m[a]; gefunden = false;
        for (j = 0; j < liste.length; j++) if (liste[j].wort === b) { liste[j].anzahl += 1; gefunden = true; }
        if (!gefunden) liste.push({ wort: b, anzahl: 1 });
      }
    });
    return m;
  }
  /* Wahrscheinlichkeit gleich Anzahl durch Summe */
  function folgen(modell, wort) {
    var liste = Object.prototype.hasOwnProperty.call(modell, wort) ? modell[wort] : [];
    var summe = liste.reduce(function (s, x) { return s + x.anzahl; }, 0);
    return liste.map(function (x) { return { wort: x.wort, anzahl: x.anzahl, summe: summe, anteil: x.anzahl / summe, prozent: Math.round(100 * x.anzahl / summe) }; });
  }
  /* Zieht das nächste Wort mit einer Zufallszahl r aus [0, 1): die Anteile liegen hintereinander auf dem Strahl */
  function ziehe(modell, wort, r) {
    var f = folgen(modell, wort), grenze = 0, i;
    if (!f.length) return null;
    for (i = 0; i < f.length; i++) {
      grenze += f[i].anteil;
      if (r < grenze - 1e-12) return f[i].wort;
    }
    return f[f.length - 1].wort;
  }
  /* Ganzer Satz ab dem Startwort; zufall liefert Zahlen aus [0, 1) */
  function ziehSatz(modell, start, zufall) {
    var satz = [start], w = start, n = 0;
    while (w !== ENDE && n < 50) { w = ziehe(modell, w, zufall()); satz.push(w); n += 1; }
    return satz;
  }
  function satzText(woerterListe) { return woerterListe.join(' '); }
  /* Stimmt ein Hauptstadt-Satz? Andere Sätze (eine große Stadt) werden nicht bewertet: null */
  function bewerte(woerterListe) {
    if (woerterListe[1] !== 'ist' || woerterListe[2] !== 'die' || woerterListe[3] !== 'Hauptstadt' || woerterListe[4] !== 'von') return null;
    return PAARE[woerterListe[0]] === woerterListe[5];
  }
  function wortNeu() { return { start: null, satz: [], fertig: false, gezogen: [], anzahl: 0, falsch: 0 }; }
  function wortWaehle(s, start) {
    return { start: start, satz: [start], fertig: false, gezogen: s.gezogen, anzahl: s.anzahl, falsch: s.falsch };
  }
  /* Ein Wort ziehen. Ist der letzte Satz fertig, beginnt ein neuer beim Startwort. */
  function wortSchritt(modell, s, zufall) {
    if (s.start === null) return s;
    var satz = s.fertig ? [s.start] : s.satz.slice();
    var w = ziehe(modell, satz[satz.length - 1], zufall());
    satz.push(w);
    var fertig = w === ENDE, gezogen = s.gezogen, anzahl = s.anzahl, falsch = s.falsch, b;
    if (fertig) {
      b = bewerte(satz);
      gezogen = gezogen.concat([{ text: satzText(satz), urteil: b }]);
      anzahl += 1; if (b === false) falsch += 1;
    }
    return { start: s.start, satz: satz, fertig: fertig, gezogen: gezogen, anzahl: anzahl, falsch: falsch };
  }
  /* Ganzen Satz ziehen: einen angefangenen Satz zu Ende, sonst einen neuen */
  function wortSatz(modell, s, zufall) {
    if (s.start === null) return s;
    var t = s.fertig ? wortSchritt(modell, { start: s.start, satz: [s.start], fertig: false, gezogen: s.gezogen, anzahl: s.anzahl, falsch: s.falsch }, zufall) : wortSchritt(modell, s, zufall);
    var n = 0;
    while (!t.fertig && n < 50) { t = wortSchritt(modell, t, zufall); n += 1; }
    return t;
  }
  function satzZahl(s) { return 'Sätze: ' + s.anzahl + ', davon falsch: ' + s.falsch; }
  function urteilWort(b) { return b === true ? 'stimmt' : (b === false ? 'stimmt nicht' : ''); }
  function satzWort(s) {
    if (s.start === null) return WORT_START;
    var t = 'Der Satz lautet: ' + satzText(s.satz) + '.';
    if (s.fertig) { var b = bewerte(s.satz); t = 'Der Satz ist zu Ende: ' + satzText(s.satz) + (b === null ? '' : ' (' + urteilWort(b) + ')') + '. ' + satzZahl(s) + '.'; }
    return t;
  }
  function balkenFrage(wort) { return 'Wie geht es nach ' + wort + ' weiter?'; }
  function balkenText(f) { return f.wort + ': ' + f.anzahl + ' von ' + f.summe + ' (' + f.prozent + ' %)'; }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      MINUS: MINUS, komma: komma,
      BEISPIELE: BEISPIELE, KLASSEN: KLASSEN, MAX_WERT: MAX_WERT, HINWEIS_NACHBAR: HINWEIS_NACHBAR, NACHBAR_START: NACHBAR_START,
      abstand: abstand, ganzGrenze: ganzGrenze, vorschlag: vorschlag, abstandText: abstandText, satzVorschlag: satzVorschlag, satzNachbarn: satzNachbarn,
      LISTEN: LISTEN, MERKER_START: MERKER_START, listeVon: listeVon, merkerNeu: merkerNeu, merkerSchritt: merkerSchritt, merkerLauf: merkerLauf,
      malWort: malWort, satzZaehler: satzZaehler, satzMerker: satzMerker,
      TEXT: TEXT, STARTWORTE: STARTWORTE, PAARE: PAARE, ENDE: ENDE, HINWEIS_WORT: HINWEIS_WORT, WORT_START: WORT_START,
      zaehleModell: zaehleModell, folgen: folgen, ziehe: ziehe, ziehSatz: ziehSatz, satzText: satzText, bewerte: bewerte,
      wortNeu: wortNeu, wortWaehle: wortWaehle, wortSchritt: wortSchritt, wortSatz: wortSatz, satzZahl: satzZahl, urteilWort: urteilWort,
      satzWort: satzWort, balkenFrage: balkenFrage, balkenText: balkenText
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
  function sv(tag, attrs, text) {
    var n = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function aktion(text, haupt) { return el('button', { type: 'button', class: 'b-knopf' + (haupt ? ' b-knopf--haupt' : ''), text: text }); }
  function sperre(b, aus) { b.setAttribute('aria-disabled', aus ? 'true' : 'false'); }
  /* Kartenfuß: links die Rückmeldung (zugleich die Ansage für Vorleseprogramme), rechts die Knöpfe */
  function fuss(sag, knoepfe) { return el('div', { class: 'k-karte__fuss k-karte__fuss--hoch' }, [sag, knoepfe.length ? el('div', { class: 'k-karte__knoepfe' }, knoepfe) : null]); }
  function sagEl(klasse) { return el('p', { class: 'k-karte__sag' + (klasse ? ' ' + klasse : ''), role: 'status', 'aria-live': 'polite' }); }
  function fuelle(n, kinder) { n.textContent = ''; kinder.forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); }
  function haenge(host, kinder) { kinder.forEach(function (c) { host.appendChild(c); }); }
  function prozent(x) { return (Math.round(x * 1000) / 10) + '%'; }

  /* ── nachbar ──────────────────────────────────────────────── */
  var FELD = 380, RAND = 36;
  function px(x) { return RAND + (x / MAX_WERT) * (FELD - 2 * RAND); }
  function py(y) { return FELD - RAND - (y / MAX_WERT) * (FELD - 2 * RAND); }
  function marke(b) {
    /* Kreis für Lernen, Quadrat für Sport */
    var r = 7, x = px(b.tempo), y = py(b.laut);
    return b.klasse === 'Lernen'
      ? sv('circle', { cx: x, cy: y, r: r, class: 'v13-m v13-m--lernen' })
      : sv('rect', { x: x - r, y: y - r, width: 2 * r, height: 2 * r, class: 'v13-m v13-m--sport' });
  }
  function initNachbar(host) {
    var id = 'v13-nachbar-' + (++nr);
    var punkt = null, k = 1;
    host.textContent = '';
    function regler(was, name) {
      var feld = el('input', { type: 'range', id: id + '-' + was, class: 'b-regler v13-regler', min: '0', max: String(MAX_WERT), step: '1', value: '5' });
      var wert = el('output', { class: 'b-mono v13-wert', 'for': id + '-' + was, 'aria-live': 'off', text: '–' });
      return { feld: feld, wert: wert, zeile: el('div', { class: 'v13-reglerzeile' }, [el('label', { 'class': 'b-name', 'for': id + '-' + was, text: name + ' (0 bis ' + MAX_WERT + ')' }), wert, feld]) };
    }
    var tempo = regler('tempo', 'Tempo'), laut = regler('laut', 'Lautstärke');
    var knopf1 = el('button', { type: 'button', class: 'v13-wahl', 'aria-pressed': 'true', text: '1 Nachbar' });
    var knopf3 = el('button', { type: 'button', class: 'v13-wahl', 'aria-pressed': 'false', text: '3 Nachbarn' });
    var svg = sv('svg', { viewBox: '0 0 ' + FELD + ' ' + FELD, class: 'v13-feld', role: 'img', 'aria-label': 'Feld mit zehn Beispielliedern. Klick setzt ein neues Lied.' });
    var ebeneLinien = sv('g', {}), ebeneBeispiele = sv('g', {}), ebeneNeu = sv('g', {});
    var i;
    for (i = 0; i <= MAX_WERT; i += 2) {
      svg.appendChild(sv('line', { x1: px(i), y1: py(0), x2: px(i), y2: py(MAX_WERT), class: 'v13-gitter' }));
      svg.appendChild(sv('line', { x1: px(0), y1: py(i), x2: px(MAX_WERT), y2: py(i), class: 'v13-gitter' }));
      svg.appendChild(sv('text', { x: px(i), y: FELD - RAND + 17, class: 'v13-achse', 'text-anchor': 'middle' }, String(i)));
      svg.appendChild(sv('text', { x: RAND - 6, y: py(i) + 4, class: 'v13-achse', 'text-anchor': 'end' }, String(i)));
    }
    svg.appendChild(sv('rect', { x: px(0), y: py(MAX_WERT), width: px(MAX_WERT) - px(0), height: py(0) - py(MAX_WERT), class: 'v13-rahmen' }));
    svg.appendChild(sv('text', { x: FELD / 2, y: FELD - 3, class: 'v13-achse v13-achse--name', 'text-anchor': 'middle' }, 'Tempo'));
    svg.appendChild(sv('text', { x: 11, y: FELD / 2, class: 'v13-achse v13-achse--name', 'text-anchor': 'middle', transform: 'rotate(-90 11 ' + (FELD / 2) + ')' }, 'Lautstärke'));
    svg.appendChild(ebeneLinien); svg.appendChild(ebeneBeispiele); svg.appendChild(ebeneNeu);
    var schriften = BEISPIELE.map(function (b) {
      var g = sv('g', {});
      g.appendChild(marke(b));
      /* Beispiel 5 liegt dicht unter 3: seine Schrift steht darunter */
      var x = px(b.tempo) + (b.nr === 5 ? -8 : 10), t = sv('text', { x: x, y: py(b.laut) + (b.nr === 5 ? 21 : -8), class: 'v13-beschr' }, b.nr + ' ' + b.klasse);
      g.appendChild(t);
      ebeneBeispiele.appendChild(g);
      return { b: b, text: t, x: x };
    });
    var koerper = el('tbody');
    var tafel = el('div', { class: 'b-tafel v13-nachbarn', role: 'region', 'aria-label': 'Die gewählten Nachbarn' }, [
      el('table', {}, [el('thead', {}, [el('tr', {}, ['Nachbar', 'Klasse', 'Abstand'].map(function (t) { return el('th', { scope: 'col', text: t }); }))]), koerper])
    ]);
    var ergebnis = el('strong', { class: 'v13-ergebnis', hidden: '' });
    var sag = sagEl();
    function zeige() {
      ebeneLinien.textContent = ''; ebeneNeu.textContent = ''; koerper.textContent = '';
      knopf1.setAttribute('aria-pressed', k === 1 ? 'true' : 'false'); knopf3.setAttribute('aria-pressed', k === 3 ? 'true' : 'false');
      var v = punkt ? vorschlag(BEISPIELE, punkt, k) : null, nachbarn = v ? v.nachbarn : [];
      /* immer drei Zeilen, damit die Tabelle ihre Höhe behält */
      [0, 1, 2].forEach(function (j) {
        var n = nachbarn[j];
        koerper.appendChild(el('tr', {}, [
          el('th', { scope: 'row', text: n ? 'Beispiel ' + n.nr : '\u00a0' }), el('td', { text: n ? n.klasse : '' }), el('td', { text: n ? abstandText(n.abstand) : '' })
        ]));
      });
      ergebnis.hidden = !v; ergebnis.textContent = v ? satzVorschlag(v) : '';
      tempo.wert.textContent = punkt ? String(punkt.tempo) : '–'; laut.wert.textContent = punkt ? String(punkt.laut) : '–';
      /* Liegt das neue Lied dicht rechts neben einem Beispiel, weicht dessen Schrift nach links aus */
      schriften.forEach(function (s) {
        var links = !!punkt && punkt.tempo >= s.b.tempo && punkt.tempo - s.b.tempo < 1.6 && Math.abs(punkt.laut - s.b.laut) < 1.2;
        s.text.setAttribute('x', links ? px(s.b.tempo) - 9 : s.x);
        s.text.style.textAnchor = links ? 'end' : '';
      });
      if (!v) { fuelle(sag, [NACHBAR_START, ergebnis]); return; }
      nachbarn.forEach(function (n) {
        var x1 = px(punkt.tempo), y1 = py(punkt.laut), x2 = px(n.tempo), y2 = py(n.laut);
        ebeneLinien.appendChild(sv('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: 'v13-linie' }));
        ebeneLinien.appendChild(sv('text', { x: (x1 + x2) / 2 + 6, y: (y1 + y2) / 2 - 6, class: 'v13-abst' }, abstandText(n.abstand)));
      });
      var cx = px(punkt.tempo), cy = py(punkt.laut), r = 10;
      ebeneNeu.appendChild(sv('polygon', { points: [cx + ',' + (cy - r), (cx + r) + ',' + cy, cx + ',' + (cy + r), (cx - r) + ',' + cy].join(' '), class: 'v13-m v13-m--neu' }));
      fuelle(sag, ['Neues Lied: Tempo ' + punkt.tempo + ', Lautstärke ' + punkt.laut + '. ', ergebnis]);
    }
    function setze(t, l) {
      punkt = { tempo: ganzGrenze(t), laut: ganzGrenze(l) };
      tempo.feld.value = String(punkt.tempo); laut.feld.value = String(punkt.laut);
      zeige();
    }
    tempo.feld.addEventListener('input', function () { setze(tempo.feld.value, laut.feld.value); });
    laut.feld.addEventListener('input', function () { setze(tempo.feld.value, laut.feld.value); });
    svg.addEventListener('click', function (e) {
      var r = svg.getBoundingClientRect();
      if (!r.width) return;
      var fx = (e.clientX - r.left) / r.width * FELD, fy = (e.clientY - r.top) / r.height * FELD;
      setze((fx - RAND) / (FELD - 2 * RAND) * MAX_WERT, (FELD - RAND - fy) / (FELD - 2 * RAND) * MAX_WERT);
    });
    knopf1.addEventListener('click', function () { k = 1; zeige(); });
    knopf3.addEventListener('click', function () { k = 3; zeige(); });
    zeige();
    haenge(host, [
      el('div', { class: 'b-zwei v13-nachbar' }, [
        el('div', { class: 'b-spalte' }, [svg, el('p', { class: 'b-klein', text: 'Kreis: Lernen. Quadrat: Sport. Raute: das neue Lied.' })]),
        el('div', { class: 'b-spalte' }, [
          el('div', { class: 'b-seg', role: 'group', 'aria-label': 'Wie viele Nachbarn zählen' }, [knopf1, knopf3]),
          tempo.zeile, laut.zeile, tafel,
          el('p', { class: 'b-klein', text: HINWEIS_NACHBAR })
        ])
      ]),
      fuss(sag, [])
    ]);
  }

  /* ── merker ───────────────────────────────────────────────── */
  function initMerker(host) {
    var id = 'v13-merker-' + (++nr);
    var gewaehlt = LISTEN[0], s = merkerNeu(gewaehlt.werte);
    host.textContent = '';
    var auswahl = el('select', { id: id + '-liste', class: 'b-feld' });
    LISTEN.forEach(function (l) { auswahl.appendChild(el('option', { value: l.schluessel, text: l.name })); });
    var weiter = aktion('Nächstes Element', true), vonVorn = aktion('Von vorn');
    var kaesten = el('ol', { class: 'b-streifen v13-kaesten', 'aria-label': 'Die Liste' });
    var merkerName = el('small'), merkerWert = el('strong', { class: 'v13-merker__wert' });
    var merkerKasten = el('div', { class: 'b-wert v13-merker' }, [merkerName, merkerWert]);
    var zaehler = el('p', { class: 'b-klein v13-zaehler' });
    var ergebnis = el('strong', { class: 'v13-ergebnis', hidden: '' });
    var sag = sagEl('v13-jetzt');
    function zeige() {
      kaesten.textContent = '';
      s.werte.forEach(function (w, i) {
        var klassen = 'b-kasten v13-kasten' + (i === s.index ? ' is-jetzt' : '') + (i < s.index ? ' is-gesehen' : '');
        var li = el('li', { class: klassen }, [el('span', { class: 'v13-kasten__wert', text: String(w) }), el('small', { class: 'v13-kasten__nr', text: 'Index ' + i })]);
        if (i === s.index) li.setAttribute('aria-current', 'step');
        kaesten.appendChild(li);
      });
      merkerName.textContent = s.neu ? 'kleinste (neu)' : 'kleinste';
      merkerWert.textContent = s.merker === null ? 'leer' : String(s.merker);
      merkerKasten.classList.toggle('is-leer', s.merker === null);
      merkerKasten.classList.toggle('is-neu', !!s.neu);
      zaehler.textContent = satzZaehler(s.zaehler);
      ergebnis.hidden = !s.fertig;
      ergebnis.textContent = s.fertig ? 'Die kleinste Zahl ist ' + s.merker + '.' : '';
      /* am Ende: der letzte Schritt und das Ergebnis; der Zählerstand steht schon darüber */
      var schritt = satzMerker({ werte: s.werte, index: s.index, merker: s.merker, neu: s.neu, zaehler: s.zaehler, fertig: false });
      fuelle(sag, s.fertig ? [schritt + ' ', ergebnis] : [schritt, ergebnis]);
      sperre(weiter, s.fertig); sperre(vonVorn, s.index < 0);
    }
    weiter.addEventListener('click', function () { if (weiter.getAttribute('aria-disabled') === 'true') return; s = merkerSchritt(s); zeige(); });
    vonVorn.addEventListener('click', function () { if (vonVorn.getAttribute('aria-disabled') === 'true') return; s = merkerNeu(gewaehlt.werte); zeige(); });
    auswahl.addEventListener('change', function () { gewaehlt = listeVon(auswahl.value); s = merkerNeu(gewaehlt.werte); zeige(); });
    zeige();
    haenge(host, [
      el('div', { class: 'b-reihe' }, [el('div', { class: 'b-angabe' }, [el('label', { 'for': id + '-liste', text: 'Liste' }), auswahl]), zaehler]),
      el('div', { class: 'b-mitwert' }, [kaesten, merkerKasten]),
      fuss(sag, [weiter, vonVorn])
    ]);
  }

  /* ── wort ─────────────────────────────────────────────────── */
  function initWort(host) {
    var modell = zaehleModell(TEXT), s = wortNeu();
    host.textContent = '';
    var textListe = el('ul', { class: 'b-feldtext v13-trainingstext', 'aria-label': 'Der Trainingstext' });
    TEXT.forEach(function (t) { textListe.appendChild(el('li', { text: t })); });
    var startKnoepfe = STARTWORTE.map(function (w) {
      var b = el('button', { type: 'button', class: 'v13-wahl', 'aria-pressed': 'false', text: w });
      b.addEventListener('click', function () { s = wortWaehle(s, w); zeige(); });
      return b;
    });
    var ziehWort = aktion('Nächstes Wort ziehen', true), ziehGanz = aktion('Ganzen Satz ziehen'), vonVorn = aktion('Von vorn');
    var satzEl = el('strong', { class: 'v13-satz' });
    var balkenKopf = el('p', { class: 'b-titel' });
    var balken = el('ul', { class: 'v13-balken', 'aria-label': 'Wie es weitergeht' });
    var zaehler = el('p', { class: 'b-name v13-zaehler', hidden: '' });
    var gezogen = el('ol', { class: 'v13-gezogen', 'aria-label': 'Die letzten gezogenen Sätze', tabindex: '0' });
    var sag = sagEl();
    function zeige() {
      var letzte;
      STARTWORTE.forEach(function (w, i) { startKnoepfe[i].setAttribute('aria-pressed', s.start === w ? 'true' : 'false'); });
      satzEl.textContent = s.start === null ? WORT_START : satzText(s.satz);
      satzEl.classList.toggle('is-leer', s.start === null);
      balken.textContent = ''; gezogen.textContent = '';
      if (s.start === null || s.fertig) balkenKopf.textContent = 'Wie es weitergeht';
      else {
        letzte = s.satz[s.satz.length - 1];
        balkenKopf.textContent = balkenFrage(letzte);
        folgen(modell, letzte).forEach(function (x) {
          balken.appendChild(el('li', { class: 'v13-balken__zeile' }, [
            el('span', { class: 'v13-balken__wort', text: x.wort }),
            el('span', { class: 'v13-balken__spur', 'aria-hidden': 'true' }, [el('span', { class: 'v13-balken__fuell', style: 'width:' + prozent(x.anteil) })]),
            el('span', { class: 'v13-balken__zahl', text: x.anzahl + ' von ' + x.summe + ' (' + x.prozent + ' %)' })
          ]));
        });
      }
      zaehler.hidden = s.anzahl === 0;
      zaehler.textContent = s.anzahl ? satzZahl(s) : '';
      s.gezogen.slice(-6).reverse().forEach(function (g) {
        var u = urteilWort(g.urteil);
        gezogen.appendChild(el('li', { class: 'v13-gezogen__zeile' + (g.urteil === false ? ' is-falsch' : '') }, [
          el('span', { text: g.text }), u ? el('span', { class: 'v13-gezogen__urteil', text: u }) : null
        ]));
      });
      gezogen.scrollTop = 0;
      sperre(ziehWort, s.start === null); sperre(ziehGanz, s.start === null); sperre(vonVorn, s.start === null);
      if (s.start === null) fuelle(sag, [satzEl]);
      else if (!s.fertig) fuelle(sag, ['Der Satz lautet: ', satzEl, '.']);
      else {
        var u = bewerte(s.satz);
        fuelle(sag, ['Der Satz ist zu Ende: ', satzEl, u === null ? '' : ' (' + urteilWort(u) + ').']);
      }
    }
    ziehWort.addEventListener('click', function () { if (ziehWort.getAttribute('aria-disabled') === 'true') return; s = wortSchritt(modell, s, Math.random); zeige(); });
    ziehGanz.addEventListener('click', function () { if (ziehGanz.getAttribute('aria-disabled') === 'true') return; s = wortSatz(modell, s, Math.random); zeige(); });
    vonVorn.addEventListener('click', function () { if (vonVorn.getAttribute('aria-disabled') === 'true') return; s = wortNeu(); zeige(); });
    zeige();
    var f = fuss(sag, [ziehWort, ziehGanz, vonVorn]);
    f.className += ' v13-wortfuss';
    haenge(host, [
      el('div', { class: 'b-reihe v13-start' }, [
        el('span', { class: 'b-name', text: 'Startwort' }),
        el('div', { class: 'b-seg', role: 'group', 'aria-label': 'Startwort' }, startKnoepfe),
        zaehler
      ]),
      el('div', { class: 'b-zwei v13-wort' }, [
        el('div', { class: 'b-spalte' }, [el('p', { class: 'b-titel', text: 'Der Trainingstext (das hat der Rechner gelesen)' }), textListe]),
        el('div', { class: 'b-spalte' }, [balkenKopf, balken, el('p', { class: 'b-titel', text: 'Gezogene Sätze' }), gezogen])
      ]),
      el('p', { class: 'b-klein', text: HINWEIS_WORT }),
      f
    ]);
  }

  function init() {
    var map = { nachbar: initNachbar, merker: initMerker, wort: initWort };
    Object.keys(map).forEach(function (k) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-explorable="' + k + '"]'), function (host) {
        if (host._v13) return;
        host._v13 = true;
        map[k](host);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
