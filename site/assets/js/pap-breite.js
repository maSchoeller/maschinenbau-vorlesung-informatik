/* =============================================================
   pap-breite.js – Programmieren: Jeder Plan im Auftrag steht in voller Größe da, ohne seitliches Rollen.
   Passt er nicht in die linke Spalte, wird sie für diese Aufgabe breiter (.l-plan-breit). Bliebe dann für das
   Arbeitsfeld zu wenig, steht der Auftrag darüber und die Station rollt als Ganzes (.l-plan-unten).
   Stile in labor.css. Läuft nach labor.js (das die Spalten baut).
   ============================================================= */
(function () {
  'use strict';
  var haupt = document.querySelector('[data-lab] .lab__main');
  if (!haupt || !window.ResizeObserver) return;
  var RAND = 32;        /* Innenabstand der Spalte samt Platz für ihren Rollbalken */
  var GRIFF = 20;
  var ARBEIT_MIN = 420; /* schmaler wird das Arbeitsfeld daneben nicht */
  var ANTEIL = 0.4;     /* Grundstellung des Teilers: Danach richtet sich die Wahl, nicht nach dem Ziehen */

  function pruefe() {
    var breite = haupt.offsetWidth - 32;
    Array.prototype.forEach.call(haupt.querySelectorAll('.a-task.l-split'), function (a) {
      var plan = 0;
      Array.prototype.forEach.call(a.querySelectorAll('.l-lese svg.pap'), function (s) {
        if (!s.closest('.ped')) plan = Math.max(plan, parseFloat(s.style.getPropertyValue('--pap-max')) || 0);
      });
      if (!plan) return;
      var spalte = plan + RAND, passt = spalte <= (breite - GRIFF) * ANTEIL;
      var breiter = !passt && breite - GRIFF - spalte >= ARBEIT_MIN;
      a.style.setProperty('--plan-spalte', spalte + 'px');
      a.classList.toggle('l-plan-breit', breiter);
      a.classList.toggle('l-plan-unten', !passt && !breiter);
    });
  }
  /* meldet sich beim Anmelden gleich und dann bei jeder neuen Breite, jeweils vor dem Zeichnen */
  function start() { new ResizeObserver(pruefe).observe(haupt); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
