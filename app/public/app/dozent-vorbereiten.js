/* =============================================================
   app/dozent-vorbereiten.js – Bereich „Vorbereiten“: Ablaufplan des nächsten Termins, die Aufgaben mit den
   meisten Schwierigkeiten aus dem letzten Termin und der Startcheck (app/dozent-startcheck.js).
   ============================================================= */
(function () {
  'use strict';
  var D = window.KursDozent, KA = window.KursApp, R = window.KursDozentRechnen;
  if (!D) return;

  var plaene = {};   /* je Termin: {html} | {fehler} */

  /* der letzte Termin vor nr, an dem schon gearbeitet wurde */
  function davor(nr) {
    var alle = D.kurs.lektionen, i = alle.indexOf(D.lektion(nr)) - 1;
    for (; i >= 0; i--) {
      var k = alle[i].nr;
      if (Object.keys((D.daten && D.daten.akten) || {}).some(function (p) { return (D.daten.akten[p] || {})[k]; })) return alle[i];
    }
    return null;
  }

  function zeigeKopf(nr) {
    var l = D.lektion(nr), ort = D.$('[data-dz-vor-kopf]');
    if (ort.dataset.nr === nr + D.tagVon(nr)) return;
    ort.dataset.nr = nr + D.tagVon(nr);
    D.leeren(ort);
    var tag = D.tagVon(nr);
    ort.appendChild(D.el('h2', null, D.terminName(nr)));
    ort.appendChild(D.el('p', 'k-muted', tag ? 'Vorlesung am ' + R.kurzDatum(tag) : 'Ohne Datum (Einstellungen)'));
    var seiten = D.el('p', 'dz-seiten');
    seiten.appendChild(D.link('Theorie', KA.url(l.lerneinheit), 'k-btn k-btn--ghost k-btn--small'));
    if (l.labor) seiten.appendChild(D.link('Programmieren', KA.url(l.labor), 'k-btn k-btn--ghost k-btn--small'));
    ort.appendChild(seiten);
  }

  function zeigePlan(nr) {
    var ort = D.$('[data-dz-plan]'), p = plaene[nr];
    var schluessel = nr + (p ? (p.html !== undefined ? ':da' : ':fehlt') : ':laedt');
    if (ort.dataset.stand === schluessel) return;
    ort.dataset.stand = schluessel;
    D.leeren(ort);
    if (!p) {
      D.leer(ort, 'Einen Moment …');
      plaene[nr] = null;
      KA.api('dozent/ablauf?termin=' + encodeURIComponent(nr)).then(function (d) {
        plaene[nr] = { html: d.html };
        if (D.termin() === nr && D.aktiv() === 'vorbereiten') zeigePlan(nr);
      }, function (e) {
        if (e && e.status === 404) plaene[nr] = { fehler: 'Für diesen Termin gibt es keinen Ablaufplan.' };
        else { delete plaene[nr]; ort.dataset.stand = ''; D.leeren(ort); D.leer(ort, D.fehlerText(e)); return; }
        if (D.termin() === nr && D.aktiv() === 'vorbereiten') zeigePlan(nr);
      });
      return;
    }
    if (p.fehler) { D.leer(ort, p.fehler); return; }
    /* Eigener Inhalt aus dem Build (api/daten/ablauf.json), nur für Dozierende ausgeliefert */
    ort.innerHTML = p.html;
  }

  function zeigeHaken(nr) {
    var ort = D.$('[data-dz-haken]'), l = davor(nr);
    var zeilen = l ? R.schwierigste(D.daten, l.nr, R.alleStationen(D.daten, l), 3) : [];
    var schluessel = JSON.stringify([nr, l && l.nr, zeilen.map(function (z) { return [z.station.id, z.begonnen, z.geloest, z.fehlerart]; })]);
    if (ort.dataset.stand === schluessel) return;
    ort.dataset.stand = schluessel;
    D.leeren(ort);
    D.$('[data-dz-haken-titel]').textContent = l ? 'Hier hakte es in ' + KA.termin.lang(l.nr) : 'Hier hakte es';
    if (!zeilen.length) { D.leer(ort, 'Keine offenen Schwierigkeiten.'); return; }
    var liste = D.el('ol', 'dz-haken');
    zeilen.forEach(function (z) {
      var li = D.el('li');
      var theorie = z.station.teil === 'Q' || z.station.teil === 'L' || z.station.seite === 'theorie';
      li.appendChild(D.link(z.station.titel, KA.url(theorie ? l.lerneinheit : l.labor || l.lerneinheit) + (theorie ? '' : '#' + encodeURIComponent(z.station.anker || z.station.id))));
      var teile = [z.geloest + ' von ' + z.begonnen + ' gelöst'];
      if (z.haengt) teile.push(z.haengt + ' hängen');
      if (z.fehlerart) teile.push(z.fehlerart);
      li.appendChild(D.el('span', 'k-small k-muted', teile.join(' · ')));
      liste.appendChild(li);
    });
    ort.appendChild(liste);
  }

  D.bereich('vorbereiten', {
    zeige: function () {
      var nr = D.termin();
      zeigeKopf(nr);
      zeigePlan(nr);
      zeigeHaken(nr);
      if (D.startcheck) D.startcheck.zeige(nr);
    },
    takt: function () { if (D.startcheck) D.startcheck.takt(); }
  });
})();
