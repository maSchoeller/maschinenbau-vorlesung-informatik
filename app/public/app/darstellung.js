/* =============================================================
   darstellung.js – Schalter „Darstellung“ in der Kopfzeile: Automatisch (wie das System), Hell, Dunkel.
   Die Wahl gilt je Gerät (localStorage „kurs-darstellung“: hell | dunkel; fehlt = automatisch).
   Ein kleines Skript im <head> (App.astro) setzt <html data-theme> schon vor dem ersten Zeichnen;
   die Farben dazu stehen in site/assets/css/dhbw-base.css, Abschnitt 2a.
   Menü: Pfeiltasten wechseln, Enter/Leertaste wählt, Escape und Klick daneben schließen.
   ============================================================= */
(function () {
  'use strict';
  var SCHLUESSEL = 'kurs-darstellung';
  var NAMEN = { auto: 'Automatisch', hell: 'Hell', dunkel: 'Dunkel' };
  var wurzel = document.querySelector('[data-app-darstellung]');
  if (!wurzel) return;
  var knopf = wurzel.querySelector('[data-app-darstellung-knopf]');
  var menue = wurzel.querySelector('[role="menu"]');
  var text = wurzel.querySelector('[data-app-darstellung-text]');
  var eintraege = Array.prototype.slice.call(menue.querySelectorAll('[data-wahl]'));

  function lesen() {
    var v = null;
    try { v = window.localStorage.getItem(SCHLUESSEL); } catch (e) { /* privat */ }
    return v === 'hell' || v === 'dunkel' ? v : 'auto';
  }
  function anwenden(w) {
    var html = document.documentElement;
    if (w === 'auto') html.removeAttribute('data-theme');
    else html.setAttribute('data-theme', w === 'hell' ? 'light' : 'dark');
    wurzel.setAttribute('data-wahl', w);
    text.textContent = 'Darstellung: ' + NAMEN[w];
    eintraege.forEach(function (b) { b.setAttribute('aria-checked', b.getAttribute('data-wahl') === w ? 'true' : 'false'); });
  }
  function setzen(w) {
    try {
      if (w === 'auto') window.localStorage.removeItem(SCHLUESSEL);
      else window.localStorage.setItem(SCHLUESSEL, w);
    } catch (e) { /* gilt dann nur für diese Seite */ }
    anwenden(w);
  }

  function offen() { return !menue.hidden; }
  function ausserhalb(e) { if (!wurzel.contains(e.target)) zu(false); }
  function auf() {
    menue.hidden = false; knopf.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', ausserhalb, true);
    var aktiv = eintraege.filter(function (b) { return b.getAttribute('aria-checked') === 'true'; })[0] || eintraege[0];
    aktiv.focus();
  }
  function zu(fokus) {
    if (!offen()) return;
    menue.hidden = true; knopf.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', ausserhalb, true);
    if (fokus) knopf.focus();
  }

  knopf.addEventListener('click', function () { if (offen()) zu(true); else auf(); });
  knopf.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); auf(); }
  });
  menue.addEventListener('keydown', function (e) {
    var i = eintraege.indexOf(document.activeElement), n = eintraege.length;
    if (e.key === 'ArrowDown') { e.preventDefault(); eintraege[(i + 1) % n].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); eintraege[(i - 1 + n) % n].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); eintraege[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); eintraege[n - 1].focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); zu(true); }
    else if (e.key === 'Tab') zu(false);
  });
  eintraege.forEach(function (b) {
    b.addEventListener('click', function () { setzen(b.getAttribute('data-wahl')); zu(true); });
  });
  /* Wahl in einem anderen Tab geändert */
  window.addEventListener('storage', function (e) { if (e.key === SCHLUESSEL || e.key === null) anwenden(lesen()); });

  anwenden(lesen());
  wurzel.hidden = false;
})();
