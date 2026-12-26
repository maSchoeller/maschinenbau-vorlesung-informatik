/* =============================================================
   app/lager.js – „Unser Lager“, das gemeinsame Kursziel (GET /api/kurs/lager): ein Regal, das sich füllt.
   Jede gelöste Programmieraufgabe des laufenden Termins ist ein Paket. Nur Summen, nie Namen.
   Füllt [data-app-slot="lager"] (Heute); KursLager.zeige(ort) und KursLager.beamer() für die Dozentenseite.
   Die Zeichnung hat immer dieselbe Form (3:1): beim Füllen verschiebt sich nichts.
   ============================================================= */
(function () {
  'use strict';
  var KA = window.KursApp;
  if (!KA || window.KursLager) return;

  var NS = 'http://www.w3.org/2000/svg';
  var BREITE = 600, HOEHE = 200, HOECHSTENS = 600;   /* mehr Fächer wären nicht mehr zu erkennen */

  function el(tag, klasse, text) {
    var n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function form(tag, attr) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attr).forEach(function (k) { n.setAttribute(k, attr[k]); });
    return n;
  }

  /* Fächer, gefüllte Fächer und das Fach der Marke. Ohne Ziel (unter fünf Konten) ein kleines Regal. */
  function regal(d) {
    var n = d.ziel || Math.max(d.pakete, 24);
    var je = Math.ceil(n / HOECHSTENS) || 1;
    var faecher = Math.ceil(n / je);
    return { faecher: faecher, voll: Math.min(faecher, Math.floor(d.pakete / je)), marke: d.marke ? Math.ceil(d.marke / je) : null };
  }

  function zeichne(svg, d, vorher) {
    var r = regal(d);
    var spalten = Math.ceil(Math.sqrt(r.faecher * 3)), zeilen = Math.ceil(r.faecher / spalten);
    var feld = Math.min(BREITE / spalten, HOEHE / zeilen);
    var links = (BREITE - feld * spalten) / 2, unten = (HOEHE + feld * zeilen) / 2;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var i, z;
    for (z = 0; z < zeilen; z++) svg.appendChild(form('rect', { class: 'lg-brett', x: links, y: unten - z * feld - 1.5, width: feld * spalten, height: 1.5 }));
    /* gefüllt wird von unten links */
    for (i = 0; i < r.faecher; i++) {
      var x = links + (i % spalten) * feld, y = unten - (Math.floor(i / spalten) + 1) * feld;
      var rand = feld * 0.12, b = feld - 2 * rand, hoehe = feld - rand - 2;
      var g = form('g', { class: i < r.voll ? 'lg-paket' + (vorher !== null && i >= vorher ? ' is-neu' : '') : 'lg-fach' });
      g.appendChild(form('rect', { x: x + rand, y: y + rand, width: b, height: hoehe, rx: feld * 0.06 }));
      if (i < r.voll) g.appendChild(form('rect', { class: 'lg-band', x: x + rand + b * 0.4, y: y + rand, width: b * 0.2, height: hoehe * 0.35 }));
      svg.appendChild(g);
    }
    if (r.marke) {
      var letztes = r.marke - 1;
      svg.appendChild(form('rect', { class: 'lg-marke', x: links + (letztes % spalten + 1) * feld - 1.5, y: unten - (Math.floor(letztes / spalten) + 1) * feld, width: 3, height: feld }));
    }
    return r.voll;
  }

  function saetze(d) {
    if (!d.termin) return { zahl: '', ziel: '', satz: 'Noch läuft kein Termin.' };
    var zahl = d.pakete + (d.pakete === 1 ? ' Paket' : ' Pakete');
    var satz = 'Jede gelöste Programmieraufgabe aus ' + KA.termin.lang(d.termin) + ' stellt ein Paket ins Regal.';
    if (!d.ziel) return { zahl: zahl, ziel: 'Das Ziel erscheint, sobald fünf mitarbeiten.', satz: satz };
    var ziel = d.pakete >= d.ziel ? 'Das Regal ist voll.' : d.pakete >= d.marke ? 'Marke erreicht. Voll ist es bei ' + d.ziel + '.' : 'Marke bei ' + d.marke + ', voll bei ' + d.ziel + '.';
    return { zahl: zahl, ziel: ziel, satz: satz };
  }

  /* zeige(ort, {takt}) → {lade, stop}: lädt sofort und dann im Takt, solange der Tab sichtbar ist */
  function zeige(ort, o) {
    var kopf = el('h2', 'lg-titel', 'Unser Lager');
    var zahl = el('p', 'lg-zahl'), ziel = el('p', 'lg-ziel'), satz = el('p', 'lg-satz');
    var svg = form('svg', { class: 'lg-regal', viewBox: '0 0 ' + BREITE + ' ' + HOEHE, role: 'img', 'aria-label': 'Regal' });
    var kasten = el('div', 'lg');
    [kopf, zahl, ziel, svg, satz].forEach(function (n) { kasten.appendChild(n); });
    while (ort.firstChild) ort.removeChild(ort.firstChild);
    ort.appendChild(kasten);

    var voll = null, stand = '', termin = null;
    function lade() {
      return KA.api('kurs/lager').then(function (d) {
        var s = JSON.stringify(d);
        if (s === stand) return;
        stand = s;
        if (d.termin !== termin) { termin = d.termin; voll = null; }   /* neuer Termin: nichts hereinfallen lassen */
        var t = saetze(d);
        zahl.textContent = t.zahl; ziel.textContent = t.ziel; satz.textContent = t.satz;
        kasten.classList.toggle('is-marke', !!d.marke && d.pakete >= d.marke);
        voll = zeichne(svg, d, voll);
        svg.setAttribute('aria-label', 'Regal: ' + t.zahl + '. ' + t.ziel);
      }, function () {
        if (!stand) satz.textContent = 'Das Lager ist gerade nicht erreichbar.';
      });
    }
    var uhr = setInterval(function () { if (document.visibilityState === 'visible' && ort.getClientRects().length) lade(); }, (o && o.takt) || 60000);
    lade();
    return { lade: lade, stop: function () { clearInterval(uhr); } };
  }

  /* Eigene Ansicht über die ganze Seite, ohne Namen: das Fenster kann an die Wand */
  function beamer() {
    var dlg = el('dialog', 'lg-beamer');
    dlg.setAttribute('aria-label', 'Unser Lager für den Beamer');
    var zu = el('button', 'k-btn k-btn--ghost lg-beamer__zu', 'Schließen');
    zu.type = 'button';
    zu.addEventListener('click', function () { dlg.close(); });
    var ort = el('div', 'lg-beamer__inhalt');
    dlg.appendChild(zu); dlg.appendChild(ort);
    document.body.appendChild(dlg);
    var anzeige = zeige(ort, { takt: 15000 });
    dlg.addEventListener('close', function () { anzeige.stop(); dlg.remove(); });
    dlg.showModal();
    return dlg;
  }

  window.KursLager = { zeige: zeige, beamer: beamer, regal: regal, saetze: saetze };

  /* Platz auf „Heute“: nur mit Anmeldung (die Route verlangt sie) */
  function start() {
    var ort = document.querySelector('[data-app-slot="lager"]');
    if (!ort) return;
    KA.konto.status().then(function (s) { if (s && s.angemeldet) zeige(ort); });
  }
  if (document.readyState === 'complete') start();
  else document.addEventListener('DOMContentLoaded', start);
})();
