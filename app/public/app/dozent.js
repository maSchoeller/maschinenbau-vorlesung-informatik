/* =============================================================
   app/dozent.js – Seite „Kursübersicht“ für Dozierende (docs/app/FORTSCHRITT.md, Abschnitte 4 bis 7).
   Reiter per #anker. Je Person nur Konten mit Zustimmung (/api/dozent/kurs, /api/dozent/student),
   dazu Startcheck, Einstellungen und das anonyme Gruppenbild (/api/dozent/uebersicht).
   Gerechnet wird in app/dozent-auswertung.js. Titel und Reihenfolge kommen aus kurs.json.
   Die API wird nur gerufen, wenn /api/ich das Konto als Dozent meldet. Fremdtexte nur per textContent.
   ============================================================= */
(function () {
  'use strict';

  function starte() {
    var KA = window.KursApp, R = window.KursDozentRechnen;
    var seite = document.querySelector('.dz');
    if (!KA || !R || !seite) return;

    var TAKT = 20000;
    var REITER = ['jetzt', 'matrix', 'aufgaben', 'hausaufgaben', 'person', 'startcheck', 'einstellungen', 'gruppe'];
    var MIT_TERMIN = ['jetzt', 'matrix', 'aufgaben', 'hausaufgaben', 'gruppe'];
    var MIT_NAMEN = ['jetzt', 'matrix', 'hausaufgaben', 'person', 'startcheck'];

    var kurs = null;           /* kurs.json mit den verschobenen Terminen */
    var kursGeplant = null;    /* kurs.json, wie geplant */
    var bild = null;           /* /api/dozent/uebersicht */
    var daten = {};            /* je Termin: /api/dozent/kurs */
    var zuletzt = {};          /* je Ansicht: gezeichneter Inhalt, damit beim Nachladen nichts neu aufgebaut wird */
    var aktiv = null;          /* Reiter */
    var gewaehlt = null;       /* 'V04' */
    var namen = false;
    var bereit = false;
    var person = { id: null, daten: null };
    var check = { doc: null, fragen: [], termin: null, vorher: null, ergebnis: null };
    var einstellung = { aktuell: null, loesungen: {}, termine: {}, heute: null };
    var lauf = 0;

    function $(s) { return seite.querySelector(s); }
    function el(tag, klasse, text) {
      var n = document.createElement(tag);
      if (klasse) n.className = klasse;
      if (text !== undefined && text !== null) n.textContent = text;
      return n;
    }
    function leeren(n) { while (n.firstChild) n.removeChild(n.firstChild); }
    function plural(n, eins, viele) { return n + ' ' + (n === 1 ? eins : viele); }
    function prozent(n, von) { return von > 0 ? Math.round((n / von) * 100) : 0; }
    function uhrzeit(iso) { var u = R.uhr(iso); return u ? u + ' Uhr' : ''; }
    function wann(iso) { var t = R.tag(iso); return t ? R.kurzDatum(t) + ' ' + R.uhr(iso) : ''; }

    function block(name) {
      $('[data-dz-laedt]').hidden = name !== 'laedt';
      ['gast', 'fremd', 'fehler', 'bild'].forEach(function (b) {
        var n = $('[data-dz-block="' + b + '"]'); if (n) n.hidden = b !== name;
      });
    }
    function meldung(text) { $('[data-dz-meldung]').textContent = text || ''; }
    function fehlerText(e) {
      if (e && e.offline) return 'Keine Verbindung zum Server. Die Übersicht braucht das Netz.';
      if (e && e.status === 429) return 'Zu viele Anfragen in kurzer Zeit. Warte einen Moment.';
      if (e && e.status === 401) return 'Die Anmeldung ist abgelaufen. Lade die Seite neu.';
      if (e && e.status === 503) return 'Der Server ist für die Übersicht noch nicht eingerichtet oder überlastet.';
      return 'Die Übersicht konnte nicht geladen werden.';
    }

    /* ── Zustände ohne Bild ──────────────────────────────────── */
    function zeigeFremd(s) {
      $('[data-dz-kennung]').textContent = s.benutzerId || '';
      block('fremd');
    }
    function zeigeFehler(e) {
      $('[data-dz-fehler]').textContent = fehlerText(e);
      block('fehler');
    }

    /* ── Kurs ────────────────────────────────────────────────── */
    function lektion(nr) {
      var i;
      for (i = 0; i < kurs.lektionen.length; i++) if (kurs.lektionen[i].nr === nr) return kurs.lektionen[i];
      return null;
    }
    function terminName(nr) {
      var t = lektion(nr);
      return KA.termin.lang(nr) + (t ? ' · ' + t.kurz : '');
    }
    function fuelle(sel, wert) {
      leeren(sel);
      kurs.lektionen.forEach(function (l) {
        var o = el('option', null, terminName(l.nr));
        o.value = l.nr;
        sel.appendChild(o);
      });
      sel.value = wert;
    }
    function heuteTag() { return einstellung.heute || R.tag(new Date().toISOString()); }
    /* Vorauswahl: angehakte Vorlesung, sonst die jüngste, deren Vorlesungstag erreicht ist */
    function vorauswahl() {
      if (einstellung.aktuell && lektion(einstellung.aktuell)) return einstellung.aktuell;
      var nr = null, heute = heuteTag();
      kurs.lektionen.forEach(function (l) {
        var d = R.terminDaten(kurs, l.nr).vorlesung;
        if (d && d <= heute) nr = l.nr;
      });
      return nr || (kurs.lektionen[0] && kurs.lektionen[0].nr) || null;
    }

    /* ── Bausteine ───────────────────────────────────────────── */
    function tabelle(koepfe, klasse) {
      var wrap = el('div', 'k-tablewrap'), t = el('table', 'dz-tabelle' + (klasse ? ' ' + klasse : ''));
      var kopf = el('thead'), tr = el('tr');
      koepfe.forEach(function (k) {
        var th = el('th', null, k); th.scope = 'col';
        tr.appendChild(th);
      });
      kopf.appendChild(tr);
      var tb = el('tbody');
      t.appendChild(kopf); t.appendChild(tb); wrap.appendChild(t);
      return { wrap: wrap, tbody: tb, kopf: tr };
    }
    function zeile(tb, zellen) {
      var tr = el('tr');
      zellen.forEach(function (z, i) {
        var zelle = el(i === 0 ? 'th' : 'td');
        if (i === 0) zelle.scope = 'row';
        if (z && z.nodeType) zelle.appendChild(z);
        else zelle.textContent = z === null || z === undefined || z === '' ? '–' : String(z);
        tr.appendChild(zelle);
      });
      tb.appendChild(tr);
      return tr;
    }
    function personKnopf(p) {
      var b = el('button', 'dz-person', R.anzeigeName(p, namen));
      b.type = 'button';
      b.setAttribute('data-dz-zu-person', p.id);
      return b;
    }
    var ZEICHEN = { geloest: 'done', haengt: 'info', arbeit: 'half', offen: 'circle' };
    function marke(status, zusatz) {
      var s = el('span', 'dz-marke dz-marke--' + status);
      var kopf = el('span', 'dz-marke__kopf');
      if (status !== 'offen') kopf.appendChild(KA.icon(ZEICHEN[status]));
      kopf.appendChild(el('span', null, status === 'offen' ? '–' : R.STATUS_TEXT[status]));
      s.appendChild(kopf);
      if (zusatz) s.appendChild(el('span', 'dz-marke__zusatz', zusatz));
      return s;
    }
    function zusatzZu(x) {
      if (x.status === 'offen') return '';
      var teile = [];
      if (x.status === 'geloest' && x.l) teile.push(wann(x.l));
      if (x.n) teile.push(x.n + '×');
      return teile.join(' · ');
    }
    function leer(ort, text) { ort.appendChild(el('p', 'k-muted', text)); }

    /* Ansicht nur neu aufbauen, wenn sich der Inhalt geändert hat (kein Flackern beim Takt) */
    function neuBauen(name, schluessel) {
      var s = JSON.stringify(schluessel);
      if (zuletzt[name] === s) return null;
      zuletzt[name] = s;
      var ort = $('[data-dz-inhalt-' + name + ']');
      leeren(ort);
      return ort;
    }
    function ohneStand(d) { var k = {}; Object.keys(d).forEach(function (n) { if (n !== 'stand') k[n] = d[n]; }); return k; }
    function mitZustimmung(ort, d) {
      if ((d.studierende || []).length) return true;
      leer(ort, 'Noch macht niemand mit. Studierende schalten das unter „Konto“, Abschnitt „Mitmachen“, ein.');
      return false;
    }

    /* ── Jetzt ───────────────────────────────────────────────── */
    function zeichneJetzt(d) {
      var t = lektion(gewaehlt);
      $('[data-dz-ohne]').textContent = d.ohneZustimmung
        ? plural(d.ohneZustimmung, 'Konto lernt ohne Zustimmung und erscheint', 'Konten lernen ohne Zustimmung und erscheinen') + ' hier nicht.'
        : 'Gezeigt werden nur Personen, die mitmachen.';
      var ort = neuBauen('jetzt', [gewaehlt, namen, ohneStand(d)]);
      if (!ort || !t || !mitZustimmung(ort, d)) return;
      var stationen = R.alleStationen(d, t);
      var j = R.jetzt(d, gewaehlt, stationen);

      var tab = tabelle(['Aufgabe', 'Teil', 'Gelöst', 'In Arbeit', 'Hängen', 'Häufigste Fehlerart']);
      j.aufgaben.forEach(function (z) {
        zeile(tab.tbody, [z.station.titel, teilName(z.station.teil), z.geloest, z.arbeit, z.haengt, z.fehlerart]);
      });
      ort.appendChild(tab.wrap);

      ort.appendChild(el('h3', null, 'Wer braucht Hilfe?'));
      if (!j.personen.length) { leer(ort, 'Im Moment hat niemand „Ich hänge“ gedrückt, und niemand sitzt an erfolglosen Versuchen.'); return; }
      var liste = el('ol', 'dz-hilfe');
      j.personen.forEach(function (p) {
        var li = el('li');
        li.appendChild(personKnopf(p.person));
        var teile = [p.station.titel];
        if (p.art === 'haengt') teile.push('„Ich hänge“ seit ' + uhrzeit(p.h));
        if (p.f) teile.push(plural(p.f, 'Versuch', 'Versuche') + ' ohne Erfolg');
        if (p.e) teile.push(p.e);
        if (p.weitere.length) teile.push('+' + p.weitere.length + ' weitere: ' + p.weitere.map(function (s) { return s.titel; }).join(', '));
        li.appendChild(el('span', 'dz-hilfe__text', teile.join(' · ')));
        liste.appendChild(li);
      });
      ort.appendChild(liste);
    }
    function teilName(teil) { return R.teilName(teil); }

    /* ── Matrix ──────────────────────────────────────────────── */
    function zeichneMatrix(d) {
      var ort = neuBauen('matrix', [gewaehlt, namen, ohneStand(d)]);
      var t = lektion(gewaehlt);
      if (!ort || !t || !mitZustimmung(ort, d)) return;
      var stationen = R.alleStationen(d, t), leute = R.personen(d);
      [['L', 'Lerneinheit'], ['A', 'Im Labor (Teil A)'], ['B', 'Training zu Hause (Teil B)'], ['K', 'Freiwillig (Knobelaufgaben)'], ['Q', 'Selbstcheck']].forEach(function (gruppe) {
        var s = stationen.filter(function (x) { return x.teil === gruppe[0]; });
        if (!s.length && (gruppe[0] !== 'A' && gruppe[0] !== 'B')) return;
        ort.appendChild(el('h3', null, gruppe[1]));
        if (!s.length) { leer(ort, 'Keine Aufgaben mit automatischer Prüfung.'); return; }
        var tab = tabelle(['Person'].concat(s.map(function (x) { return x.titel; })), 'dz-matrix');
        leute.forEach(function (p) {
          zeile(tab.tbody, [personKnopf(p)].concat(s.map(function (x) {
            var st = R.standVon(d, p.id, gewaehlt, x);
            return marke(st.status, zusatzZu(st));
          })));
        });
        ort.appendChild(tab.wrap);
      });
    }

    /* ── Aufgaben ────────────────────────────────────────────── */
    function zeichneAufgaben(d) {
      var ort = neuBauen('aufgaben', [gewaehlt, ohneStand(d)]);
      var t = lektion(gewaehlt);
      if (!ort || !t || !mitZustimmung(ort, d)) return;
      var stationen = R.alleStationen(d, t);
      var tab = tabelle(['Aufgabe', 'Teil', 'Gelöst', 'Quote', 'Median Versuche', 'Median aktive Zeit', 'Häufigste Fehlerart', '„schwer“']);
      R.aufgaben(d, gewaehlt, stationen).forEach(function (z) {
        var a = el('a', null, z.station.titel);
        var oben = z.station.teil === 'Q' || z.station.teil === 'L';
        a.href = KA.url(oben ? t.lerneinheit : t.labor) + (oben ? '' : '#' + encodeURIComponent(z.station.anker || z.station.id));
        zeile(tab.tbody, [a, teilName(z.station.teil), z.begonnen ? z.geloest + ' von ' + z.begonnen : '',
          z.quote === null ? '' : prozent(z.geloest, z.begonnen) + ' %',
          z.medianVersuche === null ? '' : String(z.medianVersuche).replace('.', ','),
          R.dauer(z.medianZeit), z.fehlerart, z.begonnen ? z.schwer : '']);
      });
      ort.appendChild(tab.wrap);
    }

    /* ── Hausaufgaben ────────────────────────────────────────── */
    function zeichneHausaufgaben(d) {
      var t = lektion(gewaehlt);
      var tage = R.terminDaten(kurs, gewaehlt);
      $('[data-dz-haus-daten]').textContent = tage.vorlesung
        ? 'Vorlesung am ' + R.kurzDatum(tage.vorlesung) + (tage.folge ? ', Folgetermin am ' + R.kurzDatum(tage.folge) : '')
        : 'Für diesen Termin ist kein Vorlesungsdatum eingetragen.';
      var ort = neuBauen('hausaufgaben', [gewaehlt, namen, ohneStand(d)]);
      if (!ort || !t || !mitZustimmung(ort, d)) return;
      var s = R.stationenVon(t).filter(function (x) { return x.teil === 'B'; });
      if (!s.length) { leer(ort, 'Dieser Termin hat keine Trainingsaufgaben mit automatischer Prüfung.'); return; }
      var tab = tabelle(['Person'].concat(s.map(function (x) { return x.titel; })), 'dz-matrix');
      R.personen(d).forEach(function (p) {
        zeile(tab.tbody, [personKnopf(p)].concat(s.map(function (x) {
          var st = R.standVon(d, p.id, gewaehlt, x);
          var e = R.einordnung(st, tage);
          return el('span', 'dz-haus dz-haus--' + e.art, R.einordnungText(e));
        })));
      });
      ort.appendChild(tab.wrap);
    }

    /* ── Person ──────────────────────────────────────────────── */
    function fuellePersonen(d) {
      var sel = $('[data-dz-person-wahl]'), leute = R.personen(d);
      var s = JSON.stringify([namen, leute]);
      if (zuletzt.wahl === s) return;
      zuletzt.wahl = s;
      leeren(sel);
      var o = el('option', null, leute.length ? 'Person wählen' : 'Noch macht niemand mit');
      o.value = '';
      sel.appendChild(o);
      leute.forEach(function (p) {
        var n = el('option', null, R.anzeigeName(p, namen));
        n.value = p.id;
        sel.appendChild(n);
      });
      sel.value = person.id || '';
    }
    function ladePerson() {
      var id = person.id;
      if (!id) { person.daten = null; zeichnePerson(); return Promise.resolve(); }
      return KA.api('dozent/student?id=' + encodeURIComponent(id)).then(function (d) {
        if (person.id !== id) return;
        person.daten = d;
        meldung('');
        zeichnePerson();
      }, function (e) {
        if (person.id !== id) return;
        person.daten = null;
        zeichnePerson();
        meldung(e && e.status === 404 ? 'Diese Person macht nicht mehr mit.' : fehlerText(e));
      });
    }
    function codeBlock(titel, code) {
      var f = document.createDocumentFragment();
      f.appendChild(el('p', 'dz-code__titel', titel));
      var pre = el('pre', 'dz-code');
      pre.tabIndex = 0;
      pre.appendChild(el('code', null, String(code)));
      f.appendChild(pre);
      return f;
    }
    function verlauf(titel, akte, code) {
      var det = el('details', 'dz-verlauf');
      det.appendChild(el('summary', null, titel));
      var zeiten = [];
      if (akte && akte.g) zeiten.push('erstmals bearbeitet ' + wann(akte.g));
      if (akte && akte.z) zeiten.push('zuletzt ' + wann(akte.z));
      if (akte && akte.hz) zeiten.push('Hilfe gewünscht ' + wann(akte.hz));
      if (akte && akte.s) zeiten.push('Musterlösung angesehen ' + wann(akte.s));
      if (zeiten.length) det.appendChild(el('p', 'k-small k-muted', zeiten.join(' · ')));
      if (akte && akte.log && akte.log.length) {
        var tab = tabelle(['Prüfversuch', 'Ergebnis', 'Tests', 'Fehlerart'], 'dz-tabelle--schmal');
        akte.log.forEach(function (z) {
          zeile(tab.tbody, [wann(z[0]), z[1] ? 'bestanden' : 'nicht bestanden', z[3] ? z[2] + ' von ' + z[3] : '', z[4]]);
        });
        det.appendChild(tab.wrap);
      }
      if (akte && akte.c) det.appendChild(codeBlock('Code beim ersten richtigen Lösen', akte.c));
      if (code && code.code && (!akte || code.code !== akte.c)) {
        det.appendChild(codeBlock('Aktueller Code' + (code.geaendert ? ' (' + wann(code.geaendert) + ')' : ''), code.code));
      }
      return det;
    }
    function zeichnePerson() {
      var ort = neuBauen('person', [namen, person.id, person.daten]);
      if (!ort) return;
      var d = person.daten;
      if (!d) { leer(ort, person.id ? 'Noch nichts geladen.' : 'Wähle eine Person, oder klicke in einer anderen Ansicht auf eine.'); return; }
      var akten = d.akten || {}, codes = d.code || {};
      var etwas = false;
      kurs.lektionen.forEach(function (l) {
        var a = akten[l.nr] || {}, c = codes[l.nr] || {};
        var bekannt = [];
        var zeilen = [];
        /* Reihenfolge wie in „Jetzt“ und „Matrix“; was dort nicht vorkommt, steht am Ende */
        var alle = {}; alle[l.nr] = Object.assign({}, c, a);
        R.alleStationen({ akten: { p: alle } }, l).forEach(function (s) {
          s.ids.forEach(function (id, i) {
            if (bekannt.indexOf(id) >= 0) return;
            bekannt.push(id);
            if (a[id] || c[id]) zeilen.push({ id: id, titel: s.titel + (s.ids.length > 1 ? ' (Teil ' + (i + 1) + ')' : ''), teil: s.teil });
          });
        });
        Object.keys(alle[l.nr]).forEach(function (id) {
          if (bekannt.indexOf(id) < 0) zeilen.push({ id: id, titel: id, teil: '' });
        });
        if (!zeilen.length) return;
        etwas = true;
        ort.appendChild(el('h3', null, terminName(l.nr)));
        var tab = tabelle(['Aufgabe', 'Teil', 'Versuche (ohne Erfolg)', 'Erstmals gelöst', 'Aktive Zeit', 'Tipps', 'Musterlösung', 'Einschätzung']);
        zeilen.forEach(function (z) {
          var x = a[z.id] || {};
          zeile(tab.tbody, [z.titel, teilName(z.teil), x.n ? x.n + ' (' + (x.f || 0) + ')' : '',
            x.l ? wann(x.l) : '', R.dauer(x.a), x.t, x.s ? wann(x.s) : '', x.m]);
        });
        ort.appendChild(tab.wrap);
        zeilen.forEach(function (z) {
          if (a[z.id] || c[z.id]) ort.appendChild(verlauf('Verlauf und Code: ' + z.titel, a[z.id], c[z.id]));
        });
      });
      if (!etwas) leer(ort, 'Zu dieser Person gibt es noch keine Aufzeichnungen.');

      var checks = (d.startcheck || []).map(function (e) { return (e && e.wert) || e; }).filter(function (e) { return e && e.antworten; });
      if (!checks.length) return;
      ort.appendChild(el('h3', null, 'Startchecks'));
      var tab = tabelle(['Abgegeben', 'Termin', 'Antworten']);
      checks.forEach(function (e) {
        var liste = el('ul', 'dz-antworten');
        Object.keys(e.antworten).forEach(function (id) {
          liste.appendChild(antwortPunkt(e.antworten[id], (e.richtig || {})[id]));
        });
        zeile(tab.tbody, [wann(e.am), e.termin ? KA.termin.lang(e.termin) : '', liste]);
      });
      ort.appendChild(tab.wrap);
    }
    function antwortPunkt(antwort, richtig) {
      var li = el('li', 'dz-antwort dz-antwort--' + (richtig ? 'richtig' : 'falsch'));
      li.appendChild(KA.icon(richtig ? 'check' : 'x'));
      li.appendChild(el('span', null, (richtig ? 'richtig: ' : 'falsch: ') + (antwort || 'keine Antwort')));
      return li;
    }

    /* ── Startcheck ──────────────────────────────────────────── */
    function checkStatus(text) { $('[data-dz-check-status]').textContent = text || ''; }
    function neueKennung() {
      var i = 1, ids = check.fragen.map(function (f) { return f.id; });
      while (ids.indexOf('f' + i) >= 0) i++;
      return 'f' + i;
    }
    function kopie(fragen) {
      return (fragen || []).map(function (f) { return { id: f.id, text: f.text || '', code: f.code || '', antwort: f.antwort || '' }; });
    }
    function checkLage() {
      var d = check.doc || {};
      var text = d.offen
        ? 'Offen für ' + KA.termin.lang(d.termin) + (d.seit ? ', seit ' + uhrzeit(d.seit) : '') + '. Änderst du eine Frage, beginnt ein neuer Durchgang.'
        : 'Geschlossen. Studierende sehen gerade keinen Startcheck.';
      var ort = $('[data-dz-check-lage]');
      if (ort.textContent !== text) ort.textContent = text;
      $('[data-dz-aktion="schliessen"]').disabled = !d.offen;
      $('[data-dz-aktion="oeffnen"]').textContent = d.offen ? 'Speichern (bleibt offen)' : 'Speichern und öffnen';
      $('[data-dz-aktion="speichern"]').hidden = !!d.offen;
    }
    function zeichneFragen() {
      var ort = $('[data-dz-check-fragen]');
      leeren(ort);
      check.fragen.forEach(function (f, i) {
        var fs = el('fieldset', 'dz-frage');
        fs.appendChild(el('legend', null, 'Frage ' + (i + 1)));
        [['text', 'Fragetext', 'textarea', 2, R.TEXT_MAX], ['code', 'Code (freiwillig)', 'textarea', 4, R.CODE_MAX], ['antwort', 'Richtige Antwort', 'input', 0, R.ANTWORT_MAX]].forEach(function (feld) {
          var id = 'dz-frage-' + i + '-' + feld[0];
          var l = el('label', null, feld[1]); l.htmlFor = id;
          var n = document.createElement(feld[2]);
          n.id = id;
          if (feld[3]) n.rows = feld[3]; else n.type = 'text';
          n.maxLength = feld[4];
          if (feld[0] === 'code') { n.className = 'dz-feld-code'; n.spellcheck = false; }
          n.autocomplete = 'off';
          n.value = f[feld[0]];
          var hoehe = function () { if (feld[0] === 'code') n.rows = R.codeZeilen(n.value); };
          hoehe();
          n.addEventListener('input', function () { f[feld[0]] = n.value; hoehe(); });
          fs.appendChild(l); fs.appendChild(n);
        });
        var weg = el('button', 'k-btn k-btn--ghost k-btn--small k-btn--gefahr', 'Frage ' + (i + 1) + ' entfernen');
        weg.type = 'button';
        weg.addEventListener('click', function () {
          merke();
          check.fragen.splice(i, 1);
          zeichneFragen();
          checkStatus('Frage entfernt. Erst „Speichern“ übernimmt das.');
        });
        fs.appendChild(weg);
        ort.appendChild(fs);
      });
      $('[data-dz-aktion="frage-neu"]').disabled = check.fragen.length >= R.FRAGEN_MAX;
    }
    function merke() {
      check.vorher = kopie(check.fragen);
      $('[data-dz-rueckgaengig]').hidden = false;
    }
    function uebernimm(doc) {
      var vorschlaege = doc.vorschlaege || (check.doc && check.doc.vorschlaege) || {};
      check.doc = doc;
      check.doc.vorschlaege = vorschlaege;
      check.fragen = kopie(doc.fragen);
      check.termin = doc.termin && lektion(doc.termin) ? doc.termin : (check.termin || gewaehlt);
      check.vorher = null;
      $('[data-dz-rueckgaengig]').hidden = true;
      fuelle($('[data-dz-check-termin]'), check.termin);
      zeichneFragen();
      checkLage();
    }
    function speichere(offen, fertig) {
      var fragen = check.fragen, termin = check.termin;
      var fehler = R.pruefeFragen(fragen);
      if (fehler && offen === false && check.doc && check.doc.offen) {
        /* Schließen geht immer: dann mit dem zuletzt gespeicherten Stand */
        fragen = kopie(check.doc.fragen); termin = check.doc.termin; fehler = null;
      }
      if (fehler) { checkStatus(fehler); return; }
      var senden = function () { sende(offen, termin, fragen, fertig); };
      if (!R.neuerDurchgang(check.doc, offen, termin, fragen)) { senden(); return; }
      /* frisch nachsehen, ob schon jemand abgegeben hat */
      ladeErgebnis().then(function () {
        var n = ((check.ergebnis && check.ergebnis.abgaben) || []).length;
        if (!n) { senden(); return; }
        bestaetige('Es beginnt ein neuer Durchgang. Die Ergebnisliste beginnt dann leer, ' + (n === 1 ? 'die bisherige Abgabe wird' : 'die bisherigen ' + n + ' Abgaben werden') + ' dort nicht mehr gezeigt.')
          .then(function (ja) { if (ja) senden(); else checkStatus('Nicht gespeichert.'); });
      }, function (e) { checkStatus(fehlerText(e) + ' Nicht gespeichert.'); });
    }
    function bestaetige(text) {
      var AB = window.KursAbgleich;
      if (!AB || !AB.frage) return Promise.resolve(window.confirm(text));
      return AB.frage({ titel: 'Neuen Durchgang beginnen?', absaetze: [text], fokus: 1,
        knoepfe: [{ text: 'Speichern', wert: 'ja', art: 'primaer' }, { text: 'Abbrechen', wert: null, art: 'leise' }] })
        .then(function (w) { return w === 'ja'; });
    }
    function sende(offen, termin, fragen, fertig) {
      checkStatus('Wird gespeichert …');
      KA.api('dozent/startcheck', { method: 'PUT', body: { offen: offen, termin: termin, fragen: fragen } }).then(function (doc) {
        uebernimm(doc);
        checkStatus(fertig);
        ladeErgebnis();
      }, function (e) {
        checkStatus((e && e.offline) ? 'Keine Verbindung. Nichts gespeichert.' : 'Nicht gespeichert. ' + ((e && e.daten && e.daten.meldung) || ''));
      });
    }
    function ladeCheck() {
      var teile = [ladeErgebnis()];
      /* Der Entwurf im Formular wird nie überschrieben, sobald er einmal geladen ist */
      if (!check.doc) {
        teile.push(KA.api('dozent/startcheck').then(function (doc) { uebernimm(doc || {}); }));
      }
      return Promise.all(teile).then(function () { meldung(''); }, function (e) { meldung(fehlerText(e)); });
    }
    function ladeErgebnis() {
      return KA.api('dozent/startcheck/ergebnis').then(function (d) { check.ergebnis = d; zeichneErgebnis(); });
    }
    function zeichneErgebnis() {
      var d = check.ergebnis;
      var ort = $('[data-dz-check-ergebnis]');
      var s = JSON.stringify([namen, d]);
      if (zuletzt.check === s) return;
      zuletzt.check = s;
      leeren(ort);
      var abgaben = (d && d.abgaben) || [], fragen = (d && d.fragen) || [];
      if (!abgaben.length) { leer(ort, 'Noch keine Abgabe.'); return; }
      ort.appendChild(el('p', null, plural(abgaben.length, 'Abgabe', 'Abgaben') + '.'));
      var summe = tabelle(['Frage', 'Richtige Antwort', 'Richtig'], 'dz-tabelle--schmal');
      fragen.forEach(function (f, i) {
        var n = abgaben.filter(function (a) { return a.richtig && a.richtig[f.id]; }).length;
        zeile(summe.tbody, [(i + 1) + '. ' + f.text, f.antwort, n + ' von ' + abgaben.length]);
      });
      ort.appendChild(summe.wrap);
      /* Nummern wie in den anderen Ansichten, wenn der Kursstand schon geladen ist */
      var bekannt = {};
      var irgend = daten[gewaehlt];
      if (irgend) R.personen(irgend).forEach(function (p) { bekannt[p.id] = p.nr; });
      var tab = tabelle(['Person'].concat(fragen.map(function (f, i) { return 'Frage ' + (i + 1); }), ['Abgegeben']));
      abgaben.forEach(function (a, i) {
        var nr = bekannt[a.id];
        var wer = namen ? a.name + (a.kuerzel ? ' (' + a.kuerzel + ')' : '') : (nr ? 'Person ' + nr : 'Abgabe ' + (i + 1));
        zeile(tab.tbody, [wer].concat(fragen.map(function (f) {
          var liste = el('ul', 'dz-antworten');
          liste.appendChild(antwortPunkt((a.antworten || {})[f.id], (a.richtig || {})[f.id]));
          return liste;
        }), [uhrzeit(a.am)]));
      });
      ort.appendChild(tab.wrap);
    }
    $('[data-dz-check-form]').addEventListener('submit', function (e) { e.preventDefault(); });
    $('[data-dz-check-termin]').addEventListener('change', function (e) { check.termin = e.target.value; checkStatus(''); });

    /* ── Einstellungen: aktuelle Vorlesung, Freigabe, Export ─── */
    var aktuellOrt = $('[data-dz-aktuell]');
    function aktuellStatus(text) { $('[data-dz-aktuell-status]').textContent = text || ''; }
    function zeichneAktuell(gewaehlteNr) {
      var liste = $('[data-dz-aktuell-liste]');
      Array.prototype.slice.call(liste.querySelectorAll('label')).forEach(function (n) { liste.removeChild(n); });
      var eintraege = [{ nr: '', text: 'Keine Auswahl (nach Lernstand)' }];
      kurs.lektionen.forEach(function (t) { eintraege.push({ nr: t.nr, text: KA.termin.lang(t.nr) + ' · ' + t.kurz }); });
      eintraege.forEach(function (e) {
        var l = el('label', 'dz-aktuell__zeile');
        var r = document.createElement('input');
        r.type = 'radio'; r.name = 'dz-aktuell'; r.value = e.nr;
        r.checked = (gewaehlteNr || '') === e.nr;
        l.appendChild(r);
        l.appendChild(el('span', null, ' ' + e.text));
        liste.appendChild(l);
      });
    }
    /* kurs trägt immer die geltenden Daten, kursGeplant die aus kurs.yaml */
    function uebernehmeTermine(map) {
      einstellung.termine = map || {};
      KA.termine.merke(einstellung.termine);
      kurs = KA.termine.anwenden(kursGeplant);
    }
    function merkeEinstellung(d) {
      einstellung = { aktuell: (d && d.aktuell) || null, loesungen: (d && d.loesungen) || {}, heute: (d && d.heute) || null };
      uebernehmeTermine(d ? d.termine : KA.termine.gemerkt());
    }
    function ladeEinstellung() {
      return KA.api('kurs/aktuell').then(function (d) {
        merkeEinstellung(d);
        zeichneAktuell(einstellung.aktuell);
        zeichneFreigabe();
      }, function () {
        zeichneAktuell(einstellung.aktuell);
        zeichneFreigabe();
        aktuellStatus('Die Auswahl konnte nicht gelesen werden.');
      });
    }
    aktuellOrt.addEventListener('change', function (e) {
      var r = e.target;
      if (!r || r.name !== 'dz-aktuell') return;
      var nr = r.value || null;
      aktuellStatus('Wird gespeichert …');
      KA.api('kurs/aktuell', { method: 'PUT', body: { aktuell: nr } }).then(function (d) {
        einstellung.aktuell = (d && d.aktuell) || null;
        if (window.KursStand) window.KursStand.setzeWahl(einstellung.aktuell);
        aktuellStatus(einstellung.aktuell ? KA.termin.lang(einstellung.aktuell) + ' ist jetzt als aktuelle Vorlesung gesetzt.' : 'Keine Auswahl: die Anzeige richtet sich wieder nach dem Lernstand.');
      }, function (err) {
        aktuellStatus(err && err.offline ? 'Keine Verbindung. Die Auswahl wurde nicht gespeichert.' : 'Die Auswahl wurde nicht gespeichert.');
        ladeEinstellung();
      });
    });

    /* ── Termine verschieben, Lösungen freigeben ─────────────── */
    function tagDanach(iso) {
      var d = new Date(iso + 'T00:00:00Z');
      d.setUTCDate(d.getUTCDate() + 1);
      return d.toISOString().slice(0, 10);
    }
    function geplant(nr) { return R.terminDaten(kursGeplant, nr).vorlesung || ''; }
    function vorlesungAm(nr) { return R.terminDaten(kurs, nr).vorlesung || ''; }
    function loesungenAm(nr) {
      var t = einstellung.termine[nr] || {}, tag = vorlesungAm(nr);
      return t.loesungenAb || (tag ? tagDanach(tag) : '');
    }
    function freigabeLage(nr) {
      var wahl = einstellung.loesungen[nr];
      if (wahl === 'frei') return 'sichtbar';
      if (wahl === 'zu') return 'gesperrt';
      var tag = loesungenAm(nr);
      if (!tag) return 'gesperrt (kein Datum)';
      return heuteTag() >= tag ? 'sichtbar' : 'gesperrt bis ' + R.kurzDatum(tag);
    }
    /* Nur Werte der Zeile nachziehen, nie die Tabelle neu bauen: der Fokus bleibt im Feld */
    function stelleZeile(nr) {
      var ort = $('[data-dz-inhalt-freigabe]');
      function setze(art, wert) {
        var feld = ort.querySelector('[' + art + '="' + nr + '"]');
        if (feld && feld.value !== wert) feld.value = wert;
      }
      setze('data-dz-ab', vorlesungAm(nr));
      setze('data-dz-loes-ab', loesungenAm(nr));
      setze('data-dz-frei', einstellung.loesungen[nr] || '');
      ort.querySelector('[data-dz-lage="' + nr + '"]').textContent = freigabeLage(nr);
      ort.querySelector('[data-dz-standard="' + nr + '"]').disabled = !einstellung.termine[nr];
    }
    function zeichneFreigabe() {
      var ort = $('[data-dz-inhalt-freigabe]');
      leeren(ort);
      var tab = tabelle(['Termin', 'Vorlesung am', 'Lösungen ab', 'Lösungen', 'Zurzeit', 'Geplant'], 'dz-tabelle--freigabe');
      function datumsFeld(art, nr, name) {
        var i = el('input', 'dz-frei-datum');
        i.type = 'date';
        i.setAttribute(art, nr);
        i.setAttribute('aria-label', name + ' ' + KA.termin.lang(nr));
        return i;
      }
      var nummern = kurs.lektionen.map(function (l) { return l.nr; });
      nummern.forEach(function (nr) {
        var sel = el('select', 'dz-frei-wahl');
        sel.setAttribute('aria-label', 'Lösungen ' + KA.termin.lang(nr));
        sel.setAttribute('data-dz-frei', nr);
        [['', 'nach Datum'], ['frei', 'frei'], ['zu', 'gesperrt']].forEach(function (o) {
          var n = el('option', null, o[1]); n.value = o[0];
          sel.appendChild(n);
        });
        var lage = el('span');
        lage.setAttribute('data-dz-lage', nr);
        var zurueck = el('button', 'k-btn k-btn--ghost k-btn--small', geplant(nr) ? R.kurzDatum(geplant(nr)) : 'ohne Datum');
        zurueck.type = 'button';
        zurueck.title = 'Auf den geplanten Termin zurücksetzen';
        zurueck.setAttribute('aria-label', KA.termin.lang(nr) + ' auf den geplanten Termin zurücksetzen');
        zurueck.setAttribute('data-dz-standard', nr);
        zeile(tab.tbody, [terminName(nr), datumsFeld('data-dz-ab', nr, 'Vorlesung am'), datumsFeld('data-dz-loes-ab', nr, 'Lösungen ab'), sel, lage, zurueck]);
      });
      ort.appendChild(tab.wrap);
      nummern.forEach(stelleZeile);
    }
    function speichereZeile(nr, body) {
      var status = $('[data-dz-frei-status]');
      status.textContent = 'Wird gespeichert …';
      KA.api('kurs/aktuell', { method: 'PUT', body: body }).then(function (d) {
        einstellung.loesungen = (d && d.loesungen) || {};
        if (d && d.heute) einstellung.heute = d.heute;
        uebernehmeTermine(d && d.termine);
        stelleZeile(nr);
        status.textContent = KA.termin.lang(nr) + ': gespeichert, Lösungen ' + freigabeLage(nr).replace(/\.?$/, '.');
      }, function (err) {
        stelleZeile(nr);
        status.textContent = err && err.offline ? 'Keine Verbindung. Nicht gespeichert.' : 'Nicht gespeichert.';
      });
    }
    /* Eintrag der Lektion speichern; was dem Plan entspricht, wird nicht festgehalten */
    function speichereTermin(nr, ab, loesungenAb) {
      var t = {}, aendern = {};
      if (ab && ab !== geplant(nr)) t.ab = ab;
      var tag = ab || geplant(nr);
      if (loesungenAb && loesungenAb !== (tag ? tagDanach(tag) : '')) t.loesungenAb = loesungenAb;
      aendern[nr] = t.ab || t.loesungenAb ? t : null;
      speichereZeile(nr, { termine: aendern });
    }
    $('[data-dz-inhalt-freigabe]').addEventListener('change', function (e) {
      var feld = e.target, wert = feld.value, nr;
      if ((nr = feld.getAttribute('data-dz-frei'))) {
        var aendern = {};
        aendern[nr] = wert || null;
        speichereZeile(nr, { loesungen: aendern });
        return;
      }
      /* Beim Tippen der Jahreszahl meldet das Feld Zwischenstände wie 0002 */
      if (wert && !/^20\d\d-/.test(wert)) return;
      /* Neues Vorlesungsdatum: die Lösungen rücken auf den Folgetag mit */
      if ((nr = feld.getAttribute('data-dz-ab'))) speichereTermin(nr, wert, '');
      else if ((nr = feld.getAttribute('data-dz-loes-ab'))) speichereTermin(nr, (einstellung.termine[nr] || {}).ab || '', wert);
    });
    $('[data-dz-inhalt-freigabe]').addEventListener('click', function (e) {
      var k = e.target.closest ? e.target.closest('[data-dz-standard]') : null;
      if (!k) return;
      var nr = k.getAttribute('data-dz-standard'), aendern = {};
      aendern[nr] = null;
      speichereZeile(nr, { termine: aendern });
    });

    function exportiere() {
      var status = $('[data-dz-csv-status]');
      status.textContent = 'Wird zusammengestellt …';
      KA.api('dozent/kurs').then(function (d) {
        var zeilen = R.csvZeilen(d, kurs);
        /* BOM, damit Tabellenprogramme die Umlaute erkennen */
        var url = URL.createObjectURL(new Blob(['\uFEFF' + R.csv(zeilen)], { type: 'text/csv;charset=utf-8' }));
        var a = el('a');
        a.href = url;
        a.download = 'kurs-' + R.tag(new Date().toISOString()) + '.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
        status.textContent = plural(zeilen.length - 1, 'Zeile', 'Zeilen') + ' exportiert.';
      }, function (e) { status.textContent = fehlerText(e); });
    }

    /* ── Gruppe (anonymes Bild) ──────────────────────────────── */
    function gruppenLektion(nr) {
      var i;
      for (i = 0; i < bild.lektionen.length; i++) if (bild.lektionen[i].nr === nr) return bild.lektionen[i];
      return null;
    }
    /* Balken: eine neutrale Farbe, die Zahl steht immer als Text daneben */
    function balken(n, von) {
      var w = el('span', 'dz-balken');
      var b = el('span', 'dz-balken__spur');
      var f = el('span', 'dz-balken__wert');
      f.style.width = prozent(n, von) + '%';
      b.appendChild(f);
      b.setAttribute('aria-hidden', 'true');
      w.appendChild(b);
      w.appendChild(el('span', 'dz-balken__text', n + ' von ' + von));
      return w;
    }
    function kennzahl(liste, wert, text, zusatz) {
      var d = el('div', 'dz-kennzahl');
      d.appendChild(el('dt', null, text));
      var dd = el('dd');
      dd.appendChild(el('span', 'dz-kennzahl__wert', wert));
      if (zusatz) dd.appendChild(el('span', 'dz-kennzahl__zusatz', zusatz));
      d.appendChild(dd);
      liste.appendChild(d);
    }
    function zeichneLektion() {
      var l = gruppenLektion(gewaehlt), t = lektion(gewaehlt), N = bild.konten;
      $('[data-dz-inhalt]').hidden = !bild.genug || !l || !t;
      if (!bild.genug || !l || !t) return;

      /* 1. Wie weit ist die Gruppe? */
      var z = $('[data-dz-zahlen]');
      leeren(z);
      kennzahl(z, l.konten + ' von ' + N, 'In dieser Lektion aktiv', 'Konten mit Lernstand');
      if (l.teile.A) kennzahl(z, String(l.teile.A.alle), 'Labor (Teil A) vollständig', plural(l.teile.A.begonnen, 'weiteres Konto', 'weitere Konten') + ' mittendrin');
      if (l.teile.B) kennzahl(z, String(l.teile.B.alle), 'Training (Teil B) vollständig', plural(l.teile.B.begonnen, 'weiteres Konto', 'weitere Konten') + ' mittendrin');
      if (l.quiz) kennzahl(z, Math.round(l.quiz.anteil * 100) + ' %', 'Selbstcheck im Schnitt', plural(l.quiz.konten, 'Konto', 'Konten') + ' mit Ergebnis');

      /* 2. Wo hängt es? */
      var titel = {};
      (t.aufgaben || []).forEach(function (a) { titel[a.id] = a; });
      var stationen = l.stationen.filter(function (s) { return !!titel[s.id]; });
      var haenger = stationen.filter(function (s) { return s.begonnen > 0; })
        .sort(function (a, b) { return b.begonnen - a.begonnen; }).slice(0, 3);
      var h = $('[data-dz-haenger]');
      leeren(h);
      if (!stationen.length) h.textContent = 'Diese Lektion hat keine Aufgaben mit automatischer Prüfung.';
      else if (!haenger.length) h.textContent = 'Im Moment hängt niemand an einer begonnenen Aufgabe.';
      else {
        h.appendChild(document.createTextNode('Am häufigsten begonnen, aber nicht gelöst: '));
        haenger.forEach(function (s, i) {
          if (i) h.appendChild(document.createTextNode(', '));
          var a = el('a', null, titel[s.id].titel);
          a.href = KA.url(t.labor) + '#' + encodeURIComponent(s.id);
          h.appendChild(a);
          h.appendChild(document.createTextNode(' (' + s.begonnen + ')'));
        });
        h.appendChild(document.createTextNode('.'));
      }
      var tb = $('[data-dz-aufgaben]');
      leeren(tb);
      stationen.forEach(function (s) {
        var a = titel[s.id], tr = el('tr');
        var th = el('th'); th.scope = 'row';
        var link = el('a', null, a.titel);
        link.href = KA.url(t.labor) + '#' + encodeURIComponent(s.id);
        th.appendChild(link);
        tr.appendChild(th);
        tr.appendChild(el('td', null, a.teil === 'B' ? 'Training' : a.teil === 'A' ? 'Labor' : ''));
        var g = el('td'); g.appendChild(balken(s.geloest, N)); tr.appendChild(g);
        tr.appendChild(el('td', 'dz-zahl', String(s.begonnen)));
        tb.appendChild(tr);
      });
      tb.closest('table').hidden = !stationen.length;

      /* 3. Lerneinheit */
      var q = $('[data-dz-quiz]');   /* das Ergebnis steht oben bei den Kennzahlen; hier nur, wenn es fehlt */
      q.textContent = l.quiz ? '' : 'Zum Selbstcheck liegt noch kein Ergebnis vor.';
      q.hidden = !!l.quiz;
      var abschn = {};
      (t.abschnitte || []).forEach(function (a) { abschn[a.id] = a; });
      var ta = $('[data-dz-abschnitte]');
      leeren(ta);
      l.abschnitte.forEach(function (a) {
        if (!abschn[a.id]) return;
        var tr = el('tr');
        var th = el('th', null, abschn[a.id].titel); th.scope = 'row';
        tr.appendChild(th);
        var td = el('td'); td.appendChild(balken(a.n, N)); tr.appendChild(td);
        ta.appendChild(tr);
      });
    }
    function zeichneGruppe() {
      $('[data-dz-mindest]').textContent = String(bild.mindest);
      var wenig = $('[data-dz-wenig]');
      $('.dz-kopf .dz-wahl').hidden = !bild.genug;
      if (!bild.genug) {
        wenig.textContent = 'Bisher ' + (bild.konten === 1 ? 'lernt 1 Konto' : 'lernen ' + bild.konten + ' Konten') + ' mit Anmeldung. Zahlen je Lektion gibt es ab '
          + bild.mindest + ' Konten, damit niemand einzeln erkennbar ist.';
      }
      wenig.hidden = bild.genug;
      zeichneLektion();
      $('[data-dz-stand]').textContent = plural(bild.konten, 'Konto', 'Konten') + ' mit Lernstand · Stand ' + uhrzeit(bild.stand);
    }

    /* ── Reiter und Laden ────────────────────────────────────── */
    var ZEICHNER = { jetzt: zeichneJetzt, matrix: zeichneMatrix, aufgaben: zeichneAufgaben, hausaufgaben: zeichneHausaufgaben, person: fuellePersonen };

    function zeigeStand(d) { $('[data-dz-stand]').textContent = 'Stand ' + uhrzeit(d.stand); }

    /* Daten der aktiven Ansicht holen und zeichnen; neu = auch Zwischengespeichertes ersetzen */
    function ladeAnsicht(neu) {
      var name = aktiv, nr = gewaehlt, nummer = ++lauf;
      var gilt = function () { return nummer === lauf; };
      var fehler = function (e) { if (gilt()) meldung(fehlerText(e)); };

      if (name === 'gruppe') {
        if (bild && !neu) { zeichneGruppe(); return Promise.resolve(); }
        return KA.api('dozent/uebersicht').then(function (b) {
          if (!gilt()) return;
          bild = b; meldung(''); zeichneGruppe();
        }, fehler);
      }
      if (name === 'startcheck') return ladeCheck();
      if (name === 'einstellungen') return ladeEinstellung();

      var zeige = function (d) {
        ZEICHNER[name](d);
        zeigeStand(d);
      };
      if (daten[nr]) zeige(daten[nr]);
      else {
        /* nie den Stand eines anderen Termins stehen lassen */
        var ort = $('[data-dz-inhalt-' + name + ']');
        if (ort && name !== 'person') { leeren(ort); delete zuletzt[name]; leer(ort, 'Einen Moment …'); }
        $('[data-dz-stand]').textContent = '';
      }
      var holen = daten[nr] && !neu ? Promise.resolve() : KA.api('dozent/kurs?termin=' + encodeURIComponent(nr)).then(function (d) {
        daten[nr] = d;
        if (!gilt()) return;
        meldung('');
        zeige(d);
      }, fehler);
      if (name !== 'person') return holen;
      return holen.then(function () { if (gilt() && (neu || !person.daten)) return ladePerson(); if (gilt()) zeichnePerson(); });
    }

    function ausAdresse() {
      var h = (location.hash || '').replace('#', '').toLowerCase();
      /* #v07: Gruppenbild dieser Lektion (ältere Verweise) */
      if (/^v\d\d$/.test(h) && lektion(h.toUpperCase())) { gewaehlt = h.toUpperCase(); return 'gruppe'; }
      return REITER.indexOf(h) >= 0 ? h : 'jetzt';
    }
    function wechsle() {
      aktiv = ausAdresse();
      Array.prototype.forEach.call(seite.querySelectorAll('[data-dz-reiter]'), function (a) {
        if (a.getAttribute('data-dz-reiter') === aktiv) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      Array.prototype.forEach.call(seite.querySelectorAll('[data-dz-ansicht]'), function (s) { s.hidden = s.getAttribute('data-dz-ansicht') !== aktiv; });
      $('.dz-kopf .dz-wahl').hidden = MIT_TERMIN.indexOf(aktiv) < 0;
      $('[data-dz-namen-ort]').hidden = MIT_NAMEN.indexOf(aktiv) < 0;
      $('[data-dz-lektion]').value = gewaehlt;
      $('[data-dz-stand]').textContent = '';
      meldung('');
      return ladeAnsicht(aktiv !== 'gruppe');
    }

    function laden() {
      block('laedt');
      KA.konto.status().then(function (s) {
        if (!s || !s.angemeldet) { block('gast'); return null; }
        if (!s.dozent) { zeigeFremd(s); return null; }
        return Promise.all([KA.kurs(), KA.api('kurs/aktuell').catch(function () { return null; })]).then(function (r) {
          kursGeplant = r[0];
          merkeEinstellung(r[1]);
          gewaehlt = vorauswahl();
          fuelle($('[data-dz-lektion]'), gewaehlt);
          bereit = true;
          /* erst zeigen, wenn die erste Ansicht gefüllt ist */
          return wechsle().then(function () { block('bild'); });
        });
      }).catch(zeigeFehler);
    }

    seite.addEventListener('click', function (e) {
      var p = e.target.closest ? e.target.closest('[data-dz-zu-person]') : null;
      if (p) {
        person.id = p.getAttribute('data-dz-zu-person');
        person.daten = null;
        zuletzt.wahl = null;
        location.hash = 'person';
        return;
      }
      var k = e.target.closest ? e.target.closest('[data-dz-aktion]') : null;
      if (!k) return;
      var aktion = k.getAttribute('data-dz-aktion');
      if (aktion === 'anmelden') KA.konto.anmelden();
      else if (aktion === 'start') laden();
      else if (aktion === 'neu') {
        /* andere Termine neu holen; der sichtbare bleibt stehen, bis die Antwort da ist */
        var alt = daten[gewaehlt];
        daten = {};
        if (alt) daten[gewaehlt] = alt;
        meldung('');
        if (aktiv === 'gruppe') { leeren($('[data-dz-aufgaben]')); bild = null; }
        ladeAnsicht(true);
      } else if (aktion === 'kopieren') {
        var text = $('[data-dz-kennung]').textContent, ziel = $('[data-dz-kopiert]');
        var fertig = function (ok) { ziel.textContent = ok ? 'Kopiert.' : 'Kopieren ging nicht. Markiere die Kennung und kopiere sie von Hand.'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { fertig(true); }, function () { fertig(false); });
        else fertig(false);
      } else if (aktion === 'csv') exportiere();
      else if (aktion === 'frage-neu') {
        if (check.fragen.length >= R.FRAGEN_MAX) return;
        check.fragen.push({ id: neueKennung(), text: '', code: '', antwort: '' });
        zeichneFragen();
        var feld = $('#dz-frage-' + (check.fragen.length - 1) + '-text');
        if (feld) feld.focus();
      } else if (aktion === 'vorschlaege') {
        var v = ((check.doc && check.doc.vorschlaege) || {})[check.termin];
        if (!v || !v.length) { checkStatus('Für ' + KA.termin.lang(check.termin) + ' gibt es keine Vorschläge.'); return; }
        merke();
        check.fragen = [];
        v.slice(0, R.FRAGEN_MAX).forEach(function (f) {
          check.fragen.push({ id: f.id || neueKennung(), text: f.text || '', code: f.code || '', antwort: f.antwort || '' });
        });
        zeichneFragen();
        checkStatus('Vorschläge eingesetzt. Erst „Speichern“ übernimmt sie.');
      } else if (aktion === 'rueckgaengig') {
        if (check.vorher) check.fragen = check.vorher;
        check.vorher = null;
        k.hidden = true;
        zeichneFragen();
        checkStatus('Zurückgenommen.');
      } else if (aktion === 'oeffnen') speichere(true, 'Gespeichert und offen.');
      else if (aktion === 'speichern') speichere(!!(check.doc && check.doc.offen), 'Gespeichert.');
      else if (aktion === 'schliessen') speichere(false, 'Geschlossen.');
    });
    $('[data-dz-lektion]').addEventListener('change', function (e) {
      gewaehlt = e.target.value;
      if (aktiv === 'gruppe') {
        try { history.replaceState(null, '', '#' + gewaehlt.toLowerCase()); } catch (err) {}
      }
      ladeAnsicht(aktiv === 'jetzt');
    });
    $('[data-dz-namen]').addEventListener('change', function (e) {
      namen = e.target.checked;
      if (aktiv === 'startcheck') { zeichneErgebnis(); return; }
      var d = daten[gewaehlt];
      if (d && ZEICHNER[aktiv]) ZEICHNER[aktiv](d);
      if (aktiv === 'person') zeichnePerson();
    });
    $('[data-dz-person-wahl]').addEventListener('change', function (e) {
      person.id = e.target.value || null;
      person.daten = null;
      ladePerson();
    });
    window.addEventListener('hashchange', function () { if (bereit) wechsle(); });

    /* Hörsaal: „Jetzt“ und die Startcheck-Abgaben holen sich bei sichtbarem Tab selbst neu */
    function takt() {
      if (!bereit || document.visibilityState !== 'visible') return;
      if (aktiv === 'jetzt') ladeAnsicht(true);
      else if (aktiv === 'startcheck') ladeErgebnis().catch(function (e) { meldung(fehlerText(e)); });
    }
    setInterval(takt, TAKT);
    document.addEventListener('visibilitychange', takt);

    laden();
  }

  /* Die deferred Skripte (dozent-auswertung.js, stand.js) sind erst bei DOMContentLoaded alle da */
  if (document.readyState === 'complete') starte();
  else document.addEventListener('DOMContentLoaded', starte);
})();
