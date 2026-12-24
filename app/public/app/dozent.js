/* =============================================================
   app/dozent.js – Seite „Kursübersicht“ für Dozierende: Rahmen (docs/app/FORTSCHRITT.md, Abschnitt 7).
   Vier Bereiche per #anker: Vorbereiten, Unterricht, Kurs, Einstellungen. Jeder liegt in einer eigenen
   Datei und meldet sich hier mit KursDozent.bereich(name, {zeige, takt}) an:
     dozent-vorbereiten.js (mit dozent-startcheck.js), dozent-unterricht.js, dozent-kurs.js, dozent-einstellungen.js
   Gerechnet wird in app/dozent-auswertung.js. Titel und Reihenfolge kommen aus kurs.json.
   Die API wird nur gerufen, wenn /api/ich das Konto als Dozent meldet. Fremdtexte nur per textContent.
   ============================================================= */
(function () {
  'use strict';
  var KA = window.KursApp;
  var seite = document.querySelector('.dz');
  if (!KA || !seite) return;

  var TAKT = 20000;
  var BEREICHE = ['vorbereiten', 'unterricht', 'kurs', 'einstellungen'];
  var bereiche = {};
  var aktiv = null, bereit = false, gewaehlt = null, lauf = 0;

  var D = window.KursDozent = {
    kurs: null,            /* kurs.json mit den verschobenen Terminen */
    geplant: null,         /* kurs.json, wie geplant */
    daten: null,           /* /api/dozent/kurs über alle Termine */
    einstellung: { aktuell: null, loesungen: {}, termine: {}, heute: null, kursgroesse: null },
    namen: false
  };

  /* ── Bausteine ───────────────────────────────────────────── */
  D.$ = function (s, ort) { return (ort || seite).querySelector(s); };
  D.el = function (tag, klasse, text) {
    var n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  };
  D.leeren = function (n) { while (n.firstChild) n.removeChild(n.firstChild); };
  D.leer = function (ort, text) { ort.appendChild(D.el('p', 'k-muted', text)); };
  D.plural = function (n, eins, viele) { return n + ' ' + (n === 1 ? eins : viele); };
  D.link = function (text, href, klasse) { var a = D.el('a', klasse, text); a.href = href; return a; };
  D.knopf = function (text, klasse, fn) {
    var b = D.el('button', klasse || 'k-btn k-btn--ghost k-btn--small', text);
    b.type = 'button';
    if (fn) b.addEventListener('click', fn);
    return b;
  };
  D.tabelle = function (koepfe, klasse) {
    var wrap = D.el('div', 'k-tablewrap'), t = D.el('table', 'dz-tabelle' + (klasse ? ' ' + klasse : ''));
    var kopf = D.el('thead'), tr = D.el('tr');
    koepfe.forEach(function (k) { var th = D.el('th', null, k); th.scope = 'col'; tr.appendChild(th); });
    kopf.appendChild(tr);
    var tb = D.el('tbody');
    t.appendChild(kopf); t.appendChild(tb); wrap.appendChild(t);
    return { wrap: wrap, tbody: tb };
  };
  D.zeile = function (tb, zellen) {
    var tr = D.el('tr');
    zellen.forEach(function (z, i) {
      var zelle = D.el(i === 0 ? 'th' : 'td');
      if (i === 0) zelle.scope = 'row';
      if (z && z.nodeType) zelle.appendChild(z);
      else zelle.textContent = z === null || z === undefined || z === '' ? '–' : String(z);
      tr.appendChild(zelle);
    });
    tb.appendChild(tr);
    return tr;
  };

  /* ── Meldungen ───────────────────────────────────────────── */
  D.meldung = function (text) { D.$('[data-dz-meldung]').textContent = text || ''; };
  D.fehlerText = function (e) {
    if (e && e.offline) return 'Keine Verbindung zum Server. Die Übersicht braucht das Netz.';
    if (e && e.status === 429) return 'Zu viele Anfragen in kurzer Zeit. Warte einen Moment.';
    if (e && e.status === 401) return 'Die Anmeldung ist abgelaufen. Lade die Seite neu.';
    if (e && e.status === 503) return 'Der Server ist für die Übersicht noch nicht eingerichtet oder überlastet.';
    return 'Die Übersicht konnte nicht geladen werden.';
  };

  /* ── Termine ─────────────────────────────────────────────── */
  D.heute = function () { return D.einstellung.heute || window.KursDozentRechnen.tag(new Date().toISOString()); };
  D.lektion = function (nr) {
    return (D.kurs.lektionen || []).filter(function (l) { return l.nr === nr; })[0] || null;
  };
  D.terminName = function (nr) {
    var t = D.lektion(nr);
    return KA.termin.lang(nr) + (t ? ' · ' + t.kurz : '');
  };
  D.tagVon = function (nr) { return window.KursDozentRechnen.terminDaten(D.kurs, nr).vorlesung; };
  /* Gehaltene Termine bis einschließlich heute, in der Reihenfolge des Kurses */
  function gehalten() {
    var heute = D.heute();
    return D.kurs.lektionen.filter(function (l) { var t = D.tagVon(l.nr); return t && t <= heute; });
  }
  /* der nächste Termin: heute oder später; ohne Datum der nach dem letzten gehaltenen */
  D.naechster = function () {
    var alle = D.kurs.lektionen, heute = D.heute(), i;
    for (i = 0; i < alle.length; i++) if (D.tagVon(alle[i].nr) >= heute) return alle[i].nr;
    var g = gehalten(), letzter = g.length ? alle.indexOf(g[g.length - 1]) : -1;
    return (alle[letzter + 1] || alle[alle.length - 1]).nr;
  };
  /* der laufende Termin: die Wahl in den Einstellungen, sonst der jüngste gehaltene */
  D.laufender = function () {
    if (D.einstellung.aktuell && D.lektion(D.einstellung.aktuell)) return D.einstellung.aktuell;
    var g = gehalten();
    return g.length ? g[g.length - 1].nr : D.naechster();
  };
  D.termin = function () { return gewaehlt || (aktiv === 'vorbereiten' ? D.naechster() : D.laufender()); };

  /* ── Daten ───────────────────────────────────────────────── */
  D.merkeEinstellung = function (d) {
    D.einstellung = {
      aktuell: (d && d.aktuell) || null, loesungen: (d && d.loesungen) || {}, heute: (d && d.heute) || null,
      kursgroesse: (d && d.kursgroesse) || null, termine: (d && d.termine) || (d ? {} : KA.termine.gemerkt())
    };
    KA.termine.merke(D.einstellung.termine);
    D.kurs = KA.termine.anwenden(D.geplant);
  };
  D.ladeDaten = function () {
    return KA.api('dozent/kurs').then(function (d) { D.daten = d; D.meldung(''); return d; });
  };
  /* aktiven Bereich (neu) zeichnen; die Bereiche bauen nur um, was sich geändert hat */
  D.zeichne = function () {
    var b = bereiche[aktiv];
    D.$('[data-dz-lektion]').value = D.termin();
    D.$('[data-dz-stand]').textContent = D.daten ? 'Stand ' + window.KursDozentRechnen.uhr(D.daten.stand) + ' Uhr' : '';
    if (b) b.zeige();
  };
  D.bereich = function (name, b) { bereiche[name] = b; };
  D.aktiv = function () { return aktiv; };
  /* Ein Bereich braucht die Terminwahl nur manchmal (Kurs: nur in der Ansicht „Aufgaben“) */
  D.wahlZeigen = function (an) { D.$('.dz-wahl').hidden = !an; };

  /* ── Rahmen ──────────────────────────────────────────────── */
  function block(name) {
    D.$('[data-dz-laedt]').hidden = name !== 'laedt';
    ['gast', 'fremd', 'fehler', 'bild'].forEach(function (b) { D.$('[data-dz-block="' + b + '"]').hidden = b !== name; });
  }
  function wechsle() {
    var h = (location.hash || '').replace('#', '').toLowerCase();
    aktiv = BEREICHE.indexOf(h) >= 0 ? h : 'vorbereiten';
    Array.prototype.forEach.call(seite.querySelectorAll('[data-dz-reiter]'), function (a) {
      if (a.getAttribute('data-dz-reiter') === aktiv) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    Array.prototype.forEach.call(seite.querySelectorAll('[data-dz-ansicht]'), function (s) { s.hidden = s.getAttribute('data-dz-ansicht') !== aktiv; });
    D.wahlZeigen(aktiv === 'vorbereiten' || aktiv === 'unterricht');
    D.meldung('');
    D.zeichne();
  }
  function neu() {
    var nummer = ++lauf;
    return D.ladeDaten().then(function () { if (nummer === lauf) D.zeichne(); }, function (e) { D.meldung(D.fehlerText(e)); });
  }
  D.neu = neu;

  function laden() {
    block('laedt');
    KA.konto.status().then(function (s) {
      if (!s || !s.angemeldet) { block('gast'); return null; }
      if (!s.dozent) { D.$('[data-dz-kennung]').textContent = s.benutzerId || ''; block('fremd'); return null; }
      return Promise.all([KA.kurs(), KA.api('kurs/aktuell').catch(function () { return null; }), KA.api('dozent/kurs')]).then(function (r) {
        D.geplant = r[0];
        D.daten = r[2];
        D.merkeEinstellung(r[1]);
        var sel = D.$('[data-dz-lektion]');
        D.leeren(sel);
        D.kurs.lektionen.forEach(function (l) { var o = D.el('option', null, D.terminName(l.nr)); o.value = l.nr; sel.appendChild(o); });
        bereit = true;
        block('bild');
        wechsle();
      });
    }).catch(function (e) {
      D.$('[data-dz-fehler]').textContent = D.fehlerText(e);
      block('fehler');
    });
  }

  seite.addEventListener('click', function (e) {
    var k = e.target.closest ? e.target.closest('[data-dz-aktion]') : null;
    if (!k) return;
    var aktion = k.getAttribute('data-dz-aktion');
    if (aktion === 'anmelden') KA.konto.anmelden();
    else if (aktion === 'start') laden();
    else if (aktion === 'neu') neu();
    else if (aktion === 'kopieren') {
      var text = D.$('[data-dz-kennung]').textContent, ziel = D.$('[data-dz-kopiert]');
      var fertig = function (ok) { ziel.textContent = ok ? 'Kopiert.' : 'Kopieren ging nicht. Markiere die Kennung und kopiere sie von Hand.'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { fertig(true); }, function () { fertig(false); });
      else fertig(false);
    }
  });
  D.$('[data-dz-lektion]').addEventListener('change', function (e) { gewaehlt = e.target.value; D.zeichne(); });
  D.$('[data-dz-namen]').addEventListener('change', function (e) { D.namen = e.target.checked; D.zeichne(); });
  window.addEventListener('hashchange', function () { if (bereit) wechsle(); });

  /* Hörsaal: „Unterricht“ und offene Startcheck-Abgaben holen sich bei sichtbarem Tab selbst neu */
  function takt() {
    if (!bereit || document.visibilityState !== 'visible') return;
    if (aktiv === 'unterricht') neu();
    else if (bereiche[aktiv] && bereiche[aktiv].takt) bereiche[aktiv].takt();
  }
  setInterval(takt, TAKT);
  document.addEventListener('visibilitychange', takt);

  /* Die deferred Skripte (Bereiche, stand.js) sind erst bei DOMContentLoaded alle da */
  if (document.readyState === 'complete') laden();
  else document.addEventListener('DOMContentLoaded', laden);
})();
