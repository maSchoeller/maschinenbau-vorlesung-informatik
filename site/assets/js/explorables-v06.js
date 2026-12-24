/* =============================================================
   explorables-v06.js – interaktive Bausteine für Termin 06 (Hexadezimalsystem, Schleife in Schleife, XOR)
     data-explorable="hexfarbe"       „Hex-Farbmischer“: Farbfläche und Farbcode zum Eintippen, daneben je Byte Regler, Zahlfeld,
                                      zwei Vierergruppen und die Hex-Ziffern; die Farbe steht immer auch als Text im Fuß
     data-explorable="doppelschleife" „Schleife in Schleife“: Grenzen für i und j, Schalter „Würfelpaare“, das Programm
                                      und daneben ein Raster 6 mal 6, das sich Zelle für Zelle füllt
     data-explorable="sprung"         „Sprünge von Hand“: Start, Stopp und Schritt, Zahlenstreifen 0 bis 12 mit den getroffenen Werten
     data-explorable="xorschrift"     „XOR-Geheimschrift“: ein Wort aus 1 bis 6 Buchstaben, ein Schlüssel von 0 bis 31 (fünf Schalter oder Zahl),
                                      je Buchstabe Zahl, 5 Bit, Schlüssel und XOR-Ergebnis; „Noch einmal mit demselben Schlüssel“ ergibt das Wort
   Eigenständig wie alle explorables-vNN.js: keine Bibliothek, Texte per textContent.
   Der Rechenkern steht oben und ist ohne Browser prüfbar (module.exports, app/skripte/tests/explorables-v06.test.mjs).
   Meldungstexte ohne Gedankenstrich. Zustand steht immer auch als Wort, Zeichen oder Linienstärke da, nie nur als Farbe.
   ============================================================= */
