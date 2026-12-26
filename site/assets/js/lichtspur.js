/* =============================================================
   lichtspur.js – Seite „Lichtspur“ (werkzeuge/lichtspur.html): Üben und Turnier.
   Gerechnet wird über lichtspur-motor.js (vorher geladen), hier wird gezeichnet und bedient.
   Turnierliste und Gruppenname bleiben auf dem Gerät, das eigene Programm folgt dem Konto wie jeder Bearbeitungsstand.
   Ergänzt window.KursLichtspur um zerlege (für die Tests). Abgaben aus dem Wettbewerb bleiben nur im Speicher der Seite.
   ============================================================= */
(function (global) {
  'use strict';

  var L = global.KursLichtspur, HAUS = L.HAUS, STARTPROGRAMM = L.STARTPROGRAMM, ERSTE_HALLE = L.ERSTE_HALLE;
  var plaetze = L.plaetze, fehlerText = L.fehlerText, auftrag = L.auftrag, direkt = L.direkt;
  var KOPF = '# Gruppe: ';

  /* Eingeworfener Text -> [{id}] für Links und [{name, code}] für kopierte Programme. „# Gruppe: …“ trennt mehrere Programme. */
  function zerlege(text) {
    text = String(text || '').replace(/\r\n?/g, '\n').replace(/^[ \t]*```.*$/gm, '');
    var aus = [], gesehen = {};
    function nimmId(id) { if (!gesehen[id]) { gesehen[id] = true; aus.push({ id: id }); } }
    text = text.replace(/[^\s,;<>]*geteilt(?:\.html)?\?id=([A-Za-z0-9_-]{10})(?![A-Za-z0-9_-])[^\s,;<>]*/g, function (_, id) { nimmId(id); return ''; });
    var teile = [{ name: '', zeilen: [] }];
    text.split('\n').forEach(function (z) {
      var m = /^\s*#\s*Gruppe:\s*(.*)$/.exec(z);
      if (m) teile.push({ name: m[1].trim().slice(0, 24).trim(), zeilen: [] }); else teile[teile.length - 1].zeilen.push(z);
    });
    teile.forEach(function (t, i) {
      var code = t.zeilen.join('\n').replace(/^\s*\n/, '').replace(/\s+$/, '');
      if (/\bdef\b/.test(code) || (i && code)) aus.push({ name: t.name, code: code + '\n' });
      else code.split('\n').forEach(function (z) { z = z.trim(); if (/^[A-Za-z0-9_-]{10}$/.test(z) && /[0-9_-]|.[A-Z]/.test(z)) nimmId(z); });   // Kennung allein in einer Zeile, kein Wort aus der Nachricht
    });
    return aus;
  }

  L.zerlege = zerlege;
  var wurzel = typeof document !== 'undefined' ? document.querySelector('.ls') : null;
  if (!wurzel) return;

  var App = global.KursApp, KS = global.KursSpeicher;
  function $(id) { return document.getElementById('ls-' + id); }
  function el(art, klasse, text) { var n = document.createElement(art); if (klasse) n.className = klasse; if (text != null) n.textContent = text; return n; }
  function warte(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function prozent(p) { return Math.round(p) + ' %'; }
  function merke(schluessel, wert) { try { localStorage.setItem(schluessel, JSON.stringify(wert)); } catch (e) { /* gilt dann nur für jetzt */ } }
  function gemerkt(schluessel) { try { return JSON.parse(localStorage.getItem(schluessel)); } catch (e) { return null; } }
  function gedrueckt(b) { return b.getAttribute('aria-pressed') === 'true'; }
  function schalte(b, an) { b.setAttribute('aria-pressed', an ? 'true' : 'false'); }

  /* ── Halle zeichnen ── */
  var leinwand = $('halle'), C = leinwand.getContext('2d'), Q = 50;
  function farbe(n) { return getComputedStyle(document.documentElement).getPropertyValue('--' + n).trim(); }
  function mitte(p) { return [p[0] * Q + Q / 2, p[1] * Q + Q / 2]; }
  function linie(punkte) { C.beginPath(); punkte.forEach(function (p, i) { var m = mitte(p); if (i) C.lineTo(m[0], m[1]); else C.moveTo(m[0], m[1]); }); C.stroke(); }
  function male(bild, k) {
    var i, b = leinwand.width, h = leinwand.height;
    C.fillStyle = farbe('code-bg'); C.fillRect(0, 0, b, h);
    C.strokeStyle = farbe('code-linie'); C.lineWidth = 1; C.beginPath();
    for (i = Q; i < b; i += Q) { C.moveTo(i, 0); C.lineTo(i, h); }
    for (i = Q; i < h; i += Q) { C.moveTo(0, i); C.lineTo(b, i); }
    C.stroke();
    C.fillStyle = farbe('ls-kiste');
    bild.kisten.forEach(function (p) { C.fillRect(p[0] * Q + 4, p[1] * Q + 4, Q - 8, Q - 8); });
    bild.wege.forEach(function (weg, n) {
      var spur = weg.slice(0, k + 1), m = mitte(spur[spur.length - 1]);
      C.strokeStyle = farbe(n ? 'ls-b' : 'ls-a'); C.lineWidth = n ? 18 : 22; C.lineJoin = C.lineCap = n ? 'round' : 'square';
      linie(spur);
      C.fillStyle = '#fff'; C.beginPath();   // A eckig, B rund: auch ohne Farbe zu unterscheiden
      if (n) C.arc(m[0], m[1], 13, 0, 7); else C.rect(m[0] - 12, m[1] - 12, 24, 24);
      C.fill();
    });
    if (k < bild.schritte) return;
    C.strokeStyle = farbe('ls-stoss'); C.lineWidth = 8; C.lineCap = 'round';
    bild.aus.forEach(function (z, n) {
      if (!z) return;
      var a = mitte(bild.wege[n][bild.wege[n].length - 1]), c = mitte(z), x = (a[0] + c[0]) / 2, y = (a[1] + c[1]) / 2;
      C.beginPath(); C.moveTo(x - 18, y - 18); C.lineTo(x + 18, y + 18); C.moveTo(x - 18, y + 18); C.lineTo(x + 18, y - 18); C.stroke();
    });
  }

  /* ── Eine Fahrt zeigen: abspielen, anhalten, zurückspulen ── */
  var film = { bild: ERSTE_HALLE.bild, k: 0 }, nr = ERSTE_HALLE.nr, halle = ERSTE_HALLE.bild, uhr = 0, lauf = 0, hand = false, turnier = false;   // halle gehört zu nr: die Halle zum Üben
  var offen = null;   // was am Ende der laufenden Fahrt noch zu melden ist
  var regler = $('regler'), melde = function (t) { $('meldung').textContent = t; $('meldung').title = t; };
  function aktuell(meins) { return function () { return meins === lauf; }; }
  function namen(a, b) { $('name-a').textContent = a; $('name-b').textContent = b; }
  function zeige(k) {
    var b = film.bild, s = b.sicht && b.sicht[k], fest = turnier && !!offen;   // im Finale verrät kein Spulen den Ausgang
    film.k = k; male(b, k);
    regler.max = b.schritte; regler.value = k; regler.setAttribute('aria-valuetext', 'Schritt ' + k + ' von ' + b.schritte);
    $('vorher').disabled = fest || k <= 0; $('nachher').disabled = fest || k >= b.schritte; regler.disabled = fest || !b.schritte;
    $('sicht').textContent = !b.schritte || turnier ? '' : s ? 'Schritt ' + (k + 1) + ': vorn ' + s[0] + ', links ' + s[1] + ', rechts ' + s[2] + (s[3] ? ' → "' + s[3] + '"' : ' → keine gültige Antwort') : 'Fahrt zu Ende. Mit dem Regler spulst du zurück.';
    if (!turnier) zeigeAusgabe(k);
  }
  function zeigeAusgabe(k) {
    var p = $('ausgabe'), z = (film.bild.ausgabe || []).filter(function (a) { return a[0] <= k; });
    p.textContent = z.length ? z.map(function (a) { return (a[0] < 0 ? 'Beim Start: ' : 'Schritt ' + (a[0] + 1) + ': ') + a[1]; }).join('\n') : (film.bild.ausgabe || []).length ? '' : 'Was dein Programm mit print ausgibt, steht hier beim passenden Schritt.';
    p.scrollTop = p.scrollHeight;
  }
  function halt() { clearTimeout(uhr); offen = null; lauf++; return lauf; }
  function ruhig() { return global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function spiele(ende) {
    var langsam = !turnier && gedrueckt($('langsam')), takt = turnier ? 110 : langsam ? 280 : 70;
    offen = ende;
    if (ruhig() && !langsam) { zeige(film.bild.schritte); schluss(); return; }
    zeige(0);
    (function weiter() {
      if (film.k >= film.bild.schritte) { schluss(); return; }
      uhr = setTimeout(function () { zeige(film.k + 1); weiter(); }, film.k ? takt : 400);
    })();
  }
  function schluss() { var f = offen; offen = null; if (f) { f(); zeige(film.k); } }
  function ergebnisSatz(r, a, b) {
    return (r.ende === 0.5 ? 'Beide stoßen zugleich an, unentschieden' : (r.ende ? a : b) + ' gewinnt') + ' nach ' + r.schritte + (r.schritte === 1 ? ' Schritt.' : ' Schritten.');
  }
  /* Wer mitten in der Fahrt spult, hält sie an und sieht das Ergebnis */
  function spule(k) { clearTimeout(uhr); schluss(); zeige(Math.max(0, Math.min(film.bild.schritte, k))); }
  regler.addEventListener('input', function () { spule(+regler.value); });
  $('vorher').addEventListener('click', function () { spule(film.k - 1); });
  $('nachher').addEventListener('click', function () { spule(film.k + 1); });

  /* ── Programm: Editor, Speicher, Hinweise ── */
  var ta = $('code'), ablage = KS && KS.stand ? KS.stand(document.body.getAttribute('data-lesson'), 'code:lichtspur') : null, setzt = false;
  function hole() { return global.KursEditor ? global.KursEditor.getValue(ta) : ta.value; }
  function setze(code) { setzt = true; if (global.KursEditor) global.KursEditor.setValue(ta, code); else ta.value = code; setzt = false; }
  ta.value = STARTPROGRAMM;
  if (ablage) ablage.wiederherstellen(function (w) { if (w && typeof w.code === 'string') setze(w.code); });
  ta.addEventListener('input', function () {
    if (setzt) return;
    if (ablage) ablage.aendern(function () { var c = hole(); return c === STARTPROGRAMM ? null : { code: c }; });
    if (geteilt) { geteilt = false; $('linkfeld').hidden = true; teilstand('Dein Programm hat sich geändert. Schick es noch einmal, wenn die neue Fassung antreten soll.'); }
  });
  $('start').addEventListener('click', function () {
    var alt = hole();
    if (alt === STARTPROGRAMM) return;
    setze(STARTPROGRAMM); hinweis(null);
    if (ablage) ablage.aendern(function () { var c = hole(); return c === STARTPROGRAMM ? null : { code: c }; });
    if (App) App.melde('Startprogramm geladen.', { aktion: { text: 'Rückgängig', fn: function () { setze(alt); if (ablage) ablage.aendern(function () { return { code: hole() }; }); } } });
  });
  function hinweis(r) {
    var z = $('hinweis');
    z.textContent = '';
    if (!r) return;
    if (r.fehler) {
      z.appendChild(el('div', 'is-fehler', fehlerText(r.fehler)));
      if (r.fehler.python) z.appendChild(el('div', 'is-python', r.fehler.python));
    } else if (r.hinweis) z.appendChild(el('div', '', 'In Schritt ' + (r.hinweis[0] + 1) + ' kam ' + (r.hinweis[1] === null ? 'gar nichts' : r.hinweis[1]) + ' zurück statt "vor", "links" oder "rechts". Das Fahrzeug fuhr geradeaus weiter.' + (r.hinweis[1] === null ? ' Fehlt in einem Zweig ein return?' : '')));
    if (!r.fehler && r.fremd && r.fremd[0]) z.appendChild(el('div', '', 'Zeile ' + r.fremd[0][0] + ': Hier steht ' + r.fremd[0][1] + '. Im Turnier ist nur Stoff bis Termin 08 erlaubt.'));
  }

  /* ── Üben: Fahrt gegen ein Hausprogramm ── */
  var gegner = $('gegner'), DU = 'Dein Programm';
  HAUS.forEach(function (h) { gegner.appendChild(new Option(h[0] + ': ' + h[1], h[0])); });
  gegner.value = 'Nachseher';
  function ich() { return hand ? 'Du' : DU; }
  function bereit() { halt(); namen(ich(), gegner.value); melde(hand ? 'Drück auf „Fahren“ und lenk mit den Pfeiltasten oder den Knöpfen.' : 'Drück auf „Fahren“.'); }
  /* Leere Halle, bis die nächste Fahrt beginnt */
  function leere() { film = { bild: { kisten: halle.kisten, wege: [[halle.wege[0][0]], [halle.wege[1][0]]], aus: [null, null], ende: null, schritte: 0 }, k: 0 }; zeige(0); }
  function fahre() {
    var meins = halt(), wer = gegner.value;
    if (hand) { fahreSelbst(meins, wer); return; }
    melde(L.bereit() ? 'Die Fahrt läuft.' : 'Python wird geladen …');
    auftrag({ art: 'fahrt', a: { code: hole() }, b: { haus: wer }, halle: nr }, 0, aktuell(meins)).then(function (r) {
      if (meins !== lauf) return;
      hinweis(r);
      if (!r.kisten) { leere(); melde(r.netz ? 'Die Fahrt konnte nicht starten.' : 'Dein Programm hängt.'); return; }
      film = { bild: r, k: 0 };
      if (r.fehler) { zeige(r.schritte); melde(r.schritte ? 'Dein Programm ist in Schritt ' + (r.schritte + 1) + ' abgebrochen.' : 'Dein Programm startet noch nicht.'); return; }
      melde('Die Fahrt läuft.');
      spiele(function () { melde(ergebnisSatz(r, DU, wer)); });
    });
  }
  $('fahren').addEventListener('click', fahre);
  wurzel.addEventListener('keydown', function (e) { if (e.target === ta && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (hand) selbst(false); fahre(); } }, true);
  gegner.addEventListener('change', function () { bereit(); leere(); });
  $('neu').addEventListener('click', function () {
    var meins = halt(), neu = Math.floor(Math.random() * 1e6);
    if (!L.bereit()) melde('Python wird geladen …');
    auftrag({ art: 'halle', halle: neu }, 0, aktuell(meins)).then(function (r) {
      if (meins !== lauf) return;
      if (!r.kisten) { melde(r.fehler.text); return; }
      nr = neu; halle = r; bereit(); leere();
    });
  });
  $('langsam').addEventListener('click', function () { schalte(this, !gedrueckt(this)); });

  /* Selbst fahren: Der Mensch lenkt Fahrzeug A. Bis zu drei Lenkbewegungen dürfen vorauseilen. */
  var wunsch = [], blickt = 1, faehrt = false;
  function selbst(an) { hand = an; faehrt = false; schalte($('selbst'), an); $('spulen').hidden = an; $('pfeile').hidden = !an; bereit(); leere(); }
  $('selbst').addEventListener('click', function () { selbst(!hand); });
  function lenke(d) { if (wunsch.length < 3) wunsch.push(d); }
  function fahreSelbst(meins, wer) {
    wunsch = []; blickt = 1; faehrt = false;
    melde(L.bereit() ? 'Achtung …' : 'Python wird geladen …');
    auftrag({ art: 'handstart', halle: nr, b: { haus: wer } }, 0, aktuell(meins)).then(function (r) {
      if (meins !== lauf) return;
      if (!r.kisten) { melde(r.fehler.text); return; }
      film = { bild: r, k: 0 }; zeige(0); faehrt = true;
      melde('Los! Lenk mit den Pfeiltasten oder den Knöpfen.');
      if (!document.activeElement || document.activeElement === document.body || /^(SELECT|INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) leinwand.focus({ preventScroll: true });
      uhr = setTimeout(schritt, 900);
    });
    function schritt() {
      var t = Date.now(), d;
      while (wunsch.length) { d = wunsch.shift(); if (d !== blickt && d !== (blickt + 2) % 4) { blickt = d; break; } }
      direkt({ art: 'handzug', richtung: blickt }, 5000).then(function (r) {
        if (meins !== lauf) return;
        if (r.fehler) throw new Error(r.fehler.text);
        var b = film.bild;
        r.orte.forEach(function (o, i) { if (!r.aus[i]) b.wege[i].push(o); });
        b.aus = r.aus; b.ende = r.ende; b.schritte = r.schritte; film.k = r.schritte; male(b, film.k);
        if (r.ende === null) { uhr = setTimeout(schritt, Math.max(0, (gedrueckt($('langsam')) ? 340 : 170) - (Date.now() - t))); return; }
        faehrt = false;
        melde(r.ende === 1 ? 'Du gewinnst nach ' + r.schritte + ' Schritten.' : ergebnisSatz(r, 'Du', wer));
      }).catch(function () { if (meins === lauf) { faehrt = false; melde('Die Fahrt ist abgebrochen. Drück noch einmal auf „Fahren“.'); } });
    }
  }
  Array.prototype.forEach.call($('pfeile').children, function (b) {
    b.addEventListener('pointerdown', function () { lenke(+b.getAttribute('data-d')); });
    b.addEventListener('click', function (e) { if (!e.detail) lenke(+b.getAttribute('data-d')); });   // Tastatur: Klick ohne Zeiger
  });
  document.addEventListener('keydown', function (e) {
    var d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key], z = e.target;
    if (d === undefined || !hand || !faehrt || turnier || e.ctrlKey || e.metaKey || e.altKey || z.isContentEditable || /^(SELECT|INPUT|TEXTAREA)$/.test(z.tagName)) return;
    e.preventDefault();
    if (!e.repeat) lenke(d);
  });

  /* ── Gegen alle testen: feste Hallen, damit zwei Fassungen vergleichbar sind ── */
  var werte = null, testet = 0;
  function zeile(name) {
    var tr = el('tr'), n = el('th', '', name), st = el('span', 'ls-strich'), i = el('i'), td = el('td');
    n.scope = 'row'; st.appendChild(i); td.appendChild(st); i.style.width = '0';
    [n, td, el('td', '', ''), el('td', '', '')].forEach(function (x) { tr.appendChild(x); });
    $('werte').appendChild(tr);
    return function (jetzt, davor) { i.style.width = (jetzt || 0) + '%'; tr.cells[2].textContent = jetzt == null ? '' : prozent(jetzt); tr.cells[3].textContent = davor == null ? '' : prozent(davor); };
  }
  var zeilen = HAUS.map(function (h) { return zeile(h[0]); }), mittel = zeile('Im Mittel');
  function schnitt(l) { return l && l.reduce(function (a, b) { return a + b; }, 0) / l.length; }
  $('test').addEventListener('click', function () {
    var knopf = this, stand = $('teststand'), davor = werte, meins = ++testet, code = hole();
    if (knopf.textContent === 'Abbrechen') { L.abbrechen(); ende('Abgebrochen.'); zeilen.forEach(function (z, i) { z(davor && davor[i], null); }); mittel(schnitt(davor), null); return; }
    function gilt() { return meins === testet; }
    function ende(text) { testet++; knopf.textContent = 'Testen'; stand.textContent = text; }
    hinweis(null); knopf.textContent = 'Abbrechen'; stand.textContent = L.bereit() ? 'Der Test läuft …' : 'Python wird geladen …';
    zeilen.forEach(function (z, i) { z(null, davor && davor[i]); }); mittel(null, schnitt(davor));
    L.test(code, function (i, punkte) { stand.textContent = 'Der Test läuft …'; zeilen[i](punkte, davor && davor[i]); }, gilt).then(function (r) {
      if (!gilt()) return;
      if (r.netz) { ende(r.fehler.text); return; }
      if (r.fehler) { hinweis(r); ende('Dein Programm bricht ab. Die Meldung steht unter dem Programm.'); return; }
      werte = r.werte; mittel(schnitt(werte), schnitt(davor));
      var n = werte.filter(function (p) { return p > 50; }).length;
      ende('Du schlägst ' + n + ' von ' + HAUS.length + ' Hausprogrammen.' + (hole() === code ? '' : ' Das gilt für die Fassung vor deiner letzten Änderung.'));
    });
  });

  /* ── Fürs Turnier abschicken ── */
  var gruppe = $('gruppe'), geteilt = false;
  gruppe.value = gemerkt('kurs-lichtspur-gruppe') || '';
  gruppe.addEventListener('input', function () { merke('kurs-lichtspur-gruppe', gruppe.value); });
  function teilstand(text, link) { var z = $('teilstand'); z.textContent = text; if (link) { z.appendChild(document.createTextNode(' ')); z.appendChild(link); } }
  /* Vor dem Abschicken dieselbe Prüfung wie im Turnier: So kommt niemand mit einem Programm, das dort abgelehnt wird */
  function geprueft() {
    var name = gruppe.value.trim();
    if (!name) { teilstand('Gebt eurer Gruppe zuerst einen Namen.'); gruppe.focus(); return Promise.resolve(null); }
    /* Eine mitkopierte Kopfzeile würde den eingetippten Namen verdrängen. Geleert statt gelöscht: Die Zeilennummern bleiben. */
    var code = hole().replace(/^[ \t]*#[ \t]*Gruppe:.*$/gm, '').replace(/\s+$/, '') + '\n';
    teilstand('Das Programm wird geprüft …');
    return auftrag({ art: 'pruefe', code: code, streng: true }).then(function (r) {
      if (r.fehler) { teilstand(r.netz ? r.fehler.text : 'So kann es nicht antreten. ' + fehlerText(r.fehler)); return null; }
      return { name: name, code: code };
    });
  }
  $('kopieren').addEventListener('click', function () {
    geprueft().then(function (p) {
      if (!p) return;
      return global.KursCopy.copyText(KOPF + p.name + '\n' + p.code).then(function (ok) { geteilt = ok; teilstand(ok ? 'Kopiert, geprüft und bereit fürs Turnier.' : 'Kopieren hat nicht geklappt. Markier dein Programm im Editor und kopier es von Hand.'); });
    });
  });
  function verweis(text, seite) { var a = el('a', '', text); a.href = App.url(seite); return a; }
  $('link').addEventListener('click', function () {
    if (!App) { teilstand('Das Teilen geht hier gerade nicht. Nimm „Programm kopieren“.'); return; }
    App.konto.status(true).then(function (k) {
      if (!k || !k.angemeldet) { teilstand('Für einen Link brauchst du ein Konto. Ohne Konto geht „Programm kopieren“.', verweis('Zum Konto', 'konto.html')); return; }
      if (!k.anzeigename) { teilstand('Leg zuerst in deinem Konto einen Anzeigenamen fest.', verweis('Zum Konto', 'konto.html')); return; }
      return geprueft().then(function (p) {
        if (!p) return;
        return App.api('geteilt', { method: 'POST', body: { titel: p.name, code: p.code, lektion: 'V08' } }).then(function (r) {
          var feld = $('linkfeld');
          feld.value = new URL(App.url('geteilt.html') + '?id=' + encodeURIComponent(r.id), location.href).href; feld.hidden = false; geteilt = true;
          return global.KursCopy.copyText(feld.value).then(function (ok) { teilstand(ok ? 'Link kopiert, das Programm ist geprüft.' : 'Der Link steht hier zum Kopieren, das Programm ist geprüft.'); });
        });
      });
    }).catch(function (e) { teilstand(e && e.offline ? 'Keine Verbindung zum Server. „Programm kopieren“ geht auch ohne.' : (e && e.message) || 'Das hat nicht geklappt. Versuch es noch einmal.'); });
  });
  $('linkfeld').addEventListener('focus', function () { this.select(); });

  /* ── Turnier: Teilnehmer ── */
  var MAX = 25, ZEILEN = 8, LISTE = 'kurs-lichtspur-turnier';
  var dabei = (gemerkt(LISTE) || []), tafel = null, rechnet = 0, nimmtAuf = false;
  var geladen = null;   // Antwort von dozent/wettbewerb: Ab dann wird nichts mehr auf dem Gerät gemerkt
  /* Am Beamer sieht der Kurs diese Seite: Bei Abgaben stehen Namen nur in der Teilnehmerliste und auf den ersten drei Plätzen */
  function mitAbgaben(liste) { return liste.some(function (t) { return t.id; }); }
  dabei = Array.isArray(dabei) ? dabei.filter(function (t) { return t && typeof t.name === 'string' && typeof t.code === 'string'; }).slice(0, MAX) : [];
  function aufstand(text, schlecht) { var z = $('aufstand'); z.textContent = text; z.classList.toggle('is-fehler', !!schlecht); }
  function laufstand(text, schlecht) { var z = $('lauf'); z.textContent = text; z.classList.toggle('is-fehler', !!schlecht); }
  function zeigeListe() {
    var ol = $('liste');
    ol.textContent = '';
    for (var i = 0; i < Math.max(ZEILEN, dabei.length); i++) (function (t, i) {
      var li = el('li', t ? '' : 'is-frei');
      li.appendChild(el('span', '', i + 1 + '.')); li.appendChild(el('span', '', t ? t.name : 'frei'));
      if (t) {
        var b = el('button', 'k-btn k-btn--link', 'Entfernen');
        b.type = 'button'; b.disabled = !!rechnet || nimmtAuf; b.setAttribute('aria-label', t.name + ' entfernen');
        b.addEventListener('click', function () {
          var stand = geladen;
          dabei.splice(i, 1); geaendert();
          App && App.melde(t.name + ' ist nicht mehr dabei.', { aktion: { text: 'Rückgängig', fn: function () { zurueck(t, i, stand); } } });
        });
        li.appendChild(b);
      }
      ol.appendChild(li);
    })(dabei[i], i);
    $('turnier').disabled = nimmtAuf || (!rechnet && dabei.length < 2);
    $('aufnehmen').disabled = $('abgaben').disabled = !!rechnet || nimmtAuf;
  }
  /* Nur dieses eine Programm zurückholen, was inzwischen dazukam, bleibt. Neu geladene Abgaben ersetzen die alten. */
  function zurueck(t, i, stand) {
    if (t.id && (stand !== geladen || dabei.some(function (x) { return x.id === t.id; }))) return;
    if (rechnet || nimmtAuf || dabei.length >= MAX) { App.melde(t.name + ' lässt sich gerade nicht zurückholen: ' + (rechnet || nimmtAuf ? 'Es wird noch gerechnet.' : 'Es sind schon ' + MAX + ' dabei.'), { aktion: { text: 'Rückgängig', fn: function () { zurueck(t, i, stand); } } }); return; }
    dabei.splice(Math.min(i, dabei.length), 0, Object.assign({}, t, { name: einzig(t.name) })); geaendert();
  }
  /* Ein altes Ergebnis gilt nur für die Programme, mit denen es entstanden ist */
  function geaendert() { if (!geladen) merke(LISTE, dabei); tafel = null; $('zur-tafel').hidden = true; laufstand(dabei.length < 2 ? 'Ab zwei Programmen geht es los.' : ''); zeigeListe(); finaleWahl(); }
  function einzig(name) { var n = name, i = 2; while (dabei.some(function (t) { return t.name === n; })) n = name.slice(0, 21) + ' ' + i++; return n; }
  $('aufnehmen').addEventListener('click', function () {
    var feld = $('einwurf'), stuecke = zerlege(feld.value), neu = 0, erneuert = [], schlecht = [], rest = [];
    if (!stuecke.length) { aufstand('Darin steckt kein Link und kein Programm mit def zug.', true); return; }
    nimmtAuf = feld.readOnly = true; zeigeListe(); aufstand('Wird geprüft …');
    /* Was nicht klappt, bleibt im Feld stehen und lässt sich dort verbessern */
    function klemmt(s, text) { schlecht.push(text); rest.push(s.id ? 'geteilt.html?id=' + s.id : (s.name || rest.length ? KOPF + s.name + '\n' : '') + s.code); }
    stuecke.reduce(function (kette, s) {
      return kette.then(function () {
        if (!s.id) return s;
        if (!App) throw new Error('Links gehen hier gerade nicht.');
        return App.api('geteilt/' + encodeURIComponent(s.id)).then(function (g) { return { name: String(g.titel || '').trim().slice(0, 24).trim(), code: String(g.code || '') }; });
      }).then(function (t) {
        var name = t.name || 'Gruppe ' + (dabei.length + 1), da = dabei.filter(function (x) { return !x.id && x.name === t.name; })[0];
        if (!da && dabei.length >= MAX) { klemmt(s, name + ': Es sind schon ' + MAX + ' dabei.'); return; }
        return auftrag({ art: 'pruefe', code: t.code, streng: true }).then(function (r) {
          if (r.fehler) { klemmt(s, name + ': ' + fehlerText(r.fehler)); return; }
          if (da) { da.code = t.code; erneuert.push(da.name); } else { dabei.push({ name: einzig(name), code: t.code }); neu++; }
        });
      }).catch(function (e) { klemmt(s, s.id ? 'Link ' + s.id + ': ' + (e.offline ? 'keine Verbindung zum Server.' : e.status === 404 ? 'gibt es nicht mehr.' : 'lässt sich nicht laden.') : 'Ein Programm lässt sich nicht lesen.'); });
    }, Promise.resolve()).then(function () {
      nimmtAuf = feld.readOnly = false; feld.value = rest.join('\n');
      if (neu || erneuert.length) geaendert(); else zeigeListe();
      aufstand(schlecht.length ? schlecht.join('\n') : [neu ? neu + (neu === 1 ? ' Programm' : ' Programme') + ' aufgenommen.' : '', erneuert.length ? 'Neue Fassung von ' + erneuert.join(', ') + ' übernommen.' : ''].join(' ').trim(), schlecht.length);
    });
  });

  /* Abgaben aus dem Wettbewerb ersetzen die Liste. Nur der Dozent sieht den Knopf. */
  function ladeAbgaben() {
    if (rechnet || nimmtAuf) return;
    var feld = $('einwurf');
    nimmtAuf = feld.readOnly = true; zeigeListe(); aufstand('Abgaben werden geladen …');
    App.api('dozent/wettbewerb').then(async function (d) {
      var neu = [], nicht = 0, zuviel = false;
      for (var i = 0; i < d.abgaben.length; i++) {
        var a = d.abgaben[i];
        if (neu.length === MAX) { zuviel = true; break; }
        aufstand('Programm ' + (i + 1) + ' von ' + d.abgaben.length + ' wird geprüft …');
        var r = await auftrag({ art: 'pruefe', code: a.code, streng: true });
        if (r.netz) throw new Error(r.fehler.text);
        if (r.fehler) nicht++; else neu.push({ id: a.id, fassung: a.fassung, name: a.name, code: a.code });
      }
      nimmtAuf = feld.readOnly = false;
      if (!d.abgaben.length) { zeigeListe(); aufstand('Noch keine Abgaben.'); return; }
      geladen = d; dabei = neu; geaendert();
      var da = zeigeGespeichert(d);
      aufstand([neu.length + (neu.length === 1 ? ' Abgabe' : ' Abgaben') + ' geladen.',
        nicht ? nicht + (nicht === 1 ? ' Programm kann' : ' Programme können') + ' nicht antreten.' : '',
        zuviel ? 'Mehr als ' + MAX + ' Programme: Nur die ersten ' + MAX + ' nach Zeit der Abgabe treten an.' : '',
        d.offen ? 'Die Abgabe ist noch offen: Das wird ein Probelauf.' : ''].filter(Boolean).join(' '), zuviel);
      var fehlen = da ? d.ergebnis.von - tafel.length : 0;   // ohne Konto aufgenommen oder inzwischen ausgestiegen
      if (da) laufstand('Gespeichertes Ergebnis vom ' + new Date(d.ergebnis.am).toLocaleDateString('de-DE') + '. ' +
        (fehlen > 0 ? (fehlen === 1 ? 'Ein Programm' : fehlen + ' Programme') + ' von damals ' + (fehlen === 1 ? 'fehlt' : 'fehlen') + ' hier. ' : '') + 'Ein neues Turnier ersetzt es.');
    }).catch(function (e) {
      nimmtAuf = feld.readOnly = false; zeigeListe();
      aufstand(e.status === 401 || e.status === 403 ? 'Abgaben laden geht nur mit dem Dozentenkonto.' : e.message || 'Die Abgaben lassen sich nicht laden.', true);
    });
  }
  /* Nach einem Neuladen das gespeicherte Ergebnis wieder anbieten, wenn es zu genau diesen Fassungen gehört */
  function zeigeGespeichert(d) {
    var zeilen = d.ergebnis && !d.offen ? d.ergebnis.feld : [];
    function zu(a) { return zeilen.filter(function (z) { return z.id === a.id && z.fassung === a.fassung; })[0]; }
    if (!zeilen.length || !d.abgaben.slice(0, 100).every(zu)) return false;
    var liste = dabei.filter(function (t) { return !zu(t).fehler; }).map(function (t) { var z = zu(t); return Object.assign({}, t, { p: z.raus ? 0 : z.prozent, platz: z.raus ? dabei.length : z.platz, raus: !!z.raus }); });
    if (liste.length < 2) return false;
    tafel = liste.sort(function (a, b) { return a.platz - b.platz || b.p - a.p; });
    zeigeTafel(d.ergebnis.fahrten); finaleWahl(); $('zur-tafel').hidden = false;
    ungespeichert = null; $('speicher').hidden = false; speicherstand('Ergebnis gespeichert.');
    return true;
  }
  $('abgaben').addEventListener('click', ladeAbgaben);
  var direktLaden = typeof location !== 'undefined' && new URLSearchParams(location.search).has('abgaben');
  if (App && App.konto) App.konto.status().then(function (k) {
    if (k && k.dozent) { $('abgaben').hidden = false; if (direktLaden) ladeAbgaben(); }
    else if (direktLaden) aufstand('Abgaben laden geht nur mit dem Dozentenkonto.', true);
  });

  var stockt = null;   // Uhr: Kommt lange kein neues Paar, soll das nicht wie ein Absturz aussehen
  $('turnier').addEventListener('click', function () {
    if (rechnet) { rechnet = 0; L.abbrechen(); fertig(); laufstand('Abgebrochen.'); return; }
    var meins = rechnet = Date.now(), verdeckt = mitAbgaben(dabei);
    $('turnier').textContent = 'Abbrechen'; $('balken').hidden = false; $('balken').value = 0; $('zur-tafel').hidden = true;
    zeigeListe(); laufstand('Python wird geladen …');
    function gilt() { return meins === rechnet; }
    function fertig() { clearTimeout(stockt); $('turnier').textContent = 'Turnier starten'; $('balken').hidden = true; $('zur-tafel').hidden = !tafel; zeigeListe(); }
    L.turnier(dabei, {
      gilt: gilt,
      fortschritt: function (anteil, a, b, nr, von) {
        $('balken').value = anteil; laufstand(verdeckt ? 'Paar ' + nr + ' von ' + von : a.name + ' gegen ' + b.name);
        clearTimeout(stockt); stockt = setTimeout(function () { if (gilt()) laufstand('Ein Programm rechnet gerade sehr lange. Das Turnier geht gleich weiter.'); }, 5000);
      }
    }).then(function (e) {
      if (!gilt()) return;
      var n = e.feld.length, raus = e.feld.filter(function (f) { return f.raus; });
      var kaputt = e.feld.filter(function (f) { return f.abbruch; }).map(function (f) { return f.name + ' ' + f.abbruch + '-mal'; });
      tafel = plaetze(e.feld);
      rechnet = 0; fertig();
      var text = 'Fertig: ' + n * (n - 1) / 2 * e.fahrten + ' Fahrten.';
      if (raus.length) text += verdeckt ? ' Ausgeschieden, weil zu lange gerechnet: ' + raus.length + (raus.length === 1 ? ' Programm.' : ' Programme.')
        : ' Ausgeschieden, weil zu lange gerechnet: ' + raus.map(function (f) { return f.name; }).join(', ') + '.';
      if (kaputt.length && !verdeckt) text += ' Abgebrochen und verloren: ' + kaputt.join(', ') + '.';
      laufstand(text);
      zeigeTafel(e.fahrten); finaleWahl(); wechsle(true);
      nachTurnier(verdeckt, e.fahrten);
      $('h-ergebnis').focus({ preventScroll: true });
    }).catch(function (e) { if (!gilt()) return; rechnet = 0; fertig(); laufstand(e.message, true); });
  });

  /* ── Ergebnis für den Wettbewerb speichern: nur bei geschlossener Abgabe ── */
  var ungespeichert = null, PROBE = 'Probelauf, nicht gespeichert: Die Abgabe ist noch offen.';
  var VERALTET = 'Nicht gespeichert: Seit dem Laden gab es neue Abgaben. Lade sie neu und starte das Turnier noch einmal.';
  function speicherstand(text, nochmal) { $('gespeichert').textContent = text; $('speichern').hidden = !nochmal; }
  function nachTurnier(verdeckt, fahrten) {
    ungespeichert = null; $('speicher').hidden = !verdeckt;
    if (!verdeckt) return;
    /* Jede geladene Abgabe bekommt eine Zeile, wer nicht angetreten ist mit fehler. Der Server nimmt höchstens 100. */
    var feld = geladen.abgaben.slice(0, 100).map(function (a) {
      var t = tafel.filter(function (x) { return x.id === a.id; })[0];
      return t && t.raus ? { id: a.id, fassung: a.fassung, raus: true } : t ? { id: a.id, fassung: a.fassung, platz: t.platz, prozent: Math.round(t.p) } : { id: a.id, fassung: a.fassung, fehler: true };
    });
    ungespeichert = { ergebnis: { fahrten: fahrten, von: tafel.length, feld: feld } };
    speichere();
  }
  function speichere() {
    var was = ungespeichert;
    if (!was) return;
    speicherstand('Ergebnis wird gespeichert …');
    /* Es zählt der Stand von jetzt, nicht der beim Laden: Die Abgabe kann inzwischen zu sein, oder jemand hat noch abgegeben */
    App.api('dozent/wettbewerb').then(function (d) {
      if (was !== ungespeichert) return;
      if (d.offen) { speicherstand(PROBE, true); return; }
      if (d.abgaben.slice(0, 100).some(function (a) { return !was.ergebnis.feld.some(function (z) { return z.id === a.id && z.fassung === a.fassung; }); })) { ungespeichert = null; speicherstand(VERALTET); return; }
      return App.api('dozent/wettbewerb', { method: 'PUT', body: was }).then(function () { if (was === ungespeichert) speicherstand('Ergebnis gespeichert.'); });
    }).catch(function (e) {
      if (was !== ungespeichert) return;
      if (e.daten && e.daten.fehler === 'offen') speicherstand(PROBE, true);
      else speicherstand('Speichern hat nicht geklappt. ' + (e.message || ''), true);
    });
  }
  $('speichern').addEventListener('click', speichere);

  /* ── Turnier: Ergebnis. Von selbst stehen nur die ersten drei Plätze da, die übrigen erst auf Knopfdruck. ── */
  function wechsle(ergebnis) { if (!ergebnis) alle(false);   /* sonst hält die aufgeklappte Liste unsichtbar ihren Platz */
    $('teilnehmer').hidden = ergebnis; $('ergebnis').hidden = !ergebnis; }
  function zeigeTafel(fahrten) {
    var verdeckt = mitAbgaben(tafel);
    [$('podium'), $('rest')].forEach(function (ol) { ol.textContent = ''; });
    tafel.forEach(function (t) {
      if (verdeckt && (t.platz > 3 || t.raus)) return;
      var li = el('li'), oben = t.platz <= 3;
      li.appendChild(el('span', '', t.platz + '.')); li.appendChild(el('span', '', t.name)); li.appendChild(el('span', '', prozent(t.p)));
      if (oben) { var s = el('span', 'ls-strich'), i = el('i'); i.style.width = t.p + '%'; s.appendChild(i); li.appendChild(s); }
      $(oben ? 'podium' : 'rest').appendChild(li);
    });
    $('wie').textContent = 'Jeder gegen jeden, ' + fahrten + ' Fahrten je Paar in neuen Hallen.' + (fahrten < 25 ? ' So wenige Fahrten geben nur eine grobe Reihenfolge.' : '') + ' Ein Unentschieden zählt halb. Wer weniger als drei Prozentpunkte hinter dem Ersten eines Platzes liegt, teilt sich diesen Platz.';
    alle(false);
    $('alle').hidden = !$('rest').children.length;   // bei Abgaben bleibt der Rest leer
  }
  function alle(auf) { $('rest').hidden = !auf; $('alle').setAttribute('aria-expanded', auf ? 'true' : 'false'); $('alle').textContent = auf ? 'Nur die besten zeigen' : 'Alle Plätze zeigen'; }
  $('alle').addEventListener('click', function () { alle($('rest').hidden); });
  $('zurueck').addEventListener('click', function () { wechsle(false); $('zur-tafel').focus({ preventScroll: true }); });
  $('zur-tafel').addEventListener('click', function () { wechsle(true); $('h-ergebnis').focus({ preventScroll: true }); });

  /* ── Finale: Fahrt für Fahrt, bis jemand drei Punkte hat, höchstens fünf ── */
  var fa = $('fa'), fb = $('fb'), finale = null;
  /* Bei Abgaben gibt es Fahrten nur von Platz 1 bis 3, also erst nach dem Turnier */
  function finalListe() {
    var liste = (tafel || dabei).filter(function (t) { return !t.raus; });
    return !mitAbgaben(liste) ? liste : tafel ? liste.filter(function (t) { return t.platz <= 3; }) : [];
  }
  function finaleWahl() {
    var liste = finalListe();
    [fa, fb].forEach(function (s, i) { s.textContent = ''; liste.forEach(function (t, j) { s.appendChild(new Option(t.name, j)); }); s.disabled = liste.length < 2; s.selectedIndex = Math.min(i, liste.length - 1); });
    neuesFinale();
  }
  function halb(p) { return (p % 1 ? (p > 1 ? Math.floor(p) : '') + '½' : String(p)); }
  function punkte() { $('punkte').textContent = turnier && finale ? halb(finale.p[0]) + ' : ' + halb(finale.p[1]) : ''; }
  function neuesFinale() {
    var liste = finalListe(), a = liste[fa.selectedIndex], b = liste[fb.selectedIndex];
    finale = a && b && a !== b ? { a: a, b: b, p: [0, 0], n: 0 } : null;
    $('finale').disabled = !finale; $('finale').textContent = 'Erste Fahrt';
    if (!turnier) return;
    halt(); leere(); punkte(); namen(a ? a.name : '', b ? b.name : '');
    melde(finale ? 'Wer gewinnt? Drei Punkte reichen, höchstens fünf Fahrten.' : !tafel && mitAbgaben(dabei) ? 'Das Finale gibt es nach dem Turnier.' : liste.length < 2 ? 'Fürs Finale braucht es zwei Programme.' : 'Wähl zwei verschiedene Programme.');
  }
  [fa, fb].forEach(function (s) { s.addEventListener('change', neuesFinale); });
  $('finale').addEventListener('click', function () {
    if (finale && finale.aus) neuesFinale();
    var f = finale, knopf = this, meins = halt();
    if (!f) return;
    knopf.disabled = fa.disabled = fb.disabled = true;
    melde(L.bereit() ? 'Fahrt ' + (f.n + 1) + ' läuft.' : 'Python wird geladen …');
    auftrag({ art: 'fahrt', a: { code: f.a.code }, b: { code: f.b.code }, halle: Math.floor(Math.random() * 1e8), streng: true }, 0, aktuell(meins)).then(function (r) {
      if (meins !== lauf) return;
      if (!r.kisten) { frei(); melde(r.fehler.text); return; }
      film = { bild: r, k: 0 }; melde('Fahrt ' + (f.n + 1) + ' läuft.');
      spiele(function () {
        f.n++; f.p[0] += r.ende; f.p[1] += 1 - r.ende; punkte();
        var satz = r.fehler ? (r.fehler.wer ? f.b.name : f.a.name) + ' ist abgebrochen und verliert die Fahrt.' : ergebnisSatz(r, f.a.name, f.b.name);
        f.aus = Math.max(f.p[0], f.p[1]) >= 3 || f.n >= 5;
        if (f.aus) satz = f.p[0] === f.p[1] ? 'Das Finale endet unentschieden.' : (f.p[0] > f.p[1] ? f.a.name : f.b.name) + ' gewinnt das Finale.';
        melde(satz); knopf.textContent = f.aus ? 'Neues Finale' : 'Nächste Fahrt'; frei();
      });
    });
    function frei() { knopf.disabled = fa.disabled = fb.disabled = false; }
  });

  /* ── Üben | Turnier ── */
  var schalter = wurzel.querySelectorAll('.ls-schalter button');
  function modus(t) {
    turnier = t;
    Array.prototype.forEach.call(schalter, function (b) { schalte(b, (b.getAttribute('data-modus') === 'turnier') === t); });
    Array.prototype.forEach.call(wurzel.querySelectorAll('[data-nur]'), function (n) { n.hidden = (n.getAttribute('data-nur') === 'turnier') !== t; });
    faehrt = false;
    $('spulen').hidden = hand && !t; $('pfeile').hidden = !hand || t;
    if (t) finaleWahl(); else { punkte(); bereit(); leere(); }
  }
  Array.prototype.forEach.call(schalter, function (b) { b.addEventListener('click', function () { var t = b.getAttribute('data-modus') === 'turnier'; if (t !== turnier) { modus(t); try { history.replaceState(null, '', t ? '#turnier' : location.pathname + location.search); } catch (e) { /* egal */ } } }); });

  zeigeListe(); laufstand(dabei.length < 2 ? 'Ab zwei Programmen geht es los.' : '');
  zeige(0); modus(location.hash === '#turnier');
  /* Schon jetzt laden: Die erste Fahrt soll nicht warten müssen */
  if (global.KursPy) setTimeout(function () { L.lade().catch(function () { /* meldet sich beim ersten Auftrag */ }); }, 300);
})(typeof window !== 'undefined' ? window : globalThis);
