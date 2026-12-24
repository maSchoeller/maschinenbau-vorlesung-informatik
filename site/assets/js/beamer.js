/* =============================================================
   beamer.js – Beamer-Modus der Terminseiten (Theorie und Programmieren), Darstellung in ../css/beamer.css.
   An: Adresse ?beamer=1 oder „Beamer“ im Menü. Aus: Esc oder „Beamer beenden“.
   Je Ansicht ein Abschnitt (Theorie, davor der Seitenkopf) oder eine Station (Programmieren). Weiter und zurück:
   Pfeiltasten, Bild auf/ab (Presenter) oder Tippen am Rand. In Feldern und im Editor gehören die Tasten dem Feld.
   ============================================================= */
(function () {
  'use strict';
  var html = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function knopf(klasse, name, text) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = klasse;
    b.setAttribute('aria-label', text);
    b.title = text;
    b.appendChild(window.KIcon(name));
    return b;
  }

  function start() {
    var ansichten = $('.l-content') ? $$('.l-content > .k-title, .l-content > .k-section[data-section]') : [];
    var stationen = $$('.lab .l-task');
    /* Was nicht zur laufenden Ansicht gehört (auch Kästen außerhalb der Abschnitte), ist im Beamer-Modus weg */
    var bloecke = $$('.l-content > *');
    if (!ansichten.length && !stationen.length) return;
    var an = false, stelle = 0, leiste = null, zahl = null;

    function zeigeAbschnitt(n) {
      stelle = Math.max(0, Math.min(ansichten.length - 1, n));
      bloecke.forEach(function (a) { a.classList.toggle('beamer-weg', a !== ansichten[stelle]); });
      var nummern = ansichten.filter(function (a) { return a.hasAttribute('data-section'); });
      var nr = nummern.indexOf(ansichten[stelle]) + 1;
      zahl.textContent = nr ? nr + '/' + nummern.length : '';
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    function zaehleStation() {
      var i = stationen.map(function (s) { return s.hidden; }).indexOf(false);
      zahl.textContent = i < 0 ? '' : (i + 1) + '/' + stationen.length;
    }
    function blaettere(richtung) {
      if (ansichten.length) return zeigeAbschnitt(stelle + richtung);
      var pfeil = $(richtung < 0 ? '[data-lab-vor]' : '[data-lab-nach]');
      if (pfeil) pfeil.click();
    }

    function baueLeiste() {
      leiste = document.createElement('div');
      leiste.className = 'beamer-leiste';
      var zurueck = knopf('beamer-rand beamer-rand--vor', 'chevron-left', 'Zurück');
      var weiter = knopf('beamer-rand beamer-rand--nach', 'chevron-right', 'Weiter');
      var ende = knopf('beamer-ende', 'x', 'Beamer beenden');
      zahl = document.createElement('p');
      zahl.className = 'beamer-zahl';
      zahl.setAttribute('role', 'status');
      zurueck.addEventListener('click', function (e) { blaettere(-1); if (e.detail) zurueck.blur(); });   /* getippt: kein Fokusrahmen am Rand */
      weiter.addEventListener('click', function (e) { blaettere(1); if (e.detail) weiter.blur(); });
      ende.addEventListener('click', function () { setze(false); });
      [zurueck, weiter, ende, zahl].forEach(function (n) { leiste.appendChild(n); });
      document.body.appendChild(leiste);
    }
    /* Die Adresse trägt den Modus mit: Neu laden bleibt im Beamer-Modus, Beenden nimmt ihn heraus */
    function adresse(ein) {
      var u = new URL(location.href);
      if (ein) u.searchParams.set('beamer', '1'); else u.searchParams.delete('beamer');
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    }
    function setze(ein) {
      if (an === ein) return;
      an = ein;
      if (ein && !leiste) baueLeiste();
      /* Theorie: mit dem Abschnitt beginnen bzw. enden, der gerade im Bild ist */
      var hier = 0;
      if (ein) ansichten.forEach(function (a, i) { if (a.getBoundingClientRect().top <= window.innerHeight / 3) hier = i; });
      html.classList.toggle('beamer', ein);
      leiste.hidden = !ein;
      adresse(ein);
      if (ansichten.length) {
        if (ein) zeigeAbschnitt(hier);
        else { bloecke.forEach(function (a) { a.classList.remove('beamer-weg'); }); ansichten[stelle].scrollIntoView({ behavior: 'instant' }); }
      } else zaehleStation();
      var A = window.KursApp;
      if (ein && A && A.panel && A.panel.istOffen()) A.panel.schliessen();
      window.dispatchEvent(new Event('resize'));
    }

    if (stationen.length && window.MutationObserver) {
      var beobachter = new MutationObserver(function () { if (an) zaehleStation(); });
      stationen.forEach(function (s) { beobachter.observe(s, { attributes: true, attributeFilter: ['hidden'] }); });
    }

    var menue = $('.app-rail__liste--unten');
    if (menue) {
      var li = document.createElement('li');
      var b = knopf('app-rail__ziel', 'play', 'Beamer-Modus');
      var t = document.createElement('span');
      t.className = 'app-rail__text';
      t.textContent = 'Beamer';
      b.appendChild(t);
      b.setAttribute('data-beamer-ein', '');
      b.addEventListener('click', function () { setze(true); });
      li.appendChild(b);
      menue.appendChild(li);
    }

    function imFeld(z) { return !!(z && z.closest && z.closest('input, textarea, select, [contenteditable="true"], [role="separator"], [role="slider"]')); }
    /* Esc in der Fangphase: Liegt etwas darüber (Menü, Befehle, Vorschlagsliste), gehört Esc dorthin */
    document.addEventListener('keydown', function (e) {
      if (!an || e.key !== 'Escape') return;
      if ($('dialog[open], .kv, .cm-tooltip-autocomplete') || html.classList.contains('kb-open') || document.body.classList.contains('app--menue')) return;
      if (imFeld(e.target)) { e.target.blur(); return; }   /* erst aus dem Feld, das nächste Esc beendet */
      setze(false);
    }, true);
    window.addEventListener('keydown', function (e) {
      if (!an || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || imFeld(e.target) || $('dialog[open], .kv')) return;
      var richtung = e.key === 'ArrowRight' || e.key === 'PageDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'PageUp' ? -1 : 0;
      if (!richtung) return;
      e.preventDefault();
      blaettere(richtung);
    });

    if (new URLSearchParams(location.search).get('beamer') === '1') setze(true);
  }
  if (document.readyState === 'complete') start(); else document.addEventListener('DOMContentLoaded', start);
})();
