/* =============================================================
   app/startcheck.js – startcheck.html (docs/app/FORTSCHRITT.md, Abschnitt 5): Fragen aus /api/startcheck,
   einmal abgeben. Antworten und Bewertung kommen nie zurück. Den Verweis auf „Heute“ zeigt heute.js.
   Fragetexte nur per textContent.
   ============================================================= */
(function () {
  'use strict';
  var KA = window.KursApp;
  if (!KA) return;
  var TAKT = 15000;

  function el(tag, klasse, text) {
    var n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  var seite = document.querySelector('.sc');
  if (!seite) return;


  function $(s) { return seite.querySelector(s); }
  var check = null;      /* Antwort der API */
  var gezeigt = null;    /* Durchgang, dessen Fragen im Formular stehen */
  var leerBestaetigt = false;
  var zustand = 'laedt';

  function block(name) {
    zustand = name;
    $('[data-sc-laedt]').hidden = name !== 'laedt';
    Array.prototype.forEach.call(seite.querySelectorAll('[data-sc-block]'), function (n) { n.hidden = n.getAttribute('data-sc-block') !== name; });
  }
  function status(text) { $('[data-sc-status]').textContent = text || ''; }
  function fehlerText(e) {
    if (e && e.offline) return 'Keine Verbindung zum Server. Versuche es gleich noch einmal.';
    if (e && e.status === 429) return 'Zu viele Anfragen in kurzer Zeit. Warte einen Moment.';
    return 'Das hat nicht geklappt. Versuche es gleich noch einmal.';
  }

  /* Entwurf dieses Tabs: übersteht ein Neuladen oder eine neue Anmeldung */
  function schluessel() { return 'inf-mb-app:startcheck:' + gezeigt; }
  function entwurf() { try { return JSON.parse(sessionStorage.getItem(schluessel())) || {}; } catch (e) { return {}; } }
  function merke() { try { sessionStorage.setItem(schluessel(), JSON.stringify(antworten())); } catch (e) {} }
  function antworten() {
    var a = {};
    Array.prototype.forEach.call(seite.querySelectorAll('[data-sc-antwort]'), function (n) { a[n.getAttribute('data-sc-antwort')] = n.value; });
    return a;
  }

  function zeichneFragen() {
    if (gezeigt === check.durchgang) return;   /* Eingaben stehen lassen */
    gezeigt = check.durchgang;
    leerBestaetigt = false;
    var ort = $('[data-sc-fragen]'), alt = entwurf();
    while (ort.firstChild) ort.removeChild(ort.firstChild);
    (check.fragen || []).forEach(function (f, i) {
      var div = el('div', 'sc-frage');
      var id = 'sc-antwort-' + i;
      div.appendChild(el('h2', null, 'Frage ' + (i + 1)));
      var text = el('p', 'sc-frage__text', f.text);
      text.id = id + '-text';
      div.appendChild(text);
      if (f.code) {
        var pre = el('pre', 'sc-code');
        pre.tabIndex = 0;
        pre.appendChild(el('code', null, f.code));
        div.appendChild(pre);
      }
      var label = el('label', null, 'Deine Antwort'); label.htmlFor = id;
      var feld = document.createElement('input');
      feld.type = 'text'; feld.id = id; feld.maxLength = 200;
      feld.autocomplete = 'off'; feld.spellcheck = false;
      feld.setAttribute('autocapitalize', 'off');
      feld.setAttribute('aria-describedby', id + '-text');
      feld.setAttribute('data-sc-antwort', f.id);
      feld.value = typeof alt[f.id] === 'string' ? alt[f.id] : '';
      feld.addEventListener('input', function () { leerBestaetigt = false; status(''); merke(); });
      div.appendChild(label); div.appendChild(feld);
      ort.appendChild(div);
    });
    status('');
    $('[data-sc-senden]').textContent = 'Abgeben';
  }

  function zeige(d) {
    check = d || {};
    if (!check.offen) block('zu');
    else if (check.abgegeben) block('fertig');
    else { zeichneFragen(); block('offen'); }
  }

  function lade() {
    return KA.konto.status().then(function (s) {
      if (!s || !s.angemeldet) { block('gast'); return null; }
      return KA.api('ich').then(function (ich) {
        if (!ich || !ich.angemeldet) { block('gast'); return null; }
        if (!ich.zustimmung) { block('ohne'); return null; }
        return KA.api('startcheck').then(zeige);
      });
    }).catch(function (e) {
      if (e && e.status === 401) { block('gast'); return; }
      $('[data-sc-fehler]').textContent = fehlerText(e);
      block('fehler');
    });
  }

  $('[data-sc-form]').addEventListener('submit', function (e) {
    e.preventDefault();
    var knopf = $('[data-sc-senden]');
    if (knopf.disabled) return;
    var a = antworten();
    var leer = Object.keys(a).filter(function (k) { return !a[k].trim(); }).length;
    if (leer && !leerBestaetigt) {
      leerBestaetigt = true;
      status((leer === 1 ? 'Eine Frage ist' : leer + ' Fragen sind') + ' noch ohne Antwort. Drücke noch einmal „Abgeben“, wenn das so bleiben soll.');
      return;
    }
    knopf.disabled = true;
    status('Wird abgegeben …');
    KA.api('startcheck', { method: 'POST', body: { durchgang: gezeigt, antworten: a } }).then(function () {
      knopf.disabled = false;
      try { sessionStorage.removeItem(schluessel()); } catch (x) {}
      block('fertig');
      $('[data-sc-fertig]').focus();
    }, function (err) {
      knopf.disabled = false;
      var code = err && err.daten && err.daten.fehler;
      if (code === 'schon-abgegeben') block('fertig');
      else if (code === 'keine-zustimmung') block('ohne');
      else if (code === 'geschlossen') geschlossen();
      else status(fehlerText(err));
    });
  });

  /* Abgabe abgelehnt: Entweder ist zu, oder die Fragen wurden geändert. Dann die neuen zeigen. */
  function geschlossen() {
    var zu = 'Der Startcheck ist inzwischen geschlossen. Deine Antworten wurden nicht abgegeben.';
    var alt = gezeigt;
    KA.api('startcheck').then(function (d) {
      if (!d || !d.offen || d.durchgang === alt) { status(zu); return; }
      zeige(d);
      status('Die Fragen wurden geändert. Deine Antworten wurden nicht abgegeben: Bitte beantworte die neuen Fragen.');
    }, function () { status(zu); });
  }

  seite.addEventListener('click', function (e) {
    var k = e.target.closest ? e.target.closest('[data-sc-aktion]') : null;
    if (!k) return;
    if (k.getAttribute('data-sc-aktion') === 'anmelden') KA.konto.anmelden();
    else { block('laedt'); lade(); }
  });

  /* Solange kein Check offen ist: nachsehen, ob einer geöffnet wurde. Ein offenes Formular bleibt unberührt. */
  function takt() {
    if (document.visibilityState === 'visible' && zustand === 'zu') KA.api('startcheck').then(zeige, function () {});
  }
  setInterval(takt, TAKT);
  document.addEventListener('visibilitychange', takt);

  lade();
})();
