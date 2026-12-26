/* =============================================================
   Wettbewerb (werkzeuge/wettbewerb.html): Programm abgeben, Fassungen vergleichen, Ansicht für den Dozenten.
   Gerechnet wird mit lichtspur-motor.js, gespeichert über /api/wettbewerb und /api/dozent/wettbewerb.
   Geschrieben wird das Programm auf der Lichtspur-Seite; hier wird es nur gezeigt oder auf Wunsch zurückgeholt.
   Texte nur per textContent.
   ============================================================= */
(function () {
  'use strict';
  var L = window.KursLichtspur, App = window.KursApp, KS = window.KursSpeicher;
  var wurzel = document.querySelector('.w');
  if (!wurzel || !L) return;

  function $(id) { return document.getElementById('w-' + id); }
  function el(art, klasse, text) { var n = document.createElement(art); if (klasse) n.className = klasse; if (text != null) n.textContent = text; return n; }
  function leeren(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function zeit(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('de-DE') + ', ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr'; }
  function norm(code) { return String(code).replace(/\r\n?/g, '\n').replace(/\s+$/, '') + '\n'; }
  function melde(id, text, schlecht) { var z = $(id); z.textContent = text || ''; z.classList.toggle('is-fehler', !!schlecht); }
  /* Wird der gedrückte Knopf gesperrt oder unsichtbar, fällt der Fokus ins Leere: dann zum ersten, der noch geht */
  function fokus() {
    /* Ein eben gesperrter Knopf gilt bis zum nächsten Zeichnen noch als aktiv */
    function geht(n) { return !n.disabled && n.offsetParent && getComputedStyle(n).visibility !== 'hidden'; }
    var jetzt = document.activeElement;
    if (jetzt && jetzt !== document.body && geht(jetzt)) return;
    for (var i = 0; i < arguments.length; i++) { var n = $(arguments[i]); if (geht(n)) { n.focus({ preventScroll: true }); return; } }
  }
  /* „# Gruppe:“ gibt es nur beim Einwurf in die Turnierliste, hier führt der Rat in die Irre */
  function programmFehler(f) { return L.fehlerText(f).replace(/ Sind das zwei Programme, .*$/, ' Lösche eine davon.'); }

  var GESPERRT = 'Dein Fantasiename wurde gesperrt. Wähl über „Namen ändern“ einen neuen.';
  var FEHLER = {
    freischaltung: 'Der Kurscode fehlt oder passt nicht.',
    geschlossen: 'Die Abgabe ist inzwischen geschlossen.',
    'zustimmung-fehlt': 'Setz zuerst den Haken beim Einverständnis.',
    'name-ungueltig': 'Dieser Name passt nicht. Erlaubt sind 2 bis 24 Zeichen: Buchstaben (auch ä, ö, ü und ß), Ziffern, Leerzeichen sowie - _ und .',
    'name-reserviert': 'Dieser Name ist reserviert. Wähl einen anderen.',
    'name-vergeben': 'Den Namen hat schon jemand. Wähl einen anderen.',
    'name-gesperrt': 'Dieser Name ist gesperrt. Wähl einen anderen.',
    unveraendert: 'Genau dieses Programm ist schon abgegeben. Ändere erst etwas.',
    zurueckgezogen: 'Deine Teilnahme wurde gerade beendet. Gib neu ab, wenn du wieder mitmachen willst.',
    'nicht-gefunden': 'Das gibt es nicht mehr. Die Seite zeigt jetzt den neuen Stand.',
    tageslimit: 'Für heute sind alle Abgaben verbraucht. Morgen geht es weiter.'
  };
  function fehlerText(e) {
    var d = e && e.daten, art = d && d.fehler;
    if (e && e.offline) return 'Keine Verbindung zum Server. Versuch es gleich noch einmal.';
    if (art === 'code-zu-gross' || (e && e.status === 413)) return 'Dein Programm ist zu lang für den Wettbewerb (höchstens 8 KB).';
    if (FEHLER[art]) return FEHLER[art];
    if (e && e.status === 401) return 'Deine Sitzung ist abgelaufen. Lade die Seite neu und melde dich an.';
    if (e && e.status === 429) return (d && d.meldung) || 'Zu viele Anfragen in kurzer Zeit. Warte einen Moment.';
    return (d && d.meldung) || 'Das hat nicht geklappt. Versuch es gleich noch einmal.';
  }

  /* ── Das eigene Programm: derselbe Stand wie auf der Lichtspur-Seite ── */
  var ablage = KS && KS.stand ? KS.stand('demo', 'code:lichtspur') : null;
  function jetztCode() { var w = ablage && ablage.lesen(); return norm(w && typeof w.code === 'string' ? w.code : L.STARTPROGRAMM); }
  function setzeCode(code) {
    if (!ablage) return;
    ablage.aendern(function () { return code === norm(L.STARTPROGRAMM) ? null : { code: code }; });
    ablage.sichern();
    neuesProgramm();
  }

  /* ── Zustand ── */
  var stand = null;                 /* Antwort von GET /api/wettbewerb; null für Gäste */
  var wahl = null;                  /* Nummer der Fassung, die verglichen wird; null = Startprogramm */
  var ergebnisDa = false, erstOffen = false, zustandsText = '';
  function fassung(nr) { return stand && stand.fassungen.filter(function (f) { return f.nr === nr; })[0] || null; }
  function wahlCode() { var f = fassung(wahl); return norm(f ? f.code : L.STARTPROGRAMM); }
  function wahlName() { return fassung(wahl) ? 'Fassung ' + wahl : 'Startprogramm'; }
  function dabei() { return !!(stand && stand.zustimmung); }

  function teil(name) {
    $('laedt').hidden = name !== 'laedt';
    $('fehler').hidden = name !== 'fehler';
    $('ich').hidden = name !== 'ich';
    $('kurs').hidden = name !== 'kurs';
  }
  function zustand(offen) { $('zustand').textContent = offen === null ? '' : offen ? 'Abgabe offen.' : 'Abgabe geschlossen.'; }

  /* ── Zeichnen ── */
  function zeichneProgramm() {
    var code = jetztCode(), pre = $('code'), z = $('seit');
    if (pre.textContent !== code) pre.textContent = code;
    if (!stand) { z.textContent = code === norm(L.STARTPROGRAMM) ? 'Noch das Startprogramm.' : ''; return; }
    var f = stand.fassungen;
    if (!f.length) { z.textContent = 'Noch nicht abgegeben.'; return; }
    var gleich = f.filter(function (x) { return norm(x.code) === code; }).sort(function (a) { return a.nr === stand.gewaehlt ? -1 : 1; })[0];
    z.textContent = gleich ? 'Wie Fassung ' + gleich.nr + '.' : 'Seit Fassung ' + f[0].nr + ' geändert.';
  }

  function zeichneAbgabe() {
    $('gast').hidden = !!stand;
    $('abgabe').hidden = !stand;
    if (!stand) return;
    var zu = !stand.offen, neu = !dabei(), gesperrt = stand.nameGesperrt, leer = stand.restHeute === 0;
    /* Die Felder der ersten Abgabe behalten ihren Platz, solange die Seite offen ist */
    if (neu) {
      if (!erstOffen) { erstOffen = true; $('kursfeld').hidden = stand.freigeschaltet; }
      $('erststapel').hidden = false; $('erst').classList.remove('w-weg'); $('danke').classList.add('w-weg');
    } else if (erstOffen) { $('erst').classList.add('w-weg'); $('danke').classList.remove('w-weg'); }
    ['satz', 'name', 'kurscode', 'ok'].forEach(function (id) { $(id).disabled = zu; });
    $('abgeben').disabled = zu || leer || laeuft;
    $('als').textContent = stand.name && !gesperrt ? 'Du trittst als „' + stand.name + '“ an.' : '';
    $('verwalten').classList.toggle('w-weg', neu);
    $('umbenennen').disabled = zu && !gesperrt;
    /* Was hier aus dem Zustand kommt, verschwindet mit ihm wieder. Alles andere bleibt stehen. */
    var text = gesperrt ? GESPERRT : zu ? 'Die Abgabe ist geschlossen.' + (stand.gewaehlt ? ' Es tritt Fassung ' + stand.gewaehlt + ' an.' : '') : leer ? FEHLER.tageslimit : '';
    if (text || (zustandsText && $('meldung').textContent === zustandsText)) melde('meldung', text, gesperrt);
    zustandsText = text;
  }

  function zeichneErgebnis() {
    var e = stand && stand.ergebnis;
    $('ergebnis').hidden = !ergebnisDa || !e;
    if (!e) return;
    $('platz').textContent = e.fehler ? 'Nicht angetreten' : e.raus ? 'Ausgeschieden' : 'Platz ' + e.platz + ' von ' + e.von;
    $('anteil').textContent = e.fehler ? 'Fassung ' + e.fassung + ' konnte im Turnier nicht antreten.' : e.raus ? 'Fassung ' + e.fassung + ' hat im Turnier zu lange gerechnet. Prüf, ob eine Zahl in einer Schleife immer größer wird.' : 'Fassung ' + e.fassung + ' hat ' + Math.round(e.prozent) + ' % der Fahrten gewonnen.';
    $('erg-zusatz').textContent = (e.fehler || e.raus ? '' : e.fahrten + ' Fahrten je Paar, jeder gegen jeden. ') + 'Stand: ' + zeit(e.am) + '. Diese Zeilen siehst nur du.';
  }

  function zeichneFassungen() {
    $('fassungen').hidden = !stand;
    if (!stand) return;
    var ul = $('fassliste'), oben = ul.scrollTop;
    var fokus = document.activeElement && ul.contains(document.activeElement) && document.activeElement.getAttribute('data-nr');
    leeren(ul);
    if (!stand.fassungen.length) { var frei = el('li'); frei.appendChild(el('span', 'w-klein', 'Noch keine Fassung abgegeben.')); ul.appendChild(frei); }
    stand.fassungen.forEach(function (f) {
      var li = el('li', f.nr === wahl ? 'is-wahl' : ''), text = el('div');
      var kopf = el('span'); kopf.appendChild(el('b', '', 'Fassung ' + f.nr)); kopf.appendChild(document.createTextNode(f.satz ? '  ' + f.satz : ''));
      kopf.title = f.satz;
      text.appendChild(kopf);
      text.appendChild(el('span', 'w-klein', f.nr === stand.gewaehlt ? 'tritt im Turnier an' : zeit(f.am)));
      var b = el('button', 'k-btn k-btn--ghost', 'Vergleichen');
      b.type = 'button'; b.setAttribute('data-nr', f.nr); b.setAttribute('aria-label', 'Fassung ' + f.nr + ' vergleichen');
      b.addEventListener('click', function () { wahl = f.nr; zeichneFassungen(); zeichneZurueck(); vergleiche(); });
      li.appendChild(text); li.appendChild(b); ul.appendChild(li);
    });
    ul.scrollTop = oben;
    if (fokus) { var z = ul.querySelector('[data-nr="' + fokus + '"]'); if (z) z.focus({ preventScroll: true }); }
  }

  function zeichneZurueck() {
    var f = fassung(wahl);
    $('zurueckreihe').classList.toggle('w-weg', !f);
    if (!f) return;
    $('holen').disabled = norm(f.code) === jetztCode();
    $('antreten').disabled = !stand.offen || f.nr === stand.gewaehlt;
  }

  /* ── Vergleich: Werte je Programmtext, gelten für diese Seite ── */
  var werte = new Map(), lauf = 0;
  var zeilen = L.HAUS.map(function (h) {
    var tr = el('tr'), n = el('th', '', h[0]);
    n.scope = 'row'; tr.appendChild(n);
    for (var i = 0; i < 3; i++) tr.appendChild(el('td'));
    $('werte').appendChild(tr);
    return tr;
  });
  function zeichneTabelle() {
    var alt = werte.get(wahlCode()) || [], neu = werte.get(jetztCode()) || [];
    $('th-alt').textContent = fassung(wahl) ? wahlName() : 'Start';   /* „Startprogramm“ passt nicht in die Spalte */
    zeilen.forEach(function (tr, i) {
      var a = alt[i] == null ? null : Math.round(alt[i]), n = neu[i] == null ? null : Math.round(neu[i]), u = a === null || n === null ? null : n - a;
      tr.cells[1].textContent = a === null ? '' : a;
      tr.cells[2].textContent = n === null ? '' : n;
      tr.cells[3].textContent = u === null ? '' : u >= 10 ? u + ' mehr' : u <= -10 ? -u + ' weniger' : 'kaum verändert';
      tr.cells[3].className = u === null ? '' : u >= 10 ? 'w-besser' : u <= -10 ? 'w-schlechter' : '';
    });
  }
  function vergleichsruhe() {
    lauf++;
    zeichneTabelle();
    melde('vstand', fassung(wahl) ? '„Vergleichen“ stellt Fassung ' + wahl + ' neben dein jetziges Programm.' : '„Vergleichen“ stellt das Startprogramm neben dein jetziges Programm.');
  }
  function vergleiche() {
    var meins = ++lauf, alt = wahlCode(), neu = jetztCode(), altName = wahlName();
    function gilt() { return meins === lauf; }
    function rechne(code, name) {
      var da = werte.get(code);
      if (da && da.length === L.HAUS.length && da.every(function (x) { return x != null; })) return Promise.resolve(true);
      var liste = []; werte.set(code, liste);
      melde('vstand', name + ' fährt gegen die Hausprogramme …');
      return L.test(code, function (i, punkte) { liste[i] = punkte; if (gilt()) zeichneTabelle(); }, gilt).then(function (r) {
        if (!gilt()) return false;
        if (!r.fehler) return true;
        melde('vstand', r.netz ? r.fehler.text : name + ' bricht ab. ' + programmFehler(r.fehler), true);
        return false;
      });
    }
    melde('vstand', 'Python wird geladen …');
    zeichneTabelle();
    rechne(alt, altName).then(function (ok) {
      if (!gilt()) return;
      /* Auch wenn die alte Fassung abbricht, soll das jetzige Programm gerechnet werden */
      var fehlt = ok ? '' : $('vstand').textContent;
      return rechne(neu, 'Dein jetziges Programm').then(function (ok2) {
        if (!gilt() || !ok2) return;
        zeichneTabelle();
        if (fehlt) melde('vstand', fehlt, true);
        else melde('vstand', alt === neu ? 'Dein jetziges Programm ist genau ' + (fassung(wahl) ? altName : 'das Startprogramm') + '.' : 'Fertig verglichen.');
      });
    }).catch(function () { if (gilt()) melde('vstand', 'Der Vergleich hat nicht geklappt. Versuch es noch einmal.', true); });
  }
  $('vergleichen').addEventListener('click', vergleiche);

  function zeichne() {
    if (stand) zustand(stand.offen);
    zeichneProgramm(); zeichneAbgabe(); zeichneErgebnis(); zeichneFassungen(); zeichneZurueck(); zeichneTabelle();
  }
  var standNr = 0;
  function uebernimm(d) {
    var vorher = wahl;
    standNr++; stand = d;
    if (!fassung(wahl)) wahl = d.gewaehlt;
    zeichne();
    if (wahl !== vorher) vergleichsruhe();
  }
  /* Beim Zurückkommen auf die Seite: Der Dozent kann geöffnet, geschlossen oder das Ergebnis gespeichert haben.
     Hat sich inzwischen etwas getan, gilt die ältere Antwort nicht mehr. */
  function auffrischen() {
    if (!stand || laeuft || ansicht !== 'ich' || document.visibilityState !== 'visible') return;
    var meins = ++standNr;
    App.api('wettbewerb').then(function (d) {
      if (meins !== standNr || laeuft) return;
      if (window.matchMedia('(min-width: 1000px)').matches) ergebnisDa = ergebnisDa || !!d.ergebnis;   /* einspaltig verschöbe die neue Karte alles darunter */
      uebernimm(d);
    }, function () { /* der alte Stand bleibt stehen */ });
  }
  /* Nach einem Konflikt (inzwischen geschlossen, gesperrt oder in einem anderen Tab geändert) den Stand neu holen.
     Sagt der neue Stand dasselbe, gilt sein Satz: Er verschwindet auch wieder, wenn die Abgabe öffnet. */
  function nachsehen(e) {
    var text = fehlerText(e), ausStand = ['geschlossen', 'name-gesperrt', 'tageslimit'].indexOf(kurz(e)) >= 0;
    return App.api('wettbewerb').then(function (d) { uebernimm(d); return ausStand && zustandsText; }, function () {}).then(function (steht) { if (!steht) melde('meldung', text, true); fokus('abgeben', 'umbenennen', 'vergleichen'); });
  }
  var NACHSEHEN = ['geschlossen', 'name-gesperrt', 'tageslimit', 'zustimmung-fehlt', 'unveraendert', 'zurueckgezogen', 'nicht-gefunden'];
  function kurz(e) { return e && e.daten && e.daten.fehler; }

  /* ── Zurückholen und antreten lassen ── */
  $('holen').addEventListener('click', function () {
    var f = fassung(wahl);
    if (!f) return;
    var vorher = jetztCode();
    setzeCode(norm(f.code)); fokus('vergleichen');
    if (App) App.melde('Fassung ' + f.nr + ' steht wieder in deinem Programm.', { aktion: { text: 'Rückgängig', fn: function () { setzeCode(vorher); } } });
  });
  $('antreten').addEventListener('click', function () {
    var nr = wahl, b = this;
    b.disabled = true;
    App.api('wettbewerb', { method: 'PUT', body: { gewaehlt: nr } }).then(function (d) {
      uebernimm(d); melde('meldung', 'Jetzt tritt Fassung ' + nr + ' an.'); fokus('vergleichen');
    }, function (e) { b.disabled = false; return nachsehen(e); });
  });

  /* ── Abgeben ── */
  var laeuft = false;
  function fehlt(text, feld) { melde('meldung', text, true); if (feld) feld.focus(); }
  $('form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (laeuft || $('abgeben').disabled) return;
    var neu = !dabei(), name = $('name').value.trim();
    if (stand.nameGesperrt) return fehlt(GESPERRT, $('umbenennen'));
    if (neu && !name) return fehlt('Gib dir zuerst einen Fantasienamen.', $('name'));
    if (neu && !stand.freigeschaltet && !$('kurscode').value.trim()) return fehlt('Gib den Kurscode aus der Vorlesung ein.', $('kurscode'));
    if (neu && !$('ok').checked) return fehlt(FEHLER['zustimmung-fehlt'], $('ok'));
    var code = jetztCode(), satz = $('satz').value.trim();
    var anfrage = { code: code, satz: satz };
    if (neu) { anfrage.zustimmung = true; anfrage.name = name; }
    laeuft = true; $('abgeben').disabled = true; melde('meldung', 'Das Programm wird geprüft …');
    /* Dieselbe Prüfung wie im Turnier: So kommt niemand mit einem Programm, das dort abgelehnt wird */
    L.auftrag({ art: 'pruefe', code: code, streng: true }).then(function (r) {
      if (r.fehler) { fertig(); melde('meldung', r.netz ? r.fehler.text : 'So kann es nicht antreten. ' + programmFehler(r.fehler), true); fokus('abgeben'); return; }
      var frei = stand.freigeschaltet ? Promise.resolve() : App.api('ich/freischalten', { method: 'POST', body: { code: $('kurscode').value } }).then(function () { stand.freigeschaltet = true; });
      return frei.then(function () { return App.api('wettbewerb', { method: 'POST', body: anfrage }); }).then(function (d) {
        laeuft = false; $('satz').value = '';
        uebernimm(d);
        melde('meldung', 'Fassung ' + d.gewaehlt + ' ist abgegeben und tritt an.' + (d.restHeute === 1 ? ' Heute geht noch eine.' : d.restHeute === 0 ? ' Das war die letzte für heute.' : ''));
        fokus('abgeben', 'vergleichen');
      }, function (e) {
        fertig();
        var art = kurz(e), feld = null;
        /* Beim ersten Mal ist der gewünschte Name gesperrt, danach der eigene */
        if (NACHSEHEN.indexOf(art) >= 0 && !(neu && art === 'name-gesperrt')) return nachsehen(e);
        if (neu && /^name-/.test(art)) feld = $('name');
        if (art === 'freischaltung' || art === 'code-falsch') { stand.freigeschaltet = false; $('kursfeld').hidden = false; if (neu) feld = $('kurscode'); }
        melde('meldung', fehlerText(e), true);
        if (feld) feld.focus(); else fokus('abgeben', 'vergleichen');
      });
    }).catch(function () { fertig(); melde('meldung', 'Das hat nicht geklappt. Versuch es noch einmal.', true); });
    function fertig() { laeuft = false; zeichneAbgabe(); }
  });

  /* ── Name ── */
  function benenne(name) {
    melde('meldung', 'Wird gespeichert …');
    App.api('wettbewerb', { method: 'PUT', body: { name: name } }).then(function (d) {
      uebernimm(d); melde('meldung', 'Du trittst jetzt als „' + d.name + '“ an.'); fokus('umbenennen');
    }, function (e) {
      if (kurz(e) === 'geschlossen' || kurz(e) === 'nicht-gefunden') return nachsehen(e);
      melde('meldung', fehlerText(e), true); fokus('umbenennen');
    });
  }

  /* Rückfragen über den Dialog der App; ohne App-Hülle die des Browsers */
  function frage(o) {
    var AB = window.KursAbgleich;
    if (AB && AB.frage) return AB.frage(o);
    return Promise.resolve(window.confirm(o.titel + ' ' + (o.absaetze || []).join(' ')) ? 'ja' : null);
  }
  $('umbenennen').addEventListener('click', function () {
    var lab = el('label', 'w-feld'), feld = el('input');
    lab.appendChild(el('span', '', 'Neuer Fantasiename'));
    feld.type = 'text'; feld.maxLength = 24; feld.autocomplete = 'off'; feld.value = stand.nameGesperrt ? '' : stand.name;
    lab.appendChild(feld);
    feld.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); var k = feld.closest('dialog'); if (k) k.querySelector('button').click(); } });
    frage({ titel: 'Namen ändern', inhalt: lab, knoepfe: [{ text: 'Speichern', wert: 'ja', art: 'primaer' }, { text: 'Abbrechen', wert: null, art: 'leise' }] }).then(function (w) {
      var n = feld.value.trim();
      if (w === 'ja' && n && (n !== stand.name || stand.nameGesperrt)) benenne(n);
    });
  });
  $('aufhoeren').addEventListener('click', function () {
    frage({
      titel: 'Nicht mehr teilnehmen?',
      absaetze: ['Alle abgegebenen Fassungen, dein Fantasiename und dein Ergebnis werden gelöscht. Das lässt sich nicht rückgängig machen.', 'Dein Programm auf der Lichtspur-Seite bleibt.'],
      fokus: 1,
      knoepfe: [{ text: 'Aufhören und löschen', wert: 'ja', art: 'primaer' }, { text: 'Abbrechen', wert: null, art: 'leise' }]
    }).then(function (w) {
      if (w !== 'ja') return;
      melde('meldung', 'Wird gelöscht …');
      return App.api('wettbewerb', { method: 'DELETE' }).then(function (d) {
        wahl = null; erstOffen = false;
        $('name').value = ''; $('ok').checked = false;
        uebernimm(d); vergleichsruhe();
        melde('meldung', 'Gelöscht. Du nimmst nicht mehr teil.' + (d.offen ? '' : ' Die Abgabe ist geschlossen.')); fokus('abgeben', 'vergleichen');
      }, function (e) { melde('meldung', fehlerText(e), true); });
    });
  });

  /* ── Dozent ── */
  var dozentDaten = null, dozentBild = '', kursnamen = false, ansicht = 'ich';
  function zeichneDozent() {
    var d = dozentDaten;
    zustand(d.offen);
    $('zahl').textContent = d.abgaben.length;
    $('zahlwort').textContent = d.abgaben.length === 1 ? 'Programm ist abgegeben.' : 'Programme sind abgegeben.';
    $('offen').textContent = d.offen ? 'Abgabe schließen' : 'Wieder öffnen';
    $('offen').disabled = false;
    /* Der rote Knopf ist der nächste Schritt: erst schließen, dann zum Turnier */
    $('offen').classList.toggle('k-btn--ghost', !d.offen); $('zum').classList.toggle('k-btn--ghost', d.offen);
    $('letztes').textContent = d.ergebnis ? 'Letztes gespeichertes Ergebnis: ' + zeit(d.ergebnis.am) + ', ' + d.ergebnis.feld.length + (d.ergebnis.feld.length === 1 ? ' Programm.' : ' Programme.') : 'Noch kein Ergebnis gespeichert.';
    var bild = JSON.stringify([d.abgaben, kursnamen]);
    if (bild === dozentBild) return;      /* Unveränderte Liste stehen lassen: Fokus und Rollstand bleiben */
    dozentBild = bild;
    var ul = $('abgaben'), oben = ul.scrollTop;
    var fokus = document.activeElement && ul.contains(document.activeElement) && document.activeElement.getAttribute('data-id');
    leeren(ul);
    if (!d.abgaben.length) { var leer = el('li'); leer.appendChild(el('span', 'w-klein', 'Noch hat niemand abgegeben.')); ul.appendChild(leer); }
    d.abgaben.forEach(function (a) {
      var li = el('li'), text = el('div');
      text.appendChild(el('span', '', a.name));
      /* Kursnamen und gesperrte Namen erst auf Wunsch: Der Beamer kann laufen */
      var mehr = 'Fassung ' + a.fassung + (a.nameGesperrt ? ', Name gesperrt' : '');
      if (kursnamen) mehr += ', ' + (a.kursname || 'ohne Kursnamen') + (a.gesperrterName ? ', war „' + a.gesperrterName + '“' : '');
      text.appendChild(el('span', 'w-klein', mehr));
      var b = el('button', 'k-btn k-btn--ghost', a.nameGesperrt ? 'Entsperren' : 'Sperren');
      b.type = 'button'; b.setAttribute('data-id', a.id); b.setAttribute('aria-label', a.name + (a.nameGesperrt ? ' entsperren' : ' sperren'));
      b.addEventListener('click', function () { dozentSetze(a.nameGesperrt ? { entsperren: a.id } : { sperren: a.id, name: a.name }); });
      li.appendChild(text); li.appendChild(b); ul.appendChild(li);
    });
    ul.scrollTop = oben;
    if (fokus) { var z = ul.querySelector('[data-id="' + fokus + '"]'); if (z) z.focus({ preventScroll: true }); }
  }
  var dozentNr = 0;
  function dozentUebernimm(d) { dozentDaten = d; if (stand) stand.offen = d.offen; if (ansicht === 'kurs') zeichneDozent(); }
  function dozentLade() {
    var meins = ++dozentNr;
    App.api('dozent/wettbewerb').then(function (d) { if (meins === dozentNr) { dozentUebernimm(d); if ($('dmeldung').classList.contains('is-fehler')) melde('dmeldung', ''); } },
      function (e) { if (meins === dozentNr) melde('dmeldung', fehlerText(e), true); });
  }
  function dozentSetze(body) {
    var meins = ++dozentNr;
    melde('dmeldung', '');
    App.api('dozent/wettbewerb', { method: 'PUT', body: body }).then(function (d) { if (meins === dozentNr) dozentUebernimm(d); },
      function (e) {
        if (kurz(e) === 'nicht-gefunden') { melde('dmeldung', 'Diese Person nimmt nicht mehr teil.'); dozentLade(); }
        else melde('dmeldung', fehlerText(e), true);
      });
  }
  $('offen').addEventListener('click', function () { if (dozentDaten) dozentSetze({ offen: !dozentDaten.offen }); });
  $('kursnamen').addEventListener('click', function () {
    kursnamen = !kursnamen;
    this.setAttribute('aria-pressed', kursnamen ? 'true' : 'false');
    this.textContent = kursnamen ? 'Kursnamen verbergen' : 'Kursnamen zeigen';
    if (dozentDaten) zeichneDozent();
  });
  function takt() { if (ansicht === 'kurs' && document.visibilityState === 'visible') dozentLade(); }
  setInterval(takt, 20000);
  document.addEventListener('visibilitychange', takt);

  var schalter = wurzel.querySelectorAll('#w-schalter button');
  Array.prototype.forEach.call(schalter, function (b) {
    b.addEventListener('click', function () {
      var neu = b.getAttribute('data-v');
      if (neu === ansicht) return;
      ansicht = neu;
      Array.prototype.forEach.call(schalter, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      teil(ansicht);
      if (ansicht === 'kurs') { if (dozentDaten) zeichneDozent(); dozentLade(); }
      /* Der Dozent kann inzwischen geschlossen oder gesperrt haben: eigenen Stand neu holen */
      else App.api('wettbewerb').then(uebernimm, function () { zeichne(); });
    });
  });

  /* ── Start ── */
  function scheitert(e) {
    $('fehlertext').textContent = e && e.offline ? 'Keine Verbindung zum Server.' : fehlerText(e);
    teil('fehler');
  }
  function zeigeSeite(d) {
    stand = d;
    wahl = d ? d.gewaehlt : null;
    ergebnisDa = !!(d && d.ergebnis);
    if (!d) zustand(null);
    teil('ich');
    zeichne(); vergleichsruhe(); gezeigt = jetztCode();
    var k = App.konto.stand && App.konto.stand();
    $('schalter').hidden = !(d && k && k.dozent);
    /* Schon jetzt laden: Der erste Vergleich soll nicht warten müssen */
    setTimeout(function () { L.lade().catch(function () { /* meldet sich beim ersten Auftrag */ }); }, 300);
  }
  function lade() {
    teil('laedt');
    if (!App) { scheitert(); return; }
    var angemeldet = false;
    App.konto.status(true).then(function (k) {
      angemeldet = !!(k && k.angemeldet);
      /* „Nicht angemeldet“ kann auch heißen: Server nicht erreichbar. Deshalb einmal selbst fragen. */
      return angemeldet ? App.api('wettbewerb') : App.api('ich').then(function (i) { return i && i.angemeldet ? App.api('wettbewerb') : null; });
    }).then(zeigeSeite, function (e) {
      if (e && e.status === 401) zeigeSeite(null); else scheitert(e);
    });
  }
  $('nochmal').addEventListener('click', lade);
  $('anmelden').addEventListener('click', function () { App.konto.anmelden(); });

  /* In einem anderen Tab weitergeschrieben: beim Zurückkommen neu zeigen */
  var gezeigt = null;
  function neuesProgramm() {
    if ($('ich').hidden) return;
    var code = jetztCode();
    zeichneProgramm(); zeichneTabelle(); zeichneZurueck();
    if (gezeigt !== null && gezeigt !== code) vergleichsruhe();   /* „Fertig verglichen“ gilt für das Programm von vorhin */
    gezeigt = code;
  }
  window.addEventListener('pageshow', neuesProgramm);
  document.addEventListener('visibilitychange', function () { neuesProgramm(); auffrischen(); });
  if (ablage && KS.abonnieren) KS.abonnieren(ablage.pfad, neuesProgramm);

  lade();
})();
