/* =============================================================
   explorables-v03.js – interaktive Bausteine für Termin 03 (Und, oder: mehr als zwei Wege)
     data-explorable="schalter"    „Zwei Schalter, zwei Lampen“: Schalter A und B, Lampe für A UND B und für A ODER B,
                                   daneben die Wahrheitstabelle mit markierter aktueller Zeile
     data-explorable="drei-schalter" „Drei Schalter“: Schalter A, B, C, Auswahl eines von drei Ausdrücken, Lampe für Y,
                                   daneben die Tabelle mit Hilfsspalten (8 Zeilen, 000 bis 111), aktuelle Zeile markiert
   „weiche“ (mit dem Plan der Ampel) liegt in explorables-v02.js; die Seite lädt beide Dateien.
   Schreibweise in der Tabelle: 1 für wahr, 0 für falsch (so auch in der Klausur).
   Eigenständig wie alle explorables-vNN.js: keine Bibliothek, Texte per textContent.
   Der Rechenkern steht oben und ist ohne Browser prüfbar (module.exports).
   ============================================================= */
(function () {
  'use strict';

  /* ── Rechenkern (ohne DOM) ────────────────────────────────── */
  function und(a, b) { return a && b ? 1 : 0; }
  function oder(a, b) { return a || b ? 1 : 0; }
  /* Die vier Zeilen der Wahrheitstabelle in der Reihenfolge 00, 01, 10, 11 */
  var TABELLE = [[0, 0], [0, 1], [1, 0], [1, 1]].map(function (z) { return { a: z[0], b: z[1], und: und(z[0], z[1]), oder: oder(z[0], z[1]) }; });
  /* Welche Zeile (0 bis 3) gehört zur Stellung der Schalter? */
  function zeileVon(a, b) { return a * 2 + b; }
  /* In wie vielen der vier Stellungen leuchtet die Lampe? */
  function anzahlAn(spalte) { return TABELLE.filter(function (z) { return z[spalte] === 1; }).length; }
  function satz(a, b) {
    var z = TABELLE[zeileVon(a, b)];
    return 'A = ' + a + ', B = ' + b + '. Lampe A UND B: ' + (z.und ? 'an' : 'aus') + '. Lampe A ODER B: ' + (z.oder ? 'an' : 'aus') + '.';
  }

  /* ── Drei Variablen: Ausdrücke mit Hilfsspalten ───────────── */
  function nicht(x) { return x ? 0 : 1; }
  var AUSDRUECKE = [
    { id: 'a', text: 'Y = (A UND B) ODER (NICHT C)', hilf: ['A UND B', 'NICHT C'],
      rechne: function (a, b, c) { return [und(a, b), nicht(c)]; }, ergebnis: function (h) { return oder(h[0], h[1]); } },
    { id: 'b', text: 'Y = A UND (B ODER C)', hilf: ['B ODER C'],
      rechne: function (a, b, c) { return [oder(b, c)]; }, ergebnis: function (h, a) { return und(a, h[0]); } },
    { id: 'c', text: 'Y = (A ODER B) UND (NICHT C)', hilf: ['A ODER B', 'NICHT C'],
      rechne: function (a, b, c) { return [oder(a, b), nicht(c)]; }, ergebnis: function (h) { return und(h[0], h[1]); } }
  ];
  /* Die acht Zeilen in der Reihenfolge 000 bis 111: C wechselt jede Zeile, B alle 2, A alle 4 */
  function zeilenDrei(ausdruck) {
    var r = [];
    for (var i = 0; i < 8; i++) {
      var a = (i >> 2) & 1, b = (i >> 1) & 1, c = i & 1;
      var h = ausdruck.rechne(a, b, c);
      r.push({ a: a, b: b, c: c, hilf: h, y: ausdruck.ergebnis(h, a) });
    }
    return r;
  }
  function zeileVonDrei(a, b, c) { return a * 4 + b * 2 + c; }
  function satzDrei(ausdruck, a, b, c) {
    var z = zeilenDrei(ausdruck)[zeileVonDrei(a, b, c)];
    return ausdruck.text + '. A = ' + a + ', B = ' + b + ', C = ' + c + '. Lampe Y: ' + (z.y ? 'an' : 'aus') + ', Y = ' + z.y + '.';
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { und: und, oder: oder, TABELLE: TABELLE, zeileVon: zeileVon, anzahlAn: anzahlAn, satz: satz,
      AUSDRUECKE: AUSDRUECKE, zeilenDrei: zeilenDrei, zeileVonDrei: zeileVonDrei, satzDrei: satzDrei };
  }
  if (typeof document === 'undefined') return;

  /* ── DOM-Hilfen ───────────────────────────────────────────── */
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

  /* ── Schalter, Lampe, Fuß ─────────────────────────────────── */
  function schalterKnopf(name, fn) {
    var z = el('span', { class: 'v03-schalter__zustand' });
    var b = el('button', { type: 'button', class: 'b-schalter v03-schalter', role: 'switch', 'aria-checked': 'false' }, [
      el('span', { class: 'b-schalter__hebel', 'aria-hidden': 'true' }), el('span', { class: 'v03-schalter__name', text: name }), z]);
    b.addEventListener('click', fn);
    return { knopf: b, zustand: z };
  }
  function setzeSchalter(s, an) {
    s.knopf.setAttribute('aria-checked', an ? 'true' : 'false');
    s.knopf.classList.toggle('is-an', !!an);
    s.zustand.textContent = (an ? 'an' : 'aus') + ' · ' + an;
  }
  function lampe(titel) {
    var z = el('span', { class: 'v03-lampe__zustand' });
    var n = el('div', { class: 'v03-lampe' }, [el('span', { class: 'v03-lampe__licht', 'aria-hidden': 'true' }), el('span', { class: 'v03-lampe__name', text: titel }), z]);
    return { knoten: n, zustand: z };
  }
  function setzeLampe(l, y) {
    l.knoten.classList.toggle('is-an', !!y);
    l.zustand.textContent = (y ? 'leuchtet' : 'aus') + ' · ' + y;
  }
  function markiere(zeilen, i) {
    zeilen.forEach(function (tr, k) {
      tr.classList.toggle('is-jetzt', k === i);
      if (k === i) tr.setAttribute('aria-current', 'true'); else tr.removeAttribute('aria-current');
    });
  }
  /* Kartenfuß mit der Rückmeldung, zugleich die Ansage für Vorleseprogramme */
  function fuss(sag) { return el('div', { class: 'k-karte__fuss k-karte__fuss--hoch' }, [sag]); }
  function sagEl() { return el('p', { class: 'k-karte__sag', role: 'status', 'aria-live': 'polite' }); }
  /* Links Schalter und Lampen, rechts die Wahrheitstabelle */
  function aufbau(links, rechts) {
    return el('div', { class: 'b-zwei v03-bau' }, [el('div', { class: 'b-spalte' }, links), el('div', { class: 'b-tafel v03-tafel' }, rechts)]);
  }

  /* ── Zwei Schalter, zwei Lampen ───────────────────────────── */
  function initSchalter(host) {
    var wert = { A: 0, B: 0 };
    host.textContent = '';
    var schalter = {};
    ['A', 'B'].forEach(function (n) {
      schalter[n] = schalterKnopf('Schalter ' + n, function () { wert[n] = wert[n] ? 0 : 1; zeige(); });
    });
    var lUnd = lampe('Lampe A UND B'), lOder = lampe('Lampe A ODER B');
    var zeilen = TABELLE.map(function (z) {
      return el('tr', {}, [z.a, z.b, z.und, z.oder].map(function (v, i) { return el(i < 2 ? 'th' : 'td', i < 2 ? { scope: 'row' } : {}, [String(v)]); }));
    });
    var tabelle = el('table', { class: 'v03-tabelle' }, [
      el('caption', { class: 'k-sr', text: 'Wahrheitstabelle für A UND B und A ODER B; die Zeile der aktuellen Schalterstellung ist markiert' }),
      el('thead', {}, [el('tr', {}, ['A', 'B', 'A UND B', 'A ODER B'].map(function (t) { return el('th', { scope: 'col', text: t }); }))]),
      el('tbody', {}, zeilen)
    ]);
    var sag = sagEl();
    function zeige() {
      ['A', 'B'].forEach(function (n) { setzeSchalter(schalter[n], wert[n]); });
      var i = zeileVon(wert.A, wert.B), z = TABELLE[i];
      setzeLampe(lUnd, z.und); setzeLampe(lOder, z.oder);
      markiere(zeilen, i);
      sag.textContent = satz(wert.A, wert.B);
    }
    zeige();
    [
      aufbau([
        el('div', { class: 'v03-schalterreihe', role: 'group', 'aria-label': 'Schalter' }, [schalter.A.knopf, schalter.B.knopf]),
        el('div', { class: 'v03-lampen' }, [lUnd.knoten, lOder.knoten])
      ], [tabelle]),
      fuss(sag)
    ].forEach(function (x) { host.appendChild(x); });
  }

  /* ── Drei Schalter ────────────────────────────────────────── */
  function initDrei(host) {
    var wert = { A: 0, B: 0, C: 0 }, aktuell = AUSDRUECKE[0];
    var NAMEN = ['A', 'B', 'C'];
    host.textContent = '';
    var schalter = {};
    NAMEN.forEach(function (n) {
      schalter[n] = schalterKnopf('Schalter ' + n, function () { wert[n] = wert[n] ? 0 : 1; zeige(); });
    });
    var auswahl = el('select', { id: 'v03-drei-ausdruck', class: 'b-feld v03-auswahl' }, AUSDRUECKE.map(function (a) { return el('option', { value: a.id, text: a.text }); }));
    var auswahlZeile = el('div', { class: 'b-angabe b-angabe--oben v03-auswahlzeile' }, [el('label', { for: 'v03-drei-ausdruck', text: 'Ausdruck' }), auswahl]);
    var lY = lampe('Lampe Y');
    var tabelleHost = el('div');
    var sag = sagEl();
    var zeilen = [];
    function baueTabelle() {
      zeilen = zeilenDrei(aktuell).map(function (z) {
        var zellen = [z.a, z.b, z.c].map(function (v) { return el('th', { scope: 'row' }, [String(v)]); })
          .concat(z.hilf.map(function (v) { return el('td', {}, [String(v)]); }), [el('td', { class: 'v03-ergebnis' }, [String(z.y)])]);
        return el('tr', {}, zellen);
      });
      var kopf = ['A', 'B', 'C'].concat(aktuell.hilf, ['Y']);
      tabelleHost.textContent = '';
      tabelleHost.appendChild(el('table', { class: 'v03-tabelle' }, [
        el('caption', { class: 'k-sr', text: 'Wahrheitstabelle für ' + aktuell.text + ' mit Hilfsspalten; die Zeile der aktuellen Schalterstellung ist markiert' }),
        el('thead', {}, [el('tr', {}, kopf.map(function (t, i) { return el('th', { scope: 'col', class: i === kopf.length - 1 ? 'v03-ergebnis' : '', text: t }); }))]),
        el('tbody', {}, zeilen)
      ]));
    }
    function zeige() {
      NAMEN.forEach(function (n) { setzeSchalter(schalter[n], wert[n]); });
      var i = zeileVonDrei(wert.A, wert.B, wert.C);
      setzeLampe(lY, zeilenDrei(aktuell)[i].y);
      markiere(zeilen, i);
      sag.textContent = satzDrei(aktuell, wert.A, wert.B, wert.C);
    }
    auswahl.addEventListener('change', function () {
      aktuell = AUSDRUECKE.filter(function (a) { return a.id === auswahl.value; })[0] || AUSDRUECKE[0];
      baueTabelle(); zeige();
    });
    baueTabelle(); zeige();
    [
      aufbau([
        auswahlZeile,
        el('div', { class: 'v03-schalterreihe', role: 'group', 'aria-label': 'Schalter' }, NAMEN.map(function (n) { return schalter[n].knopf; })),
        el('div', { class: 'v03-lampen' }, [lY.knoten])
      ], [tabelleHost]),
      fuss(sag)
    ].forEach(function (x) { host.appendChild(x); });
  }

  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-explorable="schalter"]'), function (host) {
      if (host._v03) return;
      host._v03 = true;
      initSchalter(host);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-explorable="drei-schalter"]'), function (host) {
      if (host._v03) return;
      host._v03 = true;
      initDrei(host);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
