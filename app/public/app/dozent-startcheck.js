/* =============================================================
   app/dozent-startcheck.js – Startcheck bearbeiten, öffnen, schließen und die Abgaben ansehen
   (docs/app/FORTSCHRITT.md, Abschnitt 5). Liegt im Bereich „Vorbereiten“, eingeklappt: Fragen und richtige
   Antworten sollen nicht versehentlich am Beamer stehen.
   ============================================================= */
(function () {
  'use strict';
  var D = window.KursDozent, KA = window.KursApp, R = window.KursDozentRechnen;
  if (!D) return;

  var check = { doc: null, fragen: [], termin: null, vorher: null, ergebnis: null, laedt: false };
  var gezeigtesErgebnis = null;
  var ort = function (s) { return D.$(s); };

  function status(text) { ort('[data-dz-check-status]').textContent = text || ''; }
  function neueKennung() {
    var i = 1, ids = check.fragen.map(function (f) { return f.id; });
    while (ids.indexOf('f' + i) >= 0) i++;
    return 'f' + i;
  }
  function kopie(fragen) {
    return (fragen || []).map(function (f) { return { id: f.id, text: f.text || '', code: f.code || '', antwort: f.antwort || '' }; });
  }
  function lage() {
    var d = check.doc || {};
    var text = d.offen
      ? 'Offen für ' + KA.termin.lang(d.termin) + (d.seit ? ', seit ' + R.uhr(d.seit) + ' Uhr' : '')
      : 'Geschlossen';
    var n = ort('[data-dz-check-lage]');
    if (n.textContent !== text) n.textContent = text;
    n.classList.toggle('is-offen', !!d.offen);
    ort('[data-dz-sc="schliessen"]').hidden = !d.offen;
    ort('[data-dz-sc="oeffnen"]').textContent = d.offen ? 'Speichern (bleibt offen)' : 'Speichern und öffnen';
    ort('[data-dz-sc="speichern"]').hidden = !!d.offen;
  }
  function zeichneFragen() {
    var liste = ort('[data-dz-check-fragen]');
    D.leeren(liste);
    check.fragen.forEach(function (f, i) {
      var fs = D.el('fieldset', 'dz-frage');
      fs.appendChild(D.el('legend', null, 'Frage ' + (i + 1)));
      [['text', 'Fragetext', 'textarea', 2, R.TEXT_MAX], ['code', 'Code (freiwillig)', 'textarea', 4, R.CODE_MAX], ['antwort', 'Richtige Antwort', 'input', 0, R.ANTWORT_MAX]].forEach(function (feld) {
        var id = 'dz-frage-' + i + '-' + feld[0];
        var l = D.el('label', null, feld[1]); l.htmlFor = id;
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
      fs.appendChild(D.knopf('Frage ' + (i + 1) + ' entfernen', 'k-btn k-btn--ghost k-btn--small k-btn--gefahr', function () {
        merke();
        check.fragen.splice(i, 1);
        zeichneFragen();
        status('Frage entfernt. Erst „Speichern“ übernimmt das.');
      }));
      liste.appendChild(fs);
    });
    ort('[data-dz-sc="frage-neu"]').disabled = check.fragen.length >= R.FRAGEN_MAX;
  }
  function merke() {
    check.vorher = kopie(check.fragen);
    ort('[data-dz-rueckgaengig]').hidden = false;
  }
  function terminWahl() {
    var sel = ort('[data-dz-check-termin]');
    if (!sel.options.length) D.kurs.lektionen.forEach(function (l) {
      var o = D.el('option', null, D.terminName(l.nr)); o.value = l.nr; sel.appendChild(o);
    });
    sel.value = check.termin;
  }
  function uebernimm(doc) {
    var vorschlaege = doc.vorschlaege || (check.doc && check.doc.vorschlaege) || {};
    check.doc = doc;
    check.doc.vorschlaege = vorschlaege;
    check.fragen = kopie(doc.fragen);
    if (doc.offen && doc.termin && D.lektion(doc.termin)) check.termin = doc.termin;
    check.vorher = null;
    ort('[data-dz-rueckgaengig]').hidden = true;
    terminWahl();
    zeichneFragen();
    lage();
  }
  function speichere(offen, fertig) {
    var fragen = check.fragen, termin = check.termin;
    var fehler = R.pruefeFragen(fragen);
    if (fehler && offen === false && check.doc && check.doc.offen) {
      /* Schließen geht immer: dann mit dem zuletzt gespeicherten Stand */
      fragen = kopie(check.doc.fragen); termin = check.doc.termin; fehler = null;
    }
    if (fehler) { status(fehler); ort('[data-dz-check]').open = true; return; }
    var senden = function () { sende(offen, termin, fragen, fertig); };
    if (!R.neuerDurchgang(check.doc, offen, termin, fragen)) { senden(); return; }
    /* frisch nachsehen, ob schon jemand abgegeben hat */
    ladeErgebnis().then(function () {
      var n = ((check.ergebnis && check.ergebnis.abgaben) || []).length;
      if (!n) { senden(); return; }
      bestaetige('Es beginnt ein neuer Durchgang. Die Ergebnisliste beginnt dann leer, ' + (n === 1 ? 'die bisherige Abgabe wird' : 'die bisherigen ' + n + ' Abgaben werden') + ' dort nicht mehr gezeigt.')
        .then(function (ja) { if (ja) senden(); else status('Nicht gespeichert.'); });
    }, function (e) { status(D.fehlerText(e) + ' Nicht gespeichert.'); });
  }
  function bestaetige(text) {
    var AB = window.KursAbgleich;
    if (!AB || !AB.frage) return Promise.resolve(window.confirm(text));
    return AB.frage({ titel: 'Neuen Durchgang beginnen?', absaetze: [text], fokus: 1,
      knoepfe: [{ text: 'Speichern', wert: 'ja', art: 'primaer' }, { text: 'Abbrechen', wert: null, art: 'leise' }] })
      .then(function (w) { return w === 'ja'; });
  }
  function sende(offen, termin, fragen, fertig) {
    status('Wird gespeichert …');
    KA.api('dozent/startcheck', { method: 'PUT', body: { offen: offen, termin: termin, fragen: fragen } }).then(function (doc) {
      uebernimm(doc);
      status(fertig);
      ladeErgebnis();
    }, function (e) {
      status((e && e.offline) ? 'Keine Verbindung. Nichts gespeichert.' : 'Nicht gespeichert. ' + ((e && e.daten && e.daten.meldung) || ''));
    });
  }
  function ladeErgebnis() {
    return KA.api('dozent/startcheck/ergebnis').then(function (d) { check.ergebnis = d; zeichneErgebnis(); });
  }
  function antwortPunkt(antwort, richtig) {
    var li = D.el('li', 'dz-antwort dz-antwort--' + (richtig ? 'richtig' : 'falsch'));
    li.appendChild(KA.icon(richtig ? 'check' : 'x'));
    li.appendChild(D.el('span', null, (richtig ? 'richtig: ' : 'falsch: ') + (antwort || 'keine Antwort')));
    return li;
  }
  function zeichneErgebnis() {
    var d = check.ergebnis, liste = ort('[data-dz-check-ergebnis]');
    var s = JSON.stringify([D.namen, d]);
    if (gezeigtesErgebnis === s) return;
    gezeigtesErgebnis = s;
    D.leeren(liste);
    var abgaben = (d && d.abgaben) || [], fragen = (d && d.fragen) || [];
    if (!abgaben.length) { D.leer(liste, 'Noch keine Abgabe.'); return; }
    liste.appendChild(D.el('p', null, D.plural(abgaben.length, 'Abgabe', 'Abgaben') + '.'));
    var summe = D.tabelle(['Frage', 'Richtige Antwort', 'Richtig']);
    fragen.forEach(function (f, i) {
      var n = abgaben.filter(function (a) { return a.richtig && a.richtig[f.id]; }).length;
      D.zeile(summe.tbody, [(i + 1) + '. ' + f.text, f.antwort, n + ' von ' + abgaben.length]);
    });
    liste.appendChild(summe.wrap);
    var tab = D.tabelle(['Konto'].concat(fragen.map(function (f, i) { return 'Frage ' + (i + 1); }), ['Abgegeben']));
    abgaben.forEach(function (a) {
      var wer = R.anzeigeName({ nr: a.nr, name: a.name, kuerzel: a.kuerzel }, D.namen);
      D.zeile(tab.tbody, [wer].concat(fragen.map(function (f) {
        var antworten = D.el('ul', 'dz-antworten');
        antworten.appendChild(antwortPunkt((a.antworten || {})[f.id], (a.richtig || {})[f.id]));
        return antworten;
      }), [R.uhr(a.am) + ' Uhr']));
    });
    liste.appendChild(tab.wrap);
  }

  ort('[data-dz-check-form]').addEventListener('submit', function (e) { e.preventDefault(); });
  ort('[data-dz-check-termin]').addEventListener('change', function (e) { check.termin = e.target.value; status(''); });
  ort('[data-dz-check]').addEventListener('toggle', function (e) { if (e.target.open) ladeErgebnis().catch(function (x) { D.meldung(D.fehlerText(x)); }); });
  ort('[data-dz-startcheck]').addEventListener('click', function (e) {
    var k = e.target.closest ? e.target.closest('[data-dz-sc]') : null;
    if (!k) return;
    var aktion = k.getAttribute('data-dz-sc');
    if (aktion === 'frage-neu') {
      if (check.fragen.length >= R.FRAGEN_MAX) return;
      check.fragen.push({ id: neueKennung(), text: '', code: '', antwort: '' });
      zeichneFragen();
      var feld = D.$('#dz-frage-' + (check.fragen.length - 1) + '-text');
      if (feld) feld.focus();
    } else if (aktion === 'vorschlaege') {
      var v = ((check.doc && check.doc.vorschlaege) || {})[check.termin];
      if (!v || !v.length) { status('Für ' + KA.termin.lang(check.termin) + ' gibt es keine Vorschläge.'); return; }
      merke();
      check.fragen = [];
      v.slice(0, R.FRAGEN_MAX).forEach(function (f) {
        check.fragen.push({ id: f.id || neueKennung(), text: f.text || '', code: f.code || '', antwort: f.antwort || '' });
      });
      zeichneFragen();
      status('Vorschläge eingesetzt. Erst „Speichern“ übernimmt sie.');
    } else if (aktion === 'rueckgaengig') {
      if (check.vorher) check.fragen = check.vorher;
      check.vorher = null;
      k.hidden = true;
      zeichneFragen();
      status('Zurückgenommen.');
    } else if (aktion === 'oeffnen') speichere(true, 'Gespeichert und offen.');
    else if (aktion === 'speichern') speichere(!!(check.doc && check.doc.offen), 'Gespeichert.');
    else if (aktion === 'schliessen') speichere(false, 'Geschlossen.');
  });

  D.startcheck = {
    /* Vorbelegt ist der offene Durchgang, sonst der gezeigte (nächste) Termin. Ein Entwurf wird nie überschrieben. */
    zeige: function (nr) {
      var offen = check.doc && check.doc.offen;
      if (!offen) check.termin = nr;
      if (check.doc) { terminWahl(); lage(); zeichneErgebnis(); return; }
      if (check.laedt) return;
      check.laedt = true;
      KA.api('dozent/startcheck').then(function (doc) {
        check.laedt = false;
        uebernimm(doc || {});
      }, function (e) { check.laedt = false; D.meldung(D.fehlerText(e)); });
    },
    takt: function () {
      if (ort('[data-dz-check]').open) ladeErgebnis().catch(function (e) { D.meldung(D.fehlerText(e)); });
    }
  };
})();
