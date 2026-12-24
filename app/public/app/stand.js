/* =============================================================
   app/stand.js – gemeinsame Stand-Berechnung für Heute und Lernpfad (Rolle Navigation)
   window.KursStand
     .von(termin)            -> { abschnitte, aufgaben, verstehen (Seite Theorie), labor (Seite Programmieren), status, begonnen }
     .alle(termine)          -> Liste der Stände in Kursreihenfolge
     .aktuell(termine, st, heuteDatum) -> { index, wartet } | null (null = alles fertig)
                              Hat die Dozentin oder der Dozent einen Termin angehakt (/api/kurs/aktuell), gilt dieser.
     .ladeWahl()             -> Promise; holt den angehakten Termin und die verschobenen Daten (kurz im Netz,
                                sonst die zuletzt bekannten)
     .wahl()                 -> 'V03' | null (die Wahl der Dozentin oder des Dozenten, falls bekannt)
     .setzeWahl(nr)          -> merkt die Wahl (nach dem Anhaken auf der Dozentenseite)
     .offeneAufgaben(termin) -> offene, prüfbare Aufgaben beider Seiten
     .freigabeText(iso)      -> 'ab 03.12.' | ''
     .freigegeben(iso, heute)-> true, wenn kein Datum oder Datum erreicht
   Zählregel: KursApp.fortschritt.termin (kern.js), damit Lektionswähler, Heute und Lernpfad gleich zählen.
   Liest nur über KursSpeicher.sofort (lokal zuerst, wie der Bestand). Texte immer per textContent setzen.
   ============================================================= */
(function () {
  'use strict';
  /* Die Zählregel selbst steht an einer Stelle: KursApp.fortschritt (app/kern.js). */
  var F = window.KursApp.fortschritt;
  function von(t) { return F.termin(t); }
  function offeneAufgaben(t) { return F.offeneAufgaben(t); }

  function alle(termine) { return (termine || []).map(von); }

  function heuteIso(d) {
    d = d || new Date();
    function z(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  }
  function freigegeben(iso, heute) { return !iso || String(iso) <= (heute || heuteIso()); }
  function freigabeText(iso) {
    var m = /^\d{4}-(\d\d)-(\d\d)$/.exec(iso || '');
    return m ? 'ab ' + m[2] + '.' + m[1] + '.' : '';
  }

  /* Die Wahl der Dozentin oder des Dozenten: „diese Vorlesung ist jetzt dran“. Sie ersetzt die Schätzung nach Lernstand.
     Ohne Netz gilt die zuletzt bekannte Wahl; ohne jede Wahl bleibt es bei der Schätzung. */
  var WAHL_SCHLUESSEL = 'inf-mb-app:aktuelle-vorlesung';   /* nur dieses Gerät, nicht im Abgleich */
  var dozentWahl = null;
  try { var gemerkt = localStorage.getItem(WAHL_SCHLUESSEL); if (/^V\d{2}$/.test(gemerkt || '')) dozentWahl = gemerkt; } catch (e) { /* egal */ }
  function setzeWahl(nr) {
    dozentWahl = /^V\d{2}$/.test(nr || '') ? nr : null;
    try { if (dozentWahl) localStorage.setItem(WAHL_SCHLUESSEL, dozentWahl); else localStorage.removeItem(WAHL_SCHLUESSEL); } catch (e) { /* egal */ }
  }
  function wahl() { return dozentWahl; }
  var wahlAnfrage = null;
  function ladeWahl() {
    if (wahlAnfrage) return wahlAnfrage;
    var stop = Promise.race([
      window.KursApp.api('kurs/aktuell'),
      new Promise(function (_, nein) { setTimeout(function () { nein(new Error('zu langsam')); }, 3000); })
    ]);
    wahlAnfrage = stop.then(function (d) {
      setzeWahl(d && d.aktuell);
      window.KursApp.termine.merke(d && d.termine);   /* verschobene Termine kommen mit derselben Antwort */
    }, function () { /* zuletzt bekannte Wahl bleibt */ });
    return wahlAnfrage;
  }

  /* Aktuelle Lektion: dort, wo du zuletzt gearbeitet hast (höchste Lektion mit Abschnitten, Aufgaben oder Versuchen).
     Ist sie fertig, die nächste (wartet: true, solange deren Freigabedatum noch nicht erreicht ist).
     Noch nichts getan: die erste Lektion. Alles fertig: null.
     Offene Aufgaben für zu Hause nennt „Heute“ (heute.js). */
  function aktuell(termine, st, heute) {
    if (dozentWahl) {
      for (var w = 0; w < termine.length; w++) {
        if (termine[w].nr === dozentWahl) return { index: w, wartet: !freigegeben(termine[w].freigabe, heute), vomDozent: true };
      }
    }
    var hoechste = -1;
    st.forEach(function (s, i) { if (s.gearbeitet) hoechste = i; });
    if (hoechste < 0) return { index: 0, wartet: !freigegeben(termine[0].freigabe, heute) };
    if (st[hoechste].status !== 'fertig') return { index: hoechste, wartet: false };
    var n = hoechste + 1;
    if (n >= termine.length) return null;
    return { index: n, wartet: !freigegeben(termine[n].freigabe, heute) };
  }

  window.KursStand = {
    von: von, alle: alle, aktuell: aktuell, offeneAufgaben: offeneAufgaben,
    ladeWahl: ladeWahl, wahl: wahl, setzeWahl: setzeWahl,
    freigabeText: freigabeText, freigegeben: freigegeben, heuteIso: heuteIso
  };
})();
