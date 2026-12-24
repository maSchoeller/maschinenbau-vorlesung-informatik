/* =============================================================
   app/protokoll.js – window.KursProtokoll: Lernprotokoll („Akte“) je Aufgabe und Gerät.
   Vertrag: docs/app/FORTSCHRITT.md, Abschnitte 3 und 7. Läuft nach kern.js und speicher-azure.js, vor dem Bestand.
   Aufgezeichnet wird nur, wenn angemeldet UND zugestimmt, und nur auf Lektionsseiten (body[data-lesson]).
   Gespeichert über KursSpeicher (kein eigener Schreibweg): inf-mb/<lektion>/akte:<aufgabe>:<geraet>.
   Die Laufzeit-Skripte (aufgaben.js, kurs.js, pap-editor.js) rufen versuch, tipp, loesungGesehen und eingabe.
   Außerdem: „Ich hänge“ und „Wie war’s?“ an den Aufgaben und der Hinweisstreifen oben.
   Fremdtexte nur per textContent. Zeiten werden gespeichert, aber Studierenden nie gezeigt.
   ============================================================= */
(function () {
  'use strict';
  if (window.KursProtokoll) return;
  var KA = window.KursApp, KS = window.KursSpeicher, doc = document;
  if (!KS) return;

  var GERAET_SCHLUESSEL = 'inf-mb-app:geraet';
  var WEG_SCHLUESSEL = 'inf-mb-app:hinweis-weg';       /* localStorage: Tag, an dem die Leiste weggeklickt wurde */
  var FRISCH_SCHLUESSEL = 'inf-mb-app:protokoll-konto'; /* sessionStorage: letzte Abfrage des Kontos */
  var FRISCH_DAUER = 10 * 60000;
  var PAUSE_MAX = 120000;    /* längere Abstände zwischen zwei Eingaben zählen nicht als Arbeit */
  var BUENDEL = 20000;       /* reine Zeit höchstens alle 20 s schreiben */
  var LOG_MAX = 20, CODE_MAX = 4000;
  var ARTEN = ['SyntaxError', 'IndentationError', 'NameError', 'TypeError', 'ValueError', 'IndexError', 'ZeroDivisionError', 'Zeitlimit', 'Ergebnis', 'Andere'];

  function jetztIso() { return new Date(Date.now()).toISOString(); }

  /* ── Wer wird aufgezeichnet ──────────────────────────────── */
  function konto() { return KA && KA.konto && KA.konto.stand ? KA.konto.stand() : null; }
  function aktiv() { var s = konto(); return !!(s && s.angemeldet && s.zustimmung); }
  function lektionOk(l) { return /^v\d\d$/i.test(String(l || '')) && !!doc.body && !!doc.body.getAttribute('data-lesson'); }
  function kennung(id) { return String(id == null ? '' : id).replace(/[^A-Za-z0-9:._-]/g, '-').slice(0, 106); }

  var geraetId = null;
  function geraet() {
    if (geraetId) return geraetId;
    try { geraetId = window.localStorage.getItem(GERAET_SCHLUESSEL); } catch (e) { geraetId = null; }
    if (!/^[a-z0-9]{8}$/.test(geraetId || '')) {
      var z = 'abcdefghijklmnopqrstuvwxyz0123456789';
      geraetId = '';
      for (var i = 0; i < 8; i++) geraetId += z.charAt(Math.floor(Math.random() * z.length));
      try { window.localStorage.setItem(GERAET_SCHLUESSEL, geraetId); } catch (e) { /* privat: gilt nur für diese Seite */ }
    }
    return geraetId;
  }
  function pfad(lektion, id) { return KS.pfad(lektion, 'akte:' + id + ':' + geraet()); }
  /* za = zustimmung.am (Serverzeit): Eine Akte gilt nur für die Zustimmung, unter der sie begonnen wurde.
     Stände von vor einem Widerruf (auch von einem anderen Gerät aus) werden so verworfen. */
  function za() { var s = konto(); return (s && s.zustimmung && s.zustimmung.am) || null; }
  function lesen(p) { var a = KS.sofort.lesen(p); return a && a.v === 1 && a.za === za() ? a : null; }

  /* ── Fehlerart ───────────────────────────────────────────── */
  function fehlerArt(f) {
    var s = String(f == null ? '' : f);
    if (ARTEN.indexOf(s) >= 0) return s;
    if (s.indexOf('läuft nicht zu Ende') >= 0) return 'Zeitlimit';
    var m = /(?:^|\n|Fehler: |Abbruch: )([A-Za-z_]*(?:Error|Exception))\b/.exec(s);
    if (!m) return 'Ergebnis';
    var art = m[1] === 'TabError' ? 'IndentationError' : (m[1] === 'UnboundLocalError' ? 'NameError' : m[1]);
    return ARTEN.indexOf(art) >= 0 ? art : 'Andere';
  }

  /* ── Akte lesen und schreiben ────────────────────────────── */
  function neueAkte(jetzt) {
    return { v: 1, za: za(), g: jetzt, z: jetzt, n: 0, f: 0, l: null, nl: null, a: 0, t: 0, s: null, e: null, r: null, h: null, hz: null, m: null, c: null, log: [] };
  }
  /* Noch nicht geschriebene Zeit je Pfad: {ms, g, z, za} */
  var offen = {}, uhr = null;

  /* Liest frisch (andere Tabs), rechnet die offene Zeit dazu, ändert und schreibt. */
  function schreibe(p, fn) {
    var jetzt = jetztIso(), o = offen[p];
    if (o && o.za !== za()) { delete offen[p]; o = null; }
    var a = lesen(p) || neueAkte(o ? o.g : jetzt);
    if (!Array.isArray(a.log)) a.log = [];
    if (o) {
      var sek = Math.floor(o.ms / 1000);
      a.a = (a.a || 0) + sek;
      o.ms -= sek * 1000;
      if (o.z > a.z) a.z = o.z;
      o.neu = false;
    }
    if (fn) { fn(a, jetzt); a.z = jetzt; }
    KS.sofort.schreiben(p, a);
    return a;
  }
  function alleSchreiben() {
    if (uhr) { clearTimeout(uhr); uhr = null; }
    if (!aktiv()) { offen = {}; return; }
    Object.keys(offen).forEach(function (p) { if (offen[p].neu && (offen[p].echt || lesen(p))) schreibe(p); });
  }
  function aendern(lektion, id, fn) {
    id = kennung(id);
    if (!id || !lektionOk(lektion) || !aktiv()) return null;
    return schreibe(pfad(lektion, id), fn);
  }

  /* ── Aktive Zeit ─────────────────────────────────────────── */
  var zuletztPfad = null, zuletztZeit = 0;
  /* nurBeruehrt: Antippen oder eine Taste ohne Änderung. Das zählt zur Zeit, legt aber noch keine Akte an: „in Arbeit“
     ist eine Aufgabe erst nach Änderung, Ausführen oder Prüfen. */
  function eingabe(lektion, id, nurBeruehrt) {
    id = kennung(id);
    if (!id || !lektionOk(lektion) || !aktiv() || doc.visibilityState === 'hidden') return;
    var p = pfad(lektion, id), t = Date.now(), jetzt = new Date(t).toISOString();
    var o = offen[p];
    if (!o || o.za !== za()) o = offen[p] = { ms: 0, g: jetzt, z: jetzt, za: za(), neu: false };
    if (zuletztPfad === p && t - zuletztZeit > 0 && t - zuletztZeit <= PAUSE_MAX) o.ms += t - zuletztZeit;
    o.z = jetzt; o.neu = true;
    if (nurBeruehrt !== true) o.echt = true;
    zuletztPfad = p; zuletztZeit = t;
    if (!uhr) uhr = setTimeout(alleSchreiben, BUENDEL);
  }
  function aufgabeVon(ziel) {
    var t = ziel && ziel.closest ? ziel.closest('[data-akte], [data-a][data-id]') : null;
    if (!t || t.closest('.kp-zeile') || (ziel.closest && ziel.closest('.kp-zeile'))) return null;
    return t.getAttribute('data-akte') || t.getAttribute('data-id');
  }
  /* Zeiger zählen nur beim Loslassen auf etwas Bedienbarem: Wischen zum Rollen (endet mit pointercancel) und ein Tipp
     auf Text sind keine Arbeit. Auch ein Knopfdruck zählt nur zur Zeit (nurBeruehrt). */
  var BEDIENBAR = 'button, input, textarea, select, label, summary, svg, [draggable="true"], [contenteditable="true"], .cm-editor';
  function beiEingabe(e) {
    if (e.type === 'pointerup' && !(e.target && e.target.closest && e.target.closest(BEDIENBAR))) return;
    var id = aufgabeVon(e.target);
    if (id) eingabe(doc.body.getAttribute('data-lesson'), id, e.type !== 'input');
  }
  ['keydown', 'input', 'pointerup'].forEach(function (typ) { doc.addEventListener(typ, beiEingabe, true); });
  /* in der Fangphase auf window: vor den Sicherungen und dem Abgleich beim Verlassen */
  window.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'hidden') { alleSchreiben(); zuletztPfad = null; } }, true);
  window.addEventListener('pagehide', alleSchreiben, true);

  /* ── Meldungen der Laufzeit ──────────────────────────────── */
  function zahl(x) { return typeof x === 'number' && isFinite(x) ? x : null; }
  function loesen(a, jetzt, code) {
    if (!a.l) {
      a.l = jetzt; a.nl = a.n;
      a.c = typeof code === 'string' && code ? code.slice(0, CODE_MAX) : null;
    }
    a.h = null;
  }
  /* info: {ok, bestanden, gesamt, fehler, code} */
  function versuch(lektion, id, info) {
    info = info || {};
    var a = aendern(lektion, id, function (akte, jetzt) {
      var ok = !!info.ok, art = ok ? null : fehlerArt(info.fehler), b = zahl(info.bestanden), g = zahl(info.gesamt);
      akte.n++;
      if (ok) loesen(akte, jetzt, info.code); else { akte.f++; akte.e = art; }
      akte.r = b === null || g === null ? null : [b, g];
      akte.log.push([jetzt, ok ? 1 : 0, b, g, art]);
      if (akte.log.length > LOG_MAX) akte.log = akte.log.slice(-LOG_MAX);
    });
    if (a) zeilenAktualisieren();
  }
  function tipp(lektion, id, nummer) {
    aendern(lektion, id, function (akte) { akte.t = Math.max(akte.t || 0, zahl(nummer) || (akte.t || 0) + 1); });
  }
  function loesungGesehen(lektion, id) {
    aendern(lektion, id, function (akte, jetzt) { if (!akte.s) akte.s = jetzt; });
  }
  function haengt(lektion, id, an) {
    aendern(lektion, id, function (akte, jetzt) { akte.h = an ? jetzt : null; if (an) akte.hz = jetzt; });
  }
  function einschaetzung(lektion, id, wert) {
    aendern(lektion, id, function (akte) { akte.m = ['leicht', 'ging', 'schwer'].indexOf(wert) >= 0 ? wert : null; });
  }

  window.KursProtokoll = {
    versuch: versuch, tipp: tipp, loesungGesehen: loesungGesehen,
    haengt: haengt, einschaetzung: einschaetzung, eingabe: eingabe, aktiv: aktiv, fehlerArt: fehlerArt,
    sichern: alleSchreiben,
    /* Zustimmung zurückgezogen: nichts mehr nachschreiben */
    verwerfen: function () { offen = {}; zuletztPfad = null; if (uhr) { clearTimeout(uhr); uhr = null; } }
  };

  /* ── Oberfläche an den Aufgaben ──────────────────────────── */
  var PRUEFBAR = ['code', 'klausur', 'gap', 'trace', 'parsons', 'pap-zeichnen']
    .map(function (a) { return '[data-a="' + a + '"][data-id]'; }).join(',');

  function neu(tag, klasse, text) {
    var n = doc.createElement(tag);
    if (klasse) n.className = klasse;
    if (text) n.textContent = text;
    return n;
  }
  function knopf(text) {
    var b = neu('button', 'k-btn k-btn--small k-btn--ghost', text);
    b.type = 'button';
    return b;
  }
  var zeilen = [];
  /* Beide Zustände liegen übereinander in derselben Rasterzelle: Der Platz steht fest, nichts springt. */
  function baueZeile(aufgabe) {
    var lektion = doc.body.getAttribute('data-lesson'), id = aufgabe.getAttribute('data-id');
    var box = neu('div', 'kp-zeile');
    var haenge = neu('div', 'kp-teil kp-haenge');
    var hk = knopf('Ich hänge'), hinweis = neu('span', 'kp-notiz');
    hk.setAttribute('aria-pressed', 'false');
    hinweis.setAttribute('role', 'status');
    haenge.appendChild(hk); haenge.appendChild(hinweis);
    var wie = neu('div', 'kp-teil kp-wie');
    wie.setAttribute('role', 'group'); wie.setAttribute('aria-label', 'Wie war’s?');
    wie.appendChild(neu('span', 'kp-frage', 'Wie war’s?'));
    var stufen = ['leicht', 'ging', 'schwer'].map(function (w) {
      var b = knopf(w);
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        einschaetzung(lektion, id, b.getAttribute('aria-pressed') === 'true' ? null : w);
        zeigen();
      });
      wie.appendChild(b);
      return { wert: w, knopf: b };
    });
    box.appendChild(haenge); box.appendChild(wie);
    function zeigen() {
      var a = lesen(pfad(lektion, kennung(id))) || {};
      var fertig = !!a.l || !!(KS.sofort.lesen(KS.pfad(lektion, 'aufg')) || {})[id];
      /* Auf der Arbeitsfläche steht der Knopf in der Meldezeile, damit man ihn ohne Rollen sieht. In der Klausuraufgabe fehlt dort der Platz. */
      var neben = aufgabe.querySelector('.l-neben');
      if (neben && aufgabe.getAttribute('data-a') !== 'klausur' && hk.parentNode !== neben) { hk.classList.add('kp-haengt'); neben.insertBefore(hk, neben.firstChild); }
      hk.style.visibility = fertig ? 'hidden' : '';
      box.classList.toggle('is-geloest', fertig);
      hk.setAttribute('aria-pressed', a.h ? 'true' : 'false');
      hinweis.textContent = a.h ? 'Dein Dozent sieht das.' : '';
      stufen.forEach(function (s) { s.knopf.setAttribute('aria-pressed', a.m === s.wert ? 'true' : 'false'); });
    }
    hk.addEventListener('click', function () { haengt(lektion, id, hk.getAttribute('aria-pressed') !== 'true'); zeigen(); });
    aufgabe.appendChild(box);
    zeigen();
    return { box: box, knopf: hk, zeigen: zeigen };
  }
  function zeilenAktualisieren() { zeilen.forEach(function (z) { z.zeigen(); }); }
  function zeilenAnpassen() {
    if (!lektionOk(doc.body && doc.body.getAttribute('data-lesson'))) return;
    if (!aktiv()) {
      zeilen.forEach(function (z) { [z.box, z.knopf].forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); });
      zeilen = [];
    } else if (!zeilen.length) {
      zeilen = Array.prototype.slice.call(doc.querySelectorAll(PRUEFBAR)).map(baueZeile);
    } else zeilenAktualisieren();
  }

  /* ── Hinweisstreifen unter der Kopfleiste ─────────────────
     Steht im Seitenfluss und verdeckt deshalb nichts. Sein Platz steht nach dem gemerkten Kontostand schon vor dem
     ersten Zeichnen fest (layouts/App.astro), damit nichts springt; nur beim allerersten Besuch nach dem Anmelden
     verschwindet er noch einmal. Die Bedingung dort muss zu leisteGewollt() passen. */
  var leiste = null;
  function heute() {
    var d = new Date(Date.now());
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  /* Den leeren Streifen setzt das Seitengerüst (layouts/App.astro) schon vor dem ersten Zeichnen */
  function platz() { return doc.querySelector('.kp-hinweis'); }
  function leisteWeg() {
    var n = leiste || platz();
    if (n && n.parentNode) n.parentNode.removeChild(n);
    leiste = null;
    if (doc.body && doc.body.classList) doc.body.classList.remove('kp-mit-leiste');
  }
  function leisteGewollt(s) {
    var seite = doc.body && doc.body.getAttribute('data-page');
    if (['konto', 'dozent', 'offline', '404'].indexOf(seite) >= 0) return false;
    if (s && s.angemeldet) return false;   /* Angemeldete fragt der Startdialog (app/startdialog.js) */
    try { if (window.localStorage.getItem(WEG_SCHLUESSEL) === heute()) return false; } catch (e) { /* ohne Speicher: zeigen */ }
    return true;
  }
  function leisteAnpassen(s) {
    var flaeche = doc.querySelector('.app-flaeche');
    if (!flaeche || !leisteGewollt(s)) { leisteWeg(); return; }
    if (leiste) return;
    var frei = platz();
    leiste = frei || neu('div', 'kp-hinweis');
    leiste.setAttribute('role', 'status');
    leiste.appendChild(neu('span', 'kp-hinweis__text', 'Melde dich an, damit dein Dozent dir helfen kann.'));
    var tun = neu('button', 'kp-hinweis__aktion', 'Anmelden');
    tun.type = 'button';
    tun.addEventListener('click', function () { KA.konto.anmelden(); });
    leiste.appendChild(tun);
    var zu = neu('button', 'kp-hinweis__zu');
    zu.type = 'button';
    zu.setAttribute('aria-label', 'Hinweis für heute ausblenden');
    zu.appendChild(KA.icon('x'));
    zu.addEventListener('click', function () {
      try { window.localStorage.setItem(WEG_SCHLUESSEL, heute()); } catch (e) { /* privat */ }
      leisteWeg();
    });
    leiste.appendChild(zu);
    if (!frei) flaeche.parentNode.insertBefore(leiste, flaeche);
    doc.body.classList.add('kp-mit-leiste');
  }

  /* ── Start ───────────────────────────────────────────────── */
  function kontoDa(s) {
    if (!aktiv()) window.KursProtokoll.verwerfen();
    zeilenAnpassen();
    leisteAnpassen(s);
  }
  function frisch() {
    try { return Date.now() - Number(window.sessionStorage.getItem(FRISCH_SCHLUESSEL) || 0) < FRISCH_DAUER; } catch (e) { return false; }
  }
  function start() {
    if (!KA || !KA.konto) return;
    KA.an('konto', kontoDa);
    doc.addEventListener('kurs:progress', zeilenAktualisieren);
    var s = konto();
    /* Der gemerkte Stand gilt sofort (nichts springt). Gäste und ein veralteter Stand werden nachgefragt
       (kern.js fragt bei Gästen sparsam), damit eine Zustimmung von einem anderen Gerät ankommt. */
    if (s && s.angemeldet && s.zustimmung !== undefined && frisch()) { kontoDa(s); return; }
    if (s && s.angemeldet) zeilenAnpassen();
    KA.konto.status().then(function (neuerStand) {
      try { window.sessionStorage.setItem(FRISCH_SCHLUESSEL, String(Date.now())); } catch (e) { /* privat */ }
      kontoDa(neuerStand);
    });
  }
  /* erst nach den Laufzeit-Skripten: Die Zeile gehört ans Ende der fertig aufgebauten Aufgabe */
  function spaeter() { setTimeout(start, 0); }
  /* Der Streifen dagegen sofort: vor dem ersten Zeichnen, damit er nichts nachschiebt */
  if (KA && KA.konto && KA.icon) leisteAnpassen(konto());
  if (doc.readyState === 'complete') spaeter(); else doc.addEventListener('DOMContentLoaded', spaeter);
})();
