/* =============================================================
   app/dozent-kurs.js – Bereich „Kurs“: Kopfzahlen, eine Zeile je Konto und eine Spalte je Termin (nach
   Handlungsbedarf sortiert), Aufgaben eines Kontos in der Seitenansicht und die Sicht nach Aufgaben.
   ============================================================= */
(function () {
  'use strict';
  var D = window.KursDozent, KA = window.KursApp, R = window.KursDozentRechnen;
  if (!D) return;

  var sicht = 'konten';
  var fenster = D.$('[data-dz-konto]');
  var offen = null;   /* id des Kontos in der Seitenansicht */

  /* 'heute', 'gestern', 'vor 9 Tagen'; ohne Aktivität '–' */
  function seit(iso) {
    var t = R.tag(iso);
    if (!t) return '–';
    var tage = Math.round((Date.parse(D.heute()) - Date.parse(t)) / 86400000);
    return tage <= 0 ? 'heute' : tage === 1 ? 'gestern' : 'vor ' + tage + ' Tagen';
  }
  function summe(z) {
    var s = { aktiv: 0, laeufe: 0 };
    Object.keys(z.termine).forEach(function (nr) { s.aktiv += z.termine[nr].aktiv; s.laeufe += z.termine[nr].laeufe; });
    return s;
  }

  /* ── Kopfzahlen ──────────────────────────────────────────── */
  function zeigeZahlen() {
    var k = R.kopfzahlen(D.daten, D.kurs, D.heute(), D.einstellung.kursgroesse);
    var ort = D.$('[data-dz-zahlen]');
    D.leeren(ort);
    function zahl(text, wert, zusatz) {
      var d = D.el('div', 'dz-kennzahl');
      d.appendChild(D.el('dt', null, text));
      var dd = D.el('dd');
      dd.appendChild(D.el('span', 'dz-kennzahl__wert', String(wert)));
      if (zusatz) dd.appendChild(zusatz.nodeType ? zusatz : D.el('span', 'dz-kennzahl__zusatz', zusatz));
      d.appendChild(dd);
      ort.appendChild(d);
    }
    var eintragen = function () { return D.link('Kursgröße eintragen', '#einstellungen', 'dz-kennzahl__zusatz'); };
    zahl('Aktiv seit dem letzten Termin', k.aktiv, k.kursgroesse ? 'von ' + k.kursgroesse + ' im Kurs' : eintragen());
    zahl('Letzten Termin geschafft', k.geschafft === null ? '–' : k.geschafft, k.geschafftTermin ? KA.termin.lang(k.geschafftTermin) + ', ab ' + R.GESCHAFFT + ' Aufgaben' : 'noch kein Termin');
    zahl('Seit zwei Terminen nichts gelöst', k.still);
    zahl('Noch nicht dabei', k.nichtDabei === null ? '–' : k.nichtDabei, k.nichtDabei === null ? eintragen() : 'ohne Konto oder ohne Mitmachen');
  }

  /* ── Konten ──────────────────────────────────────────────── */
  function zelle(c, nr) {
    var td = D.el('td', 'dz-zelle' + (!c.x ? '' : c.x >= c.ziel ? ' is-voll' : ' is-teil'));
    var war = c.x + c.tx > 0 || !!c.zuletzt;
    td.textContent = war ? String(c.x) : '·';
    td.title = KA.termin.lang(nr) + ': Programmieren ' + c.x + ' von ' + c.y + (c.ty ? ' · Theorie ' + c.tx + ' von ' + c.ty : '') + (c.aktiv ? ' · ' + R.dauer(c.aktiv) : '') + (c.zuletzt ? ' · zuletzt ' + R.kurzDatum(R.tag(c.zuletzt)) : '');
    td.setAttribute('aria-label', td.title);
    return td;
  }
  function zeigeKonten(tab) {
    var ort = D.$('[data-dz-konten]');
    var schluessel = JSON.stringify([D.namen, D.heute(), tab]);
    if (ort.dataset.stand === schluessel) return;
    ort.dataset.stand = schluessel;
    D.leeren(ort);
    if (!tab.zeilen.length) { D.leer(ort, 'Noch macht niemand mit.'); return; }
    var wrap = D.el('div', 'k-tablewrap dz-konten__rollen'), t = D.el('table', 'dz-konten');
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', 'Konten und Termine');
    var gruppe = D.el('colgroup');
    ['konto', 'programmieren', 'zuletzt', 'zeit', 'laeufe'].concat(tab.spalten.map(function () { return 'termin'; })).forEach(function (k) {
      gruppe.appendChild(D.el('col', 'dz-col--' + k));
    });
    t.appendChild(gruppe);
    var kopf = D.el('tr');
    ['Konto', 'Aufgaben', 'Zuletzt', 'Aktiv', 'Läufe'].forEach(function (k) { var th = D.el('th', null, k); th.scope = 'col'; kopf.appendChild(th); });
    tab.spalten.forEach(function (nr) {
      var th = D.el('th', 'dz-zelle', nr.slice(1)); th.scope = 'col'; th.title = D.terminName(nr);
      th.setAttribute('aria-label', KA.termin.lang(nr));
      kopf.appendChild(th);
    });
    var thead = D.el('thead'); thead.appendChild(kopf); t.appendChild(thead);
    var tb = D.el('tbody');
    tab.zeilen.forEach(function (z) {
      var tr = D.el('tr'), s = summe(z);
      tr.setAttribute('data-dz-id', z.person.id);
      var th = D.el('th'); th.scope = 'row';
      var k = D.knopf(R.anzeigeName(z.person, D.namen), 'dz-konto__knopf');
      th.appendChild(k);
      if (z.still) th.appendChild(D.el('span', 'dz-still', 'still'));
      tr.appendChild(th);
      tr.appendChild(D.el('td', 'dz-zahl', z.y ? z.x + ' von ' + z.y : '–'));
      tr.appendChild(D.el('td', null, seit(z.zuletzt)));
      tr.appendChild(D.el('td', 'dz-zahl', R.dauer(s.aktiv) || '–'));
      tr.appendChild(D.el('td', 'dz-zahl', String(s.laeufe)));
      tab.spalten.forEach(function (nr) { tr.appendChild(zelle(z.termine[nr], nr)); });
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    wrap.appendChild(t);
    ort.appendChild(wrap);
    ort.appendChild(D.el('p', 'k-small k-muted', 'Zahl je Termin: gelöste Programmieraufgaben, hervorgehoben ab ' + R.GESCHAFFT + ' (geschafft). Oben steht, wem am meisten bis dahin fehlt. Übungen der Theorie stehen in der Ansicht des Kontos. „still“: seit zwei Terminen nichts gelöst.'));
  }
  D.$('[data-dz-konten]').addEventListener('click', function (e) {
    var tr = e.target.closest ? e.target.closest('tr[data-dz-id]') : null;
    if (tr) oeffne(tr.getAttribute('data-dz-id'));
  });

  /* ── Ein Konto ───────────────────────────────────────────── */
  var STAND_ICON = { geloest: 'done', haengt: 'info', arbeit: 'half', offen: 'circle' };
  function standMarke(status) {
    var s = D.el('span', 'dz-marke dz-marke--' + status);
    s.appendChild(KA.icon(STAND_ICON[status]));
    s.appendChild(D.el('span', null, R.STATUS_TEXT[status]));
    return s;
  }
  function terminAbschnitt(z, l, auf) {
    var c = z.termine[l.nr], id = z.person.id;
    var det = D.el('details', 'dz-termin');
    det.open = auf;
    det.setAttribute('data-dz-termin', l.nr);
    det.appendChild(D.el('summary', null, D.terminName(l.nr) + ' · ' + c.x + ' von ' + c.y + (c.ty ? ' · Theorie ' + c.tx + ' von ' + c.ty : '')));
    var tab = D.tabelle(['Aufgabe', 'Stand', 'Läufe', 'Zeit', 'Tipps', 'Häufigster Fehler'], 'dz-tabelle--konto');
    R.kontoAufgaben(D.daten, l, id).forEach(function (a) {
      var titel = D.el('span');
      titel.appendChild(D.el('span', null, a.station.titel));
      var neben = [R.teilName(a.station)];
      if (a.loesung) neben.push(a.loesung);
      titel.appendChild(D.el('span', 'dz-neben', neben.join(' · ')));
      var tr = D.zeile(tab.tbody, [titel, standMarke(a.status), a.laeufe || '', R.dauer(a.aktiv), a.tipps || '', a.fehlerart]);
      tr.setAttribute('data-dz-aufgabe', a.station.ids.join(' '));
    });
    det.appendChild(tab.wrap);
    return det;
  }
  function oeffne(id) {
    var tab = R.kontoTabelle(D.daten, D.kurs, D.heute());
    var z = tab.zeilen.filter(function (x) { return x.person.id === id; })[0];
    if (!z) return;
    offen = id;
    D.$('[data-dz-konto-name]', fenster).textContent = R.anzeigeName(z.person, D.namen);
    var s = summe(z);
    D.$('[data-dz-konto-summe]', fenster).textContent = (z.y ? 'Programmieren ' + z.x + ' von ' + z.y + ' · ' : '') + (z.ty ? 'Theorie ' + z.tx + ' von ' + z.ty + ' · ' : '') + 'zuletzt ' + seit(z.zuletzt)
      + ' · ' + (R.dauer(s.aktiv) || 'keine Zeit') + ' aktiv · ' + D.plural(s.laeufe, 'Prüflauf', 'Prüfläufe');
    var ort = D.$('[data-dz-konto-inhalt]', fenster);
    D.leeren(ort);
    var mit = tab.spalten.slice().reverse().filter(function (nr) { var c = z.termine[nr]; return c.x + c.tx > 0 || c.zuletzt; });
    if (!mit.length) D.leer(ort, 'Noch nichts gearbeitet.');
    mit.forEach(function (nr, i) { ort.appendChild(terminAbschnitt(z, D.lektion(nr), i === 0)); });
    if (!fenster.open) fenster.showModal();
    ergaenzeCode(id);
  }
  /* Der gespeicherte Code kommt nur auf Nachfrage je Konto (/api/dozent/student) */
  function ergaenzeCode(id) {
    KA.api('dozent/student?id=' + encodeURIComponent(id)).then(function (d) {
      if (offen !== id || !fenster.open) return;
      Array.prototype.forEach.call(fenster.querySelectorAll('[data-dz-termin]'), function (det) {
        var nr = det.getAttribute('data-dz-termin');
        var codes = (d.code || {})[nr] || {}, akten = (d.akten || {})[nr] || {};
        Array.prototype.forEach.call(det.querySelectorAll('tr[data-dz-aufgabe]'), function (tr) {
          var texte = [];
          tr.getAttribute('data-dz-aufgabe').split(' ').forEach(function (a) {
            var code = (codes[a] && codes[a].code) || (akten[a] && akten[a].c);
            if (code) texte.push(String(code));
          });
          if (!texte.length) return;
          var v = D.el('details', 'dz-code__wahl');
          v.appendChild(D.el('summary', null, 'Code ansehen'));
          var pre = D.el('pre', 'dz-code');
          pre.tabIndex = 0;
          pre.appendChild(D.el('code', null, texte.join('\n\n')));
          v.appendChild(pre);
          tr.cells[0].appendChild(v);
        });
      });
    }, function (e) {
      if (offen === id) KA.melde(e && e.status === 404 ? 'Dieses Konto macht nicht mehr mit.' : D.fehlerText(e), { art: 'fehler' });
    });
  }
  D.$('[data-dz-konto-zu]', fenster).addEventListener('click', function () { fenster.close(); });
  fenster.addEventListener('click', function (e) { if (e.target === fenster) fenster.close(); });   /* Klick daneben */
  fenster.addEventListener('close', function () { offen = null; });

  /* ── Aufgaben ────────────────────────────────────────────── */
  function zeigeAufgaben() {
    var nr = D.termin(), l = D.lektion(nr), ort = D.$('[data-dz-aufgaben]');
    var zeilen = R.aufgaben(D.daten, nr, R.alleStationen(D.daten, l));
    var schluessel = JSON.stringify([nr, zeilen.map(function (z) { return [z.station.id, z.begonnen, z.geloest, z.medianVersuche, z.medianZeit, z.mitTipp, z.fehlerart]; })]);
    if (ort.dataset.stand === schluessel) return;
    ort.dataset.stand = schluessel;
    D.leeren(ort);
    var tab = D.tabelle(['Aufgabe', 'Teil', 'Gelöst', 'Quote', 'Median Zeit', 'Median Prüfläufe', 'Mit Tipp', 'Häufigster Fehler']);
    zeilen.forEach(function (z) {
      var theorie = z.station.teil === 'Q' || z.station.teil === 'L' || z.station.seite === 'theorie';
      var a = D.link(z.station.titel, KA.url(theorie ? l.lerneinheit : l.labor || l.lerneinheit) + (theorie ? '' : '#' + encodeURIComponent(z.station.anker || z.station.id)));
      D.zeile(tab.tbody, [a, R.teilName(z.station), z.begonnen ? z.geloest + ' von ' + z.begonnen : '',
        z.quote === null ? '' : Math.round(z.quote * 100) + ' %', R.dauer(z.medianZeit),
        z.medianVersuche === null ? '' : String(z.medianVersuche).replace('.', ','), z.begonnen ? z.mitTipp : '', z.fehlerart]);
    });
    ort.appendChild(tab.wrap);
  }

  function zeigeSicht() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-dz-sicht]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-dz-sicht') === sicht ? 'true' : 'false');
    });
    D.$('[data-dz-konten]').hidden = sicht !== 'konten';
    D.$('[data-dz-aufgaben]').hidden = sicht !== 'aufgaben';
    D.wahlZeigen(sicht === 'aufgaben');
    D.$('[data-dz-lektion]').value = D.termin();
    if (sicht === 'konten') zeigeKonten(R.kontoTabelle(D.daten, D.kurs, D.heute()));
    else zeigeAufgaben();
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-dz-sicht]'), function (b) {
    b.addEventListener('click', function () { sicht = b.getAttribute('data-dz-sicht'); zeigeSicht(); });
  });

  D.bereich('kurs', {
    zeige: function () {
      var n = D.daten.ohneZustimmung;
      D.$('[data-dz-ohne]').textContent = n ? D.plural(n, 'Konto lernt, ohne mitzumachen, und erscheint', 'Konten lernen, ohne mitzumachen, und erscheinen') + ' hier nicht.' : '';
      zeigeZahlen();
      zeigeSicht();
    }
  });
})();
