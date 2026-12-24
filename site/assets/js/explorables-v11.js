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
  function knopf(text, label) {
    var a = { type: 'button', class: 'v11-knopf', text: text };
    if (label) a['aria-label'] = label;
    return el('button', a);
  }
  function feld(label, wert, max) {
    var id = 'v11-feld-' + (++nr);
    var i = el('input', { type: 'text', id: id, class: 'v11-feld', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'characters', maxlength: String(max) });
    i.value = wert;
    return { input: i, zeile: el('div', { class: 'v11-feldzeile' }, [el('label', { for: id, text: label }), i]) };
  }
  function status() { return el('p', { class: 'k-sr', role: 'status', 'aria-live': 'polite' }); }

  /* ── zeichen ──────────────────────────────────────────────── */
  function initZeichen(host) {
    host.textContent = '';
    var f = feld('Deine Zeichen', 'A', MAX_ZEICHEN);
    f.input.setAttribute('autocapitalize', 'off');
    var liste = el('ul', { class: 'v11-karten' }), st = status();
    function zeige(ansage) {
      var k = karten(f.input.value);
      liste.textContent = '';
      k.forEach(function (x) {
        var name = x.zeichen === ' ' ? '␣' : x.zeichen;
        liste.appendChild(el('li', { class: 'v11-karte' }, [
          el('span', { class: 'v11-karte__zeichen', text: name }),
          el('span', { class: 'v11-karte__code', text: x.code === null ? '?' : String(x.code) }),
          el('span', { class: 'v11-karte__klein', text: x.code === null ? 'kein ASCII' : x.bits }),
          el('span', { class: 'v11-karte__klein', text: x.code === null ? '' : 'Hex ' + x.hex })
        ]));
      });
      if (ansage) st.textContent = k.map(function (x) { return x.zeichen + ' ist ' + (x.code === null ? 'kein ASCII-Zeichen' : x.code); }).join(', ');
    }
    f.input.addEventListener('input', function () { zeige(true); });
    zeige(false);
    host.appendChild(el('div', { class: 'v11-zeichen' }, [f.zeile, liste, st]));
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
    var mitte = svg('text', { y: '-8', class: 'v11-rad__mitte', 'text-anchor': 'middle' });
    var mitte2 = svg('text', { y: '26', class: 'v11-rad__paar', 'text-anchor': 'middle' });
    bild.appendChild(mitte); bild.appendChild(mitte2);

    var minus = knopf('−', 'Schlüssel verkleinern'), plus = knopf('+', 'Schlüssel vergrößern');
    var wert = el('output', { class: 'v11-wert' });
    var vor = knopf('Verschlüsseln'), rueck = knopf('Entschlüsseln');
    var f = feld('Dein Text (bis ' + MAX_TEXT + ' Zeichen)', 'HALLO', MAX_TEXT);
    var ergebnisName = el('p', { class: 'v11-titel' });
    var ergebnis = el('p', { class: 'v11-ergebnis' });
    var st = status();

    function zeige(ansage) {
      /* innen steht unter jedem Klarbuchstaben der Geheimbuchstabe: um k gegen den Uhrzeigersinn gedreht */
      innen.setAttribute('transform', 'rotate(' + (-k * 360 / 26).toFixed(3) + ')');
      mitte.textContent = 'Schlüssel ' + k;
      mitte2.textContent = 'A → ' + schiebe('A', k);
      wert.textContent = String(k);
      bild.setAttribute('aria-valuenow', String(k));
      bild.setAttribute('aria-valuetext', 'Schlüssel ' + k + ', A wird ' + schiebe('A', k));
      vor.setAttribute('aria-pressed', String(!zurueck));
      rueck.setAttribute('aria-pressed', String(zurueck));
      ergebnisName.textContent = zurueck ? 'Klartext' : 'Geheimtext';
      var t = saeubere(f.input.value, MAX_TEXT);
      ergebnis.textContent = verschluessle(t, zurueck ? -k : k) || ' ';
      if (ansage) st.textContent = 'Schlüssel ' + k + '. ' + ergebnisName.textContent + ': ' + ergebnis.textContent;
    }
    function setze(neu) { k = rest(neu); zeige(true); }
    minus.addEventListener('click', function () { setze(k - 1); });
    plus.addEventListener('click', function () { setze(k + 1); });
    vor.addEventListener('click', function () { zurueck = false; zeige(true); });
    rueck.addEventListener('click', function () { zurueck = true; zeige(true); });
    f.input.addEventListener('input', function () {
      var t = saeubere(f.input.value, MAX_TEXT);
      if (f.input.value !== t) f.input.value = t;
      zeige(true);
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
      if (neu !== k) { k = neu; zeige(true); }
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { bild.addEventListener(n, function () { start = null; }); });

    zeige(false);
    host.appendChild(el('div', { class: 'v11-scheibe' }, [
      el('div', { class: 'v11-scheibe__rad' }, [bild]),
      el('div', { class: 'v11-scheibe__rechts' }, [
        el('div', { class: 'v11-reihe' }, [el('span', { class: 'v11-name', text: 'Schlüssel' }), minus, wert, plus]),
        el('div', { class: 'v11-reihe' }, [vor, rueck]),
        f.zeile, ergebnisName, ergebnis, st
      ])
    ]));
  }

  /* ── durchgehen ───────────────────────────────────────────── */
  function initDurchgehen(host) {
    var k = 0;
    host.textContent = '';
    var f = feld('text =', 'ABC', MAX_WORT);
    var weiter = knopf('Nächste Runde'), neu = knopf('Von vorn');
    var tabelle = el('table', { class: 'k-types v11-tabelle' }, [
      el('thead', {}, [el('tr', {}, [el('th', { scope: 'col', text: 'Runde' }), el('th', { scope: 'col', text: 'zeichen' }), el('th', { scope: 'col', text: 'neu' })])])
    ]);
    var koerper = el('tbody'), satz = el('p', { class: 'v11-jetzt' }), st = status();
    tabelle.appendChild(koerper);
    function zeige(ansage) {
      var r = runden(f.input.value);
      koerper.textContent = '';
      for (var i = 0; i < MAX_WORT; i++) {
        var da = i < k && r[i];
        koerper.appendChild(el('tr', { class: da && i === k - 1 ? 'is-jetzt' : '' }, [
          el('th', { scope: 'row', text: String(i + 1) }),
          el('td', { text: da ? r[i].zeichen : ' ' }),
          el('td', { text: da ? r[i].neu : ' ' })
        ]));
      }
      var fertig = k >= r.length;
      weiter.setAttribute('aria-disabled', String(fertig));
      satz.textContent = k === 0 ? 'Vor der Schleife ist neu leer.' : (fertig ? 'Fertig: print(neu) zeigt ' + r[k - 1].neu + '.' : 'Runde ' + k + ' von ' + r.length + '.');
      if (ansage) st.textContent = satz.textContent + (k ? ' neu ist ' + r[k - 1].neu + '.' : '');
    }
    weiter.addEventListener('click', function () { if (k < f.input.value.length) { k++; zeige(true); } });
    neu.addEventListener('click', function () { k = 0; zeige(true); });
    f.input.addEventListener('input', function () { k = 0; zeige(false); });
    zeige(false);
    host.appendChild(el('div', { class: 'v11-durchgehen' }, [
      f.zeile,
      el('pre', { class: 'v11-code', text: 'neu = ""\nfor zeichen in text:\n    neu = neu + zeichen + zeichen' }),
      el('div', { class: 'v11-reihe' }, [weiter, neu]), satz, tabelle, st
    ]));
  }

  /* ── ordchr ───────────────────────────────────────────────── */
  function initOrdchr(host) {
    var i = 0;
    host.textContent = '';
    var minus = knopf('◀', 'Buchstabe davor'), plus = knopf('▶', 'Buchstabe danach');
    var wert = el('output', { class: 'v11-wert v11-wert--gross' });
    var zeilen = el('pre', { class: 'v11-code' });
    var streifen = el('div', { class: 'v11-streifen', role: 'group', 'aria-label': 'Alphabet' });
    var st = status();
    var knoepfe = ABC.split('').map(function (b, j) {
      var k = knopf(b);
      k.addEventListener('click', function () { i = j; zeige(true); });
      streifen.appendChild(k);
      return k;
    });
    function zeige(ansage) {
      var b = ABC.charAt(i), c = b.charCodeAt(0);
      wert.textContent = b;
      zeilen.textContent = 'ord("' + b + '")        → ' + c + '\nchr(' + c + ')         → "' + b + '"\nord("' + b + '") - 65   → ' + i;
      knoepfe.forEach(function (k, j) { k.setAttribute('aria-pressed', String(j === i)); });
      if (ansage) st.textContent = 'ord von ' + b + ' ist ' + c + ', minus 65 ist ' + i + '.';
    }
    minus.addEventListener('click', function () { i = rest(i - 1); zeige(true); });
    plus.addEventListener('click', function () { i = rest(i + 1); zeige(true); });
    zeige(false);
    host.appendChild(el('div', { class: 'v11-ordchr' }, [el('div', { class: 'v11-reihe' }, [minus, wert, plus]), zeilen, streifen, st]));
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
