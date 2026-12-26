/* =============================================================
   roboterwelt.js – Seite „Roboterwelt“ (werkzeuge/roboterwelt.html): Lager selbst bauen, von Hand fahren, programmieren.
   Zeichnen, Regeln und Abspielen liegen in roboter.js; Editor, „Ausführen“ und „Schritt für Schritt“ in aufgaben.js.
   Hier: die Bedienfelder „Fahren“ und „Umbauen“, die Lagerauswahl und das Merken von Lager und Programm.
   Öffnen aus einer Aufgabe: #mit (Lager und Code liegen im Speicher, KursRoboter.MIT_KEY), geteilter Link: #lager=…
   Mitgebrachtes ist ein „Gast“ mit eigenem Speicherplatz für Lager und Code: Das eigene Lager und Programm bleiben unberührt.
   Darum trägt die Aufgabe keine data-id, das Programm speichert diese Datei selbst (Pfad wie bisher).
   ============================================================= */
(function (global) {
  'use strict';

  /* ── Ins Programm: Befehle passend zu den Importen (ohne Browser testbar) ── */
  /* anhaengen: hinter das Programm, sonst ein neues Programm mit demselben Import */
  function programm(basis, befehle, anhaengen) {
    var namen = befehle.map(function (b) { return b.split('(')[0]; }), m, re;
    var stern = /^from[ \t]+roboter[ \t]+import[ \t]+\*/m.test(basis), einzeln = [], modul = null;
    re = /^from[ \t]+roboter[ \t]+import[ \t]+(\([^)]*\)|[^\n#;]+)/gm;
    while ((m = re.exec(basis))) einzeln = einzeln.concat(m[1].split(/[\s,()]+/));
    re = /^import[ \t]+([^\n#;]+)/gm;
    while ((m = re.exec(basis))) m[1].split(',').forEach(function (teil) {
      var x = /^\s*roboter(?:\s+as\s+([A-Za-z_]\w*))?\s*$/.exec(teil);
      if (x && !modul) modul = x[1] || 'roboter';
    });
    var bloss = stern || namen.every(function (n) { return einzeln.indexOf(n) >= 0; });
    var zeilen = befehle.map(function (b) { return (!bloss && modul ? modul + '.' : '') + b; }).join('\n') + '\n';
    var fehlt = !bloss && !modul;
    if (!anhaengen) return (modul && !stern ? 'import roboter' + (modul === 'roboter' ? '' : ' as ' + modul) : 'from roboter import *') + '\n\n' + zeilen;
    var davor = basis.replace(/\s+$/, '');
    return (fehlt ? 'from roboter import *\n' + (davor ? '\n' : '') : '') + (davor ? davor + '\n' : '') + zeilen;
  }
  /* Gemerkter Stand, auch der alte {welt, eigenes}; was nicht lesbar ist, fällt einzeln weg */
  function liesStand(roh, gueltig) {
    var a = null;
    try { a = JSON.parse(roh); } catch (e) { /* kaputt: von vorn */ }
    a = a && typeof a === 'object' ? a : {};
    function eintrag(x) {
      var w = x && typeof x === 'object' && gueltig(x.welt);
      return w ? { art: x.art === 'mit' || x.art === 'eigen' ? x.art : 'link', welt: w, code: typeof x.code === 'string' ? x.code : null, nr: +x.nr || 0 } : null;
    }
    var gast = eintrag(a.gast);
    if (gast && gast.art === 'eigen') gast.art = 'link';
    return { welt: gueltig(a.welt), eigenes: gueltig(a.eigenes), gast: gast, istGast: !!gast && a.wahl === 'gast', vorige: (Array.isArray(a.vorige) ? a.vorige : []).map(eintrag).filter(Boolean) };
  }
  /* „Voriges Lager“: Was ersetzt wird, bleibt wählbar, je 3 eigene und 3 mitgebrachte. Ein Gast ist an seiner nr erkennbar */
  function ablegen(vorige, e) {
    var eigen = e.art === 'eigen', anzahl = 1;
    return [e].concat(vorige.filter(function (x) {
      if ((x.art === 'eigen') !== eigen) return true;
      if (eigen ? x.welt === e.welt : x.nr === e.nr) return false;
      return ++anzahl <= 3;
    }));
  }
  function gleich(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  /* Mehrere Tabs: In den frisch gelesenen Speicher kommt nur, was dieser Tab seit dem letzten Abgleich (basis) geändert hat.
     Haben beide dasselbe geändert, gewinnt dieser Tab, und das andere Lager wandert zu den vorigen. */
  function verbinde(basis, meins, frisch) {
    function feld(k) { return gleich(meins[k], basis[k]) && frisch[k] !== null ? frisch[k] : meins[k]; }
    function drin(liste, e) { return liste.some(function (x) { return gleich(x, e); }); }
    var vorige = frisch.vorige.filter(function (e) { return !drin(basis.vorige, e) || drin(meins.vorige, e); });
    meins.vorige.slice().reverse().forEach(function (e) { if (!drin(basis.vorige, e)) vorige = ablegen(vorige, e); });
    var eigenes = feld('eigenes'), f = frisch.eigenes, gast = meins.gast, g = frisch.gast, b = basis.gast;
    if (!gleich(meins.eigenes, basis.eigenes) && f && f !== basis.eigenes && f !== eigenes) vorige = ablegen(vorige, { art: 'eigen', welt: f, code: null, nr: 0 });
    if (gleich(gast, b)) gast = g || gast;
    else if (gast && g && gast.nr !== g.nr) {
      /* Der andere Tab hat einen neuen Gast, hier wurde nur am alten weitergearbeitet: Der neue bleibt */
      if (b && gast.nr === b.nr) { vorige = ablegen(vorige, gast); gast = g; } else vorige = ablegen(vorige, g);
    } else if (gast && g && b) {
      gast = { art: gast.art, welt: gast.welt === b.welt ? g.welt : gast.welt, code: gast.code === b.code ? g.code : gast.code, nr: gast.nr };
    }
    vorige = vorige.filter(function (e) { return e.art === 'eigen' ? e.welt !== eigenes : !gast || e.nr !== gast.nr; });
    return { welt: feld('welt'), eigenes: eigenes, gast: gast, istGast: feld('istGast'), vorige: vorige };
  }
  if (!global.document) { global.KursRoboterwelt = { programm: programm, liesStand: liesStand, ablegen: ablegen, verbinde: verbinde }; return; }

  var R = window.KursRoboter, node = document.querySelector('.k-roboter[data-roboterwelt]');
  if (!R || !node) return;
  var KEY = 'kurs-roboterwelt', NS = 'http://www.w3.org/2000/svg';
  var FARBEN = [['rot', 'rot'], ['blau', 'blau'], ['gelb', 'gelb'], ['gruen', 'grün'], ['grau', 'grau'], ['weiss', 'weiß']];
  var LAGER = [
    ['Ein Paket', '>....P..\n........\n...##...\n...##...\n......Z.'],
    ['Leeres Lager', '>.......\n........\n........\n........\n........'],
    ['Slalom', '>.#...#.\n..#.#.#.\n..#.#.#.\n..#.#.#.\n....#..Z'],
    ['Labyrinth', '>#...#....\n.#.#.#.##.\n.#.#.#..#.\n.#.#.##.#.\n.#.#....#.\n...######Z'],
    ['Pakete sammeln', '##########\n>.P..P.P.Z\n##########'],
    ['Container schieben', '.....#..\n>.C..#..\n.....#..\n..C.....\n.....#.Z'],
    ['Farbspur', '>...r...\n....y...\n....b...\n....g...\nZ...r...'],
    ['Wegweiser', '>...#...\n....#...\n........\n....#...\n....#..Z\n\n4,1 = rechts\n4,3 = links\n8,3 = rechts']
  ];
  function $(id) { return document.getElementById(id); }
  function el(tag, attrs, kinder) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); });
    (kinder || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function pfeil(d) {
    var s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'rw-pfeil'); s.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', d); s.appendChild(p);
    return s;
  }
  var ta = document.querySelector('.rw-task textarea.py-editor');
  var sicht = R.ansicht(node, ta), buehne = node.querySelector('.kr-buehne');
  var wahl = $('rw-lager'), modus = 'fahren', text = '', l = null, gefahren = [], verlauf = [], farbe = 'rot';
  var eigenes = null, eigenWelt = LAGER[0][1], gast = null, istGast = false, vorlage = '', eigenCode = '';
  var vorige = [], basis = null, letzteNr = 0;   // basis: Stand beim letzten Abgleich mit dem Speicher
  var gebaut = null;   // eigenes Lager, das seit der letzten Auswahl hier entstanden ist
  /* alterCode: Programm vor dem ersten „Ins Programm“; eingesetzt: Programm, hinter das die jetzige Fahrt gehört; laufCode: zuletzt ausgeführt */
  var alterCode = null, eingesetzt = null, laufCode = null, nachProgramm = false, progKaputt = false, wechselt = false, setzt = false;
  var task = document.querySelector('.rw-task'), status = node.querySelector('.kr-status');
  var KS = window.KursSpeicher, ablage = KS && KS.stand ? KS.stand(document.body.getAttribute('data-lesson'), 'code:roboterwelt') : null;

  var FRAGEN = ['frei', 'frei_links', 'frei_rechts', 'container_da', 'paket_da', 'am_ziel', 'bodenfarbe', 'lies', 'messen'], felder = {};
  FRAGEN.forEach(function (n) {
    felder[n] = el('dd');
    document.querySelector('.rw-antworten').appendChild(el('div', {}, [el('dt', { text: n + '()' }), felder[n]]));
  });

  /* ── Lager zeigen, merken, wechseln ── */
  function meins() { return { welt: eigenWelt, eigenes: eigenes, gast: gast, istGast: istGast, vorige: vorige }; }
  function lies() {
    var roh = null;
    try { roh = localStorage.getItem(KEY); } catch (e) { /* ohne Speicher */ }
    return liesStand(roh, gueltig);
  }
  /* Fremde Änderungen übernehmen, nur nicht am sichtbaren Lager: Das wird nicht mitten in der Arbeit ausgetauscht */
  function uebernimm(neu) {
    eigenes = neu.eigenes; vorige = neu.vorige;
    if (istGast) eigenWelt = neu.welt || eigenWelt; else gast = neu.gast;
    basis = JSON.parse(JSON.stringify(meins()));
  }
  function merke() {
    if (istGast) gast.welt = text; else eigenWelt = text;
    var neu = verbinde(basis, meins(), lies());
    try { localStorage.setItem(KEY, JSON.stringify({ welt: neu.welt, eigenes: neu.eigenes, gast: neu.gast, wahl: neu.istGast ? 'gast' : undefined, vorige: neu.vorige })); } catch (e) { /* gilt dann nur für jetzt */ }
    uebernimm(neu);
    zeigeWahl();
  }
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY || !basis) return;
    uebernimm(verbinde(basis, meins(), liesStand(e.newValue, gueltig)));
    zeigeWahl();
  });
  node.addEventListener('kr-stand', function (e) { antworten(e.detail); });
  node.addEventListener('kr-fahrt', function () { anfang(); });
  function istVorlage(w) { return LAGER.some(function (x) { return x[1] === w; }); }
  function zeige(neu) {
    text = neu;
    sicht.setzeWelt(neu);
    var w = R.lies(neu);
    zeigeWahl();
    $('rw-sp').textContent = w.spalten; $('rw-ze').textContent = w.zeilen;
    anfang();
  }
  /* Ein anderes Lager wählen, auf Wunsch auch vom Gast weg oder zu ihm hin; das bisherige holt „Rückgängig“ zurück */
  function wechsle(neu, zuGast) {
    if (neu === text && zuGast === istGast) return;
    merkeZurueck(text, istGast);
    gebaut = null;
    platz(zuGast); zeige(neu); merke(); zurueckKnopf();
  }
  /* Umbauen: Wer an einer Vorlage oder an einem vorigen Lager baut, ersetzt „Eigenes Lager“; das bisherige bleibt als „Voriges Lager“,
     außer es ist selbst gerade erst hier entstanden (Regal setzen, wegnehmen, neu setzen) */
  function umbaue(neu) {
    if (neu === text) return;
    var schritt = merkeZurueck(text, istGast), vorher = eigenes, alt = vorige;
    if (!istGast && !istVorlage(neu)) {
      vorige = vorige.filter(function (x) { return x.art !== 'eigen' || x.welt !== text; });
      if (eigenes && eigenes !== text && eigenes !== neu && eigenes !== gebaut) vorige = ablegen(vorige, { art: 'eigen', welt: eigenes, code: null, nr: neueNr() });
      eigenes = gebaut = neu;
    }
    zeige(neu); merke(); zurueckKnopf();
    schritt.eigenes = [vorher, eigenes]; schritt.vorige = [alt, vorige];
  }
  function neueNr() { letzteNr = Math.max(Date.now(), letzteNr + 1); return letzteNr; }
  function merkeZurueck(w, g) {
    var schritt = { w: w, g: g, gast: gast, gebaut: gebaut };
    verlauf.push(schritt);
    if (verlauf.length > 60) verlauf.shift();
    return schritt;
  }
  /* Ein anderer Gast (neuer Link, „Voriger Link“): Der bisherige bleibt wählbar */
  function neuerGast(g) {
    vorige = vorige.filter(function (x) { return x.art === 'eigen' || x.nr !== g.nr; });
    if (gast && gast.nr !== g.nr) vorige = ablegen(vorige, gast);
    gast = g; gebaut = null;
    istGast = true;
    zeigeCode(); zeige(g.welt); merke();
  }
  /* Gast und eigener Platz haben je ihr Programm; ein Gast ohne Code zeigt das eigene, bis jemand darin schreibt */
  function platz(g) {
    if (g === istGast) return;
    istGast = g;
    zeigeCode();
  }
  function zeigeCode() {
    var c = istGast && gast.code !== null ? gast.code : eigenCode;
    alterCode = eingesetzt = laufCode = null;
    if (ta.value !== c) { wechselt = true; code(c); wechselt = false; }
    /* Strg+Z darf das Programm des anderen Platzes nicht zurückholen */
    if (window.KursEditor) window.KursEditor.leereVerlauf(ta);
    knoepfe();
  }
  var VORIGE = { eigen: 'Voriges Lager', link: 'Voriger Link', mit: 'Vorige Aufgabe' };
  function zeigeWahl() {
    Array.prototype.slice.call(wahl.options).forEach(function (o) { if (/^(gast|v)/.test(o.value)) o.remove(); });
    if (gast) wahl.appendChild(el('option', { value: 'gast', text: gast.art === 'mit' ? 'Aus der Aufgabe' : 'Aus dem Link' }));
    var zahl = {};
    vorige.forEach(function (x, i) {
      zahl[x.art] = (zahl[x.art] || 0) + 1;
      wahl.appendChild(el('option', { value: 'v' + i, text: VORIGE[x.art] + (zahl[x.art] > 1 ? ' ' + zahl[x.art] : '') }));
    });
    var i = LAGER.map(function (x) { return x[1]; }).indexOf(text);
    var alt = vorige.map(function (x) { return x.art === 'eigen' && x.welt; }).indexOf(text);
    wahl.value = istGast ? 'gast' : i >= 0 ? String(i) : text !== eigenes && alt >= 0 ? 'v' + alt : 'eigen';
  }
  function zurueckKnopf() { $('rw-zurueck').disabled = !verlauf.length; }
  LAGER.forEach(function (x, i) { wahl.appendChild(el('option', { value: String(i), text: x[0] })); });
  wahl.appendChild(el('option', { value: 'eigen', text: 'Eigenes Lager' }));
  wahl.addEventListener('change', function () {
    var v = wahl.value, ohne = v === 'eigen' && !eigenes;
    if (v === 'gast') wechsle(gast.welt, true);
    else if (v.charAt(0) === 'v') {
      var x = vorige[+v.slice(1)];
      if (x.art === 'eigen') wechsle(x.welt, false);
      else { merkeZurueck(text, istGast); neuerGast(x); zurueckKnopf(); }
    } else wechsle(v === 'eigen' ? eigenes || text : LAGER[+v][1], false);
    if (ohne) setzeModus('umbauen');   // noch kein eigenes Lager: gleich eines bauen
  });

  /* ── Fahren ── */
  /* z: der gerade gezeigte Zustand, von Hand gefahren oder mitten in einem Programm */
  function antworten(z) {
    var da = { w: R.lies(text), s: z.s, y: z.y, r: z.r, pakete: z.pakete, farben: z.farben, container: {} };
    z.container.forEach(function (k) { da.container[k] = 1; });
    FRAGEN.forEach(function (n) {
      var a = R.fahre(da, n), t = a === true ? 'True' : a === false ? 'False' : typeof a === 'number' ? a.toFixed(1) : '"' + a + '"';
      felder[n].textContent = t;
      felder[n].title = t;
      felder[n].className = a === true ? 'is-ja' : a === false ? 'is-nein' : '';
    });
  }
  function schreibCode() {
    var c = $('rw-code');
    c.textContent = gefahren.length ? gefahren.join('  ') : 'Noch nichts gefahren.';
    c.classList.toggle('is-leer', !gefahren.length);
    c.scrollLeft = c.scrollWidth;
    knoepfe();
  }
  /* „Code zurück“ behält seinen Platz, auch solange es nichts zurückzunehmen gibt */
  function knoepfe() {
    $('rw-start').disabled = $('rw-nimm').disabled = !gefahren.length;
    $('rw-alt').classList.toggle('is-weg', alterCode === null);
  }
  function anfang() { l = null; gefahren = []; eingesetzt = null; schreibCode(); }
  /* Beginnt da, wo der Roboter steht: am Start oder am Ende der Fahrt des Programms */
  function beginn() {
    l = R.lage(R.lies(text));
    var bisher = sicht.schritte();
    nachProgramm = bisher.length > 0;
    progKaputt = bisher.some(function (e) { return e.a === 'fehler'; });
    bisher.forEach(function (e) { if (e.a !== 'fehler') R.fahre(l, e.a, e.a === 'male' ? e.f : e.t); });
  }
  function fahre(name, wert) {
    if (!l) beginn();
    if (l.fehler) { l.fehler = null; l.schritte.pop(); }   // der gescheiterte Versuch zählt nicht, weiter vom selben Feld
    var n = l.schritte.length;
    if (n >= 1000) return;
    R.fahre(l, name, wert);
    if (!l.fehler && l.schritte.length > n) gefahren.push(befehl(l.schritte[n]));
    sicht.live(l.schritte);
    schreibCode();
  }
  var LINKS = 'M8 7H15a5 5 0 0 1 0 10H9M8 7l4-4M8 7l4 4', RECHTS = 'M16 7H9a5 5 0 0 0 0 10h6M16 7l-4-4M16 7l-4 4', VOR = 'M12 20V4M12 4l-6 6M12 4l6 6';
  var malWahl = el('select', { class: 'kr-knopf rw-farbwahl', 'aria-label': 'Farbe für male()' }, FARBEN.map(function (f) { return el('option', { value: f[0], text: f[1] }); }));
  [['links', LINKS], ['vor', VOR], ['rechts', RECHTS], ['nimm'], ['ablegen'], ['male']].forEach(function (b) {
    var k = el('button', { type: 'button', class: 'kr-knopf rw-befehl', 'data-befehl': b[0] }, [b[1] ? pfeil(b[1]) : null, el('code', { text: b[0] + '()' })]);
    k.addEventListener('click', function () { fahre(b[0], b[0] === 'male' ? malWahl.value : undefined); });
    document.querySelector('.rw-befehle').appendChild(k);
  });
  document.querySelector('.rw-befehle').appendChild(malWahl);
  $('rw-start').addEventListener('click', function () { sicht.setzeWelt(text); anfang(); });

  /* ── Ins Programm: ersetzt den Code; nach einer Programmfahrt hängt er die Befehle an. „Code zurück“ nimmt es zurück ── */
  function befehl(e) { return e.a === 'sage' ? 'sage(' + JSON.stringify(String(e.t)) + ')' : R.befehl(e); }
  function code(c) { if (window.KursEditor) window.KursEditor.setValue(ta, c); else { ta.value = c; ta.dispatchEvent(new Event('input', { bubbles: true })); } }
  function setzeCode(c) { setzt = true; code(c); setzt = false; }
  $('rw-nimm').addEventListener('click', function () {
    var bisher = ta.value, basis = eingesetzt === null ? bisher : eingesetzt, grund = '';
    /* Hinter ein Programm, das gescheitert ist oder so nicht mehr gefahren ist, passt nichts: dann die ganze Strecke */
    if (nachProgramm && (progKaputt || task.querySelector('.a-out .err'))) grund = 'Programm gescheitert';
    else if (nachProgramm && laufCode !== null && basis !== laufCode) grund = 'Code geändert';
    var befehle = grund ? l.schritte.filter(function (e) { return e.a !== 'fehler'; }).map(befehl) : gefahren;
    var neu = programm(basis, befehle, nachProgramm && !grund);
    if (neu === bisher) return;
    setzeCode(neu);
    if (alterCode === null) alterCode = bisher;
    eingesetzt = basis;
    knoepfe();
    if (grund) melde(grund + ': ganze Strecke ab Start übernommen.');
  });
  $('rw-alt').addEventListener('click', function () {
    if (alterCode === null) return;
    var a = alterCode;
    alterCode = eingesetzt = null;
    setzeCode(a); knoepfe();
    $('rw-nimm').focus({ preventScroll: true });   // der Knopf selbst verschwindet gerade
  });
  function codeStand() { return eigenCode === vorlage ? null : { v: 1, code: eigenCode }; }
  ta.addEventListener('input', function () {
    if (wechselt) return;
    if (istGast) { gast.code = ta.value; merke(); }
    else { eigenCode = ta.value; if (ablage) ablage.aendern(codeStand); }
    if (!setzt && (alterCode !== null || eingesetzt !== null)) { alterCode = eingesetzt = null; knoepfe(); }
  });
  /* Welcher Code gehört zur Fahrt? Gemerkt beim Start des Laufs */
  function lauf() { laufCode = ta.value; }
  task.addEventListener('click', function (e) { var b = e.target.closest('.a-bar button'); if (b && !b.disabled && b.textContent.trim() === 'Ausführen') lauf(); }, true);
  task.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) lauf(); }, true);
  function melde(t, fehler) { status.textContent = t; status.classList.toggle('is-fehler', !!fehler); }

  /* ── Umbauen ── */
  var HILFE = {
    regal: 'Regale: Tippe oder zieh über die Felder. Noch einmal tippen nimmt sie weg.', paket: 'Paket: auf ein Feld tippen, auch auf ein Ziel.', ziel: 'Ziel: auf ein Feld tippen.',
    container: 'Rollcontainer: Der Roboter kann ihn schieben.', farbe: 'Farbe: Tippe oder zieh über die Felder.', schild: 'Schild: Text eingeben, dann auf ein Feld tippen.',
    roboter: 'Start des Roboters. Tippst du noch einmal auf ihn, dreht er sich.', leer: 'Leeren: Tippe oder zieh über die Felder.'
  };
  var baustein = 'regal', bauKnoepfe = {}, schildText = el('input', { type: 'text', class: 'rw-schild', maxlength: '24', value: 'Tor 1', 'aria-label': 'Text für das Schild' });
  var farbWahl = el('select', { class: 'kr-knopf rw-farbwahl', 'aria-label': 'Farbe für das Feld' }, FARBEN.map(function (f) { return el('option', { value: f[0], text: f[1] }); }));
  var bausteine = document.querySelector('.rw-bausteine');
  [['regal', 'Regal'], ['paket', 'Paket'], ['ziel', 'Ziel'], ['container', 'Container'], ['farbe', 'Farbe'], ['schild', 'Schild'], ['roboter', 'Roboter'], ['leer', 'Leeren']].forEach(function (b) {
    var k = bauKnoepfe[b[0]] = el('button', { type: 'button', class: 'kr-knopf rw-baustein', 'aria-pressed': 'false' }, [R.symbol(b[0], farbe), el('span', { text: b[1] })]);
    k.addEventListener('click', function () { nimmBaustein(b[0]); });
    bausteine.appendChild(k);
  });
  var masse = document.querySelector('.rw-masse');
  masse.appendChild(farbWahl); masse.appendChild(schildText);
  function nimmBaustein(b) {
    baustein = b;
    Object.keys(bauKnoepfe).forEach(function (k) { bauKnoepfe[k].setAttribute('aria-pressed', String(k === b)); });
    farbWahl.hidden = b !== 'farbe'; schildText.hidden = b !== 'schild';
    $('rw-hilfe').textContent = HILFE[b];
  }
  farbWahl.addEventListener('change', function () {
    farbe = farbWahl.value;
    bauKnoepfe.farbe.replaceChild(R.symbol('farbe', farbe), bauKnoepfe.farbe.firstChild);
  });
  var FACH = { regal: 'regale', paket: 'pakete', ziel: 'ziele', container: 'container', farbe: 'farben' };
  function raeume(w, k, auchSchild) { Object.keys(FACH).forEach(function (f) { delete w[FACH[f]][k]; }); if (auchSchild) delete w.schilder[k]; }
  /* Steht der Baustein schon auf dem Feld? Dann nimmt Tippen ihn weg */
  function steht(w, k) { return baustein === 'schild' ? w.schilder[k] === schildText.value.trim() : baustein === 'farbe' ? w.farben[k] === farbe : !!(FACH[baustein] && w[FACH[baustein]][k]); }
  function setze(w, k, weg) {
    var start = w.start.s + ',' + w.start.y === k;
    if (baustein === 'roboter') {
      if (start) w.start.r = (w.start.r + 1) % 4;
      else { raeume(w, k); var p = k.split(','); w.start.s = +p[0]; w.start.y = +p[1]; }
    } else if (baustein === 'leer') raeume(w, k, true);
    else if (baustein === 'schild') { if (weg) delete w.schilder[k]; else if (schildText.value.trim()) w.schilder[k] = schildText.value.trim(); }
    else if (start) return false;   // unter dem Roboter lässt sich nichts abstellen
    else if (weg) delete w[FACH[baustein]][k];
    else {
      var paar = (baustein === 'paket' && w.ziele[k]) || (baustein === 'ziel' && w.pakete[k]);   // nur Paket und Ziel vertragen sich
      if (!paar) raeume(w, k);
      w[FACH[baustein]][k] = baustein === 'farbe' ? farbe : 1;
    }
    return true;
  }
  /* Ein Strich mit dem Finger ist eine Änderung: „Rückgängig“ nimmt ihn als Ganzes zurück. Ein zweiter Finger zählt solange nicht */
  var strich = null;
  function male(k) {
    if (!k || k === strich.k) return;
    strich.k = k;
    if (setze(strich.w, k, strich.weg)) { strich.neu = R.schreibe(strich.w); sicht.setzeWelt(strich.neu); }
    else $('rw-hilfe').textContent = 'Hier steht der Roboter. Setz ihn erst woandershin.';
    sicht.zeiger(k);
  }
  function beginne(k) { var w = R.lies(text); strich = { w: w, weg: steht(w, k), k: null, neu: text }; male(k); }
  function fertig() { if (!strich) return; var neu = strich.neu; strich = null; umbaue(neu); sicht.zeiger(cursor); }
  buehne.addEventListener('pointerdown', function (e) {
    if (modus !== 'umbauen' || e.button || strich) return;
    var k = sicht.feld(e.clientX, e.clientY);
    if (!k) return;
    e.preventDefault(); buehne.focus({ preventScroll: true });
    try { buehne.setPointerCapture(e.pointerId); } catch (x) { /* Zeiger schon weg */ }
    cursor = null; $('rw-hilfe').textContent = HILFE[baustein];
    beginne(k);
    strich.zeiger = e.pointerId;
  });
  buehne.addEventListener('pointermove', function (e) {
    if (modus !== 'umbauen' || (strich && e.pointerId !== strich.zeiger)) return;
    var k = sicht.feld(e.clientX, e.clientY);
    if (!strich) { if (e.pointerType === 'mouse') sicht.zeiger(k); return; }
    if (baustein !== 'roboter' && baustein !== 'schild') male(k);   // die gibt es einzeln, sie werden nicht gemalt
  });
  function losgelassen(e) { if (strich && e.pointerId === strich.zeiger) fertig(); }
  buehne.addEventListener('pointerup', losgelassen);
  buehne.addEventListener('pointercancel', losgelassen);
  buehne.addEventListener('pointerleave', function () { if (modus === 'umbauen' && !strich) sicht.zeiger(cursor); });

  function groesser(w, mass, d) {
    var max = mass === 'spalten' ? 12 : 10, n = w[mass] + d, i = mass === 'spalten' ? 0 : 1;
    if (n < 2 || n > max) return false;
    if (w.start[i ? 'y' : 's'] > n) { w.start[i ? 'y' : 's'] = n; raeume(w, w.start.s + ',' + w.start.y); }
    w[mass] = n;
    Object.keys(w.schilder).forEach(function (k) { if (+k.split(',')[i] > n) delete w.schilder[k]; });
    Object.keys(w.temperaturen).forEach(function (k) { if (+k.split(',')[i] > n) delete w.temperaturen[k]; });
    return true;
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-mass]'), function (b) {
    b.addEventListener('click', function () {
      var w = R.lies(text), mass = b.getAttribute('data-mass');
      if (groesser(w, mass, +b.getAttribute('data-d'))) umbaue(R.schreibe(w));
      else $('rw-hilfe').textContent = mass === 'spalten' ? 'Möglich sind 2 bis 12 Spalten.' : 'Möglich sind 2 bis 10 Reihen.';
    });
  });
  $('rw-zurueck').addEventListener('click', function () {
    var s = verlauf.pop();
    if (!s) return;
    if (s.eigenes && eigenes === s.eigenes[1]) eigenes = s.eigenes[0];
    if (s.vorige) {
      /* Was der Umbau abgelegt hat, geht wieder heraus, was er herausgenommen hat, wieder hinein */
      var drin = function (liste, e) { return liste.some(function (x) { return gleich(x, e); }); };
      vorige = gleich(vorige, s.vorige[1]) ? s.vorige[0]
        : vorige.filter(function (e) { return drin(s.vorige[0], e) || !drin(s.vorige[1], e); })
          .concat(s.vorige[0].filter(function (e) { return !drin(s.vorige[1], e) && !drin(vorige, e); }));
    }
    /* Seither kam ein anderer Gast: den alten zurückholen, mit seinem neuesten Programm. Nur das Lager kommt aus dem Verlauf */
    if (s.g && s.gast && s.gast.nr !== gast.nr) {
      var alt = vorige.filter(function (x) { return x.art !== 'eigen' && x.nr === s.gast.nr; })[0] || s.gast;
      neuerGast({ art: alt.art, welt: s.w, code: alt.code, nr: alt.nr });
    }
    else { platz(s.g); zeige(s.w); merke(); }
    gebaut = s.gebaut;
    zurueckKnopf();
  });
  $('rw-link').addEventListener('click', function () {
    var url = location.href.split('#')[0] + '#lager=' + encodeURIComponent(text);
    var hin = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(url) : Promise.reject();
    hin.then(function () { $('rw-hilfe').textContent = 'Der Link zu diesem Lager ist kopiert.'; },
      function () { history.replaceState(null, '', url); $('rw-hilfe').textContent = 'Der Link steht jetzt in der Adresszeile.'; });
  });

  /* ── Tastatur auf der Bühne: vor den Tasten der Ansicht (Fahrt durchblättern) ── */
  var cursor = null;
  var TASTEN = { ArrowUp: 'vor', ArrowLeft: 'links', ArrowRight: 'rechts', n: 'nimm', a: 'ablegen' };
  var SCHRITT = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  node.addEventListener('keydown', function (e) {
    if (e.target !== buehne || e.ctrlKey || e.metaKey || e.altKey) return;
    if (modus === 'fahren') { if (TASTEN[e.key]) { e.preventDefault(); e.stopPropagation(); fahre(TASTEN[e.key]); } return; }
    var w = R.lies(text), p = (cursor || w.start.s + ',' + w.start.y).split(',');
    if (SCHRITT[e.key]) {
      cursor = Math.max(1, Math.min(w.spalten, +p[0] + SCHRITT[e.key][0])) + ',' + Math.max(1, Math.min(w.zeilen, +p[1] + SCHRITT[e.key][1]));
      sicht.zeiger(cursor);
      $('rw-hilfe').textContent = 'Spalte ' + cursor.replace(',', ', Reihe ') + '. Eingabetaste setzt oder nimmt weg.';
    } else if (e.key === 'Enter' || e.key === ' ') { cursor = p.join(','); beginne(cursor); fertig(); }
    else return;
    e.preventDefault(); e.stopPropagation();
  }, true);

  function setzeModus(m) {
    modus = m;
    Array.prototype.forEach.call(document.querySelectorAll('[data-modus]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-modus') === m)); });
    $('rw-fahren').hidden = m !== 'fahren'; $('rw-umbauen').hidden = m !== 'umbauen';
    node.classList.toggle('is-umbau', m === 'umbauen');
    buehne.setAttribute('aria-label', m === 'umbauen' ? 'Lager umbauen. Pfeiltasten wählen ein Feld, die Eingabetaste setzt den Baustein.' : 'Lager. Pfeil hoch fährt vor, Pfeil links und rechts drehen, N nimmt ein Paket, A stellt es ab.');
    if (m === 'umbauen') { sicht.setzeWelt(text); anfang(); } else { cursor = null; sicht.zeiger(null); }
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-modus]'), function (b) { b.addEventListener('click', function () { setzeModus(b.getAttribute('data-modus')); }); });

  /* ── Kursbefehle über dem Editor (in Aufgaben baut sie bausteine.mjs) ── */
  fetch(new URL('../assets/data/kursbefehle.json', location.href)).then(function (r) { return r.json(); }).then(function (k) {
    var leiste = $('rw-kurs');
    leiste.appendChild(el('p', { class: 'k-kurs__kopf' }, [el('strong', { text: 'Kursbefehle' }), el('span', { text: k.satz }), el('button', { type: 'button', class: 'k-btn k-btn--link', 'data-kurs-alle': k.module.roboter.titel, text: 'Genau erklärt' })]));
    [['Tun', 'tun'], ['Fragen', 'fragen']].forEach(function (a) {
      leiste.appendChild(el('div', { class: 'k-kurs__reihe' }, [el('span', { class: 'k-kurs__art', text: a[0] }), el('div', { class: 'k-kurs__knoepfe' }, k.befehle.filter(function (b) { return b.modul === 'roboter' && b.art === a[1] && b.name !== 'halle'; }).map(function (b) {
        var n = el('button', { type: 'button', class: 'k-kurs__b', 'data-setzt': b.setzt, title: b.aufruf + ' ' + b.tut + '. ' + b.mehr }, [el('code', { text: b.aufruf }), el('span', { text: b.kurz })]);
        if (b.art !== 'tun') n.setAttribute('data-frage', '');
        return n;
      }))]));
    });
  }).catch(function () { /* ohne Netz fehlt nur die Leiste */ });

  /* ── Start: geteilter Link, aus einer Aufgabe, sonst das zuletzt gezeigte Lager ── */
  function gueltig(t) { try { return typeof t === 'string' ? R.schreibe(R.lies(t)) : null; } catch (e) { return null; } }
  /* Geteilter Link (#lager=…) oder aus einer Aufgabe (#mit); auch in eine schon offene Seite */
  function oeffneHash() {
    var hash = location.hash, mit = null, kaputt = false;
    if (/^#lager=/.test(hash)) {
      try { mit = { welt: decodeURIComponent(hash.slice(7)) }; } catch (e) { /* kaputter Link */ }
      kaputt = !mit || !gueltig(mit.welt);
    } else if (hash === '#mit') { try { mit = JSON.parse(localStorage.getItem(R.MIT_KEY) || 'null'); } catch (e) { /* nichts dabei */ } }
    else return;
    history.replaceState(null, '', location.pathname + location.search);
    var welt = mit && gueltig(mit.welt);
    if (welt) {
      var art = hash === '#mit' ? 'mit' : 'link', c = typeof mit.code === 'string' && mit.code ? mit.code : null;
      setzeModus('fahren');
      if (gast && gast.art === art && gast.welt === welt && gast.code === c) wechsle(welt, true);
      else { merkeZurueck(text, istGast); neuerGast({ art: art, welt: welt, code: c, nr: neueNr() }); }
      zurueckKnopf();
    }
    if (kaputt) melde('Der Link enthält kein gültiges Lager.', true);
  }
  function start() {
    var alt = lies();
    eigenes = alt.eigenes; eigenWelt = alt.welt || LAGER[0][1]; gast = alt.gast; istGast = alt.istGast; vorige = alt.vorige;
    basis = JSON.parse(JSON.stringify(meins()));
    zeige(istGast ? gast.welt : eigenWelt);
    vorlage = eigenCode = ta.value;
    if (ablage) ablage.wiederherstellen(function (w) {
      if (!w || typeof w.code !== 'string') return false;
      eigenCode = w.code;
      if (!istGast || gast.code === null) zeigeCode();
    });
    if (istGast && gast.code !== null) zeigeCode();
    nimmBaustein('regal'); setzeModus('fahren');
    oeffneHash();
    window.addEventListener('hashchange', oeffneHash);
    zurueckKnopf(); knoepfe();
  }
  /* Erst wenn aufgaben.js die Aufgabe aufgebaut hat: Seine Vorlage ist dann noch die aus der Seite */
  if (document.readyState === 'complete') start(); else document.addEventListener('DOMContentLoaded', start);
})(typeof window !== 'undefined' ? window : globalThis);
