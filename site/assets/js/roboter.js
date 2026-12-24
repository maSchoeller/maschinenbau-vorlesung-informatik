/* =============================================================
   roboter.js – Ansicht „Roboter im Lager“ · window.KursRoboter
   lies(text)        -> Lager aus der Weltdatei (auch beim Bauen benutzt, braucht kein DOM)
   ansicht(el, ta)   -> Ansicht in el (mit den Lagern aus <script data-role="welt">); ta: Editor für die Zeilenmarke
     .welten, .welt()   Lagertexte und das gerade gezeigte
     .fahre(fahrt)      eine Fahrt aus assets/py/roboter.py abspielen („Ausführen“)
     .zeigeTest(r, ok)  Fahrten aller Lager nach „Prüfen“; zeigt das Lager, an dem es scheitert
     .zurueck()         alle Fahrten vergessen, zurück an den Start
   Anleitung: docs/ROBOTER.md
   ============================================================= */
(function (global) {
  'use strict';
  if (global.KursRoboter) return;   // jede Aufgabe mit Lager bindet das Skript ein

  var MAX_SPALTEN = 12, MAX_ZEILEN = 10;
  var PFEILE = '^>v<';
  var HIMMEL = ['Norden', 'Osten', 'Süden', 'Westen'];
  var NACH = [[0, -1], [1, 0], [0, 1], [-1, 0]];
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
    var w = { spalten: raster[0].length, zeilen: raster.length, regale: {}, pakete: {}, ziele: {}, schilder: {}, start: null };
    if (w.spalten > MAX_SPALTEN || w.zeilen > MAX_ZEILEN) throw new Error('Welt: höchstens ' + MAX_SPALTEN + ' Spalten und ' + MAX_ZEILEN + ' Zeilen.');
    var starts = 0;
    raster.forEach(function (reihe, y) {
      reihe.split('').forEach(function (c, x) {
        var k = (x + 1) + ',' + (y + 1);
        if (c === '#') w.regale[k] = 1;
        else if (PFEILE.indexOf(c) >= 0) { starts++; w.start = { s: x + 1, y: y + 1, r: PFEILE.indexOf(c) }; }
        else if (c === 'P' || c === 'Z' || c === '*') { if (c !== 'Z') w.pakete[k] = 1; if (c !== 'P') w.ziele[k] = 1; }
        else if (c !== '.') throw new Error('Welt: unbekanntes Zeichen „' + c + '“ in Zeile ' + (y + 1) + '.');
      });
    });
    if (starts !== 1) throw new Error('Welt: genau ein Start (> < ^ v), gefunden ' + starts + '.');
    alle.forEach(function (zeile) {
      if (!zeile.trim()) return;
      var m = /^\s*(\d+)\s*,\s*(\d+)\s*=(.*)$/.exec(zeile);
      if (!m || +m[1] < 1 || +m[1] > w.spalten || +m[2] < 1 || +m[2] > w.zeilen) throw new Error('Welt: Schild als „Spalte,Zeile = Text“, nicht „' + zeile.trim() + '“.');
      w.schilder[+m[1] + ',' + +m[2]] = m[3].trim();
    });
    return w;
  }

  if (!global.document) { global.KursRoboter = { lies: lies }; return; }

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
    var z = { s: w.start.s, y: w.start.y, r: w.start.r, winkel: (w.start.r - 1) * 90, pakete: Object.assign({}, w.pakete), farben: {}, traegt: false, blase: null };
    var liste = [z];
    schritte.forEach(function (e) {
      var n = Object.assign({}, z, { schritt: e, s: e.s, y: e.y, r: e.r });
      var k = e.s + ',' + e.y;
      if (e.a === 'links') n.winkel = z.winkel - 90;
      else if (e.a === 'rechts') n.winkel = z.winkel + 90;
      else if (e.a === 'vor') n.blase = null;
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
    [['Pakete', w.pakete], ['Ziele', w.ziele], ['Regale', w.regale]].forEach(function (a) {
      var k = Object.keys(a[1]);
      if (k.length) teile.push(a[0] + (k.length > 24 ? ': ' + k.length + ' Felder.' : ': ' + k.map(ort).join('; ') + '.'));
    });
    Object.keys(w.schilder).forEach(function (k) { teile.push('Schild in ' + ort(k) + ': ' + w.schilder[k] + '.'); });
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

  /* ── Ansicht ─────────────────────────────────────────────────── */
  var zaehler = 0;
  function ansicht(node, ta) {
    if (!node) return null;
    if (node._kRoboter) { if (ta) node._kRoboter.editor(ta); return node._kRoboter; }
    var welten = Array.prototype.map.call(node.querySelectorAll('script[data-role="welt"]'), function (s) { return s.textContent.replace(/^\n+|\s+$/g, ''); });
    var lager = welten.map(lies);
    var fahrten = [], nr = 0, gescheitert = null, geloest = false;
    var welt = null, fahrt = null, stand = [], i = 0, uhr = null, tempo = gemerktesTempo(), teile = null;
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
    var meldung = el('p', { class: 'kr-status', role: 'status', 'aria-live': 'polite' });
    var text = el('p', { class: 'k-sr', id: id });
    [wahl, buehne, steuer, meldung, text].forEach(function (n) { node.appendChild(n); });
    node.style.setProperty('--kr-dauer', Math.round(TEMPI[tempo][1] * 0.85) + 'ms');

    /* Die Bühne hat für alle Lager dieselbe Größe; flache Lager bekommen Luft für die Sprechblase */
    function groesse(liste) {
      var sp = Math.max.apply(null, liste.map(function (w) { return w.spalten; }));
      var ze = Math.max.apply(null, liste.map(function (w) { return w.zeilen; }));
      node.style.setProperty('--kr-sp', String(sp));
      node.style.setProperty('--kr-ze', String(Math.max(ze, sp / 2.4)));
    }

    function baue() {
      leeren(bild);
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
      Object.keys(w.schilder).forEach(function (k) {
        var p = zelle(k), t = w.schilder[k], schrift = Math.max(16, Math.min(32, 150 / Math.max(1, t.length)));
        var g = svg('g', { class: 'kr-schild', transform: 'translate(' + (p.x + 50) + ',' + (p.y + 80) + ')' }, bild);
        svg('title', {}, g, t);
        svg('rect', { x: -44, y: -17, width: 88, height: 34, rx: 5 }, g);
        svg('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': schrift }, g, t.length > 9 ? t.slice(0, 8) + '…' : t);
      });
      var spur = svg('polyline', { class: 'kr-spur' }, bild);
      var pakete = svg('g', {}, bild);
      var stoss = svg('path', { class: 'kr-stoss', d: '' }, bild);
      var figur = zeichneFigur(bild);
      var blase = svg('g', { class: 'kr-blase' }, bild);
      teile = { farben: farben, zielKnoten: zielKnoten, spur: spur, pakete: pakete, stoss: stoss, figur: figur, blase: blase };
    }

    function male(z) {
      var t = teile, w = welt, mitte = function (v) { return (v - 1) * 100 + 50; };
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

      var e = z.schritt, fehler = !!e && e.a === 'fehler';
      t.stoss.setAttribute('d', '');
      t.figur.f.classList.remove('is-stoss');
      if (fehler && e.hs != null) {
        /* das Hindernis: Regalfeld umrandet, die Wand als Strich an der Kante */
        if (w.regale[e.hs + ',' + e.hy]) t.stoss.setAttribute('d', 'M' + ((e.hs - 1) * 100 + 4) + ' ' + ((e.hy - 1) * 100 + 4) + 'h92v92h-92z');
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
      male(stand[i]);
      if (sprung) void bild.getBoundingClientRect();
      var e = stand[i].schritt;
      beschrifte(stand[i]);
      markiere(editor, e ? e.z : 0, e && e.a === 'fehler');
      knoepfe();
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
      baue();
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
    /* Nach einem Lauf: ansehen, ohne dass die Seite springt, wenn das Lager schon im Bild ist */
    function losfahren() {
      try { buehne.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* ältere Browser */ }
      if (!ruhig()) spiele();
      else if (stand.length > 1) zeileUnd(meldung.textContent + ' Mit „Schritt vor“ gehst du sie durch.', meldung.classList.contains('is-fehler'));
    }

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

    var api = node._kRoboter = {
      welten: welten,
      welt: function () { return nr; },
      editor: setzeEditor,
      fahre: function (f) {
        var w = lies(f.welt);
        if (!lager.length) groesse([w]);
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
      zurueck: function () { vergiss(); markiere(editor, 0); if (lager.length) waehle(nr); }
    };
    if (lager.length) { groesse(lager); waehle(0); }
    return api;
  }

  function alle() { Array.prototype.forEach.call(doc.querySelectorAll('.k-roboter[data-roboter]'), function (n) {
    var aufgabe = n.closest('.a-task');
    ansicht(n, aufgabe && aufgabe.querySelector('textarea.py-editor, .a-editor textarea'));
  }); }

  global.KursRoboter = { lies: lies, ansicht: ansicht };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', alle); else setTimeout(alle, 0);
})(typeof window !== 'undefined' ? window : globalThis);
