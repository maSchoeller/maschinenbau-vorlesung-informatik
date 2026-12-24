/* =============================================================
   app/dozent-einstellungen.js – Bereich „Einstellungen“: aktuelle Vorlesung, Kursgröße, Termine verschieben
   (auf Wunsch alle folgenden mit), Lösungsfreigabe und CSV-Export.
   ============================================================= */
(function () {
  'use strict';
  var D = window.KursDozent, KA = window.KursApp, R = window.KursDozentRechnen;
  if (!D) return;

  var gebaut = false;

  function nummer(t) { return t.lektion || t.entwurf || 'V' + t.kennung; }
  function geplant(nr) { return R.terminDaten(D.geplant, nr).vorlesung || ''; }
  function termineListe() { return D.kurs.termine || []; }
  /* Termine ohne Seiten heißen nach ihrem Stoff im Plan */
  function name(t) {
    var l = D.lektion(nummer(t));
    var stoff = l ? l.kurz : (t.teile || []).map(function (x) { return x.kurz; }).join(', ');
    return KA.termin.lang(nummer(t)) + (stoff ? ' · ' + stoff : '');
  }

  /* Ab wann die Lösungen zurzeit sichtbar sind */
  function lage(nr) {
    if (!D.lektion(nr)) return '–';
    var wahl = D.einstellung.loesungen[nr];
    if (wahl === 'frei') return 'sichtbar';
    if (wahl === 'zu') return 'gesperrt';
    var d = R.loesungsDaten(D.kurs, D.einstellung.termine, nr);
    var satz = function (tag, wo) { return !tag ? wo + ' gesperrt' : D.heute() >= tag ? wo + ' sichtbar' : wo + ' ab ' + R.kurzDatum(tag); };
    return satz(d.ab, 'im Termin') + ', ' + satz(d.zuhause, 'zu Hause');
  }
  /* Nur Werte nachziehen, nie die Tabelle neu bauen: der Fokus bleibt im Feld */
  function stelleZeilen() {
    var ort = D.$('[data-dz-freigabe]');
    termineListe().forEach(function (t) {
      var nr = nummer(t), eintrag = D.einstellung.termine[nr] || {};
      function setze(art, wert) {
        var feld = ort.querySelector('[' + art + '="' + nr + '"]');
        if (feld && feld !== document.activeElement && feld.value !== wert) feld.value = wert;
      }
      setze('data-dz-ab', R.terminDaten(D.kurs, nr).vorlesung || '');
      setze('data-dz-loes-ab', eintrag.loesungenAb || R.loesungsDaten(D.kurs, D.einstellung.termine, nr).ab || '');
      setze('data-dz-frei', D.einstellung.loesungen[nr] || '');
      ort.querySelector('[data-dz-lage="' + nr + '"]').textContent = lage(nr);
      ort.querySelector('[data-dz-standard="' + nr + '"]').disabled = !D.einstellung.termine[nr];
    });
  }
  function baue() {
    gebaut = true;
    var wahl = D.$('[data-dz-aktuell]');
    var keine = D.el('option', null, 'Keine Auswahl (nach Lernstand)'); keine.value = '';
    wahl.appendChild(keine);
    D.kurs.lektionen.forEach(function (l) { var o = D.el('option', null, D.terminName(l.nr)); o.value = l.nr; wahl.appendChild(o); });

    var tab = D.tabelle(['Termin', 'Vorlesung am', 'Lösungen ab', 'Lösungen', 'Zurzeit', 'Geplant'], 'dz-tabelle--freigabe');
    function datum(art, nr, was) {
      var i = D.el('input', 'dz-frei-datum');
      i.type = 'date';
      i.setAttribute(art, nr);
      i.setAttribute('aria-label', was + ' ' + KA.termin.lang(nr));
      return i;
    }
    termineListe().forEach(function (t) {
      var nr = nummer(t);
      var sel = D.el('select', 'dz-frei-wahl');
      sel.setAttribute('aria-label', 'Lösungen ' + KA.termin.lang(nr));
      sel.setAttribute('data-dz-frei', nr);
      sel.disabled = !D.lektion(nr);
      [['', 'nach Datum'], ['frei', 'frei'], ['zu', 'gesperrt']].forEach(function (o) { var n = D.el('option', null, o[1]); n.value = o[0]; sel.appendChild(n); });
      var zurzeit = D.el('span', 'dz-lage');
      zurzeit.setAttribute('data-dz-lage', nr);
      var zurueck = D.knopf(geplant(nr) ? R.kurzDatum(geplant(nr)) : 'ohne Datum');
      zurueck.title = 'Auf den geplanten Termin zurücksetzen';
      zurueck.setAttribute('aria-label', KA.termin.lang(nr) + ' auf den geplanten Termin zurücksetzen');
      zurueck.setAttribute('data-dz-standard', nr);
      var ab = datum('data-dz-loes-ab', nr, 'Lösungen ab');
      ab.disabled = !D.lektion(nr);
      D.zeile(tab.tbody, [name(t), datum('data-dz-ab', nr, 'Vorlesung am'), ab, sel, zurzeit, zurueck]);
    });
    D.$('[data-dz-freigabe]').appendChild(tab.wrap);
  }

  function speichere(body, fertig) {
    KA.api('kurs/aktuell', { method: 'PUT', body: body }).then(function (d) {
      D.merkeEinstellung(d);
      if (window.KursStand) window.KursStand.setzeWahl(D.einstellung.aktuell);
      zeige();
      KA.melde(fertig);
    }, function (e) {
      zeige();
      KA.melde(e && e.offline ? 'Keine Verbindung. Nicht gespeichert.' : 'Nicht gespeichert.', { art: 'fehler' });
    });
  }

  D.$('[data-dz-aktuell]').addEventListener('change', function (e) {
    var nr = e.target.value || null;
    speichere({ aktuell: nr }, nr ? KA.termin.lang(nr) + ' ist jetzt die aktuelle Vorlesung.' : 'Keine Auswahl: die Anzeige richtet sich nach dem Lernstand.');
  });
  D.$('[data-dz-kursgroesse]').addEventListener('change', function (e) {
    var roh = e.target.value.trim(), n = roh === '' ? null : Number(roh);
    if (n !== null && !(Number.isInteger(n) && n >= 1 && n <= 500)) { KA.melde('Die Kursgröße ist eine ganze Zahl von 1 bis 500.', { art: 'fehler' }); return; }
    speichere({ kursgroesse: n }, n === null ? 'Kursgröße entfernt.' : 'Kursgröße gespeichert: ' + n + '.');
  });
  D.$('[data-dz-freigabe]').addEventListener('change', function (e) {
    var feld = e.target, wert = feld.value, nr;
    if ((nr = feld.getAttribute('data-dz-frei'))) {
      var loesungen = {};
      loesungen[nr] = wert || null;
      speichere({ loesungen: loesungen }, KA.termin.lang(nr) + ': gespeichert.');
      return;
    }
    /* Beim Tippen der Jahreszahl meldet das Feld Zwischenstände wie 0002 */
    if (wert && !/^20\d\d-/.test(wert)) return;
    if ((nr = feld.getAttribute('data-dz-ab'))) {
      var mit = D.$('[data-dz-mitziehen]').checked;
      var aendern = R.verschieben(D.kurs, D.geplant, D.einstellung.termine, nr, wert, mit);
      var n = Object.keys(aendern).length - 1;
      speichere({ termine: aendern }, KA.termin.lang(nr) + ': gespeichert' + (n ? ', ' + D.plural(n, 'folgender Termin', 'folgende Termine') + ' mitgezogen.' : '.'));
    } else if ((nr = feld.getAttribute('data-dz-loes-ab'))) {
      var eintrag = {}, t = {};
      var ab = (D.einstellung.termine[nr] || {}).ab;
      if (ab) t.ab = ab;
      /* was dem Plan entspricht (Folgetag), wird nicht festgehalten */
      var standard = R.loesungsDaten(D.kurs, {}, nr).ab;
      if (wert && wert !== standard) t.loesungenAb = wert;
      eintrag[nr] = t.ab || t.loesungenAb ? t : null;
      speichere({ termine: eintrag }, KA.termin.lang(nr) + ': gespeichert.');
    }
  });
  D.$('[data-dz-freigabe]').addEventListener('click', function (e) {
    var k = e.target.closest ? e.target.closest('[data-dz-standard]') : null;
    if (!k) return;
    var nr = k.getAttribute('data-dz-standard'), aendern = {};
    aendern[nr] = null;
    speichere({ termine: aendern }, KA.termin.lang(nr) + ': wieder wie geplant.');
  });
  D.$('[data-dz-csv]').addEventListener('click', function () {
    KA.api('dozent/kurs').then(function (d) {
      var zeilen = R.csvZeilen(d, D.kurs);
      /* BOM, damit Tabellenprogramme die Umlaute erkennen */
      var url = URL.createObjectURL(new Blob(['\uFEFF' + R.csv(zeilen)], { type: 'text/csv;charset=utf-8' }));
      var a = D.el('a');
      a.href = url;
      a.download = 'kurs-' + R.tag(new Date().toISOString()) + '.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
      KA.melde(D.plural(zeilen.length - 1, 'Zeile', 'Zeilen') + ' exportiert.');
    }, function (e) { KA.melde(D.fehlerText(e), { art: 'fehler' }); });
  });

  function zeige() {
    if (!gebaut) baue();
    D.$('[data-dz-aktuell]').value = D.einstellung.aktuell || '';
    var g = D.$('[data-dz-kursgroesse]');
    if (g !== document.activeElement) g.value = D.einstellung.kursgroesse || '';
    stelleZeilen();
  }
  D.bereich('einstellungen', { zeige: zeige });
})();
