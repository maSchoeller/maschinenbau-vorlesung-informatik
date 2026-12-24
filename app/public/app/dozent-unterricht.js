/* =============================================================
   app/dozent-unterricht.js – Bereich „Unterricht“: wer hängt (neueste zuerst, mit Wartezeit und „Erledigt“),
   der Stand der Aufgaben von heute und „Unser Lager“ mit der Beamer-Ansicht (app/lager.js).
   Beim Nachladen wird nur umgebaut, was sich geändert hat: der Fokus bleibt auf dem Knopf.
   ============================================================= */
(function () {
  'use strict';
  var D = window.KursDozent, KA = window.KursApp, R = window.KursDozentRechnen;
  if (!D) return;

  function wartet(sek) {
    if (sek < 60) return 'gerade eben';
    if (sek >= 172800) return 'seit ' + Math.floor(sek / 86400) + ' Tagen';
    return 'seit ' + R.dauer(sek);
  }
  function name(p) { return R.anzeigeName(p, D.namen); }

  function erledigt(e, knopf) {
    knopf.disabled = true;
    KA.api('dozent/erledigt', { method: 'PUT', body: { id: e.person.id, termin: e.nr, aufgaben: e.aufgaben, bis: e.seit } }).then(function () {
      return D.neu();
    }, function (x) {
      knopf.disabled = false;
      KA.melde(x && x.offline ? 'Keine Verbindung. Nicht abgehakt.' : 'Nicht abgehakt.', { art: 'fehler' });
    });
  }

  function zeigeHaengt() {
    var liste = R.haengt(D.daten, D.kurs, Date.now());
    var ort = D.$('[data-dz-haengt]');
    var schluessel = JSON.stringify([D.namen, liste.map(function (e) { return [e.person.id, e.nr, e.station.id, e.seit, e.f, e.e]; })]);
    D.$('[data-dz-haengt-zahl]').textContent = liste.length ? ' (' + liste.length + ')' : '';
    if (ort.dataset.stand !== schluessel) {
      ort.dataset.stand = schluessel;
      D.leeren(ort);
      if (!liste.length) D.leer(ort, 'Gerade hängt niemand.');
      else {
        var ol = D.el('ol', 'dz-haengt');
        liste.forEach(function (e) {
          var li = D.el('li');
          var kopf = D.el('span', 'dz-haengt__wer', name(e.person));
          var zeit = D.el('span', 'dz-haengt__zeit');
          var teile = [KA.termin.lang(e.nr), e.station.titel];
          if (e.f) teile.push(D.plural(e.f, 'Versuch', 'Versuche') + ' ohne Erfolg');
          if (e.e) teile.push(e.e);
          var text = D.el('span', 'dz-haengt__text', teile.join(' · '));
          var k = D.knopf('Erledigt', 'k-btn k-btn--ghost k-btn--small', function () { erledigt(e, k); });
          k.setAttribute('aria-label', 'Erledigt: ' + name(e.person) + ', ' + e.station.titel);
          li.appendChild(kopf); li.appendChild(zeit); li.appendChild(text); li.appendChild(k);
          ol.appendChild(li);
        });
        ort.appendChild(ol);
      }
    }
    Array.prototype.forEach.call(ort.querySelectorAll('.dz-haengt__zeit'), function (n, i) { if (liste[i]) n.textContent = wartet(liste[i].wartet); });
  }

  function zeigeStand() {
    var nr = D.termin(), l = D.lektion(nr), ort = D.$('[data-dz-heute]');
    var zeilen = R.standAmTag(D.daten, nr, R.alleStationen(D.daten, l), D.heute())
      .filter(function (z) { return z.geloest || z.arbeit || z.haengt; });
    var schluessel = JSON.stringify([nr, zeilen.map(function (z) { return [z.station.id, z.geloest, z.arbeit, z.haengt, z.fehlerart]; })]);
    D.$('[data-dz-heute-titel]').textContent = 'Heute in ' + KA.termin.lang(nr);
    if (ort.dataset.stand === schluessel) return;
    ort.dataset.stand = schluessel;
    D.leeren(ort);
    if (!zeilen.length) { D.leer(ort, 'Heute hat noch niemand an diesem Termin gearbeitet.'); return; }
    var tab = D.tabelle(['Aufgabe', 'Teil', 'Gelöst', 'In Arbeit', 'Hängen', 'Häufigster Fehler']);
    zeilen.forEach(function (z) {
      D.zeile(tab.tbody, [z.station.titel, R.teilName(z.station.teil), z.geloest, z.arbeit, z.haengt, z.fehlerart]);
    });
    ort.appendChild(tab.wrap);
  }

  var lager = null;
  D.$('[data-dz-beamer]').addEventListener('click', function () { if (window.KursLager) window.KursLager.beamer(); });

  D.bereich('unterricht', {
    zeige: function () {
      zeigeHaengt();
      zeigeStand();
      if (window.KursLager) {
        if (lager) lager.lade();
        else lager = window.KursLager.zeige(D.$('[data-dz-lager]'));
      }
    }
  });
})();
