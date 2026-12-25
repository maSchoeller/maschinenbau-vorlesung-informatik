/* =============================================================
   explorables-v11.js – interaktive Bausteine für Termin 11 (Geheimbotschaften)
     data-explorable="zeichen"     Zeichen tippen, je Zeichen Zahl, Byte und Hex
     data-explorable="scheibe"     zwei Alphabete auf einer drehbaren Scheibe (ziehen, Knöpfe, Pfeiltasten) mit eigenem Text
     data-explorable="durchgehen"  for zeichen in text: Runde für Runde
     data-explorable="ordchr"      einen Buchstaben wählen: ord, chr und ord minus 65
   Eigenständig wie alle explorables-vNN.js. Der Rechenkern steht oben und ist ohne Browser prüfbar (module.exports).
   ============================================================= */
(function () {
  'use strict';

  var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var MAX_ZEICHEN = 6, MAX_TEXT = 12, MAX_WORT = 6;

  /* ── Rechenkern ───────────────────────────────────────────── */
  function rest(k) { return ((k % 26) + 26) % 26; }
  function schiebe(zeichen, k) {
    var i = ABC.indexOf(zeichen);
    return i < 0 ? zeichen : ABC.charAt(rest(i + k));
  }
  function verschluessle(text, k) { return String(text).split('').map(function (z) { return schiebe(z, k); }).join(''); }
  /* nur A bis Z und Leerzeichen, groß, höchstens max */
  function saeubere(text, max) { return String(text || '').toUpperCase().replace(/[^A-Z ]/g, '').slice(0, max); }
  function karten(text) {
    return String(text || '').slice(0, MAX_ZEICHEN).split('').map(function (z) {
      var c = z.charCodeAt(0);
      if (c < 32 || c > 126) return { zeichen: z, code: null, bits: '', hex: '' };
      var b = ('0000000' + c.toString(2)).slice(-8);
      return { zeichen: z, code: c, bits: b.slice(0, 4) + ' ' + b.slice(4), hex: ('0' + c.toString(16).toUpperCase()).slice(-2) };
    });
  }
  /* die Runden von „neu = neu + zeichen + zeichen“ */
  function runden(text) {
    var neu = '';
    return String(text).split('').map(function (z) { neu += z + z; return { zeichen: z, neu: neu }; });
  }
  /* aus dem Drehwinkel (Grad im Uhrzeigersinn gegen den Start) die Zahl der Schritte */
  function schritteAusWinkel(grad) { return Math.round(grad / (360 / 26)); }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ABC: ABC, rest: rest, schiebe: schiebe, verschluessle: verschluessle, saeubere: saeubere, karten: karten, runden: runden, schritteAusWinkel: schritteAusWinkel };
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
  function svg(tag, attrs, text) {
    var n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function aktion(text, haupt) { return el('button', { type: 'button', class: 'b-knopf' + (haupt ? ' b-knopf--haupt' : ''), text: text }); }
  function sperre(b, aus) { b.setAttribute('aria-disabled', aus ? 'true' : 'false'); }
  function feld(label, wert, max, klasse) {
    var id = 'v11-feld-' + (++nr);
    var i = el('input', { type: 'text', id: id, class: 'b-feld ' + klasse, autocomplete: 'off', spellcheck: 'false', autocapitalize: 'characters', maxlength: String(max) });
    i.value = wert;
    return { input: i, zeile: el('span', { class: 'b-angabe' }, [el('label', { for: id, text: label }), i]) };
  }
  /* Stufe: Name, Zurück, Wert, Weiter */
  function stufe(name, zeichen, labels) {
    var minus = el('button', { type: 'button', text: zeichen[0], 'aria-label': labels[0] });
    var plus = el('button', { type: 'button', text: zeichen[1], 'aria-label': labels[1] });
    var wert = el('output', { 'aria-live': 'off' });
    return { minus: minus, plus: plus, wert: wert, zeile: el('div', { class: 'b-stufe', role: 'group', 'aria-label': name }, [el('span', { text: name }), el('span', { class: 'b-stufe__rahmen' }, [minus, wert, plus])]) };
  }
  /* Kartenfuß: links die Rückmeldung (zugleich die Ansage für Vorleseprogramme), rechts die Knöpfe */
  function fuss(sag, knoepfe) { return el('div', { class: 'k-karte__fuss k-karte__fuss--hoch' }, [sag, knoepfe.length ? el('div', { class: 'k-karte__knoepfe' }, knoepfe) : null]); }
  function sagEl() { return el('p', { class: 'k-karte__sag', role: 'status', 'aria-live': 'polite' }); }
  function haenge(host, teile) { teile.forEach(function (x) { host.appendChild(x); }); }

  /* ── zeichen ──────────────────────────────────────────────── */
  function initZeichen(host) {
    host.textContent = '';
    var f = feld('Deine Zeichen', 'A', MAX_ZEICHEN, 'v11-feld--kurz');
    f.input.setAttribute('autocapitalize', 'off');
    var liste = el('ul', { class: 'b-streifen v11-karten' }), sag = sagEl();
    function zeige() {
      var k = karten(f.input.value);
      liste.textContent = '';
      /* immer gleich viele Plätze, damit nichts springt */
      for (var i = 0; i < MAX_ZEICHEN; i++) {
        var x = k[i];
        liste.appendChild(x ? el('li', { class: 'b-kasten v11-karte' }, [
          el('span', { class: 'v11-karte__zeichen', text: x.zeichen === ' ' ? '␣' : x.zeichen }),
          el('span', { class: 'v11-karte__code', text: x.code === null ? '?' : String(x.code) }),
          el('small', { text: x.code === null ? 'kein ASCII' : x.bits }),
          el('small', { text: x.code === null ? '' : 'Hex ' + x.hex })
        ]) : el('li', { class: 'b-kasten v11-leer', 'aria-hidden': 'true' }));
      }
      sag.textContent = k.map(function (x) { return (x.zeichen === ' ' ? '␣' : x.zeichen) + ' ist ' + (x.code === null ? 'kein ASCII-Zeichen' : x.code); }).join(', ') || 'Tipp oben ein Zeichen ein.';
    }
    f.input.addEventListener('input', zeige);
    zeige();
    haenge(host, [el('div', { class: 'b-reihe' }, [f.zeile]), liste, fuss(sag, [])]);
  }

  /* ── scheibe ──────────────────────────────────────────────── */
  function ring(g, radius, klasse) {
    ABC.split('').forEach(function (b, i) {
      var w = i * 2 * Math.PI / 26;
      var x = radius * Math.sin(w), y = -radius * Math.cos(w);
      g.appendChild(svg('text', { x: x.toFixed(2), y: y.toFixed(2), class: klasse, 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: 'rotate(' + (i * 360 / 26).toFixed(3) + ' ' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' }, b));
    });
  }
  function initScheibe(host) {
    var k = 3, zurueck = false;
    host.textContent = '';
    var bild = svg('svg', { viewBox: '-160 -160 320 320', class: 'v11-rad', role: 'slider', tabindex: '0', 'aria-label': 'Schlüssel der Scheibe', 'aria-valuemin': '0', 'aria-valuemax': '25' });
    bild.appendChild(svg('circle', { r: '156', class: 'v11-rad__aussen' }));
    var aussen = svg('g', {}); ring(aussen, 140, 'v11-rad__klar'); bild.appendChild(aussen);
    bild.appendChild(svg('circle', { r: '122', class: 'v11-rad__innen' }));
    var innen = svg('g', {}); ring(innen, 104, 'v11-rad__geheim'); bild.appendChild(innen);
    bild.appendChild(svg('path', { d: 'M -11 -158 H 11 V -91 H -11 Z', class: 'v11-rad__marke' }));
    var paar = svg('text', { y: '0', class: 'v11-rad__paar', 'text-anchor': 'middle', 'dominant-baseline': 'central' });
    bild.appendChild(paar);

    var s = stufe('Schlüssel', ['−', '+'], ['Schlüssel verkleinern', 'Schlüssel vergrößern']);
    var vor = el('button', { type: 'button', text: 'Verschlüsseln' }), rueck = el('button', { type: 'button', text: 'Entschlüsseln' });
    var f = feld('Dein Text', 'HALLO', MAX_TEXT, 'v11-feld--text');
    f.input.setAttribute('aria-label', 'Dein Text (bis ' + MAX_TEXT + ' Zeichen)');
    var ergebnis = el('strong', { class: 'v11-ergebnis' });
    var sag = sagEl();

    function zeige() {
      /* innen steht unter jedem Klarbuchstaben der Geheimbuchstabe: um k gegen den Uhrzeigersinn gedreht */
      innen.setAttribute('transform', 'rotate(' + (-k * 360 / 26).toFixed(3) + ')');
      paar.textContent = 'A → ' + schiebe('A', k);
      s.wert.textContent = String(k);
      bild.setAttribute('aria-valuenow', String(k));
      bild.setAttribute('aria-valuetext', 'Schlüssel ' + k + ', A wird ' + schiebe('A', k));
      vor.setAttribute('aria-pressed', String(!zurueck));
      rueck.setAttribute('aria-pressed', String(zurueck));
      var t = saeubere(f.input.value, MAX_TEXT);
      ergebnis.textContent = verschluessle(t, zurueck ? -k : k) || ' ';
      sag.textContent = '';
      sag.appendChild(document.createTextNode('Schlüssel ' + k + '. ' + (zurueck ? 'Klartext' : 'Geheimtext') + ': '));
      sag.appendChild(ergebnis);
    }
    function setze(neu) { k = rest(neu); zeige(); }
    s.minus.addEventListener('click', function () { setze(k - 1); });
    s.plus.addEventListener('click', function () { setze(k + 1); });
    vor.addEventListener('click', function () { zurueck = false; zeige(); });
    rueck.addEventListener('click', function () { zurueck = true; zeige(); });
    f.input.addEventListener('input', function () {
      var t = saeubere(f.input.value, MAX_TEXT);
      if (f.input.value !== t) f.input.value = t;
      zeige();
    });
    bild.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
      if (e.key === 'Home') { e.preventDefault(); setze(0); return; }
      if (e.key === 'End') { e.preventDefault(); setze(25); return; }
      if (d) { e.preventDefault(); e.stopPropagation(); setze(k + d); }
    });
    /* Ziehen: die innere Scheibe folgt dem Finger */
    var start = null;
    function winkel(e) {
      var r = bild.getBoundingClientRect();
      return Math.atan2(e.clientX - (r.left + r.width / 2), (r.top + r.height / 2) - e.clientY) * 180 / Math.PI;
    }
    bild.addEventListener('pointerdown', function (e) {
      start = { w: winkel(e), k: k, summe: 0 };
      try { bild.setPointerCapture(e.pointerId); } catch (x) { /* ohne Fangen geht es auch */ }
      e.preventDefault();
    });
    bild.addEventListener('pointermove', function (e) {
      if (!start) return;
      var w = winkel(e), d = w - start.w;
      if (d > 180) d -= 360; if (d < -180) d += 360;
      start.summe += d; start.w = w;
      /* im Uhrzeigersinn gedreht wandern die Buchstaben zurück, der Schlüssel wird kleiner */
      var neu = rest(start.k - schritteAusWinkel(start.summe));
      if (neu !== k) { k = neu; zeige(); }
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { bild.addEventListener(n, function () { start = null; }); });

    zeige();
    haenge(host, [
      el('div', { class: 'b-zwei v11-scheibe' }, [
        bild,
        el('div', { class: 'b-spalte v11-bedienung' }, [s.zeile, el('div', { class: 'b-seg', role: 'group', 'aria-label': 'Richtung' }, [vor, rueck]), f.zeile])
      ]),
      fuss(sag, [])
    ]);
  }

  /* ── durchgehen ───────────────────────────────────────────── */
  function initDurchgehen(host) {
    var k = 0;
    host.textContent = '';
    var f = feld('text =', 'ABC', MAX_WORT, 'v11-feld--kurz');
    var weiter = aktion('Nächste Runde', true), neu = aktion('Von vorn');
    var koerper = el('tbody');
    var tabelle = el('div', { class: 'b-tafel v11-tafel' }, [el('table', { class: 'v11-tabelle' }, [
      el('thead', {}, [el('tr', {}, [el('th', { scope: 'col', text: 'Runde' }), el('th', { scope: 'col', text: 'zeichen' }), el('th', { scope: 'col', text: 'neu' })])]),
      koerper
    ])]);
    var code = el('div', { class: 'b-code' }, [el('div', { class: 'b-code__zeilen' }, ['neu = ""', 'for zeichen in text:', '    neu = neu + zeichen + zeichen'].map(function (t, i) {
      return el('div', { class: 'b-zeile' }, [el('span', { class: 'b-zeile__nr', 'aria-hidden': 'true', text: String(i + 1) }), el('span', { text: t })]);
    }))]);
    var sag = sagEl();
    function zeige() {
      var r = runden(f.input.value);
      koerper.textContent = '';
      for (var i = 0; i < MAX_WORT; i++) {
        var da = i < k && r[i];
        /* Zeilen hinter dem letzten Buchstaben halten nur den Platz frei */
        koerper.appendChild(el('tr', { class: da && i === k - 1 ? 'is-jetzt' : '' }, [
          el('th', { scope: 'row', text: i < r.length ? String(i + 1) : ' ' }),
          el('td', { text: da ? r[i].zeichen : ' ' }),
          el('td', { text: da ? r[i].neu : ' ' })
        ]));
      }
      var fertig = k >= r.length;
      sperre(weiter, fertig); sperre(neu, k === 0);
      sag.textContent = k === 0 ? 'Vor der Schleife ist neu leer.' : (fertig ? 'Fertig: print(neu) zeigt ' + r[k - 1].neu + '.' : 'Runde ' + k + ' von ' + r.length + '. neu ist ' + r[k - 1].neu + '.');
    }
    weiter.addEventListener('click', function () { if (k < f.input.value.length) { k++; zeige(); } });
    neu.addEventListener('click', function () { if (k === 0) return; k = 0; zeige(); });
    f.input.addEventListener('input', function () { k = 0; zeige(); });
    zeige();
    haenge(host, [el('div', { class: 'b-reihe' }, [f.zeile]), el('div', { class: 'b-zwei' }, [code, tabelle]), fuss(sag, [weiter, neu])]);
  }

  /* ── ordchr ───────────────────────────────────────────────── */
  function initOrdchr(host) {
    var i = 0;
    host.textContent = '';
    var s = stufe('Buchstabe', ['◀', '▶'], ['Buchstabe davor', 'Buchstabe danach']);
    var zeilen = el('div', { class: 'b-code__zeilen' });
    var streifen = el('div', { class: 'b-wahl is-code v11-streifen', role: 'group', 'aria-label': 'Alphabet' });
    var sag = sagEl();
    var knoepfe = ABC.split('').map(function (b, j) {
      var k = el('button', { type: 'button', text: b });
      k.addEventListener('click', function () { i = j; zeige(); });
      streifen.appendChild(k);
      return k;
    });
    function zeige() {
      var b = ABC.charAt(i), c = b.charCodeAt(0);
      s.wert.textContent = b;
      zeilen.textContent = '';
      ['ord("' + b + '")        → ' + c, 'chr(' + c + ')         → "' + b + '"', 'ord("' + b + '") - 65   → ' + i].forEach(function (t) { zeilen.appendChild(el('div', { class: 'b-zeile', text: t })); });
      knoepfe.forEach(function (k, j) { k.setAttribute('aria-pressed', String(j === i)); });
      sag.textContent = 'ord von ' + b + ' ist ' + c + ', minus 65 ist ' + i + '.';
    }
    s.minus.addEventListener('click', function () { i = rest(i - 1); zeige(); });
    s.plus.addEventListener('click', function () { i = rest(i + 1); zeige(); });
    zeige();
    haenge(host, [el('div', { class: 'b-reihe' }, [s.zeile]), streifen, el('div', { class: 'b-code' }, [zeilen]), fuss(sag, [])]);
  }

  function init() {
    var map = { zeichen: initZeichen, scheibe: initScheibe, durchgehen: initDurchgehen, ordchr: initOrdchr };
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
