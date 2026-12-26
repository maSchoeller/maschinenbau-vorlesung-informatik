/* =============================================================
   roboter.js – Ansicht „Roboter im Lager“ · window.KursRoboter
   lies(text)        -> Lager aus der Weltdatei (auch beim Bauen benutzt, braucht kein DOM)
   ansicht(el, ta)   -> Ansicht in el (mit den Lagern aus <script data-role="welt">); ta: Editor für die Zeilenmarke
     .welten, .welt()   Lagertexte und das gerade gezeigte
     .fahre(fahrt)      eine Fahrt aus assets/py/roboter.py abspielen („Ausführen“)
     .zeigeTest(r, ok)  Fahrten aller Lager nach „Prüfen“; zeigt das Lager, an dem es scheitert
     .zurueck()         alle Fahrten vergessen, zurück an den Start
     .setzeWelt(text)   das gezeigte Lager durch ein anderes ersetzen (Seite „Roboterwelt“)
     .live(schritte)    Stand nach diesen Schritten zeigen, der letzte wird gefahren (Fernsteuerung)
     .feld(x, y)        Feld „Spalte,Reihe“ unter einem Punkt des Bildschirms; .zeiger(feld) umrandet es
     .schritte()        Schritte der gezeigten Fahrt
   Meldet am Element „kr-fahrt“ (eine neue Fahrt beginnt oder alle sind vergessen) und „kr-stand“ (der gezeigte Zustand, in detail).
   buehne(el)        -> nur das Bild, ohne Knöpfe („Schritt für Schritt“): .setze(welt, schritte), .zeige(n, sensor), .text(n)
   lage(welt), fahre(lage, befehl, wert)  -> dieselben Regeln wie in roboter.py für die Fernsteuerung (braucht kein DOM)
   Anleitung: docs/ROBOTER.md
   ============================================================= */