(function () {
  'use strict';

  /* ── Rechenkern: Hex und Farbe (ohne DOM) ─────────────────── */
  var HEX = '0123456789ABCDEF';
  function klemme(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
  function bytGueltig(z) { return typeof z === 'number' && isFinite(z) && z === Math.floor(z) && z >= 0 && z <= 255; }
  function vier(n) { var s = n.toString(2); while (s.length < 4) s = '0' + s; return s; }
  /* ein Byte: zwei Vierergruppen, je Gruppe die Hex-Ziffer; 226 ergibt 1110 0010, E und 2 */
  function byteHex(z) {
    var hoch = z >> 4, tief = z & 15;
    return {
      zahl: z, bits: vier(hoch) + vier(tief), gruppen: [vier(hoch), vier(tief)], ziffern: [HEX.charAt(hoch), HEX.charAt(tief)],
      hex: HEX.charAt(hoch) + HEX.charAt(tief),
      satz: vier(hoch) + ' ist ' + HEX.charAt(hoch) + ', ' + vier(tief) + ' ist ' + HEX.charAt(tief) + '.'
    };
  }
  function farbcode(r, g, b) { return '#' + byteHex(r).hex + byteHex(g).hex + byteHex(b).hex; }
  /* Die Farbe als Text, damit sie nie nur als Fläche da ist */
  function farbText(r, g, b) { return 'Rot ' + r + ', Grün ' + g + ', Blau ' + b; }
  function farbWort(r, g, b) {
    var c = farbcode(r, g, b);
    if (c === '#FFFFFF') return 'Weiß: alle drei Bytes sind FF, alle Bits an.';
    if (c === '#000000') return 'Schwarz: alle drei Bytes sind 00, alle Bits aus.';
    if (c === '#FF0000') return 'Reines Rot: nur das Rot-Byte ist FF.';
    if (c === '#00FF00') return 'Reines Grün: nur das Grün-Byte ist FF.';
    if (c === '#0000FF') return 'Reines Blau: nur das Blau-Byte ist FF.';
    if (c === '#E2001A') return 'Das Rot der DHBW.';
    if (r === g && g === b) return 'Ein Grau: alle drei Bytes sind gleich.';
    return '';
  }
  var MELDUNG_CODE = 'Ein Farbcode hat sechs Hex-Ziffern: 0 bis 9 und A bis F, zum Beispiel E2001A.';
  /* Farbcode prüfen: mit oder ohne #, Groß- und Kleinschreibung egal, genau sechs Hex-Ziffern */
  function pruefeFarbcode(text) {
    var t = String(text === undefined || text === null ? '' : text).replace(/\s+/g, '');
    if (t.charAt(0) === '#') t = t.slice(1);
    if (!/^[0-9a-fA-F]+$/.test(t)) return { ok: false, meldung: MELDUNG_CODE };
    if (t.length !== 6) return { ok: false, meldung: t.length < 6 ? 'Es fehlen noch Ziffern. ' + MELDUNG_CODE : 'Das sind zu viele Ziffern. ' + MELDUNG_CODE };
    t = t.toUpperCase();
    return { ok: true, r: parseInt(t.slice(0, 2), 16), g: parseInt(t.slice(2, 4), 16), b: parseInt(t.slice(4, 6), 16), code: '#' + t };
  }
  function pruefeKanal(text) {
    var t = String(text === undefined || text === null ? '' : text).replace(/\s+/g, '');
    if (t === '' || !/^\d+$/.test(t)) return { ok: false, meldung: 'Gib eine ganze Zahl von 0 bis 255 ein.' };
    var n = Number(t);
    if (n > 255) return { ok: false, meldung: 'Ein Byte reicht von 0 bis 255.' };
    return { ok: true, zahl: n };
  }
  var KANAELE = ['Rot', 'Grün', 'Blau'];
  /* alles, was der Baustein zeigt, für drei Zahlen */
  function ansichtFarbe(r, g, b) {
    var w = [r, g, b], k = w.map(byteHex);
    return {
      werte: w, kanaele: k, code: farbcode(r, g, b), text: farbText(r, g, b), wort: farbWort(r, g, b),
      satz: 'Farbcode ' + farbcode(r, g, b) + '. ' + farbText(r, g, b) + '.' + (farbWort(r, g, b) ? ' ' + farbWort(r, g, b) : '')
    };
  }

  /* ── Rechenkern: Schleife in Schleife (ohne DOM) ──────────── */
  var GRENZE_MAX = 6, GRENZE_MIN = 1;
  /* Einstellungen: Grenzen (letzter Wert von i und j) oder Würfelmodus (6 und 6, Summe 7) */
  function einstellung(a, b, wuerfel) {
    if (wuerfel) { a = 6; b = 6; }
    return { a: klemme(a, GRENZE_MIN, GRENZE_MAX), b: klemme(b, GRENZE_MIN, GRENZE_MAX), wuerfel: !!wuerfel };
  }
  function durchlaeufeInnen(a, b) { return a * b; }
  function rechnungInnen(a, b) { return a + ' mal ' + b + ' = ' + (a * b) + ' Durchläufe des inneren Rumpfs'; }
  function zeilenText(c) {
    var z = [];
    if (c.wuerfel) z.push({ ein: 0, text: 'anzahl = 0', art: 'start' });
    z.push({ ein: 0, text: 'for i in range(1, ' + (c.a + 1) + '):', art: 'i' });
    z.push({ ein: 1, text: 'for j in range(1, ' + (c.b + 1) + '):', art: 'j' });
    if (c.wuerfel) {
      z.push({ ein: 2, text: 'if i + j == 7:', art: 'if' });
      z.push({ ein: 3, text: 'anzahl = anzahl + 1', art: 'rumpf' });
      z.push({ ein: 0, text: 'print(anzahl)', art: 'ende' });
    } else z.push({ ein: 2, text: 'print(i, j)', art: 'rumpf' });
    return z;
  }
  /* Alle Durchläufe des inneren Rumpfs in der richtigen Reihenfolge */
  function durchlaeufe(c) {
    var r = [], n = 0, treffer = 0, i, j;
    for (i = 1; i <= c.a; i++) {
      for (j = 1; j <= c.b; j++) {
        n++;
        var tr = c.wuerfel && i + j === 7;
        if (tr) treffer++;
        r.push({ nr: n, i: i, j: j, neuesI: j === 1, treffer: tr, trefferBisher: treffer });
      }
    }
    return r;
  }
  function trefferGesamt(c) { return durchlaeufe(c).filter(function (d) { return d.treffer; }).length; }
  /* Satz zum Stand nach p Durchläufen (0 = am Anfang) */
  function satzSchleife(c, p) {
    var d = durchlaeufe(c);
    if (p <= 0) return 'Noch kein Durchlauf. Als Nächstes: i ist 1, j ist 1.';
    var e = d[Math.min(p, d.length) - 1];
    var s = 'Durchlauf ' + e.nr + ': i ist ' + e.i + ', j ist ' + e.j + '.';
    if (e.j === 1 && e.i > 1) s = 'Durchlauf ' + e.nr + ': i ist ' + e.i + ', und j beginnt wieder bei 1.';
    if (c.wuerfel && e.treffer) s += ' Summe 7: Treffer ' + e.trefferBisher + '.';
    if (p >= d.length) s += ' Beide Schleifen sind zu Ende' + (c.wuerfel ? ': ' + trefferGesamt(c) + ' Würfelpaare haben die Summe 7.' : '.');
    return s;
  }
  /* Welche Zeilen sind nach p Durchläufen aktiv? */
  function aktiveZeilen(c, p) {
    if (p <= 0) return [];
    var d = durchlaeufe(c), e = d[Math.min(p, d.length) - 1], z = zeilenText(c), r = [];
    z.forEach(function (x, k) {
      if (x.art === 'i' && e.neuesI) r.push(k);
      else if (x.art === 'j') r.push(k);
      else if (x.art === 'if') r.push(k);
      else if (x.art === 'ende' && p >= d.length) r.push(k);
      else if (x.art === 'rumpf' && (!c.wuerfel || e.treffer)) r.push(k);
    });
    return r;
  }

  /* ── Rechenkern: Sprünge mit range (ohne DOM) ─────────────── */
  var SPRUNG_MAX = 12, SCHRITT_MAX = 3;
  /* die Werte von range(start, stopp, schritt); null bei Schritt 0 (ValueError) */
  function rangeWerte(start, stopp, schritt) {
    if (schritt === 0) return null;
    var r = [], i;
    for (i = start; schritt > 0 ? i < stopp : i > stopp; i += schritt) r.push(i);
    return r;
  }
  function rangeText(start, stopp, schritt) { return 'range(' + start + ', ' + stopp + ', ' + schritt + ')'; }
  function satzSprung(start, stopp, schritt) {
    var w = rangeWerte(start, stopp, schritt), t = rangeText(start, stopp, schritt);
    if (w === null) return t + ': ValueError, der Schritt darf nicht 0 sein.';
    if (!w.length) return t + ' ergibt keine Zahl. Der Rumpf läuft nie.';
    return t + ' ergibt ' + w.join(', ') + '. Der Stoppwert ' + stopp + ' gehört nicht dazu.';
  }

  /* ── Rechenkern: XOR-Geheimschrift (ohne DOM) ─────────────── */
  var A_BIS_Z = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function zahlVon(buchstabe) { return A_BIS_Z.indexOf(buchstabe) + 1; }
  /* 1 bis 26 sind Buchstaben, alles andere (0 und 27 bis 31) bekommt ein Fragezeichen */
  function buchstabeVon(zahl) { return zahl >= 1 && zahl <= 26 ? A_BIS_Z.charAt(zahl - 1) : '?'; }
  function fuenf(n) { var s = n.toString(2); while (s.length < 5) s = '0' + s; return s; }
  /* XOR spaltenweise: jede Stelle für sich, genau eins von beiden ergibt 1 */
  function xorBits(a, b) {
    var r = '';
    for (var k = 0; k < a.length; k++) r += a.charAt(k) !== b.charAt(k) ? '1' : '0';
    return r;
  }
  function xorZahl(a, b) { return parseInt(xorBits(fuenf(a), fuenf(b)), 2); }
  function keinBuchstabe(z) { return 'Für ' + z + ' gibt es keinen Buchstaben. Er bleibt als Zahl stehen.'; }
  /* Eine Spalte: Zahl, Bits, Schlüssel, Ergebnis */
  function spalte(zahl, schluessel) {
    var e = xorZahl(zahl, schluessel);
    return {
      zahl: zahl, buchstabe: buchstabeVon(zahl), bits: fuenf(zahl), schluesselBits: fuenf(schluessel),
      ergebnis: e, ergebnisBits: fuenf(e), ergebnisBuchstabe: buchstabeVon(e), hatBuchstabe: e >= 1 && e <= 26
    };
  }
  /* Wort verschlüsseln: xor5('HALLO', 13) ergibt die Spalten, Geheimtext ELAAB */
  function xor5(wort, schluessel) {
    var s = [], k;
    for (k = 0; k < wort.length; k++) s.push(spalte(zahlVon(wort.charAt(k)), schluessel));
    return {
      wort: wort, schluessel: schluessel, spalten: s,
      zahlen: s.map(function (x) { return x.ergebnis; }),
      text: s.map(function (x) { return x.ergebnisBuchstabe; }).join('')
    };
  }
  /* Noch einmal mit demselben Schlüssel, aber mit den Zahlen des Geheimtextes (so geht es immer, auch bei 0 und 27 bis 31) */
  function nocheinmal(ergebnis) {
    var s = ergebnis.zahlen.map(function (z) { return spalte(z, ergebnis.schluessel); });
    return { schluessel: ergebnis.schluessel, spalten: s, zahlen: s.map(function (x) { return x.ergebnis; }), text: s.map(function (x) { return x.ergebnisBuchstabe; }).join('') };
  }
  var MELDUNG_WORT = 'Schreib 1 bis 6 Buchstaben von A bis Z. Umlaute und Zahlen gehen nicht.';
  function pruefeWort(text) {
    var t = String(text === undefined || text === null ? '' : text).replace(/\s+/g, '');
    if (t === '') return { ok: false, meldung: MELDUNG_WORT };
    t = t.toUpperCase();
    if (!/^[A-Z]+$/.test(t)) return { ok: false, meldung: MELDUNG_WORT };
    if (t.length > 6) return { ok: false, meldung: 'Das Wort ist zu lang. ' + MELDUNG_WORT };
    return { ok: true, wort: t };
  }
  function pruefeSchluessel(text) {
    var t = String(text === undefined || text === null ? '' : text).replace(/\s+/g, '');
    if (t === '' || !/^\d+$/.test(t)) return { ok: false, meldung: 'Der Schlüssel ist eine ganze Zahl von 0 bis 31.' };
    var n = Number(t);
    if (n > 31) return { ok: false, meldung: 'Fünf Bit reichen nur von 0 bis 31.' };
    return { ok: true, zahl: n };
  }
  function schluesselHinweis(k) { return k === 0 ? 'Dieser Schlüssel ändert nichts.' : ''; }
  function satzXor(e, zweite) {
    var s = 'Wort ' + e.wort + ', Schlüssel ' + e.schluessel + ' (' + fuenf(e.schluessel) + '). Ergebnis als Zahlen: ' + e.zahlen.join(', ') + ', als Buchstaben: ' + e.text + '.';
    if (zweite) s += ' Noch einmal mit demselben Schlüssel ergibt ' + zweite.text + '.';
    return s;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      HEX: HEX, KANAELE: KANAELE, klemme: klemme, bytGueltig: bytGueltig, byteHex: byteHex, farbcode: farbcode, farbText: farbText, farbWort: farbWort,
      pruefeFarbcode: pruefeFarbcode, pruefeKanal: pruefeKanal, ansichtFarbe: ansichtFarbe, MELDUNG_CODE: MELDUNG_CODE,
      GRENZE_MAX: GRENZE_MAX, GRENZE_MIN: GRENZE_MIN, einstellung: einstellung, durchlaeufeInnen: durchlaeufeInnen, rechnungInnen: rechnungInnen,
      zeilenText: zeilenText, durchlaeufe: durchlaeufe, trefferGesamt: trefferGesamt, satzSchleife: satzSchleife, aktiveZeilen: aktiveZeilen,
      SPRUNG_MAX: SPRUNG_MAX, SCHRITT_MAX: SCHRITT_MAX, rangeWerte: rangeWerte, rangeText: rangeText, satzSprung: satzSprung,
      zahlVon: zahlVon, buchstabeVon: buchstabeVon, fuenf: fuenf, xorBits: xorBits, xorZahl: xorZahl, keinBuchstabe: keinBuchstabe, spalte: spalte, xor5: xor5,
      nocheinmal: nocheinmal, pruefeWort: pruefeWort, pruefeSchluessel: pruefeSchluessel, schluesselHinweis: schluesselHinweis, satzXor: satzXor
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
  /* Kartenfuß: links die Rückmeldung (zugleich die Ansage für Vorleseprogramme), rechts die Knöpfe */
  function fuss(sag, knoepfe) { return el('div', { class: 'k-karte__fuss k-karte__fuss--hoch' }, [sag, knoepfe.length ? el('div', { class: 'k-karte__knoepfe' }, knoepfe) : null]); }
  function sagEl() { return el('p', { class: 'k-karte__sag', role: 'status', 'aria-live': 'polite' }); }
  function schalterKnopf(text, fn) {
    var b = el('button', { type: 'button', class: 'b-schalter', role: 'switch', 'aria-checked': 'false' }, [el('span', { class: 'b-schalter__hebel', 'aria-hidden': 'true' }), el('span', { text: text })]);
    b.addEventListener('click', fn);
    return b;
  }
  function stepper(name, label, wert, lo, hi, fn) {
    var minus = el('button', { type: 'button', text: '−', 'aria-label': label + ' verkleinern' });
    var plus = el('button', { type: 'button', text: '+', 'aria-label': label + ' vergrößern' });
    var zeigt = el('output', { 'aria-label': label });
    var w = wert, gesperrt = false;
    function male() { zeigt.textContent = String(w); sperre(minus, gesperrt || w <= lo); sperre(plus, gesperrt || w >= hi); }
    function setze(x) { w = klemme(x, lo, hi); male(); }
    minus.addEventListener('click', function () { if (!gesperrt && w > lo) { setze(w - 1); fn(w); } });
    plus.addEventListener('click', function () { if (!gesperrt && w < hi) { setze(w + 1); fn(w); } });
    male();
    return {
      zeile: el('div', { class: 'b-stufe', role: 'group', 'aria-label': label }, [el('span', { text: name }), el('span', { class: 'b-stufe__rahmen' }, [minus, zeigt, plus])]),
      setze: setze, sperre: function (aus) { gesperrt = !!aus; male(); }
    };
  }
  function haenge(host, teile) { teile.forEach(function (x) { host.appendChild(x); }); }

  /* ── hexfarbe ─────────────────────────────────────────────── */
  function initHexfarbe(host) {
    var id = 'v06-hex-' + (++nr);
    var w = [226, 0, 26];
    host.textContent = '';
    var regler = [], zahlfelder = [], gruppen = [], ziffern = [];
    var sag = sagEl();
    function melde(text) { sag.textContent = text; }
    var zeilen = KANAELE.map(function (name, k) {
      var r = el('input', { type: 'range', id: id + '-r' + k, class: 'b-regler v06-regler', min: '0', max: '255', step: '1', 'aria-label': name + ', Regler von 0 bis 255' });
      var f = el('input', { type: 'number', id: id + '-n' + k, class: 'b-feld b-feld--zahl', min: '0', max: '255', step: '1', inputmode: 'numeric', 'aria-label': name + ', Zahl von 0 bis 255' });
      r.value = String(w[k]); f.value = String(w[k]);
      r.addEventListener('input', function () { w[k] = Number(r.value); f.value = r.value; f.removeAttribute('aria-invalid'); zeige(); });
      f.addEventListener('input', function () {
        var p = pruefeKanal(f.value);
        if (p.ok) { w[k] = p.zahl; r.value = String(p.zahl); f.removeAttribute('aria-invalid'); zeige(); }
        else { f.setAttribute('aria-invalid', 'true'); melde(p.meldung); }
      });
      f.addEventListener('change', function () { var falsch = f.hasAttribute('aria-invalid'); f.value = String(w[k]); f.removeAttribute('aria-invalid'); if (falsch) zeige(); });
      regler.push(r); zahlfelder.push(f);
      var bits = el('td', { class: 'v06-farbe__bits' }), hex = el('td', { class: 'v06-farbe__hex' });
      gruppen.push(bits); ziffern.push(hex);
      return el('tr', {}, [el('th', { scope: 'row' }, [el('label', { for: id + '-r' + k, text: name })]), el('td', { class: 'v06-farbe__regler' }, [r]), el('td', {}, [f]), bits, hex]);
    });
    var codeFeld = el('input', { type: 'text', id: id + '-code', class: 'b-feld v06-farbe__code', maxlength: '9', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Farbcode eintippen', 'aria-describedby': id + '-codehilfe' });
    codeFeld.addEventListener('input', function () {
      var p = pruefeFarbcode(codeFeld.value);
      if (p.ok) { w = [p.r, p.g, p.b]; codeFeld.removeAttribute('aria-invalid'); zeige(true); }
      else { codeFeld.setAttribute('aria-invalid', 'true'); melde(p.meldung); }
    });
    codeFeld.addEventListener('change', function () { codeFeld.value = farbcode(w[0], w[1], w[2]); if (codeFeld.hasAttribute('aria-invalid')) { codeFeld.removeAttribute('aria-invalid'); zeige(); } });
    var fl = el('div', { class: 'v06-flaeche', role: 'img' });
    function zeige(vomCode) {
      var a = ansichtFarbe(w[0], w[1], w[2]);
      for (var k = 0; k < 3; k++) {
        if (document.activeElement !== regler[k]) regler[k].value = String(w[k]);
        if (document.activeElement !== zahlfelder[k]) zahlfelder[k].value = String(w[k]);
        zahlfelder[k].removeAttribute('aria-invalid');
        gruppen[k].textContent = a.kanaele[k].gruppen.join(' ');
        ziffern[k].textContent = a.kanaele[k].hex;
      }
      if (!vomCode) { codeFeld.value = a.code; codeFeld.removeAttribute('aria-invalid'); }
      fl.style.backgroundColor = 'rgb(' + w[0] + ',' + w[1] + ',' + w[2] + ')';
      fl.setAttribute('aria-label', 'Farbfläche: ' + a.text);
      sag.textContent = '';
      sag.appendChild(el('strong', { class: 'v06-codegross', text: a.code }));
      sag.appendChild(document.createTextNode(': ' + a.text + '.' + (a.wort ? ' ' + a.wort : '')));
    }
    zeige();
    haenge(host, [
      el('div', { class: 'v06-farbe' }, [
        el('div', { class: 'v06-farbe__links' }, [fl, codeFeld,
          el('span', { id: id + '-codehilfe', class: 'k-sr', text: 'Sechs Hex-Ziffern, zum Beispiel E2001A. Groß oder klein ist egal.' })]),
        el('table', { class: 'v06-farbe__tafel' }, [
          el('thead', {}, [el('tr', {}, [['Farbe', true], ['Regler', true], ['Dezimal'], ['Binär'], ['Hex']].map(function (s) {
            return el('th', { scope: 'col' }, [s[1] ? el('span', { class: 'k-sr', text: s[0] }) : s[0]]);
          }))]),
          el('tbody', {}, zeilen)
        ])
      ]),
      fuss(sag, [])
    ]);
  }

  /* ── doppelschleife ───────────────────────────────────────── */
  function initDoppelschleife(host) {
    var a = 3, b = 4, wuerfel = false, p = 0, c = einstellung(a, b, wuerfel), d = durchlaeufe(c);
    host.textContent = '';
    var sI = stepper('i bis', 'Grenze für i', a, GRENZE_MIN, GRENZE_MAX, function (x) { a = x; reset(); });
    var sJ = stepper('j bis', 'Grenze für j', b, GRENZE_MIN, GRENZE_MAX, function (x) { b = x; reset(); });
    var sw = schalterKnopf('Würfelpaare (6 mal 6) mit Summe 7', function () { wuerfel = !wuerfel; reset(); });
    var codeEl = el('div', { class: 'b-code__zeilen', role: 'region', 'aria-label': 'Das Programm, die zuletzt ausgeführten Zeilen sind markiert', tabindex: '0' });
    var einer = aktion('Ein Schritt', true), ende = aktion('Bis zum Ende'), zurueck = aktion('Von vorn');
    var rechnungEl = el('p', { class: 'b-klein v06-rechnung' });
    var rasterHost = el('div', { class: 'v06-raster-host' });
    var sag = sagEl();
    function zeige() {
      var zl = zeilenText(c), akt = aktiveZeilen(c, p), fertig = p >= d.length;
      codeEl.textContent = '';
      zl.forEach(function (z, k) {
        var an = akt.indexOf(k) >= 0;
        var r = el('div', { class: 'b-zeile v06-zeile' + (an ? ' is-jetzt' : '') }, [el('span', { text: new Array(z.ein + 1).join('    ') + z.text })]);
        if (an) r.setAttribute('aria-current', 'true');
        codeEl.appendChild(r);
      });
      /* Raster: immer 6 mal 6, damit es beim Ändern der Grenzen nicht wächst; Zellen außerhalb der Grenzen sind leer */
      var cur = p > 0 ? d[p - 1] : null, reihen = [], i, j;
      var kopf = [el('th', { scope: 'col', class: 'v06-raster__ecke', text: 'i \\ j' })];
      for (j = 1; j <= GRENZE_MAX; j++) kopf.push(el('th', { scope: 'col', class: j > c.b ? 'is-zu' : '', text: String(j) }));
      for (i = 1; i <= GRENZE_MAX; i++) {
        var zellen = [el('th', { scope: 'row', class: i > c.a ? 'is-zu' : '', text: String(i) })];
        for (j = 1; j <= GRENZE_MAX; j++) {
          if (i > c.a || j > c.b) { zellen.push(el('td', { class: 'is-zu', 'aria-label': 'außerhalb der Grenzen' })); continue; }
          var idx = (i - 1) * c.b + (j - 1), e = d[idx], getan = idx < p, jetztZ = cur && cur.i === i && cur.j === j;
          var z = el('td', { class: 'v06-zelle' + (getan ? ' is-getan' : '') + (jetztZ ? ' is-jetzt' : '') + (getan && e.treffer ? ' is-treffer' : '') });
          if (getan) z.appendChild(el('span', { class: 'v06-zelle__nr', text: String(e.nr) }));
          if (getan && e.treffer) z.appendChild(el('span', { class: 'v06-zelle__marke', text: 'Summe 7' }));
          if (jetztZ) z.setAttribute('aria-current', 'true');
          z.setAttribute('aria-label', 'i ' + i + ', j ' + j + ': ' + (getan ? 'Durchlauf ' + e.nr + (e.treffer ? ', Summe 7' : '') : 'noch nicht dran'));
          zellen.push(z);
        }
        reihen.push(el('tr', {}, zellen));
      }
      rasterHost.textContent = '';
      rasterHost.appendChild(el('table', { class: 'v06-raster' }, [
        el('caption', { class: 'k-sr', text: 'Raster der Durchläufe. Die Zeilen sind die Werte von i, die Spalten die Werte von j. In jeder erledigten Zelle steht die Nummer des Durchlaufs.' }),
        el('thead', {}, [el('tr', {}, kopf)]), el('tbody', {}, reihen)
      ]));
      /* Die Rechnung erst nach dem letzten Durchlauf, sonst steht die Antwort auf die Vermutung schon da */
      rechnungEl.textContent = '';
      if (c.wuerfel) rechnungEl.appendChild(el('span', { class: 'v06-zaehler', text: 'Treffer bisher: ' + (cur ? cur.trefferBisher : 0) + ' (Würfelpaare mit Summe 7)' }));
      if (fertig) rechnungEl.appendChild(el('strong', { text: rechnungInnen(c.a, c.b) + '.' }));
      sw.setAttribute('aria-checked', wuerfel ? 'true' : 'false');
      sI.sperre(wuerfel); sJ.sperre(wuerfel);
      sperre(einer, fertig); sperre(ende, fertig); sperre(zurueck, p === 0);
      sag.textContent = p === 0 ? 'Noch kein Durchlauf.' : satzSchleife(c, p);
    }
    function reset() {
      c = einstellung(a, b, wuerfel); d = durchlaeufe(c); p = 0;
      sI.setze(c.a); sJ.setze(c.b);
      zeige();
    }
    einer.addEventListener('click', function () { if (p >= d.length) return; p++; zeige(); });
    ende.addEventListener('click', function () { if (p >= d.length) return; p = d.length; zeige(); });
    zurueck.addEventListener('click', function () { if (p === 0) return; p = 0; zeige(); });
    reset();
    haenge(host, [
      el('div', { class: 'b-reihe' }, [sI.zeile, sJ.zeile, sw]),
      el('div', { class: 'v06-doppel' }, [
        el('div', { class: 'b-spalte' }, [el('div', { class: 'b-code v06-prog' }, [codeEl]), rechnungEl]),
        rasterHost
      ]),
      fuss(sag, [einer, ende, zurueck])
    ]);
  }

  /* ── sprung ───────────────────────────────────────────────── */
  function initSprung(host) {
    var start = 0, stopp = 11, schritt = 3;
    host.textContent = '';
    var codeEl = el('p', { class: 'b-mono v06-sprung__code' });
    var feld = el('ol', { class: 'b-streifen v06-sprung__feld', 'aria-hidden': 'true' });
    var sag = sagEl();
    function zeige() {
      var w = rangeWerte(start, stopp, schritt) || [], i;
      codeEl.textContent = 'for i in ' + rangeText(start, stopp, schritt) + ':';
      feld.textContent = '';
      for (i = 0; i <= SPRUNG_MAX; i++) {
        var k = w.indexOf(i), istStopp = i === stopp;
        feld.appendChild(el('li', { class: 'b-kasten v06-sprung__zelle' + (k >= 0 ? ' is-an is-dabei' : istStopp ? ' is-stopp' : '') }, [
          String(i), el('small', { text: k >= 0 ? (k + 1) + '.' : (istStopp ? 'Stopp' : '') })
        ]));
      }
      sag.textContent = satzSprung(start, stopp, schritt);
    }
    var s1 = stepper('Start', 'Start', start, 0, SPRUNG_MAX, function (x) { start = x; zeige(); });
    var s2 = stepper('Stopp', 'Stopp', stopp, 0, SPRUNG_MAX, function (x) { stopp = x; zeige(); });
    var s3 = stepper('Schritt', 'Schritt', schritt, -SCHRITT_MAX, SCHRITT_MAX, function (x) { schritt = x; zeige(); });
    zeige();
    haenge(host, [el('div', { class: 'b-reihe' }, [s1.zeile, s2.zeile, s3.zeile]), codeEl, feld, fuss(sag, [])]);
  }

  /* ── xorschrift ───────────────────────────────────────────── */
  function initXorschrift(host) {
    var id = 'v06-xor-' + (++nr);
    var wort = 'HALLO', key = 13, zweite = false;
    host.textContent = '';
    var wortFeld = el('input', { type: 'text', id: id + '-wort', class: 'b-feld v06-wort', maxlength: '8', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Wort aus 1 bis 6 Buchstaben', 'aria-describedby': id + '-wortHilfe' });
    wortFeld.value = wort;
    var schlFeld = el('input', { type: 'number', id: id + '-schl', class: 'b-feld b-feld--zahl', min: '0', max: '31', step: '1', inputmode: 'numeric', 'aria-label': 'Schlüssel als Zahl von 0 bis 31' });
    schlFeld.value = String(key);
    var sag = sagEl();
    var kipp = [];
    var kippHost = el('div', { class: 'b-bits v06-schl', role: 'group', 'aria-label': 'Fünf Schalter für den Schlüssel, links der Stellenwert 16, rechts 1' });
    [16, 8, 4, 2, 1].forEach(function (wert) {
      var zf = el('span');
      var bt = el('button', { type: 'button', class: 'b-bit v06-bit', role: 'switch', 'aria-checked': 'false', 'aria-label': 'Schlüssel, Stellenwert ' + wert }, [el('small', { text: String(wert) }), zf]);
      bt.addEventListener('click', function () { key = key ^ wert; zweite = false; schlFeld.removeAttribute('aria-invalid'); zeige(); });
      kipp.push({ b: bt, z: zf, wert: wert });
      kippHost.appendChild(bt);
    });
    wortFeld.addEventListener('input', function () {
      var pw = pruefeWort(wortFeld.value);
      if (pw.ok) { wort = pw.wort; zweite = false; wortFeld.removeAttribute('aria-invalid'); zeige(); }
      else { wortFeld.setAttribute('aria-invalid', 'true'); sag.textContent = pw.meldung; }
    });
    wortFeld.addEventListener('change', function () { var falsch = wortFeld.hasAttribute('aria-invalid'); wortFeld.value = wort; wortFeld.removeAttribute('aria-invalid'); if (falsch) zeige(); });
    schlFeld.addEventListener('input', function () {
      var ps = pruefeSchluessel(schlFeld.value);
      if (ps.ok) { key = ps.zahl; zweite = false; schlFeld.removeAttribute('aria-invalid'); zeige(); }
      else { schlFeld.setAttribute('aria-invalid', 'true'); sag.textContent = ps.meldung; }
    });
    schlFeld.addEventListener('change', function () { var falsch = schlFeld.hasAttribute('aria-invalid'); schlFeld.value = String(key); schlFeld.removeAttribute('aria-invalid'); if (falsch) zeige(); });
    var nochmal = aktion('', true);
    nochmal.classList.add('v06-nochmal');
    nochmal.addEventListener('click', function () { zweite = !zweite; zeige(); });
    var tabHost = el('div', { class: 'b-tafel v06-xor-host', tabindex: '0', role: 'region', 'aria-label': 'Verschlüsselung Buchstabe für Buchstabe' });
    /* Buchstabe und Zahl in einer Zelle */
    function paar(buchstabe, zahl, kein) { return [el('span', { class: 'v06-xor__buch' + (kein ? ' is-kein' : ''), text: buchstabe }), el('span', { class: 'v06-xor__zahl', text: String(zahl) })]; }
    function baueTafel(titel, spalten) {
      function zeile(name, fn, klasse) {
        return el('tr', { class: klasse || '' }, [el('th', { scope: 'row', text: name })].concat(spalten.map(function (s) {
          var inhalt = fn(s);
          return el('td', {}, typeof inhalt === 'string' ? [inhalt] : inhalt);
        })));
      }
      return el('table', { class: 'v06-xor' }, [
        el('caption', { class: 'k-sr', text: titel }),
        el('tbody', {}, [
          zeile(zweite ? 'Geheimtext' : 'Nachricht', function (s) { return paar(s.buchstabe, s.zahl); }),
          zeile('als Bits', function (s) { return s.bits; }),
          zeile('Schlüssel', function (s) { return s.schluesselBits; }),
          zeile('XOR', function (s) { return s.ergebnisBits; }, 'v06-xor__ergebnis'),
          zeile(zweite ? 'Nachricht' : 'Geheimtext', function (s) { return paar(s.ergebnisBuchstabe, s.ergebnis, !s.hatBuchstabe); }, 'v06-xor__ergebnis v06-xor__text')
        ])
      ]);
    }
    /* der Pfeil ist nur Zeichen; vorgelesen wird das Wort */
    function pfeil(wortDazu) { return [el('span', { 'aria-hidden': 'true', text: ' → ' }), el('span', { class: 'k-sr', text: ', ' + wortDazu + ' ' })]; }
    function zeige() {
      var e = xor5(wort, key), z2 = zweite ? nocheinmal(e) : null;
      kipp.forEach(function (x) {
        var on = (key & x.wert) !== 0;
        x.b.setAttribute('aria-checked', on ? 'true' : 'false'); x.z.textContent = on ? '1' : '0';
      });
      if (document.activeElement !== schlFeld) schlFeld.value = String(key);
      if (document.activeElement !== wortFeld) wortFeld.value = wort;
      tabHost.textContent = '';
      tabHost.appendChild(z2 ? baueTafel('Noch einmal mit demselben Schlüssel verknüpft: Das Wort ist zurück', z2.spalten)
        : baueTafel('Wort ' + wort + ' mit dem Schlüssel ' + fuenf(key) + ' verschlüsselt', e.spalten));
      var kein = e.spalten.filter(function (s) { return !s.hatBuchstabe; });
      var kette = el('span', { class: 'b-mono v06-kette' }, [wort].concat(pfeil('Geheimtext:'), [e.text], z2 ? pfeil('danach:').concat([z2.text]) : []));
      var hinweis = kein.length ? keinBuchstabe(kein[0].ergebnis) : schluesselHinweis(key);
      sag.textContent = '';
      haenge(sag, [kette].concat(hinweis ? [el('span', { class: 'v06-hinweis', text: hinweis })] : []));
      nochmal.textContent = zweite ? 'Zurück zum Wort' : 'Noch einmal mit demselben Schlüssel';
    }
    zeige();
    haenge(host, [
      el('div', { class: 'b-reihe' }, [
        el('span', { class: 'b-angabe' }, [el('label', { for: id + '-wort', text: 'Wort' }), wortFeld]),
        el('span', { class: 'b-angabe' }, [el('span', { text: 'Schlüssel' }), kippHost, el('span', { 'aria-hidden': 'true', text: '=' }), schlFeld]),
        el('span', { id: id + '-wortHilfe', class: 'k-sr', text: 'A bis Z. A ist 1, B ist 2, bis Z ist 26.' })
      ]),
      tabHost,
      fuss(sag, [nochmal])
    ]);
  }

  function init() {
    var map = { hexfarbe: initHexfarbe, doppelschleife: initDoppelschleife, sprung: initSprung, xorschrift: initXorschrift };
    Object.keys(map).forEach(function (k) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-explorable="' + k + '"]'), function (host) {
        if (host._v06) return;
        host._v06 = true;
        map[k](host);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
