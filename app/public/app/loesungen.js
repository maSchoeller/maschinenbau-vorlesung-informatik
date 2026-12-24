/* =============================================================
   app/loesungen.js – window.KursLoesung: Sind die Lösungen dieser Seite schon sichtbar?
   Vertrag: docs/app/FORTSCHRITT.md, Abschnitt 6. Läuft nach kern.js, vor dem Bestand.
     .frei(ort)   -> true, wenn Lösungen gezeigt werden dürfen
     .abText(ort) -> „Ab Mittwoch, 16.12. sichtbar.“ (Satz am gesperrten Knopf)
                   ort (freiwillig): ein Element der Aufgabe. Liegt es in [data-part="B"] (zu Hause), gilt das
                   spätere Datum; ohne ort gilt die Regel für die Aufgaben im Termin.
     .an(fn)    -> fn(), sobald sich daran etwas ändert (Antwort des Servers, Anmeldung, neuer Tag)
   Regel: Lektionsseiten tragen data-loesungen-ab (Tag nach der Vorlesung laut kurs.yaml) am body. Zur Laufzeit
   verschoben (/api/kurs/aktuell, Feld termine) gilt: loesungenAb, sonst der Tag nach ab, sonst das Attribut.
   Ohne jedes Datum ist gesperrt.
   Zu Hause (Teil B) ab Termin 05: erst ab dem Tag des nächsten Termins (Plan aus kurs.json, verschoben wie oben),
   nie früher als die übrigen. Termin 01 bis 04 bleiben beim Folgetag. „frei“ und „zu“ gelten für beides.
   Seiten ohne data-lesson der Form V04 sind frei (auch die Werkbank mit „PAP“). Die Dozentin oder der Dozent kann je Lektion 'frei' oder 'zu' wählen
   und sieht selbst immer alles.
   Nur ein Sichtschutz in der Oberfläche, kein Schutz: Die Lösungen bleiben im HTML.
   Außerdem gesperrt hier: ausklappbare Kästen „Auflösung“, „Lösung zeigen“ und alle mit data-loesung im Seitentext.
   ============================================================= */
