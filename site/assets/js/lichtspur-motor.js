/* =============================================================
   lichtspur-motor.js – gemeinsamer Rechenteil der Seiten „Lichtspur“ und „Wettbewerb“, ohne Oberfläche.
   Gerechnet wird nur in assets/py/lichtspur.py. Der erste Lauf lädt das Modul und meldet es im Worker als
   _kc_lichtspur an. Danach gehen alle Aufträge direkt dorthin (KursPy.rpcRaw): Ein Schritt beim Selbstfahren
   braucht so wenige Millisekunden statt einer Viertelsekunde.
   window.KursLichtspur = {ERSTE_HALLE, HAUS, STARTPROGRAMM, plaetze, fehlerText, lade, bereit, direkt, auftrag, abbrechen, test, turnier}
   ============================================================= */
(function (global) {
  'use strict';

  /* Damit eine Seite sofort etwas zeigt: Halle 4 und die Hausprogramme (Namen und Stil), wie lichtspur.py sie liefert */
  var ERSTE_HALLE = { nr: 4, bild: { kisten: [[3, 11], [16, 2], [12, 7], [7, 6], [4, 1], [15, 12], [2, 0], [17, 13], [12, 8], [7, 5], [9, 12], [10, 1], [1, 3], [18, 10]], wege: [[[2, 6]], [[17, 7]]], aus: [null, null], ende: null, schritte: 0 } };
  var HAUS = [['Geradeaus', 'fährt bis zur Wand, dann nach rechts'], ['Nachseher', 'schaut nach, ob rechts überhaupt frei ist'], ['Kreisel', 'bleibt dicht an der eigenen Spur und spart Platz'], ['Abschneider', 'fährt auf den Gegner zu und nimmt ihm den Weg'], ['Wandwender', 'biegt an der Wand dorthin ab, wo mehr Platz ist'], ['Weitblick', 'fährt bei jedem Schritt in die längste freie Richtung'], ['Zweitblick', 'schaut auch hinter die nächste Ecke']];
  var STARTPROGRAMM = 'def zug(vorn, links, rechts):\n    if vorn > 0:\n        return "vor"\n    else:\n        return "rechts"\n';
  var STUFEN = [5, 10, 10, 25, 50];   // Fahrten je Paar, zusammen 100
  var BLOCK = 10;                 // höchstens so viele Fahrten in einem Auftrag
  var BUDGET = 180000;

  /* Plätze: Wer weniger als drei Prozentpunkte hinter dem Ersten seines Platzes liegt, teilt sich den Platz */
  function plaetze(werte) {
    var liste = werte.slice().sort(function (a, b) { return b.p - a.p; }), platz = 1, kopf = liste.length ? liste[0].p : 0;
    return liste.map(function (w, i) {
      if (kopf - w.p >= 3) { platz = i + 1; kopf = w.p; }
      return Object.assign({}, w, { platz: platz });
    });
  }
  function fehlerText(f) { return (f.zeile ? 'Zeile ' + f.zeile + ': ' : '') + f.text; }

  /* ── Python: einmal laden, dann direkte Aufträge ── */
  var laedt = null, worker = null;
  function lade() {
    var Py = global.KursPy;
    if (laedt && (!worker || worker === Py.worker)) return laedt;
    worker = null;
    laedt = Py.run('', {
      harness: 'import __main__, lichtspur as _l\n__main__._kc_lichtspur = lambda text, *_: _l.auftrag(text)',
      files: [new URL('../assets/py/lichtspur.py', location.href).href], timeout: 60000, onOut: function () {}, onErr: function () {}
    }).then(function (r) {
      if (r.error || r.timedOut || r.abgebrochen) throw new Error(r.error || 'Zeitüberschreitung');
      worker = Py.worker;
    });
    laedt.catch(function () { laedt = null; });
    return laedt;
  }
  function direkt(w, ms) { return global.KursPy.rpcRaw({ type: 'rpc', fn: 'lichtspur', code: JSON.stringify(w) }, ms).then(JSON.parse); }
  /* -> Antwort von lichtspur.py oder {fehler}, immer ein Auftrag nach dem anderen. Erst ein leerer Auftrag: Lädt der Editor nebenher noch etwas in den Worker,
     zählt das Warten darauf nicht zur Rechenzeit des Programms. */
  var schlange = Promise.resolve();
  /* gilt(): Ist der Auftrag überholt, wenn er drankommt, wird er übersprungen. Wer ungeduldig fünfmal klickt, wartet sonst fünfmal. */
  function auftrag(w, ms, gilt) { return (schlange = schlange.then(function () { return gilt && !gilt() ? {} : versuche(w, ms || 20000, true, gilt); })); }
  /* Startet jemand anderes Python neu (etwa „Ausprobieren“ in der Bibliothek), läuft der Auftrag einmal von vorn */
  var laufend = null;
  function neuStarten() {
    var Py = global.KursPy;
    if (Py.handler) Py.handler({ type: 'done', id: Py.seq, error: 'Python neu gestartet' });   // wer nebenher auf einen Lauf wartet, wartet sonst Minuten und hält die nächsten auf
    Py.reset();
  }
  /* Rechnet der laufende Auftrag nach zwei Sekunden noch, wird Python neu gestartet: Der nächste soll nicht auf ein hängendes Programm warten */
  function abbrechen() {
    var l = laufend;
    if (l) setTimeout(function () { if (laufend === l) neuStarten(); }, Math.max(0, 2000 - (Date.now() - l.seit)));
  }
  function versuche(w, ms, nochmal, gilt) {
    var Py = global.KursPy, dort = null;
    function neustart() { return nochmal && dort && dort !== Py.worker; }
    return lade().then(function () { dort = Py.worker; return direkt({ art: 'liste' }, 240000); }).then(function () {
      if (gilt && !gilt()) return {};   // während des Ladens abgebrochen
      var l = laufend = { seit: Date.now() };
      function aus() { if (laufend === l) laufend = null; }
      return direkt(w, ms).then(function (r) { aus(); return r; }, function () {
        aus();
        if (neustart()) return gilt && !gilt() ? {} : versuche(w, ms, false, gilt);
        neuStarten();
        return { fehler: { zeile: null, text: 'Das Programm rechnet zu lange oder braucht zu viel Speicher.', python: '' }, haengt: true };
      });
    }, function () {
      if (neustart()) return gilt && !gilt() ? {} : versuche(w, ms, false, gilt);
      return { fehler: { zeile: null, text: 'Python lässt sich gerade nicht laden. Prüfe die Verbindung und versuch es noch einmal.', python: '' }, netz: true };
    });
  }

  /* Gegen alle Hausprogramme, immer in denselben Hallen. jeWert(i, punkte) nach jedem.
     -> {werte}, {fehler, netz?} oder {}, wenn der Test überholt ist */
  async function test(code, jeWert, gilt) {
    var werte = [], r = await auftrag({ art: 'pruefe', code: code }, 0, gilt);
    for (var i = 0; ; i++) {
      if (gilt && !gilt()) return {};
      if (r.fehler) return { fehler: r.fehler, netz: r.netz };
      if (i) { werte.push(r.punkte); jeWert(i - 1, r.punkte); }
      if (i === HAUS.length) return { werte: werte };
      r = await auftrag({ art: 'serie', a: { code: code }, b: { haus: HAUS[i][0] }, ab: 5000, anzahl: 100 }, 60000, gilt);
      if (r.abbruchgrund) r = { fehler: r.abbruchgrund };
    }
  }

  /* Jeder gegen jeden, in Stufen. Nur vollständige Stufen zählen. Jedes Paar hat eigene Hallen: Lägen alle in denselben,
     entschieden nach der ersten Stufe fünf Hallen über das ganze Turnier.
     o: {gilt, fortschritt(anteil, a, b, nr, von), ab?, budget?, auftrag?} -> {fahrten, feld:[{…eingabe, p, abbruch, raus}]}
     Gerechnet wird in Blöcken, damit ein hängendes Programm nur kurz aufhält. Danach fährt jedes der beiden allein gegen „Weitblick“ (schnell, und die Fahrten
     dauern lange): Wer dort hängt, scheidet aus. Sonst zählt das Paar halb und geht zulasten des deutlich langsameren, bei etwa gleichen zulasten beider.
     Wer so mit drei Gegnern hängt, die selbst noch dabei sind, scheidet auch aus. */
  async function turnier(feld, o) {
    var rufe = o.auftrag || auftrag, gilt = o.gilt || function () { return true; };
    var budget = o.budget || BUDGET, ab = o.ab == null ? Math.floor(Math.random() * 1e8) : o.ab;
    var T = feld.map(function (t) { return Object.assign({}, t, { abbruch: 0, raus: false, zeit: 0, gefahren: 0 }); }), paare = [];
    T.forEach(function (a, i) { T.slice(i + 1).forEach(function (b) { paare.push({ a: a, b: b, ab: ab + 1000 * paare.length, punkte: 0, halb: false }); }); });
    function weiter() { if (!gilt()) throw new Error('Abgebrochen.'); }
    function offen(p) { return !p.halb && !p.a.raus && !p.b.raus; }
    async function serie(a, b, von, n) {
      weiter();
      var r = await rufe({ art: 'serie', a: a, b: b, ab: von, anzahl: n, streng: true }, 5000 + 2000 * n, gilt);
      weiter();
      if (r.netz) throw new Error(r.fehler.text);
      return r;
    }
    async function haengt(p, von, n) {
      var dauer = [];
      for (var k of [p.a, p.b]) {
        var start = Date.now();
        if ((await serie({ code: k.code }, { haus: 'Weitblick' }, von, n)).fehler) k.raus = true;
        dauer.push(Date.now() - start);
      }
      if (p.a.raus || p.b.raus) return;
      p.halb = true;
      p.schuld = [p.a, p.b].filter(function (t, i) { return dauer[1 - i] <= 2 * dauer[i]; });
      /* Nur einer scheidet aus. Damit ist der andere entlastet: Seine Hänger mit Ausgeschiedenen zählen nicht mehr. */
      function last(t) { return paare.filter(function (q) { return q.schuld && q.schuld.indexOf(t) >= 0 && !q.a.raus && !q.b.raus; }).length; }
      var x = last(p.a), y = last(p.b);
      if (Math.max(x, y) >= 3) (x > y || (x === y && dauer[0] >= dauer[1]) ? p.a : p.b).raus = true;
    }
    /* Die Nummer statt des Namens: Am Beamer liest der Kurs mit */
    function zuLangsam() {
      /* je Fahrt: Die vorderen der Liste haben bis hierher mehr Paare gefahren als die hinteren */
      function je(t) { return t.raus || !t.gefahren ? 0 : t.zeit / t.gefahren; }
      var i = T.indexOf(T.slice().sort(function (x, y) { return je(y) - je(x); })[0]);
      return new Error('Die Programme rechnen zusammen zu lange. Am meisten Zeit braucht Nummer ' + (i + 1) + ' der Liste. Nimm es heraus und starte noch einmal.');
    }
    if (!o.auftrag) await lade().catch(function () { throw new Error('Python lässt sich gerade nicht laden.'); });
    var fahrten = 0, beginn = Date.now(), sauber = 0, gerechnet = 0;   // sauber: nur Serien ohne Hänger, sonst verfälscht einer die Schätzung
    for (var s = 0; s < STUFEN.length; s++) {
      var n = STUFEN[s], anzahl = paare.filter(offen).length, voll = true;
      if (!anzahl || (s && Date.now() - beginn + sauber / gerechnet * n * anzahl > budget)) break;
      paare.forEach(function (q) { q.neu = [0, 0, 0]; });
      for (var i = 0; i < paare.length && voll; i++) {
        var p = paare[i];
        for (var j = 0; j < n && offen(p); j += BLOCK) {
          weiter();
          /* Hänger und schwere Paare sieht die Schätzung nicht voraus. Die erste Stufe darf länger dauern: Ohne sie gibt es gar kein Ergebnis. */
          if (Date.now() - beginn > budget * (s ? 1.25 : 2)) { if (!s) throw zuLangsam(); voll = false; break; }
          var m = Math.min(BLOCK, n - j), start = Date.now();
          if (o.fortschritt) o.fortschritt((fahrten + n * i / paare.length) / 100, p.a, p.b, i + 1, paare.length);
          var r = await serie({ code: p.a.code }, { code: p.b.code }, p.ab + fahrten + j, m), dauer = Date.now() - start;
          [p.a, p.b].forEach(function (t) { t.zeit += dauer; t.gefahren += m; });
          if (r.fehler) { await haengt(p, p.ab + fahrten + j, m); break; }
          sauber += dauer; gerechnet += m;
          p.neu[0] += r.punkte; p.neu[1] += r.abbruch[0]; p.neu[2] += r.abbruch[1];
        }
      }
      if (!voll) break;
      paare.forEach(function (q) { q.punkte += q.neu[0]; q.a.abbruch += q.neu[1]; q.b.abbruch += q.neu[2]; });
      fahrten += n;
    }
    T.forEach(function (t) { t.p = 0; });
    paare.forEach(function (q) {
      /* Anteil für a: Wer ausgeschieden ist, verliert alles, auch schon Gefahrenes */
      var x = q.a.raus ? (q.b.raus ? 0.5 : 0) : q.b.raus ? 1 : q.halb ? 0.5 : q.punkte / fahrten;
      q.a.p += 100 * x / (T.length - 1); q.b.p += 100 * (1 - x) / (T.length - 1);
    });
    return { fahrten: fahrten, feld: T };
  }

  Object.assign(global.KursLichtspur = global.KursLichtspur || {}, {
    ERSTE_HALLE: ERSTE_HALLE, HAUS: HAUS, STARTPROGRAMM: STARTPROGRAMM, plaetze: plaetze, fehlerText: fehlerText,
    lade: lade, bereit: function () { return !!worker; }, direkt: direkt, auftrag: auftrag, abbrechen: abbrechen, test: test, turnier: turnier
  });
})(typeof window !== 'undefined' ? window : globalThis);
