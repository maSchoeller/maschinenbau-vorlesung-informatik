/* =============================================================
   explorables-v11.js – interaktive Bausteine für Termin 11 (Auffrischer, Bestwert, erste Liste)
     data-explorable="bytewerk"  „Byte-Werkstatt“: zwei Bytes A und B als je acht Kippschalter (Stellenwerte 128 bis 1), Knöpfe UND, ODER, XOR
                                 und „B wie A“. Die Ergebniszeile zeigt „?“, bis eine Verknüpfung gewählt ist; dann Bits, dezimal und hexadezimal.
     data-explorable="bestwert"  „Bestwert merken“: das Hauptprogramm des Spiels mit Startwert 1000 oder 0, drei Runden mit einstellbaren
                                 Versuchen, Tabelle für anzahl und bestwert, Ausgabe je Runde. Feste Schrittliste, keine Python-Ausführung.
     data-explorable="fach"      „Liste mit Fächern“: punkte = [7, 3, 9, 4] als vier Fächer; Lesen, Ändern, len. Die Nummern der Fächer
                                 erscheinen erst nach dem ersten Lesen. Eine Nummer ab 4 gibt die Meldung von Python (IndexError).
   Eigenständig wie alle explorables-vNN.js: keine Bibliothek, Texte per textContent.
   Der Rechenkern steht oben und ist ohne Browser prüfbar (module.exports, app/skripte/tests/explorables-v11.test.mjs).
   Im Ausgangszustand steht keine Lösung: kein Ergebnis der Byte-Verknüpfung, kein Verlauf des Bestwerts, keine Nummern der Fächer, keine Länge.
   Meldungstexte ohne Gedankenstrich. Zustand steht immer auch als Wort, Zeichen oder Linienstärke da, nie nur als Farbe.
   ============================================================= */