(function () {
  'use strict';
  if (window.KursLoesung) return;
  var KA = window.KursApp, doc = document;
  var SCHLUESSEL = 'inf-mb-app:loesungen';   /* nur dieses Gerät, nicht im Abgleich */
  var NEU_LADEN = 60000;
  var TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  var lektion = doc.body ? doc.body.getAttribute('data-lesson') : null;
  if (!/^v\d\d$/i.test(lektion || '')) lektion = null;
  var ab = doc.body ? doc.body.getAttribute('data-loesungen-ab') : null;
  if (!/^\d{4}-\d\d-\d\d$/.test(ab || '')) ab = null;

  function zwei(n) { return (n < 10 ? '0' : '') + n; }
  function geraetTag() {
    var d = new Date(Date.now());
    return d.getFullYear() + '-' + zwei(d.getMonth() + 1) + '-' + zwei(d.getDate());
  }

  /* Gemerkt: Übersteuerungen und der Servertag samt dem Gerätetag, an dem er kam */
  var gemerkt = { loesungen: {}, termine: {}, heute: null, geraet: null };
  try {
    var g = JSON.parse(window.localStorage.getItem(SCHLUESSEL) || 'null');
    if (g && g.loesungen && typeof g.loesungen === 'object') gemerkt = g;
  } catch (e) { /* ohne Speicher gilt das Gerätedatum */ }

  /* Der Servertag gilt am selben Gerätetag (eine falsch gestellte Uhr zählt dann nicht); später und ohne Netz gilt das Gerätedatum. */
  function heute() {
    var t = geraetTag();
    return gemerkt.heute && gemerkt.geraet === t ? gemerkt.heute : t;
  }
  function tagDanach(iso) {
    var d = new Date(iso + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  }
  var nummer = String(lektion).toUpperCase();
  var spaeter = !!lektion && !/^V0[1-4]$/.test(nummer);   /* Zuhause hat ein eigenes, späteres Datum */
  /* der nächste Termin laut Plan: {nr, ab}; je Gerät gemerkt */
  var FOLGE = SCHLUESSEL + ':folge', folgen = {};
  try { folgen = JSON.parse(window.localStorage.getItem(FOLGE) || '{}') || {}; } catch (e) { /* kommt mit kurs.json */ }
  function datum(zuhause) {
    var t = (gemerkt.termine || {})[nummer] || {};
    var d = t.loesungenAb || (t.ab ? tagDanach(t.ab) : ab);
    if (!zuhause || !d) return d;
    var f = folgen[nummer];
    var n = f && (((gemerkt.termine || {})[f.nr] || {}).ab || f.ab);
    return n ? (n > d ? n : d) : null;
  }
  function zuhause(ort) { return spaeter && !!(ort && ort.closest && ort.closest('[data-part="B"]')); }
  function wahl() {
    var w = gemerkt.loesungen[nummer];
    return w === 'frei' || w === 'zu' ? w : null;
  }
  function frei(ort) { return offen(zuhause(ort)); }
  function offen(b) {
    var k = KA && KA.konto && KA.konto.stand ? KA.konto.stand() : null;
    if (k && k.angemeldet && k.dozent) return true;
    if (!lektion) return true;
    var w = wahl();
    if (w) return w === 'frei';
    var d = datum(b);
    return !!d && heute() >= d;
  }
  function abText(ort) { return satz(zuhause(ort)); }
  function satz(b) {
    if (wahl() === 'zu') return 'Zurzeit gesperrt.';
    var d = datum(b);
    if (!d) return 'Noch nicht freigegeben.';
    var t = d.split('-').map(Number);
    var tag = TAGE[new Date(Date.UTC(t[0], t[1] - 1, t[2])).getUTCDay()];
    return 'Ab ' + tag + ', ' + zwei(t[2]) + '.' + zwei(t[1]) + '. sichtbar.';
  }

  var hoerer = [], zuletzt = lage();
  function lage() { return [false, spaeter].map(function (b) { return offen(b) ? 'frei' : satz(b); }).join('|'); }
  function pruefen() {
    var jetzt = lage();
    if (jetzt === zuletzt) return;
    zuletzt = jetzt;
    hoerer.forEach(function (fn) { try { fn(); } catch (e) { if (window.console) console.error('KursLoesung:', e); } });
  }
  function an(fn) { hoerer.push(fn); }

  var geladen = 0;
  function laden() {
    if (!lektion || !KA || !KA.api) return;
    geladen = Date.now();
    KA.api('kurs/aktuell').then(function (d) {
      if (!d || !d.heute) return;
      gemerkt = { loesungen: d.loesungen || {}, termine: d.termine || {}, heute: d.heute, geraet: geraetTag() };
      try { window.localStorage.setItem(SCHLUESSEL, JSON.stringify(gemerkt)); } catch (e) { /* privat: gilt für diese Seite */ }
      pruefen();
    }, function () { /* ohne Netz: gemerkter Stand und Gerätedatum */ });
  }

  function ladeFolge() {
    if (!spaeter || !KA || !KA.kurs) return;
    KA.kurs().then(function (k) {
      var liste = (k && k.termine) || [], i;
      for (i = 0; i < liste.length; i++) {
        if ((liste[i].lektion || liste[i].entwurf) !== nummer) continue;
        var n = liste[i + 1];
        folgen[nummer] = n ? { nr: n.lektion || n.entwurf || 'V' + n.kennung, ab: n.freigabe || null } : null;
        try { window.localStorage.setItem(FOLGE, JSON.stringify(folgen)); } catch (e) { /* privat */ }
        pruefen();
        return;
      }
    }, function () { /* ohne Netz: gemerkter Stand, sonst bleibt Zuhause gesperrt */ });
  }

  window.KursLoesung = { frei: frei, abText: abText, an: an };

  /* ── Ausklappbare Lösungen im Seitentext ─────────────────── */
  var KOPF = /^\s*(Auflösung|Lösung)(\s+zeigen)?\s*$/;
  function sperreKasten(kopf) {
    var kasten = kopf.parentNode;
    var hinweis = doc.createElement('span');
    hinweis.className = 'loes-sperre';
    function stelle() {
      var sichtbar = frei(kasten);
      if (sichtbar) kopf.removeAttribute('aria-disabled'); else { kopf.setAttribute('aria-disabled', 'true'); kasten.open = false; }
      hinweis.textContent = sichtbar ? '' : abText(kasten);
    }
    kopf.addEventListener('click', function (e) { if (!frei(kasten)) e.preventDefault(); });
    /* auch Aufklappen ohne Klick (Seitensuche des Browsers) bleibt gesperrt */
    kasten.addEventListener('toggle', function () { if (kasten.open && !frei(kasten)) kasten.open = false; });
    stelle();
    kopf.appendChild(hinweis);
    an(stelle);
  }
  if (lektion && doc.querySelectorAll) {
    Array.prototype.slice.call(doc.querySelectorAll('details > summary')).forEach(function (kopf) {
      if (kopf.parentNode.hasAttribute('data-loesung') || KOPF.test(kopf.textContent)) sperreKasten(kopf);
    });
  }

  if (KA && KA.an) KA.an('konto', pruefen);
  if (doc.addEventListener) doc.addEventListener('visibilitychange', function () {
    if (doc.visibilityState !== 'visible') return;
    pruefen();
    if (Date.now() - geladen > NEU_LADEN) laden();
  });
  laden();
  ladeFolge();
})();
