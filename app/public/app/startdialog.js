/* =============================================================
   app/startdialog.js – nach der Anmeldung (Bauplan Abschnitt 7 und 8)
   1. Startdialog „Wie heißt du im Kurs?“ auf „Heute“ und den Terminseiten, solange /api/ich „fragen“ meldet.
      Der Vorschlag (GitHub-Name) kommt frisch vom Server und wird im Browser nicht gespeichert.
   2. Der Eintrag „Dozent“ in der App-Leiste, nur für das Dozentenkonto.
   ============================================================= */
(function () {
  'use strict';
  var KA = window.KursApp;
  if (!KA || !KA.konto) return;

  /* ── Eintrag für den Dozenten ────────────────────────────── */
  var eintrag = document.querySelector('[data-app-dozent]');
  function zeigeEintrag(s) {
    if (!eintrag || !s) return;
    eintrag.hidden = !(s.angemeldet && s.dozent);
    if (!eintrag.hidden && document.body.getAttribute('data-page') === 'dozent') {
      var konto = document.querySelector('.app-rail [data-app-konto]');
      if (konto) konto.removeAttribute('aria-current');
      eintrag.querySelector('a').setAttribute('aria-current', 'page');
    }
  }
  zeigeEintrag(KA.konto.stand && KA.konto.stand());
  KA.an('konto', zeigeEintrag);

  /* ── Startdialog ─────────────────────────────────────────── */
  var hier = document.body.getAttribute('data-page') === 'heute' || document.body.hasAttribute('data-lesson');

  function el(tag, klasse, text) {
    var n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function fehlerSatz(e) {
    if (e && e.offline) return 'Gerade keine Verbindung. Versuche es gleich noch einmal.';
    var c = String((e && e.daten && e.daten.fehler) || '');
    if (c.indexOf('reserviert') >= 0) return 'Dieser Name enthält ein Wort, das Rollen vorbehalten ist. Nimm einen anderen.';
    if (e && e.status === 400) return 'Erlaubt sind 2 bis 30 Zeichen: Buchstaben, Ziffern, Leerzeichen sowie - _ und .';
    return 'Das hat nicht geklappt. Versuche es gleich noch einmal.';
  }

  function zeige(vorschlag) {
    var dlg = el('dialog', 'sd');
    dlg.setAttribute('aria-labelledby', 'sd-titel');
    dlg.tabIndex = -1;
    var form = el('form');
    form.noValidate = true;
    var titel = el('h2', null, 'Wie heißt du im Kurs?'); titel.id = 'sd-titel';
    var feld = el('input');
    feld.type = 'text'; feld.name = 'kursname'; feld.maxLength = 30; feld.autocomplete = 'off'; feld.spellcheck = false;
    feld.setAttribute('aria-labelledby', 'sd-titel');
    feld.setAttribute('aria-describedby', 'sd-satz sd-status');
    feld.value = vorschlag;
    var satz = el('p', null, 'Dein Dozent sieht damit deine Lösungen, wie oft du probiert hast und wie lange du gebraucht hast. '); satz.id = 'sd-satz';
    var mehr = el('a', null, 'Was genau?'); mehr.href = KA.url('konto.html#mitmachen');
    satz.appendChild(mehr);
    var status = el('p', 'sd-status'); status.id = 'sd-status'; status.setAttribute('role', 'alert');
    var los = el('button', 'k-btn', 'Los geht’s'); los.type = 'submit';
    var ohne = el('button', 'k-btn k-btn--link k-btn--small', 'Ohne Mitmachen weiter'); ohne.type = 'button';
    var knoepfe = el('div', 'sd-knoepfe');
    knoepfe.appendChild(los); knoepfe.appendChild(ohne);
    [titel, feld, satz, status, knoepfe].forEach(function (n) { form.appendChild(n); });
    dlg.appendChild(form);

    function ablehnen() {
      dlg.close();
      /* scheitert das, wird beim nächsten Seitenaufruf noch einmal gefragt */
      KA.api('ich/zustimmung', { method: 'PUT', body: { ablehnen: true } }).catch(function () {});
    }
    ohne.addEventListener('click', ablehnen);
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); ablehnen(); });   /* Esc */
    dlg.addEventListener('close', function () { dlg.remove(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var wert = feld.value.trim().replace(/\s+/g, ' ');
      if (wert.length < 2 || !/^[\p{L}\p{N} _.\-]+$/u.test(wert)) { status.textContent = fehlerSatz({ status: 400 }); feld.focus(); return; }
      los.disabled = true;
      status.textContent = '';
      KA.api('ich/zustimmung', { method: 'PUT', body: { kursname: wert } }).then(function () {
        dlg.close();
        KA.melde('Du machst mit als „' + wert + '“. Ändern kannst du das unter „Konto“.');
        return KA.konto.status(true);
      }, function (x) { los.disabled = false; status.textContent = fehlerSatz(x); feld.focus(); });
    });

    document.body.appendChild(dlg);
    dlg.showModal();
    /* auf Touch nicht gleich die Bildschirmtastatur aufklappen */
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) dlg.focus();
    else { feld.focus(); feld.select(); }
  }

  /* Nicht über einen anderen Dialog legen (etwa die Frage zum bisherigen Arbeitsstand) */
  function wennFrei(fn) {
    if (document.querySelector('dialog[open]')) setTimeout(function () { wennFrei(fn); }, 1000);
    else fn();
  }

  function frage() {
    if (!hier) return;
    KA.konto.status().then(function (s) {
      if (!s || !s.angemeldet || s.zustimmung || s.dozent) return null;
      return KA.api('ich').then(function (d) {
        if (d && d.fragen) wennFrei(function () { zeige(d.nameVorschlag || ''); });
      });
    }).catch(function () { /* offline: beim nächsten Mal */ });
  }
  if (document.readyState === 'complete') frage();
  else document.addEventListener('DOMContentLoaded', frage);
})();