(function () {
  'use strict';

  function ganz(text) {
    var t = String(text === undefined || text === null ? '' : text).trim();
    return /^\d+$/.test(t) ? Number(t) : null;
  }

  /* ── Rechenkern: Byte-Werkstatt ───────────────────────────── */
  var STELLEN = [128, 64, 32, 16, 8, 4, 2, 1];
  var VERKNUEPFUNGEN = ['UND', 'ODER', 'XOR'];
  var START_A = 92;  /* 0101 1100 */
  var START_B = 54;  /* 0011 0110 */
  function istByte(n) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= 0 && n <= 255; }
  function bit(n, stelle) { return (n & stelle) ? 1 : 0; }
  function bits(n) { return STELLEN.map(function (s) { return bit(n, s); }); }
  /* „0101 1100“ */
  function bitsText(n) {
    var b = bits(n).join('');
    return b.slice(0, 4) + ' ' + b.slice(4);
  }
  function hex(n) { var h = n.toString(16).toUpperCase(); return h.length < 2 ? '0' + h : h; }
  /* Kippt das Bit mit dem Stellenwert; mehr als ein Byte entsteht nie */
  function kippe(n, stelle) { return (n ^ stelle) & 255; }
  function verknuepfe(art, a, b) {
    if (art === 'UND') return (a & b) & 255;
    if (art === 'ODER') return (a | b) & 255;
    if (art === 'XOR') return (a ^ b) & 255;
    return null;
  }
  /* Ergebnisanzeige: ohne Verknüpfung nur Fragezeichen, kein Ergebnis */
  function ergebnis(art, a, b) {
    if (VERKNUEPFUNGEN.indexOf(art) < 0) return { gewaehlt: false, bits: null, text: '?', dez: '?', hex: '?', satz: 'Noch keine Verknüpfung gewählt. Das Ergebnis zeigt „?“.' };
    var r = verknuepfe(art, a, b);
    return {
      gewaehlt: true, wert: r, bits: bits(r), text: bitsText(r), dez: String(r), hex: hex(r),
      satz: 'A ' + art + ' B ergibt ' + bitsText(r) + ', dezimal ' + r + ', hexadezimal ' + hex(r) + '.'
    };
  }
  function satzByte(name, n) { return name + ' ist ' + bitsText(n) + ', dezimal ' + n + ', hexadezimal ' + hex(n) + '.'; }

  /* ── Rechenkern: Bestwert merken ──────────────────────────── */
  var RUNDEN = 3, VERS_MIN = 1, VERS_MAX = 7;
  var START_WERTE = [1000, 0];
  var START_VERSUCHE = [6, 4, 7];
  function klemme(n) { return Math.max(VERS_MIN, Math.min(VERS_MAX, n)); }
  function aendereVersuche(n, delta) { return klemme(n + delta); }
  /* Das Hauptprogramm; Zeile 0 hängt vom Startwert ab (Station 6 und 7 im Labor) */
  function programm(start) {
    return [
      { text: 'bestwert = ' + start, ein: 0 },
      { text: 'weiter = "ja"', ein: 0 },
      { text: 'while weiter == "ja":', ein: 0 },
      { text: 'anzahl = spiel()', ein: 1 },
      { text: 'if anzahl < bestwert:', ein: 1 },
      { text: 'bestwert = anzahl', ein: 2 },
      { text: 'print("Bestwert:", bestwert)', ein: 1 }
    ];
  }
  var Z_ERSETZEN = 5;
  function neuerLauf(start) { return { start: start, bestwert: start, runden: [] }; }
  function fertigLauf(l) { return l.runden.length >= RUNDEN; }
  /* Eine Runde; anzahlen sind die Versuche der drei Runden. Ist der Lauf fertig, bleibt alles, wie es ist. */
  function spieleRunde(l, anzahlen) {
    if (fertigLauf(l)) return { lauf: l, ignoriert: true };
    var i = l.runden.length, anzahl = anzahlen[i];
    var ersetzt = anzahl < l.bestwert;
    var bw = ersetzt ? anzahl : l.bestwert;
    var runde = { nr: i + 1, anzahl: anzahl, ersetzt: ersetzt, bestwert: bw, ausgabe: 'Bestwert: ' + bw };
    return { lauf: { start: l.start, bestwert: bw, runden: l.runden.concat([runde]) }, ignoriert: false };
  }
  /* Der ganze Verlauf von bestwert für gegebene Versuche (für den Test; der Baustein zeigt ihn Runde für Runde) */
  function verlauf(start, anzahlen) {
    var l = neuerLauf(start), r;
    while (!fertigLauf(l)) { r = spieleRunde(l, anzahlen); l = r.lauf; }
    return l.runden.map(function (x) { return x.bestwert; });
  }
  /* Welche Zeilen in dieser Runde liefen: Zeile 0 und 1 nur in der ersten, Zeile 5 nur bei einer neuen Bestmarke */
  function zeilenLauf(runde) {
    var z = [];
    if (runde.nr === 1) z.push(0, 1);
    z.push(2, 3, 4);
    if (runde.ersetzt) z.push(Z_ERSETZEN);
    z.push(6, 7);
    return z;
  }
  /* Satz je Runde: sagt, ob bestwert ersetzt wurde, und nennt den vorherigen Wert als Zahl */
  function satzRundeVoll(l, i) {
    var r = l.runden[i], vorher = i === 0 ? l.start : l.runden[i - 1].bestwert;
    if (r.ersetzt) return 'Runde ' + r.nr + ': anzahl ist ' + r.anzahl + '. ' + r.anzahl + ' ist kleiner als ' + vorher + ', also wird bestwert ' + r.anzahl + '. Ausgabe: Bestwert: ' + r.bestwert + '.';
    return 'Runde ' + r.nr + ': anzahl ist ' + r.anzahl + '. ' + r.anzahl + ' ist nicht kleiner als ' + vorher + ', also bleibt bestwert ' + r.bestwert + '. Ausgabe: Bestwert: ' + r.bestwert + '.';
  }
  var BESTWERT_START = 'Noch keine Runde gelaufen. Die Tabelle ist leer.';

  /* ── Rechenkern: Liste mit Fächern ────────────────────────── */
  var LISTE_START = [7, 3, 9, 4];
  var MAX_NR = 9, MAX_WERT = 999;
  var MELDUNG_NR = 'Schreib eine Nummer von 0 bis ' + MAX_NR + '.';
  var MELDUNG_NEG = 'Hier zählt der Baustein von 0 an.';
  var MELDUNG_WERT = 'Schreib eine ganze Zahl von 0 bis ' + MAX_WERT + '.';
  /* Wörtlich die Meldungen von Python 3.13: beim Lesen und beim Zuweisen */
  var INDEX_LESEN = 'IndexError: list index out of range';
  var INDEX_AENDERN = 'IndexError: list assignment index out of range';
  function pruefeNr(text) {
    var t = String(text === undefined || text === null ? '' : text).trim();
    if (/^-\d+$/.test(t)) return { ok: false, meldung: MELDUNG_NEG };
    var n = ganz(t);
    if (n === null || n > MAX_NR) return { ok: false, meldung: MELDUNG_NR };
    return { ok: true, zahl: n };
  }
  function pruefeWert(text) {
    var n = ganz(text);
    if (n === null || n > MAX_WERT) return { ok: false, meldung: MELDUNG_WERT };
    return { ok: true, zahl: n };
  }
  function listeText(liste) { return 'punkte = [' + liste.join(', ') + ']'; }
  /* punkte[nr] lesen: bei einer Nummer ab len(liste) steht die Meldung von Python */
  function lesen(liste, nr) {
    var code = 'punkte[' + nr + ']';
    if (nr >= liste.length) return { ok: false, code: code, meldung: INDEX_LESEN };
    return { ok: true, code: code, wert: liste[nr], ausgabe: String(liste[nr]) };
  }
  function aendern(liste, nr, wert) {
    var code = 'punkte[' + nr + '] = ' + wert;
    if (nr >= liste.length) return { ok: false, code: code, liste: liste, meldung: INDEX_AENDERN };
    var neu = liste.slice(); neu[nr] = wert;
    return { ok: true, code: code, liste: neu };
  }
  function laenge(liste) { return liste.length; }
  function satzLesen(r) { return r.code + (r.ok ? ' ergibt ' + r.ausgabe + '.' : ' ergibt die Meldung ' + r.meldung + '.'); }
  function satzAendern(r) { return r.ok ? r.code + '. Jetzt gilt ' + listeText(r.liste) + '.' : r.code + ' ergibt die Meldung ' + r.meldung + '.'; }
  var FACH_START = 'Noch nichts gelesen. Die Länge zeigt „?“.';

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      ganz: ganz,
      STELLEN: STELLEN, VERKNUEPFUNGEN: VERKNUEPFUNGEN, START_A: START_A, START_B: START_B, istByte: istByte, bit: bit, bits: bits, bitsText: bitsText,
      hex: hex, kippe: kippe, verknuepfe: verknuepfe, ergebnis: ergebnis, satzByte: satzByte,
      RUNDEN: RUNDEN, VERS_MIN: VERS_MIN, VERS_MAX: VERS_MAX, START_WERTE: START_WERTE, START_VERSUCHE: START_VERSUCHE, aendereVersuche: aendereVersuche,
      programm: programm, Z_ERSETZEN: Z_ERSETZEN, neuerLauf: neuerLauf, fertigLauf: fertigLauf, spieleRunde: spieleRunde, verlauf: verlauf,
      zeilenLauf: zeilenLauf, satzRundeVoll: satzRundeVoll, BESTWERT_START: BESTWERT_START,
      LISTE_START: LISTE_START, MAX_NR: MAX_NR, MAX_WERT: MAX_WERT, MELDUNG_NR: MELDUNG_NR, MELDUNG_NEG: MELDUNG_NEG, MELDUNG_WERT: MELDUNG_WERT,
      INDEX_LESEN: INDEX_LESEN, INDEX_AENDERN: INDEX_AENDERN, pruefeNr: pruefeNr, pruefeWert: pruefeWert, listeText: listeText,
      lesen: lesen, aendern: aendern, laenge: laenge, satzLesen: satzLesen, satzAendern: satzAendern, FACH_START: FACH_START
    };
  }
  if (typeof document === 'undefined') return;

  /* ── DOM-Hilfen ───────────────────────────────────────────── */
  var nr = 0;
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
  function aktion(text, leise) { return el('button', { type: 'button', class: 'v11-aktion' + (leise ? ' v11-aktion--leise' : ''), text: text }); }
  function sperre(b, aus) { b.setAttribute('aria-disabled', aus ? 'true' : 'false'); b.classList.toggle('is-aus', !!aus); }
  function gesperrt(b) { return b.getAttribute('aria-disabled') === 'true'; }

  /* ── bytewerk ─────────────────────────────────────────────── */
  function initBytewerk(host) {
    var id = 'v11-bytewerk-' + (++nr);
    var wert = { A: START_A, B: START_B }, art = null;
    host.textContent = '';
    var status = el('p', { class: 'k-sr', role: 'status', 'aria-live': 'polite' });
    var zeilen = {};
    function reihe(name) {
      var knoepfe = STELLEN.map(function (s) {
        var k = el('button', { type: 'button', class: 'v11-bit', 'aria-pressed': 'false', 'aria-label': name + ', Stellenwert ' + s + ', Bit ist 0' });
        k.appendChild(el('span', { class: 'v11-bit__wert', text: String(s), 'aria-hidden': 'true' }));
        k.appendChild(el('span', { class: 'v11-bit__zahl', text: '0', 'aria-hidden': 'true' }));
        k.addEventListener('click', function () { wert[name] = kippe(wert[name], s); zeige(true, satzByte(name, wert[name])); });
        return k;
      });
      var dez = el('span', { class: 'v11-zahlen' });
      var zeile = el('div', { class: 'v11-reihe', role: 'group', 'aria-label': 'Byte ' + name }, [
        el('span', { class: 'v11-reihe__name', text: name }),
        el('div', { class: 'v11-bits' }, knoepfe), dez
      ]);
      zeilen[name] = { knoepfe: knoepfe, dez: dez };
      return zeile;
    }
    var rA = reihe('A'), rB = reihe('B');
    var opKnoepfe = VERKNUEPFUNGEN.map(function (v) {
      var k = el('button', { type: 'button', class: 'v11-aktion', 'aria-pressed': 'false', text: v });
      k.addEventListener('click', function () { art = v; zeige(true, ergebnis(art, wert.A, wert.B).satz); });
      return k;
    });
    var gleich = aktion('B wie A', true);
    gleich.addEventListener('click', function () { wert.B = wert.A; zeige(true, 'B ist jetzt gleich A. ' + satzByte('B', wert.B)); });
    var ergZellen = STELLEN.map(function () { return el('span', { class: 'v11-erg__bit', text: '?' }); });
    var ergZahlen = el('span', { class: 'v11-zahlen' });
    var ergReihe = el('div', { class: 'v11-reihe v11-reihe--erg', role: 'group', 'aria-label': 'Ergebnis' }, [
      el('span', { class: 'v11-reihe__name', text: 'Ergebnis' }),
      el('div', { class: 'v11-bits' }, ergZellen), ergZahlen
    ]);
    var satz = el('p', { class: 'v11-jetzt' });
    function zeige(ansagen, text) {
      ['A', 'B'].forEach(function (n) {
        var b = bits(wert[n]);
        zeilen[n].knoepfe.forEach(function (k, i) {
          k.setAttribute('aria-pressed', b[i] ? 'true' : 'false');
          k.classList.toggle('is-an', !!b[i]);
          k.querySelector('.v11-bit__zahl').textContent = String(b[i]);
          k.setAttribute('aria-label', n + ', Stellenwert ' + STELLEN[i] + ', Bit ist ' + b[i]);
        });
        zeilen[n].dez.textContent = 'dezimal ' + wert[n] + ', hex ' + hex(wert[n]);
      });
      opKnoepfe.forEach(function (k) { k.setAttribute('aria-pressed', k.textContent === art ? 'true' : 'false'); k.classList.toggle('is-gewaehlt', k.textContent === art); });
      var e = ergebnis(art, wert.A, wert.B);
      ergZellen.forEach(function (z, i) { z.textContent = e.gewaehlt ? String(e.bits[i]) : '?'; z.classList.toggle('is-leer', !e.gewaehlt); });
      ergZahlen.textContent = e.gewaehlt ? 'dezimal ' + e.dez + ', hex ' + e.hex : 'dezimal ?, hex ?';
      satz.textContent = e.satz;
      if (ansagen) status.textContent = text || e.satz;
    }
    zeige(false);
    host.appendChild(el('div', { class: 'v11-werk', id: id }, [
      el('p', { class: 'v11-titel', text: 'Zwei Bytes. Ein Klick auf ein Bit kippt es.' }),
      rA, rB,
      el('div', { class: 'v11-aktionen', role: 'group', 'aria-label': 'Verknüpfung' }, opKnoepfe.concat([gleich])),
      ergReihe, satz, status
    ]));
  }

  /* ── bestwert ─────────────────────────────────────────────── */
  function initBestwert(host) {
    var start = START_WERTE[0], versuche = START_VERSUCHE.slice(), lauf = neuerLauf(start);
    host.textContent = '';
    var status = el('p', { class: 'k-sr', role: 'status', 'aria-live': 'polite' });
    /* Startwert */
    var startKnoepfe = START_WERTE.map(function (w) {
      var k = el('button', { type: 'button', class: 'v11-aktion v11-aktion--leise', 'aria-pressed': 'false', text: 'bestwert = ' + w });
      k.addEventListener('click', function () {
        if (w === start) return;
        start = w; lauf = neuerLauf(start); zeige(true, 'Startwert ' + w + ' gewählt. ' + BESTWERT_START);
      });
      return k;
    });
    /* Versuche je Runde */
    var stufen = [];
    var versuchBox = el('div', { class: 'v11-versuche', role: 'group', 'aria-label': 'Versuche je Runde' });
    function aender(i, d, knopf) {
      if (gesperrt(knopf)) return;
      versuche[i] = aendereVersuche(versuche[i], d);
      zeige(true, 'Runde ' + (i + 1) + ': ' + versuche[i] + ' Versuche.');
    }
    function baueStufe(i) {
      var minus = el('button', { type: 'button', class: 'v11-schritt', text: '−', 'aria-label': 'Runde ' + (i + 1) + ': ein Versuch weniger' });
      var plus = el('button', { type: 'button', class: 'v11-schritt', text: '+', 'aria-label': 'Runde ' + (i + 1) + ': ein Versuch mehr' });
      var zahl = el('output', { class: 'v11-versuche__zahl', 'aria-label': 'Versuche in Runde ' + (i + 1) });
      minus.addEventListener('click', function () { aender(i, -1, minus); });
      plus.addEventListener('click', function () { aender(i, 1, plus); });
      stufen.push({ minus: minus, plus: plus, zahl: zahl });
      versuchBox.appendChild(el('div', { class: 'v11-versuche__zeile' }, [el('span', { class: 'v11-versuche__name', text: 'Runde ' + (i + 1) }), minus, zahl, plus, el('span', { class: 'k-small k-muted', text: 'Versuche' })]));
    }
    for (var i = 0; i < RUNDEN; i++) baueStufe(i);
    var eine = aktion('Eine Runde'), vonVorn = aktion('Von vorn', true);
    eine.addEventListener('click', function () {
      if (gesperrt(eine)) return;
      var r = spieleRunde(lauf, versuche); lauf = r.lauf;
      zeige(true, satzRundeVoll(lauf, lauf.runden.length - 1));
    });
    vonVorn.addEventListener('click', function () { lauf = neuerLauf(start); zeige(true, 'Von vorn. ' + BESTWERT_START); });
    /* Programm */
    var codeEl = el('ol', { class: 'v11-code', 'aria-label': 'Das Hauptprogramm' });
    var zeilenEl = [];
    function baueCode() {
      codeEl.textContent = '';
      zeilenEl = programm(start).map(function (z) {
        var tag = el('span', { class: 'v11-code__tag' });
        var li = el('li', { class: 'v11-code__zeile', style: 'padding-left:' + (z.ein * 1.6 + 0.6) + 'em' }, [el('code', { text: z.text }), tag]);
        codeEl.appendChild(li);
        return { li: li, tag: tag };
      });
    }
    var tabKopf = el('tr', null, [el('th', { scope: 'col', text: 'Runde' }), el('th', { scope: 'col', text: 'anzahl' }), el('th', { scope: 'col', text: 'bestwert danach' })]);
    var tabKoerper = el('tbody');
    var tabelle = el('table', { class: 'v11-tabelle' }, [el('caption', { class: 'k-sr', text: 'Werte je Runde' }), el('thead', null, [tabKopf]), tabKoerper]);
    var leer = el('p', { class: 'v11-leer k-muted', text: BESTWERT_START });
    var ausgabe = el('pre', { class: 'v11-ausgabe', 'aria-label': 'Ausgabe des Programms' });
    var satz = el('p', { class: 'v11-jetzt', hidden: '' });
    function zeige(ansagen, text) {
      var letzte = lauf.runden.length ? lauf.runden[lauf.runden.length - 1] : null;
      baueCode();
      startKnoepfe.forEach(function (k, j) { k.setAttribute('aria-pressed', START_WERTE[j] === start ? 'true' : 'false'); k.classList.toggle('is-gewaehlt', START_WERTE[j] === start); });
      var lief = letzte ? zeilenLauf(letzte) : [];
      zeilenEl.forEach(function (z, j) {
        var an = lief.indexOf(j) >= 0;
        z.li.classList.toggle('is-lauf', an);
        z.tag.textContent = an ? 'lief' : (letzte && j === Z_ERSETZEN ? 'übersprungen' : '');
      });
      stufen.forEach(function (s, j) {
        s.zahl.textContent = String(versuche[j]);
        var gespielt = j < lauf.runden.length;
        sperre(s.minus, gespielt || versuche[j] <= VERS_MIN);
        sperre(s.plus, gespielt || versuche[j] >= VERS_MAX);
      });
      tabKoerper.textContent = '';
      lauf.runden.forEach(function (r) {
        tabKoerper.appendChild(el('tr', { class: r.ersetzt ? 'is-neu' : '' }, [el('td', { text: String(r.nr) }), el('td', { text: String(r.anzahl) }), el('td', { text: String(r.bestwert) + (r.ersetzt ? ' (neu)' : '') })]));
      });
      tabelle.hidden = !lauf.runden.length;
      leer.hidden = !!lauf.runden.length;
      ausgabe.textContent = lauf.runden.map(function (r) { return r.ausgabe; }).join('\n');
      ausgabe.hidden = !lauf.runden.length;
      satz.hidden = !letzte;
      if (letzte) satz.textContent = satzRundeVoll(lauf, lauf.runden.length - 1) + (fertigLauf(lauf) ? ' Das waren drei Runden.' : '');
      sperre(eine, fertigLauf(lauf));
      if (ansagen) status.textContent = text || '';
    }
    zeige(false);
    host.appendChild(el('div', { class: 'v11-best' }, [
      el('div', { class: 'v11-best__links' }, [
        el('p', { class: 'v11-titel', text: 'Startwert' }),
        el('div', { class: 'v11-aktionen', role: 'group', 'aria-label': 'Startwert' }, startKnoepfe),
        el('p', { class: 'v11-titel', text: 'Das Hauptprogramm' }), codeEl
      ]),
      el('div', { class: 'v11-best__rechts' }, [
        el('p', { class: 'v11-titel', text: 'Versuche in den drei Runden' }), versuchBox,
        el('div', { class: 'v11-aktionen' }, [eine, vonVorn]),
        satz, leer, tabelle, el('p', { class: 'v11-titel', text: 'Ausgabe' }), ausgabe, status
      ])
    ]));
  }

  /* ── fach ─────────────────────────────────────────────────── */
  function initFach(host) {
    var id = 'v11-fach-' + (++nr);
    var liste = LISTE_START.slice(), nummern = false, laengeZeigen = false, markiert = -1, markText = '', protokoll = [];
    host.textContent = '';
    var feldNr = el('input', { type: 'text', id: id + '-nr', class: 'v11-feld v11-feld--eng', inputmode: 'numeric', autocomplete: 'off', spellcheck: 'false', 'aria-describedby': id + '-meld' });
    var feldWert = el('input', { type: 'text', id: id + '-wert', class: 'v11-feld v11-feld--eng', inputmode: 'numeric', autocomplete: 'off', spellcheck: 'false', 'aria-describedby': id + '-meld' });
    var lesenK = aktion('Lesen'), aendernK = aktion('Ändern'), lenK = aktion('len', true), neu = aktion('Von vorn', true);
    var meld = el('p', { id: id + '-meld', class: 'v11-meldung', role: 'alert', hidden: '' });
    var fachListe = el('ul', { class: 'v11-faecher', 'aria-label': 'Die Fächer der Liste punkte' });
    var listeEl = el('p', { class: 'v11-listentext' });
    var lenEl = el('p', { class: 'v11-len' });
    var ausgabe = el('pre', { class: 'v11-ausgabe', 'aria-label': 'Ausgabe', hidden: '' });
    var status = el('p', { class: 'k-sr', role: 'status', 'aria-live': 'polite' });
    function fehler(feld, text) {
      feld.setAttribute('aria-invalid', 'true'); meld.textContent = text; meld.hidden = false; status.textContent = text;
    }
    function frei() {
      feldNr.removeAttribute('aria-invalid'); feldWert.removeAttribute('aria-invalid'); meld.hidden = true;
    }
    function zeige() {
      fachListe.textContent = '';
      liste.forEach(function (w, i) {
        var li = el('li', { class: 'v11-fach' + (i === markiert ? ' is-an' : '') }, [
          el('span', { class: 'v11-fach__nr', text: nummern ? String(i) : '', 'aria-hidden': 'true' }),
          el('span', { class: 'v11-fach__wert', text: String(w) }),
          el('span', { class: 'v11-fach__tag', text: i === markiert ? markText : '' })
        ]);
        li.setAttribute('aria-label', (nummern ? 'Fach ' + i + ', ' : 'Fach ') + 'enthält ' + w);
        fachListe.appendChild(li);
      });
      listeEl.textContent = listeText(liste);
      lenEl.textContent = 'len(punkte) ergibt: ' + (laengeZeigen ? laenge(liste) : '?');
      ausgabe.textContent = protokoll.slice(-6).join('\n');
      ausgabe.hidden = !protokoll.length;
    }
    function lies() {
      frei();
      var p = pruefeNr(feldNr.value);
      if (!p.ok) { fehler(feldNr, p.meldung); return; }
      var r = lesen(liste, p.zahl);
      nummern = true;
      markiert = r.ok ? p.zahl : -1; markText = r.ok ? 'gelesen' : '';
      protokoll.push('>>> ' + r.code); protokoll.push(r.ok ? r.ausgabe : r.meldung);
      zeige(); status.textContent = satzLesen(r);
    }
    function aenderKlick() {
      frei();
      var p = pruefeNr(feldNr.value);
      if (!p.ok) { fehler(feldNr, p.meldung); return; }
      var w = pruefeWert(feldWert.value);
      if (!w.ok) { fehler(feldWert, w.meldung); return; }
      var r = aendern(liste, p.zahl, w.zahl);
      liste = r.liste;
      markiert = r.ok ? p.zahl : -1; markText = r.ok ? 'geändert' : '';
      protokoll.push('>>> ' + r.code); if (!r.ok) protokoll.push(r.meldung);
      zeige(); status.textContent = satzAendern(r);
    }
    lesenK.addEventListener('click', lies);
    aendernK.addEventListener('click', aenderKlick);
    lenK.addEventListener('click', function () {
      frei(); laengeZeigen = true; protokoll.push('>>> len(punkte)'); protokoll.push(String(laenge(liste)));
      zeige(); status.textContent = 'len(punkte) ergibt ' + laenge(liste) + '.';
    });
    neu.addEventListener('click', function () {
      liste = LISTE_START.slice(); nummern = false; laengeZeigen = false; markiert = -1; markText = ''; protokoll = [];
      feldNr.value = ''; feldWert.value = ''; frei(); zeige(); status.textContent = 'Von vorn. ' + FACH_START;
    });
    feldNr.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); lies(); } });
    feldWert.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); aenderKlick(); } });
    feldNr.addEventListener('input', frei); feldWert.addEventListener('input', frei);
    zeige();
    host.appendChild(el('div', { class: 'v11-fachbau' }, [
      listeEl, fachListe,
      el('div', { class: 'v11-felder' }, [
        el('div', { class: 'v11-feldzeile' }, [el('label', { for: id + '-nr', text: 'Nummer' }), feldNr]),
        el('div', { class: 'v11-feldzeile' }, [el('label', { for: id + '-wert', text: 'Neue Zahl (zum Ändern)' }), feldWert])
      ]),
      meld,
      el('div', { class: 'v11-aktionen' }, [lesenK, aendernK, lenK, neu]),
      lenEl, ausgabe, status
    ]));
  }

  function init() {
    var map = { bytewerk: initBytewerk, bestwert: initBestwert, fach: initFach };
    Object.keys(map).forEach(function (k) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-explorable="' + k + '"]'), function (host) {
        if (host._v11) return;
        host._v11 = true;
        map[k](host);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