(function (global) {
  'use strict';
  if (global.KursRoboter) return;   // jede Aufgabe mit Lager bindet das Skript ein

  var MAX_SPALTEN = 12, MAX_ZEILEN = 10;
  var PFEILE = '^>v<';
  var HIMMEL = ['Norden', 'Osten', 'Süden', 'Westen'];
  var NACH = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  var BODEN = { r: 'rot', b: 'blau', y: 'gelb', g: 'gruen', a: 'grau', w: 'weiss' };   // vorgefärbte Felder
  var FARBKUERZEL = { rot: 'R', blau: 'B', gelb: 'G', gruen: 'Gn', grau: 'Gr', weiss: 'W' };
  var FARBNAME = { rot: 'rot', blau: 'blau', gelb: 'gelb', gruen: 'grün', grau: 'grau', weiss: 'weiß' };
  var TEMPI = [['langsam', 800], ['normal', 380], ['schnell', 130]];
  var TEMPO_KEY = 'kurs-roboter-tempo';

  /* ── Lager lesen (dieselben Regeln wie in roboter.py) ───────── */
  function lies(text) {
    var alle = String(text).replace(/\r/g, '').split('\n'), raster = [];
    while (alle.length && !alle[0].trim()) alle.shift();
    while (alle.length && alle[0].trim()) raster.push(alle.shift().trim());
    if (!raster.length || raster.some(function (z) { return z.length !== raster[0].length; })) throw new Error('Welt: Alle Zeilen des Lagers müssen gleich lang sein.');
    var w = { spalten: raster[0].length, zeilen: raster.length, regale: {}, pakete: {}, ziele: {}, container: {}, farben: {}, schilder: {}, temperaturen: {}, start: null };
    if (w.spalten > MAX_SPALTEN || w.zeilen > MAX_ZEILEN) throw new Error('Welt: höchstens ' + MAX_SPALTEN + ' Spalten und ' + MAX_ZEILEN + ' Zeilen.');
    var starts = 0;
    raster.forEach(function (reihe, y) {
      reihe.split('').forEach(function (c, x) {
        var k = (x + 1) + ',' + (y + 1);
        if (c === '#') w.regale[k] = 1;
        else if (PFEILE.indexOf(c) >= 0) { starts++; w.start = { s: x + 1, y: y + 1, r: PFEILE.indexOf(c) }; }
        else if (c === 'P' || c === 'Z' || c === '*') { if (c !== 'Z') w.pakete[k] = 1; if (c !== 'P') w.ziele[k] = 1; }
        else if (c === 'C') w.container[k] = 1;
        else if (BODEN[c]) w.farben[k] = BODEN[c];
        else if (c !== '.') throw new Error('Welt: unbekanntes Zeichen „' + c + '“ in Zeile ' + (y + 1) + '.');
      });
    });
    if (starts !== 1) throw new Error('Welt: genau ein Start (> < ^ v), gefunden ' + starts + '.');
    alle.forEach(function (zeile) {
      if (!zeile.trim()) return;
      if (/^\s*~/.test(zeile)) {
        /* Temperaturen einer Reihe: „~2 = 21.5 22.0 - 23.1“, ein Wert je Spalte, - ohne Angabe */
        var t = /^\s*~(\d+)\s*=\s*(.*?)\s*$/.exec(zeile), werte = t ? t[2].split(/\s+/) : [];
        if (!t || +t[1] < 1 || +t[1] > w.zeilen || werte.length !== w.spalten || !werte.every(function (x) { return /^(-|-?\d+(\.\d+)?)$/.test(x); }))
          throw new Error('Welt: Temperaturen als „~Zeile = 21.5 - 23.1“ mit einem Wert je Spalte, nicht „' + zeile.trim() + '“.');
        werte.forEach(function (x, i) { if (x !== '-') w.temperaturen[(i + 1) + ',' + +t[1]] = Number(x); });
        return;
      }
      var m = /^\s*(\d+)\s*,\s*(\d+)\s*=(.*)$/.exec(zeile);
      if (!m || +m[1] < 1 || +m[1] > w.spalten || +m[2] < 1 || +m[2] > w.zeilen) throw new Error('Welt: Schild als „Spalte,Zeile = Text“, nicht „' + zeile.trim() + '“.');
      w.schilder[+m[1] + ',' + +m[2]] = m[3].trim();
    });
    return w;
  }

  /* ── Fernsteuerung: dieselben Regeln wie in roboter.py, ein Befehl nach dem anderen ── */
  function schreibe(w) {
    var zeilen = [];
    for (var y = 1; y <= w.zeilen; y++) {
      var z = '';
      for (var x = 1; x <= w.spalten; x++) {
        var k = x + ',' + y;
        z += w.start.s === x && w.start.y === y ? PFEILE[w.start.r] : w.regale[k] ? '#' : w.ziele[k] ? (w.pakete[k] ? '*' : 'Z') :
          w.container[k] ? 'C' : w.farben[k] ? Object.keys(BODEN).filter(function (b) { return BODEN[b] === w.farben[k]; })[0] : w.pakete[k] ? 'P' : '.';
      }
      zeilen.push(z);
    }
    var schilder = Object.keys(w.schilder).map(function (k) { return k + ' = ' + w.schilder[k]; });
    var grade = [];
    for (y = 1; y <= w.zeilen; y++) {
      var werte = [], da = false;
      for (x = 1; x <= w.spalten; x++) { var g = w.temperaturen[x + ',' + y]; if (g !== undefined) da = true; werte.push(g === undefined ? '-' : g.toFixed(1)); }
      if (da) grade.push('~' + y + ' = ' + werte.join(' '));
    }
    var unten = grade.concat(schilder);
    return zeilen.join('\n') + (unten.length ? '\n\n' + unten.join('\n') : '');
  }
  function lage(w) {
    return { w: w, s: w.start.s, y: w.start.y, r: w.start.r, traegt: false, pakete: Object.assign({}, w.pakete), farben: Object.assign({}, w.farben),
      container: Object.assign({}, w.container), schritte: [], fehler: null };
  }
  function voraus(l, dreh) { var d = NACH[(l.r + (dreh || 0) + 4) % 4]; return [l.s + d[0], l.y + d[1]]; }
  function drin(l, p) { return p[0] >= 1 && p[1] >= 1 && p[0] <= l.w.spalten && p[1] <= l.w.zeilen; }
  function feldFrei(l, p) { return drin(l, p) && !l.w.regale[p] && !l.container[p]; }
  var FRAGEN = {
    frei: function (l) { return feldFrei(l, voraus(l)); },
    frei_links: function (l) { return feldFrei(l, voraus(l, -1)); },
    frei_rechts: function (l) { return feldFrei(l, voraus(l, 1)); },
    container_da: function (l) { return !!l.container[voraus(l)]; },
    paket_da: function (l) { return !!l.pakete[l.s + ',' + l.y]; },
    am_ziel: function (l) { return !!l.w.ziele[l.s + ',' + l.y]; },
    bodenfarbe: function (l) { return l.farben[l.s + ',' + l.y] || ''; },
    lies: function (l) { return l.w.schilder[l.s + ',' + l.y] || ''; },
    messen: function (l) { var g = l.w.temperaturen[l.s + ',' + l.y]; return g === undefined ? 20 : g; }
  };
  /* Antwort einer Frage oder undefined; Befehle hängen ihren Schritt an l.schritte, ein Fehler steht in l.fehler */
  function fahre(l, name, wert) {
    if (FRAGEN[name]) return FRAGEN[name](l);
    if (l.fehler) return undefined;
    var hier = l.s + ',' + l.y, ort_ = 'Spalte ' + l.s + ', Reihe ' + l.y;
    function schritt(mehr) { l.schritte.push(Object.assign({ a: name, z: 0, s: l.s, y: l.y, r: l.r }, mehr)); }
    function stopp(t, p) { l.fehler = t; l.schritte.push(Object.assign({ a: 'fehler', z: 0, s: l.s, y: l.y, r: l.r, t: t }, p ? { hs: p[0], hy: p[1] } : null)); }
    if (name === 'links' || name === 'rechts') { l.r = (l.r + (name === 'links' ? 3 : 1)) % 4; schritt(); }
    else if (name === 'vor') {
      var p = voraus(l), mehr = null;
      if (!drin(l, p)) return stopp('Vor dem Roboter ist die Wand. Er steht in ' + ort_ + '.', p);
      if (l.w.regale[p]) return stopp('Vor dem Roboter steht ein Regal (Spalte ' + p[0] + ', Reihe ' + p[1] + ').', p);
      if (l.container[p]) {
        var h = [2 * p[0] - l.s, 2 * p[1] - l.y];
        /* derselbe Satz wie in assets/py/roboter.py */
        var grund = !drin(l, h) ? 'dahinter ist die Wand' : l.w.regale[h] ? 'dahinter steht ein Regal' : l.container[h] ? 'dahinter steht noch ein Container' : l.pakete[h] ? 'dahinter liegt ein Paket' : '';
        if (grund) return stopp('Der Container lässt sich nicht weiterschieben, ' + grund + ' (Spalte ' + p[0] + ', Reihe ' + p[1] + ').', p);
        delete l.container[p]; l.container[h] = 1; mehr = { c: h };
      }
      l.s = p[0]; l.y = p[1]; schritt(mehr);
    }
    else if (name === 'nimm') {
      if (!l.pakete[hier]) return stopp('Hier liegt kein Paket (' + ort_ + ').');
      if (l.traegt) return stopp('Der Roboter trägt schon ein Paket. Erst ablegen(), dann das nächste nehmen (' + ort_ + ').');
      delete l.pakete[hier]; l.traegt = true; schritt();
    }
    else if (name === 'ablegen') {
      if (!l.traegt) return stopp('Der Roboter trägt kein Paket, er kann nichts abstellen (' + ort_ + ').');
      if (l.pakete[hier]) return stopp('Hier steht schon ein Paket (' + ort_ + ').');
      l.pakete[hier] = 1; l.traegt = false; schritt();
    }
    else if (name === 'male') { l.farben[hier] = wert; schritt({ f: wert }); }
    else if (name === 'sage') schritt({ t: String(wert) });
    return undefined;
  }

  /* Was die Seite „Roboterwelt“ beim Öffnen aus einer Aufgabe mitbekommt: {welt, code} */
  var MIT_KEY = 'kurs-roboterwelt-mit';

  if (!global.document) { global.KursRoboter = { lies: lies, schreibe: schreibe, lage: lage, fahre: fahre }; return; }

  var SKRIPT = global.document.currentScript && global.document.currentScript.src;
  var ROBOTERWELT = SKRIPT ? SKRIPT.replace(/assets\/js\/roboter\.js.*$/, 'werkzeuge/roboterwelt.html') : null;
  var doc = global.document, NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, kinder) {
    var n = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'class') n.className = attrs[k]; else if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); });
    (kinder || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function svg(tag, attrs, eltern, text) {
    var n = doc.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    if (eltern) eltern.appendChild(n);
    return n;
  }
  function leeren(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function zelle(k) { var p = k.split(','); return { x: (p[0] - 1) * 100, y: (p[1] - 1) * 100 }; }
  function ort(k) { var p = k.split(','); return 'Spalte ' + p[0] + ', Reihe ' + p[1]; }
  function ruhig() { return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function gemerktesTempo() {
    try { var i = TEMPI.map(function (t) { return t[0]; }).indexOf(global.localStorage.getItem(TEMPO_KEY)); return i < 0 ? 1 : i; } catch (e) { return 1; }
  }

  /* ── Zustände einer Fahrt: einer vor dem ersten Schritt, dann einer je Schritt ── */
  function zustaende(w, schritte) {
    var z = { s: w.start.s, y: w.start.y, r: w.start.r, winkel: (w.start.r - 1) * 90, pakete: Object.assign({}, w.pakete), farben: Object.assign({}, w.farben), container: Object.keys(w.container), traegt: false, blase: null };
    var liste = [z];
    schritte.forEach(function (e) {
      var n = Object.assign({}, z, { schritt: e, s: e.s, y: e.y, r: e.r });
      var k = e.s + ',' + e.y;
      if (e.a === 'links') n.winkel = z.winkel - 90;
      else if (e.a === 'rechts') n.winkel = z.winkel + 90;
      else if (e.a === 'vor') { n.blase = null; if (e.c) n.container = z.container.map(function (c) { return c === k ? e.c.join(',') : c; }); }
      else if (e.a === 'nimm') { n.pakete = Object.assign({}, z.pakete); delete n.pakete[k]; n.traegt = true; }
      else if (e.a === 'ablegen') { n.pakete = Object.assign({}, z.pakete); n.pakete[k] = 1; n.traegt = false; }
      else if (e.a === 'male') { n.farben = Object.assign({}, z.farben); n.farben[k] = e.f; }
      else if (e.a === 'sage') n.blase = e.t;
      liste.push(n);
      z = n;
    });
    return liste;
  }
  function befehl(e) {
    if (e.a === 'male') return 'male("' + e.f + '")';
    if (e.a === 'sage') return 'sage("' + e.t + '")';
    return e.a + '()';
  }
  function beschreibung(w) {
    var teile = [w.spalten + ' Spalten, ' + w.zeilen + ' Reihen.',
      'Roboter in Spalte ' + w.start.s + ', Reihe ' + w.start.y + ', schaut nach ' + HIMMEL[w.start.r] + '.'];
    [['Pakete', w.pakete], ['Ziele', w.ziele], ['Rollcontainer', w.container], ['gefärbte Felder', w.farben], ['Regale', w.regale]].forEach(function (a) {
      var k = Object.keys(a[1]);
      if (k.length) teile.push(a[0] + (k.length > 24 ? ': ' + k.length + ' Felder.' : ': ' + k.map(ort).join('; ') + '.'));
    });
    Object.keys(w.schilder).forEach(function (k) { teile.push('Schild in ' + ort(k) + ': ' + w.schilder[k] + '.'); });
    for (var y = 1; y <= w.zeilen; y++) {
      var grade = [];
      for (var x = 1; x <= w.spalten; x++) if (w.temperaturen[x + ',' + y] !== undefined) grade.push('Spalte ' + x + ': ' + w.temperaturen[x + ',' + y].toFixed(1));
      if (grade.length) teile.push('Temperaturen in Reihe ' + y + ', ' + grade.join('; ') + '.');
    }
    return teile.join(' ');
  }

  /* ── Zeilenmarke im Editor (CodeMirror), ohne die Seite zu rollen ── */
  function markenFeld(view) {
    if (view._kRoboterMarke) return view._kRoboterMarke;
    var S = global.CM.state, V = global.CM.view, setze = S.StateEffect.define();
    var feld = S.StateField.define({
      create: function () { return V.Decoration.none; },
      update: function (wert, tr) {
        if (tr.docChanged) wert = V.Decoration.none;
        tr.effects.forEach(function (e) {
          if (!e.is(setze)) return;
          wert = e.value && e.value.zeile >= 1 && e.value.zeile <= tr.state.doc.lines
            ? V.Decoration.set([V.Decoration.line({ class: e.value.klasse }).range(tr.state.doc.line(e.value.zeile).from)])
            : V.Decoration.none;
        });
        return wert;
      },
      provide: function (f) { return V.EditorView.decorations.from(f); }
    });
    view.dispatch({ effects: S.StateEffect.appendConfig.of(feld) });
    view._kRoboterMarke = setze;
    return setze;
  }
  function markiere(ta, zeile, fehler) {
    var c = ta && global.KursEditor && global.KursEditor.controller(ta), view = c && c.view;
    if (!view || !global.CM) return;
    var setze = markenFeld(view);
    view.dispatch({ effects: setze.of(zeile ? { zeile: zeile, klasse: 'kr-zeile' + (fehler ? ' kr-zeile--fehler' : '') } : null) });
    if (!zeile || zeile > view.state.doc.lines) return;
    var block = view.lineBlockAt(view.state.doc.line(zeile).from), rolle = view.scrollDOM;
    if (block.top < rolle.scrollTop) rolle.scrollTop = block.top;
    else if (block.bottom + 24 > rolle.scrollTop + rolle.clientHeight) rolle.scrollTop = block.bottom + 24 - rolle.clientHeight;
  }

  /* ── Zeichnen ────────────────────────────────────────────────── */
  function zeichneRegal(g, x, y) {
    var r = svg('g', { class: 'kr-regal', transform: 'translate(' + x + ',' + y + ')' }, g);
    svg('rect', { x: 6, y: 6, width: 88, height: 88, rx: 6, class: 'kr-regal__holz' }, r);
    [36, 66].forEach(function (yy) { svg('path', { d: 'M10 ' + yy + 'H90', class: 'kr-regal__brett' }, r); });
    [[16, 14, 24], [48, 18, 30], [20, 44, 34], [62, 46, 20], [30, 74, 22], [58, 72, 28]].forEach(function (k, i) {
      svg('rect', { x: k[0], y: k[1], width: k[2], height: i % 2 ? 16 : 20, rx: 3, class: 'kr-regal__kiste' }, r);
    });
  }
  function zeichnePaket(g, x, y) {
    var p = svg('g', { class: 'kr-paket', transform: 'translate(' + x + ',' + y + ')' }, g);
    svg('rect', { x: -27, y: -27, width: 54, height: 54, rx: 5, class: 'kr-paket__karton' }, p);
    svg('rect', { x: -7, y: -27, width: 14, height: 54, class: 'kr-paket__band' }, p);
    svg('rect', { x: -27, y: -27, width: 54, height: 54, rx: 5, class: 'kr-paket__rand' }, p);
    return p;
  }
  /* Rollcontainer: Gitterwagen auf vier Rollen, Mittelpunkt 0,0 */
  function zeichneContainer(g) {
    var c = svg('g', { class: 'kr-container' }, g);
    [-34, 22].forEach(function (y) { [-34, 22].forEach(function (x) { svg('rect', { x: x, y: y, width: 12, height: 12, rx: 5, class: 'kr-container__rolle' }, c); }); });
    svg('rect', { x: -31, y: -31, width: 62, height: 62, rx: 5, class: 'kr-container__boden' }, c);
    svg('path', { d: 'M-10 -31V31M10 -31V31M-31 -10H31M-31 10H31', class: 'kr-container__gitter' }, c);
    return c;
  }
  /* Lagerfahrzeug, Mittelpunkt 0,0, schaut nach rechts: Gabel und Scheinwerfer vorn, rote Leuchte hinten */
  function zeichneFigur(g) {
    var f = svg('g', { class: 'kr-figur' }, g), innen = svg('g', { class: 'kr-figur__innen' }, f);
    [-35, 23].forEach(function (y) { [-34, -2].forEach(function (x) { svg('rect', { x: x, y: y, width: 22, height: 12, rx: 4, class: 'kr-figur__rad' }, innen); }); });
    [-19, 11].forEach(function (y) { svg('rect', { x: 18, y: y, width: 26, height: 8, rx: 3, class: 'kr-figur__gabel' }, innen); });
    svg('rect', { x: -40, y: -28, width: 62, height: 56, rx: 16, class: 'kr-figur__rumpf' }, innen);
    svg('rect', { x: -10, y: -19, width: 25, height: 38, rx: 9, class: 'kr-figur__scheibe' }, innen);
    [-9, 9].forEach(function (y) { svg('circle', { cx: 6, cy: y, r: 5, class: 'kr-figur__auge' }, innen); });
    svg('circle', { cx: -27, cy: 0, r: 7, class: 'kr-figur__leuchte' }, innen);
    var last = svg('g', { class: 'kr-figur__last' }, innen);
    svg('rect', { x: 20, y: -18, width: 30, height: 36, rx: 4, class: 'kr-paket__karton' }, last);
    svg('rect', { x: 20, y: -5, width: 30, height: 10, class: 'kr-paket__band' }, last);
    svg('rect', { x: 20, y: -18, width: 30, height: 36, rx: 4, class: 'kr-paket__rand' }, last);
    return { f: f, last: last };
  }

  /* Kleines Bild eines Bausteins für die Knöpfe zum Umbauen (gezeichnet wie im Lager) */
  function symbol(art, farbe) {
    var b = svg('svg', { class: 'kr-symbol', viewBox: '0 0 100 100', 'aria-hidden': 'true', focusable: 'false' });
    if (art === 'regal') zeichneRegal(b, 0, 0);
    else if (art === 'paket') zeichnePaket(b, 50, 50);
    else if (art === 'container') zeichneContainer(svg('g', { transform: 'translate(50,50)' }, b));
    else if (art === 'roboter') { var g = svg('g', { transform: 'translate(48,50)' }, b); zeichneFigur(g).last.style.display = 'none'; }
    else if (art === 'ziel') { var z = svg('g', { class: 'kr-ziel' }, b); svg('rect', { x: 8, y: 8, width: 84, height: 84, rx: 10, class: 'kr-ziel__rand' }, z); svg('path', { d: 'M38 38H62L38 62H62', class: 'kr-ziel__z' }, z); }
    else if (art === 'farbe') svg('rect', { x: 6, y: 6, width: 88, height: 88, rx: 8, class: 'kr-symbol__farbe kr-farbe--' + farbe }, b);
    else if (art === 'schild') { var s = svg('g', { class: 'kr-schild' }, b); svg('rect', { x: 6, y: 30, width: 88, height: 40, rx: 5 }, s); svg('text', { x: 50, y: 50, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 26 }, s, 'Text'); }
    else svg('rect', { x: 8, y: 8, width: 84, height: 84, rx: 8, class: 'kr-symbol__leer' }, b);
    return b;
  }

  /* Wohin schaut eine Frage? Drehung zum Blick; ohne Eintrag: das eigene Feld */
  var SCHAUT = { frei: 0, container_da: 0, frei_links: 3, frei_rechts: 1 };
  function zeichneFuehler(g, z, sensor) {
    var d = SCHAUT[sensor.n] == null ? [0, 0] : NACH[(z.r + SCHAUT[sensor.n]) % 4], ja = sensor.r === true, nein = sensor.r === false;
    var x = (z.s - 1 + d[0]) * 100, y = (z.y - 1 + d[1]) * 100, eigen = !d[0] && !d[1];
    g.setAttribute('class', 'kr-fuehler' + (ja ? ' is-ja' : nein ? ' is-nein' : ''));
    svg('rect', { x: x + 5, y: y + 5, width: 90, height: 90, rx: 10, class: 'kr-fuehler__feld' }, g);
    if (!ja && !nein) return;
    /* Zeichen auf dem Feld vor ihm in der Mitte, auf dem eigenen Feld in der Ecke, damit das Fahrzeug sichtbar bleibt; an der Wand am Rand */
    var mx = eigen ? x + 82 : x + 50 - d[0] * 22, my = eigen ? y + 18 : y + 50 - d[1] * 22;
    svg('circle', { cx: mx, cy: my, r: 17, class: 'kr-fuehler__punkt' }, g);
    svg('path', { d: ja ? 'M' + (mx - 8) + ' ' + my + 'l6 7 11 -13' : 'M' + (mx - 7) + ' ' + (my - 7) + 'l14 14M' + (mx + 7) + ' ' + (my - 7) + 'l-14 14', class: 'kr-fuehler__zeichen' }, g);
  }

  /* Zeichnet Lager und Zustände in ein svg.kr-bild; Ansicht und Bühne benutzen denselben Zeichner */
  function zeichner(bild) {
    var welt = null, teile = null;
  function baue(neu) {
    leeren(bild);
    welt = neu;
    var w = welt, B = w.spalten * 100, H = w.zeilen * 100;
    bild.setAttribute('viewBox', '-12 -12 ' + (B + 24) + ' ' + (H + 24));
    svg('rect', { x: -6, y: -6, width: B + 12, height: H + 12, rx: 14, class: 'kr-boden' }, bild);
    var farben = svg('g', {}, bild);
    var gitter = '';
    for (var x = 1; x < w.spalten; x++) gitter += 'M' + x * 100 + ' 0V' + H;
    for (var y = 1; y < w.zeilen; y++) gitter += 'M0 ' + y * 100 + 'H' + B;
    svg('path', { d: gitter, class: 'kr-gitter' }, bild);
    var ziele = svg('g', {}, bild);
    var zielKnoten = {};
    Object.keys(w.ziele).forEach(function (k) {
      var p = zelle(k), g = svg('g', { class: 'kr-ziel', transform: 'translate(' + p.x + ',' + p.y + ')' }, ziele);
      svg('rect', { x: 8, y: 8, width: 84, height: 84, rx: 10, class: 'kr-ziel__rand' }, g);
      svg('path', { d: 'M38 38H62L38 62H62', class: 'kr-ziel__z' }, g);
      zielKnoten[k] = g;
    });
    Object.keys(w.regale).forEach(function (k) { var p = zelle(k); zeichneRegal(bild, p.x, p.y); });
    var schilder = svg('g', {}, bild);
    Object.keys(w.schilder).forEach(function (k) {
      var p = zelle(k), t = w.schilder[k], schrift = Math.max(16, Math.min(32, 150 / Math.max(1, t.length)));
      var g = svg('g', { class: 'kr-schild', transform: 'translate(' + (p.x + 50) + ',' + (p.y + 80) + ')' }, schilder);
      svg('title', {}, g, t);
      svg('rect', { x: -44, y: -17, width: 88, height: 34, rx: 5 }, g);
      svg('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': schrift }, g, t.length > 9 ? t.slice(0, 8) + '…' : t);
    });
    var spur = svg('polyline', { class: 'kr-spur' }, bild);
    var container = Object.keys(w.container).map(function () { return zeichneContainer(bild); });
    var pakete = svg('g', {}, bild);
    var stoss = svg('path', { class: 'kr-stoss', d: '' }, bild);
    var figur = zeichneFigur(bild);
    /* Temperaturen: rechts oben im Feld, links oben steht das Kürzel der Farbe; über dem Roboter, damit die Zahl lesbar bleibt */
    Object.keys(w.temperaturen).forEach(function (k) { var p = zelle(k); svg('text', { x: p.x + 95, y: p.y + 25, class: 'kr-grad' }, bild, w.temperaturen[k].toFixed(1)); });
    bild.appendChild(schilder);   /* über dem Roboter, sonst verdeckt er die Schrift auf dem Feld, auf dem er steht */
    var fuehler = svg('g', { class: 'kr-fuehler' }, bild);
    var blase = svg('g', { class: 'kr-blase' }, bild);
    teile = { farben: farben, zielKnoten: zielKnoten, spur: spur, pakete: pakete, stoss: stoss, figur: figur, blase: blase, container: container, fuehler: fuehler };
  }

  /* Zustand i einer Fahrt; sensor {n, r}: zeigt, wohin die letzte Frage geschaut hat und was herauskam */
  function male(stand, i, sensor) {
    var z = stand[i], t = teile, w = welt, mitte = function (v) { return (v - 1) * 100 + 50; };
    leeren(t.farben);
    Object.keys(z.farben).forEach(function (k) {
      var p = zelle(k), f = z.farben[k];
      svg('rect', { x: p.x + 3, y: p.y + 3, width: 94, height: 94, rx: 6, class: 'kr-farbe kr-farbe--' + f }, t.farben);
      svg('text', { x: p.x + 10, y: p.y + 24, class: 'kr-farbe__kuerzel' }, t.farben, FARBKUERZEL[f]);
    });
    leeren(t.pakete);
    Object.keys(z.pakete).forEach(function (k) { var p = zelle(k); zeichnePaket(t.pakete, p.x + 50, p.y + (w.schilder[k] === undefined ? 50 : 32)); });   /* über einem Schild höher, damit die Schrift lesbar bleibt */
    Object.keys(t.zielKnoten).forEach(function (k) { t.zielKnoten[k].classList.toggle('is-belegt', !!z.pakete[k]); });
    t.spur.setAttribute('points', stand.slice(0, i + 1).map(function (s) { return mitte(s.s) + ',' + mitte(s.y); }).join(' '));
    t.figur.f.style.transform = 'translate(' + mitte(z.s) + 'px,' + mitte(z.y) + 'px) rotate(' + z.winkel + 'deg)';
    t.figur.last.style.display = z.traegt ? '' : 'none';

    z.container.forEach(function (k, n) { var p = zelle(k); t.container[n].style.transform = 'translate(' + (p.x + 50) + 'px,' + (p.y + 50) + 'px)'; });
    leeren(t.fuehler);
    if (sensor) zeichneFuehler(t.fuehler, z, sensor);

    var e = z.schritt, fehler = !!e && e.a === 'fehler';
    t.stoss.setAttribute('d', '');
    t.figur.f.classList.remove('is-stoss');
    if (fehler && e.hs != null) {
      /* das Hindernis: Regalfeld umrandet, die Wand als Strich an der Kante */
      if (w.regale[e.hs + ',' + e.hy] || z.container.indexOf(e.hs + ',' + e.hy) >= 0) t.stoss.setAttribute('d', 'M' + ((e.hs - 1) * 100 + 4) + ' ' + ((e.hy - 1) * 100 + 4) + 'h92v92h-92z');
      else {
        var d = NACH[z.r], cx = mitte(z.s) + d[0] * 50, cy = mitte(z.y) + d[1] * 50;
        t.stoss.setAttribute('d', 'M' + (cx - d[1] * 46) + ' ' + (cy - d[0] * 46) + 'L' + (cx + d[1] * 46) + ' ' + (cy + d[0] * 46));
      }
      void bild.getBoundingClientRect();
      t.figur.f.classList.add('is-stoss');
    }

    leeren(t.blase);
    if (z.blase != null) {
      var kurz = z.blase.length > 24 ? z.blase.slice(0, 23) + '…' : z.blase;
      var breite = Math.max(70, kurz.length * 17 + 30), B = w.spalten * 100;
      var x = Math.min(Math.max(mitte(z.s) - breite / 2, -8), Math.max(-8, B + 8 - breite));
      var oben = z.y > 1, y = oben ? (z.y - 1) * 100 - 38 : z.y * 100 - 8;
      svg('rect', { x: x, y: y, width: breite, height: 46, rx: 14 }, t.blase);
      svg('text', { x: x + breite / 2, y: y + 24, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, t.blase, kurz);
    }
  }
    return { baue: baue, male: male };
  }
  /* Die Bühne hat für alle Lager dieselbe Größe; flache Lager bekommen Luft für die Sprechblase */
  function groesse(node, liste) {
    var sp = Math.max.apply(null, liste.map(function (w) { return w.spalten; }));
    var ze = Math.max.apply(null, liste.map(function (w) { return w.zeilen; }));
    node.style.setProperty('--kr-sp', String(sp));
    node.style.setProperty('--kr-ze', String(Math.max(ze, sp / 2.4)));
  }

  /* ── Bühne für „Schritt für Schritt“ und die Fernsteuerung: nur das Bild ── */
  function buehne(node) {
    node.classList.add('k-roboter', 'k-roboter--buehne');
    var bild = svg('svg', { class: 'kr-bild', role: 'img', preserveAspectRatio: 'xMidYMid meet' });
    node.appendChild(el('div', { class: 'kr-buehne' }, [bild]));
    var z = zeichner(bild), text = null, welt = null, stand = [], i = -1;
    function wo(n) {
      var s = stand[Math.max(0, Math.min(stand.length - 1, n))];
      return 'Roboter in ' + ort(s.s + ',' + s.y) + ', schaut nach ' + HIMMEL[s.r] + (s.traegt ? ', trägt ein Paket' : '');
    }
    return {
      setze: function (weltText, schritte) {
        if (weltText !== text) { text = weltText; welt = lies(weltText); groesse(node, [welt]); z.baue(welt); i = -1; }
        stand = zustaende(welt, schritte || []);
      },
      zeige: function (n, sensor) {
        n = Math.max(0, Math.min(stand.length - 1, n));
        var sprung = i < 0 || Math.abs(n - i) > 1;
        node.classList.toggle('is-sofort', sprung);
        z.male(stand, n, sensor);
        if (sprung) void bild.getBoundingClientRect();
        i = n;
        bild.setAttribute('aria-label', wo(n));
      },
      text: wo,
      zustand: function (n) { return stand[n]; }
    };
  }

  /* ── Ansicht ─────────────────────────────────────────────────── */
  var zaehler = 0;
  function ansicht(node, ta) {
    if (!node) return null;
    if (node._kRoboter) { if (ta) node._kRoboter.editor(ta); return node._kRoboter; }
    var welten = Array.prototype.map.call(node.querySelectorAll('script[data-role="welt"]'), function (s) { return s.textContent.replace(/^\n+|\s+$/g, ''); });
    var lager = welten.map(lies);
    var fahrten = [], nr = 0, gescheitert = null, geloest = false;
    var welt = null, fahrt = null, stand = [], i = 0, uhr = null, tempo = gemerktesTempo();
    var id = 'kr-' + (++zaehler);

    node.classList.add('k-roboter');
    var wahl = el('div', { class: 'kr-wahl', role: 'group', 'aria-label': 'Lager wählen' });
    var wahlKnoepfe = lager.map(function (_, k) {
      var b = el('button', { type: 'button', class: 'kr-knopf kr-wahl__knopf', 'aria-pressed': 'false' });
      b.addEventListener('click', function () { waehle(k); });
      wahl.appendChild(b);
      return b;
    });
    wahl.hidden = lager.length < 2;
    var bild = svg('svg', { class: 'kr-bild', role: 'img', 'aria-describedby': id, preserveAspectRatio: 'xMidYMid meet' });
    var buehne = el('div', { class: 'kr-buehne', tabindex: '0', 'aria-label': 'Lager. Pfeil rechts und links gehen die Fahrt schrittweise durch, Leertaste spielt ab.' }, [bild]);
    function knopf(icon, name, fn) {
      var b = el('button', { type: 'button', class: 'kr-knopf kr-knopf--icon', 'aria-label': name, title: name }, [global.KIcon(icon)]);
      b.addEventListener('click', fn);
      return b;
    }
    var anfang = knopf('skip-start', 'Zum Anfang', function () { halt(); gehe(0, true); });
    var zurueckK = knopf('chevron-left', 'Schritt zurück', function () { halt(); gehe(i - 1); });
    var spiel = knopf('play', 'Abspielen', function () { if (uhr) halt(); else spiele(); });
    var weiter = knopf('chevron-right', 'Schritt vor', function () { halt(); gehe(i + 1); });
    var ende = knopf('skip-end', 'Zum Ende', function () { halt(); gehe(stand.length - 1, true); });
    /* Tempo als Auswahlfeld: steht neben den Tasten in derselben Zeile, auch in der schmalen Aufgabenspalte */
    var tempoWahl = el('select', { class: 'kr-knopf kr-tempo', 'aria-label': 'Tempo' }, TEMPI.map(function (t) { return el('option', { value: t[0], text: t[0] }); }));
    tempoWahl.selectedIndex = tempo;
    tempoWahl.addEventListener('change', function () {
      tempo = tempoWahl.selectedIndex;
      try { global.localStorage.setItem(TEMPO_KEY, TEMPI[tempo][0]); } catch (e) { /* gilt nur für diese Seite */ }
      node.style.setProperty('--kr-dauer', Math.round(TEMPI[tempo][1] * 0.85) + 'ms');
    });
    var transport = el('div', { class: 'kr-transport', role: 'group', 'aria-label': 'Fahrt' }, [anfang, zurueckK, spiel, weiter, ende]);
    var steuer = el('div', { class: 'kr-steuer' }, [transport, tempoWahl]);
    /* Aus der Aufgabe in die Roboterwelt: gezeigtes Lager und eigener Code gehen mit, die Aufgabe bleibt offen */
    if (ROBOTERWELT && lager.length && !node.hasAttribute('data-roboterwelt')) {
      var umbau = el('a', { class: 'kr-knopf kr-umbau', href: ROBOTERWELT + '#mit', target: '_blank', rel: 'opener', text: 'Lager umbauen', title: 'Öffnet dieses Lager mit deinem Code in der Roboterwelt (neuer Tab)' });
      umbau.addEventListener('click', function () {
        try { global.localStorage.setItem(MIT_KEY, JSON.stringify({ welt: welten[nr], code: editor ? editor.value : '' })); } catch (e) { /* dann öffnet die Seite mit ihrem letzten Lager */ }
      });
      transport.insertAdjacentElement('afterend', umbau);
    }
    var meldung = el('p', { class: 'kr-status', role: 'status', 'aria-live': 'polite' });
    var text = el('p', { class: 'k-sr', id: id });
    [wahl, buehne, steuer, meldung, text].forEach(function (n) { node.appendChild(n); });
    node.style.setProperty('--kr-dauer', Math.round(TEMPI[tempo][1] * 0.85) + 'ms');

    var zeichnung = zeichner(bild);

    function zeileUnd(text_, fehler) {
      meldung.textContent = text_;
      meldung.classList.toggle('is-fehler', !!fehler);
    }
    function beschrifte(z) {
      var n = stand.length - 1, e = z.schritt, k = z.s + ',' + z.y;
      bild.setAttribute('aria-label', (lager.length > 1 ? 'Lager ' + (nr + 1) + '. ' : '') + 'Roboter in ' + ort(k) + ', schaut nach ' + HIMMEL[z.r] + (z.traegt ? ', trägt ein Paket' : '') + (z.farben[k] ? ', Feld ' + FARBNAME[z.farben[k]] : ''));
      if (!fahrt) { zeileUnd(gescheitert === nr ? 'Hier scheitert die Prüfung.' : ''); return; }
      var schild = welt.schilder[k] != null ? ' Schild: „' + welt.schilder[k] + '“' : '';
      if (e && e.a === 'fehler') { zeileUnd((e.z ? 'Zeile ' + e.z + ': ' : '') + e.t, true); return; }
      var hinweise = '';
      if (fahrt.klammern.length) hinweise = ' Fehlen die Klammern? In Zeile ' + fahrt.klammern[0][0] + ' steht ' + fahrt.klammern[0][1] + ' ohne ().';
      else if (!n) hinweise = ' Steht rechts kein Fehler, fehlt ein Aufruf wie vor().';
      if (!n) { zeileUnd('Der Roboter hat nichts gemacht.' + hinweise, true); return; }
      var letzter = stand[n].schritt, scheitert = gescheitert === nr ? ' Hier scheitert die Prüfung.' : '';
      if (i === 0) {
        if (letzter.a === 'fehler') { zeileUnd('Nach ' + (n - 1) + ' Schritten: ' + letzter.t, true); return; }
        zeileUnd('Start. Die Fahrt hat ' + n + (n === 1 ? ' Schritt.' : ' Schritte.') + scheitert + hinweise, !!(scheitert || hinweise));
        return;
      }
      zeileUnd('Schritt ' + i + ' von ' + n + (e.z ? ', Zeile ' + e.z : '') + ': ' + befehl(e) + schild + (i === n ? scheitert + hinweise : ''), i === n && !!(scheitert || hinweise));
    }

    function knoepfe() {
      var n = stand.length - 1;
      anfang.disabled = zurueckK.disabled = i <= 0;
      weiter.disabled = ende.disabled = i >= n;
      spiel.disabled = n < 1;
      spiel.hidden = ruhig();
    }
    function gehe(ziel, sofort) {
      ziel = Math.max(0, Math.min(stand.length - 1, ziel));
      var sprung = sofort || Math.abs(ziel - i) > 1;
      i = ziel;
      node.classList.toggle('is-sofort', !!sprung);
      zeichnung.male(stand, i);
      if (sprung) void bild.getBoundingClientRect();
      var e = stand[i].schritt;
      beschrifte(stand[i]);
      markiere(editor, e ? e.z : 0, e && e.a === 'fehler');
      knoepfe();
      node.dispatchEvent(new CustomEvent('kr-stand', { detail: stand[i] }));
    }
    function zustand(laeuft) {
      /* Beim Abspielen liest der Vorleser nicht jeden Schritt, nur den letzten */
      meldung.setAttribute('aria-live', laeuft ? 'off' : 'polite');
      leeren(spiel);
      spiel.appendChild(global.KIcon(laeuft ? 'pause' : 'play'));
      spiel.setAttribute('aria-label', laeuft ? 'Pause' : 'Abspielen');
      spiel.title = laeuft ? 'Pause' : 'Abspielen';
    }
    function halt() {
      if (!uhr) return;
      clearTimeout(uhr); uhr = null;
      zustand(false);
    }
    function spiele() {
      halt();
      if (stand.length < 2) return;
      if (i >= stand.length - 1) gehe(0, true);
      zustand(true);
      (function tick() {
        uhr = setTimeout(function () {
          if (!node.isConnected) { uhr = null; return; }
          if (i + 1 >= stand.length - 1) { halt(); gehe(i + 1); return; }
          gehe(i + 1);
          tick();
        }, TEMPI[tempo][1]);
      })();
    }

    /* Lager w mit der Fahrt f (oder null: nur das Lager am Start) */
    function setze(w, f) {
      halt();
      welt = w; fahrt = f;
      stand = zustaende(w, f ? f.schritte : []);
      i = 0;
      zeichnung.baue(w);
      text.textContent = (lager.length > 1 ? 'Lager ' + (nr + 1) + ': ' : '') + beschreibung(w);
      gehe(0, true);
    }
    function marken() {
      wahlKnoepfe.forEach(function (b, k) {
        leeren(b);
        b.appendChild(doc.createTextNode('Lager ' + (k + 1)));
        var zeichen = geloest ? 'check' : (gescheitert === k ? 'x' : null);
        if (zeichen) {
          b.appendChild(global.KIcon(zeichen));
          b.appendChild(el('span', { class: 'k-sr', text: geloest ? ', bestanden' : ', hier scheitert die Prüfung' }));
        }
        b.classList.toggle('is-fehler', !geloest && gescheitert === k);
        b.setAttribute('aria-pressed', String(k === nr));
      });
    }
    function waehle(k) {
      nr = k;
      marken();
      setze(lager[k], fahrten[k] || null);
    }
    /* Lager, Tasten und Meldung ins Bild holen. Ist alles schon zu sehen, bewegt sich nichts. */
    function inSicht() {
      var passt = node.offsetHeight < global.innerHeight * .8;
      try { (passt ? node : buehne).scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: ruhig() ? 'auto' : 'smooth' }); } catch (e) { /* ältere Browser */ }
    }
    function losfahren() {
      inSicht();
      if (!ruhig()) spiele();
      else if (stand.length > 1) zeileUnd(meldung.textContent + ' Mit „Schritt vor“ gehst du sie durch.', meldung.classList.contains('is-fehler'));
    }

    function melde() { node.dispatchEvent(new CustomEvent('kr-fahrt')); }
    function vergiss() { fahrten = []; gescheitert = null; geloest = false; }

    buehne.addEventListener('keydown', function (e) {
      var tun = { ArrowRight: function () { halt(); gehe(i + 1); }, ArrowLeft: function () { halt(); gehe(i - 1); },
        Home: function () { halt(); gehe(0, true); }, End: function () { halt(); gehe(stand.length - 1, true); },
        ' ': function () { if (uhr) halt(); else if (!ruhig()) spiele(); } }[e.key];
      if (tun) { e.preventDefault(); tun(); }
    });
    var editor = null;
    function codeGeaendert() { halt(); markiere(editor, 0); }
    function setzeEditor(neu) {
      if (!neu || neu === editor) return;
      editor = neu;
      editor.addEventListener('input', codeGeaendert);
    }
    setzeEditor(ta);
    /* schon beim Drücken von „Ausführen“ oder „Prüfen“, nicht erst nach dem Laden */
    var aufgabe = ta && node.closest('.a-task');
    if (aufgabe) aufgabe.addEventListener('click', function (e) {
      var b = e.target.closest('.a-bar button');
      if (b && !b.disabled && /^(Ausführen|Prüfen)$/.test(b.textContent.trim())) inSicht();
    }, true);

    var api = node._kRoboter = {
      welten: welten,
      welt: function () { return nr; },
      editor: setzeEditor,
      fahre: function (f) {
        melde();
        var w = lies(f.welt);
        if (!lager.length) groesse(node, [w]);
        vergiss(); fahrten[nr] = f; marken();
        setze(w, f);
        losfahren();
      },
      zeigeTest: function (r, ok) {
        fahrten = r.fahrten.slice();
        geloest = !!ok;
        gescheitert = ok ? null : r.gescheitert;
        if (gescheitert != null) nr = gescheitert;
        marken();
        setze(lager[nr], fahrten[nr] || null);
        losfahren();
        /* ohne Bewegung: gleich die Stelle zeigen, an der es scheitert */
        if (ruhig() && !ok) gehe(stand.length - 1, true);
      },
      zurueck: function () { vergiss(); markiere(editor, 0); if (lager.length) waehle(nr); melde(); },
      setzeWelt: function (neu) {
        var w = lies(neu);
        welten[nr] = neu; lager[nr] = w;
        vergiss(); markiere(editor, 0); groesse(node, lager); waehle(nr);
      },
      schritte: function () { return fahrt ? fahrt.schritte : []; },
      live: function (schritte) {
        halt();
        if (fahrt && fahrt.live) { stand = zustaende(welt, schritte); fahrt.schritte = schritte; if (i > stand.length) i = stand.length; }
        else { vergiss(); fahrten[nr] = { live: true, klammern: [], schritte: schritte }; marken(); welt = lager[nr]; fahrt = fahrten[nr]; stand = zustaende(welt, schritte); i = Math.max(0, stand.length - 2); }
        gehe(stand.length - 1);
      },
      feld: function (x, y) {
        var m = bild.getScreenCTM(), p = bild.createSVGPoint();
        if (!m) return null;
        p.x = x; p.y = y; p = p.matrixTransform(m.inverse());
        var s = Math.floor(p.x / 100) + 1, r = Math.floor(p.y / 100) + 1;
        return s >= 1 && r >= 1 && s <= welt.spalten && r <= welt.zeilen ? s + ',' + r : null;
      },
      zeiger: function (k) {
        var alt = bild.querySelector('.kr-zeiger');
        if (alt) alt.remove();
        if (k) { var p = zelle(k); svg('rect', { x: p.x + 3, y: p.y + 3, width: 94, height: 94, rx: 10, class: 'kr-zeiger' }, bild); }
      }
    };
    if (lager.length) { groesse(node, lager); waehle(0); }
    return api;
  }

  function alle() { Array.prototype.forEach.call(doc.querySelectorAll('.k-roboter[data-roboter]'), function (n) {
    var aufgabe = n.closest('.a-task');
    ansicht(n, aufgabe && aufgabe.querySelector('textarea.py-editor, .a-editor textarea'));
  }); }

  global.KursRoboter = { lies: lies, schreibe: schreibe, lage: lage, fahre: fahre, ansicht: ansicht, buehne: buehne, befehl: befehl, symbol: symbol, MIT_KEY: MIT_KEY };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', alle); else setTimeout(alle, 0);
})(typeof window !== 'undefined' ? window : globalThis);
