/* =============================================================
   explorables-v15.js – interaktive Bausteine für Termin 15 (Tabellen befragen, Dateien lesen)
     data-explorable="tabelle"  „Frag die Tabelle“: Bedingung aus Spalte, Vergleich und Wert, „Fragen“ markiert die passenden Fahrten (Haken und
                                dunkle Schrift, die anderen blass). Schalter „Namen dazuholen“ füllt über die Kundennummer die Spalte name.
                                Im Ausgangszustand ist nichts gefragt und kein Name zu sehen.
     data-explorable="datei"    „Zeile für Zeile“: links die Datei, rechts die Liste. Jeder Klick liest eine Zeile. Schalter „mit float“: aus heißt,
                                der Text landet samt \n in der Liste. Im Ausgangszustand ist die Liste leer.
   Eigenständig wie alle explorables-vNN.js: keine Bibliothek, Texte per textContent.
   Der Rechenkern steht oben und ist ohne Browser prüfbar (module.exports, app/skripte/tests/explorables-v15.test.mjs).
   Meldungstexte ohne Gedankenstrich. Zustand steht immer auch als Wort oder Zeichen da, nie nur als Farbe.
   ============================================================= */
(function () {
  'use strict';

  /* ── Rechenkern: Frag die Tabelle ─────────────────────────── */
  var KUNDEN = [
    { kunde: 1, name: 'Lena', ort: 'Horb' }, { kunde: 2, name: 'Ben', ort: 'Nagold' },
    { kunde: 3, name: 'Mia', ort: 'Horb' }, { kunde: 4, name: 'Tom', ort: 'Stuttgart' }
  ];
  var FAHRTEN = [
    { fahrt: 101, kunde: 2, minuten: 12, preis: 3.4 }, { fahrt: 102, kunde: 1, minuten: 25, preis: 6 },
    { fahrt: 103, kunde: 2, minuten: 8, preis: 2.6 }, { fahrt: 104, kunde: 3, minuten: 41, preis: 9.2 },
    { fahrt: 105, kunde: 1, minuten: 15, preis: 4 }, { fahrt: 106, kunde: 2, minuten: 30, preis: 7 }
  ];
  var SPALTEN = ['kunde', 'minuten', 'preis'];
  var VERGLEICHE = [{ id: '>', text: '> größer als' }, { id: '<', text: '< kleiner als' }, { id: '==', text: '== gleich' }];
  function zahl(text) {
    var t = String(text).trim().replace(',', '.');
    return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
  }
  function passt(zeile, f) { var x = zeile[f.spalte]; return f.vergleich === '>' ? x > f.wert : f.vergleich === '<' ? x < f.wert : x === f.wert; }
  function frage(f) { return FAHRTEN.filter(function (z) { return passt(z, f); }); }
  function kundeZu(nr) { return KUNDEN.filter(function (k) { return k.kunde === nr; })[0]; }
  /* jeder Name einmal, in der Reihenfolge der Fahrten */
  function namen(treffer) {
    var l = [];
    treffer.forEach(function (t) { var n = kundeZu(t.kunde).name; if (l.indexOf(n) < 0) l.push(n); });
    return l;
  }
  var FRAGE_START = 'Noch nicht gefragt. Alle sechs Fahrten sind zu sehen.';
  var MELDUNG_ZAHL = 'Trag bei „Wert“ eine Zahl ein, zum Beispiel 10.';
  function satzFrage(f, treffer, mitNamen) {
    var s = f.spalte + ' ' + f.vergleich + ' ' + f.wert + ': ';
    if (!treffer.length) return s + 'kein Treffer. Auch das ist eine Antwort.';
    s += treffer.length + (treffer.length === 1 ? ' Treffer, Fahrt ' : ' Treffer, Fahrten ') + treffer.map(function (t) { return t.fahrt; }).join(', ') + '.';
    return s + (mitNamen ? ' Namen: ' + namen(treffer).join(', ') + '.' : '');
  }

  /* ── Rechenkern: Zeile für Zeile ──────────────────────────── */
  var DATEI = ['5.1', '4.8', '5.3', '4.9', '48.0'];
  function programm(mitFloat) {
    return ['werte = []', 'with open("kuehlschrank.txt") as datei:', '    for zeile in datei:', '        werte.append(' + (mitFloat ? 'float(zeile)' : 'zeile') + ')'];
  }
  function alsText(z) { return "'" + z + "\\n'"; }
  function eintrag(z, mitFloat) { return mitFloat ? Number(z).toFixed(1) : alsText(z); }
  function liste(n, mitFloat) { return '[' + DATEI.slice(0, n).map(function (z) { return eintrag(z, mitFloat); }).join(', ') + ']'; }
  var DATEI_START = 'Die Datei ist offen, noch keine Zeile ist gelesen. Die Liste ist leer.';
  function satzZeile(n, mitFloat) {
    if (!n) return DATEI_START;
    var z = DATEI[n - 1];
    var s = 'Zeile ' + n + ' ist der Text ' + alsText(z) + '. ' + (mitFloat ? 'float macht daraus die Zahl ' + eintrag(z, true) + '.' : 'Er kommt unverändert in die Liste, als Text.');
    return n === DATEI.length ? s + ' Das war die letzte Zeile, die Schleife endet.' : s;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      KUNDEN: KUNDEN, FAHRTEN: FAHRTEN, SPALTEN: SPALTEN, VERGLEICHE: VERGLEICHE, zahl: zahl, frage: frage, namen: namen, satzFrage: satzFrage,
      FRAGE_START: FRAGE_START, MELDUNG_ZAHL: MELDUNG_ZAHL, DATEI: DATEI, programm: programm, liste: liste, satzZeile: satzZeile, DATEI_START: DATEI_START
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
  function aktion(text, haupt) { return el('button', { type: 'button', class: 'b-knopf' + (haupt ? ' b-knopf--haupt' : ''), text: text }); }
  function sperre(b, aus) { b.setAttribute('aria-disabled', aus ? 'true' : 'false'); }
  function gesperrt(b) { return b.getAttribute('aria-disabled') === 'true'; }
  /* Kartenfuß: links die Rückmeldung (zugleich die Ansage für Vorleseprogramme), rechts die Knöpfe */
  function fuss(sag, knoepfe) { return el('div', { class: 'k-karte__fuss k-karte__fuss--hoch' }, [sag, el('div', { class: 'k-karte__knoepfe' }, knoepfe)]); }
  function sagEl() { return el('p', { class: 'k-karte__sag', role: 'status', 'aria-live': 'polite' }); }
  function schalter(text, an, fn) {
    var b = el('button', { type: 'button', class: 'b-schalter', role: 'switch', 'aria-checked': String(an) }, [el('span', { class: 'b-schalter__hebel', 'aria-hidden': 'true' }), el('span', { text: text })]);
    b.addEventListener('click', function () { var neu = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(neu)); fn(neu); });
    return b;
  }
  function tafel(titel, spalten, zeilen, klasse) {
    return el('div', { class: 'b-tafel ' + klasse }, [el('table', null, [
      el('caption', { class: 'k-sr', text: 'Tabelle ' + titel }),
      el('thead', null, [el('tr', null, spalten.map(function (s) { return el('th', { scope: 'col', text: s }); }))]),
      el('tbody', null, zeilen)
    ])]);
  }

  /* ── tabelle ──────────────────────────────────────────────── */
  function initTabelle(host) {
    var id = 'v15-t' + (++nr), mitNamen = false, gefragt = null;
    host.textContent = '';
    var spalte = el('select', { id: id + '-s', class: 'b-feld b-mono' }, SPALTEN.map(function (s) { return el('option', { value: s, text: s }); }));
    spalte.value = 'minuten';
    var vergleich = el('select', { id: id + '-v', class: 'b-feld b-mono' }, VERGLEICHE.map(function (v) { return el('option', { value: v.id, text: v.text }); }));
    var wert = el('input', { id: id + '-w', class: 'b-feld v15-wert', type: 'text', inputmode: 'decimal', autocomplete: 'off', maxlength: '6' });
    var los = aktion('Fragen', true), neu = aktion('Alle zeigen');
    var sag = sagEl();
    var fahrten = FAHRTEN.map(function (f) {
      var haken = el('td', { class: 'v15-haken' }), name = el('td', { class: 'v15-name' });
      return { f: f, haken: haken, name: name, tr: el('tr', null, [haken, el('td', { text: String(f.fahrt) }), el('td', { text: String(f.kunde) }), el('td', { text: String(f.minuten) }), el('td', { text: f.preis.toFixed(2) }), name]) };
    });
    var kunden = KUNDEN.map(function (k) { return { k: k, tr: el('tr', null, [el('td', { text: String(k.kunde) }), el('td', { text: k.name }), el('td', { text: k.ort })]) }; });
    function zeige() {
      var treffer = gefragt ? frage(gefragt) : FAHRTEN;
      fahrten.forEach(function (z) {
        var da = treffer.indexOf(z.f) >= 0;
        z.tr.classList.toggle('is-blass', !da);
        z.haken.textContent = gefragt && da ? '✓' : '';
        z.name.textContent = mitNamen && da ? kundeZu(z.f.kunde).name : '';
      });
      kunden.forEach(function (z) { z.tr.classList.toggle('is-blass', mitNamen && !treffer.some(function (t) { return t.kunde === z.k.kunde; })); });
      sperre(neu, !gefragt);
      sag.textContent = gefragt ? satzFrage(gefragt, treffer, mitNamen) : FRAGE_START + (mitNamen ? ' Die Namen kommen aus der Tabelle kunden.' : '');
    }
    function fragen() {
      var w = zahl(wert.value);
      wert.setAttribute('aria-invalid', String(w === null));
      if (w === null) { sag.textContent = MELDUNG_ZAHL; wert.focus(); return; }
      gefragt = { spalte: spalte.value, vergleich: vergleich.value, wert: w };
      zeige();
    }
    function geaendert() { wert.removeAttribute('aria-invalid'); if (gefragt) { gefragt = null; zeige(); } }
    [spalte, vergleich].forEach(function (s) { s.addEventListener('change', geaendert); });
    wert.addEventListener('input', geaendert);
    wert.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); fragen(); } });
    los.addEventListener('click', fragen);
    neu.addEventListener('click', function () { if (!gesperrt(neu)) { gefragt = null; zeige(); } });
    function feld(text, f) { return el('label', { class: 'v15-feld', for: f.id }, [el('span', { class: 'b-name', text: text }), f]); }
    [
      el('div', { class: 'b-reihe v15-frage' }, [feld('Spalte', spalte), feld('Vergleich', vergleich), feld('Wert', wert), schalter('Namen dazuholen', false, function (an) { mitNamen = an; zeige(); })]),
      el('div', { class: 'v15-tabellen' }, [
        el('div', null, [el('p', { class: 'b-titel b-mono', text: 'fahrten' }), tafel('fahrten', ['', 'fahrt', 'kunde', 'minuten', 'preis', 'name'], fahrten.map(function (z) { return z.tr; }), 'v15-fahrten')]),
        el('div', null, [el('p', { class: 'b-titel b-mono', text: 'kunden' }), tafel('kunden', ['kunde', 'name', 'ort'], kunden.map(function (z) { return z.tr; }), 'v15-kunden')])
      ]),
      fuss(sag, [los, neu])
    ].forEach(function (n) { host.appendChild(n); });
    zeige();
  }

  /* ── datei ────────────────────────────────────────────────── */
  function initDatei(host) {
    var mitFloat = true, n = 0;
    host.textContent = '';
    var code = el('div', { class: 'b-code__zeilen' });
    var zeilen = DATEI.map(function (z, i) { return el('li', { class: 'v15-zeile' }, [el('span', { class: 'v15-zeile__nr', text: String(i + 1) }), el('span', { text: z }), el('span', { class: 'v15-zeile__da' })]); });
    var listeEl = el('p', { class: 'v15-liste b-mono' });
    var weiter = aktion('Zeile lesen', true), neu = aktion('Von vorn'), sag = sagEl();
    function zeige() {
      code.textContent = '';
      programm(mitFloat).forEach(function (t, i) {
        var jetzt = n > 0 && i === 3;
        code.appendChild(el('div', { class: 'b-zeile' + (jetzt ? ' is-jetzt' : ''), text: t }));
      });
      zeilen.forEach(function (li, i) {
        li.classList.toggle('is-jetzt', i === n - 1);
        li.lastChild.textContent = i < n ? 'gelesen' : '';
      });
      listeEl.textContent = 'werte = ' + liste(n, mitFloat);
      sperre(weiter, n >= DATEI.length); sperre(neu, !n);
      sag.textContent = satzZeile(n, mitFloat);
    }
    weiter.addEventListener('click', function () { if (!gesperrt(weiter)) { n++; zeige(); } });
    neu.addEventListener('click', function () { if (!gesperrt(neu)) { n = 0; zeige(); } });
    [
      el('div', { class: 'b-reihe' }, [schalter('mit float', true, function (an) { mitFloat = an; n = 0; zeige(); })]),
      el('div', { class: 'b-code' }, [code]),
      el('div', { class: 'v15-lesen' }, [
        el('div', null, [el('p', { class: 'b-titel', text: 'Datei kuehlschrank.txt' }), el('ol', { class: 'v15-datei' }, zeilen)]),
        el('div', null, [el('p', { class: 'b-titel', text: 'Liste im Speicher' }), listeEl])
      ]),
      fuss(sag, [weiter, neu])
    ].forEach(function (x) { host.appendChild(x); });
    zeige();
  }

  function init() {
    var map = { tabelle: initTabelle, datei: initDatei };
    Object.keys(map).forEach(function (k) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-explorable="' + k + '"]'), function (host) {
        if (host._v15) return;
        host._v15 = true;
        map[k](host);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
