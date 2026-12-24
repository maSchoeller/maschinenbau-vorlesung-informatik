/* =============================================================
   app/lernpfad.js – Stand und Hervorhebung auf dem statisch gerenderten Lernpfad (Rolle Navigation)
   Der Lernpfad zeigt die 22 Termine des Plans. Stand gibt es zu den Lektionen mit Seiten: Jedes
   Element mit data-nr="V01" (Kennung, nie sichtbar; eigene Seiten eines Termins; Material aus stoff gibt es zurzeit nicht) bekommt Stand
   und Zahlen. Eine Lektion kann bei mehreren Terminen stehen. Ohne JavaScript bleibt die Liste
   vollständig benutzbar.
   Je Zeile: erledigt = kompakt mit „Erledigt“, begonnen = „3 von 11“, noch nicht freigegeben = ausgegraut mit
   „ab 08.12.“, freigegeben ohne Beginn = kein Statustext, aktuell = „Jetzt dran“ hervorgehoben.
   Semester: das aktuelle ist offen, ein späteres eingeklappt; Anker (#v05, #termin-12) öffnen ihr Semester.
   ============================================================= */
(function () {
  'use strict';
  var A = window.KursApp, KS = window.KursSpeicher;
  var seite = document.querySelector('.lp');
  if (!A || !seite) return;

  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var TEXT = {
    offen: { icon: 'circle', text: 'Offen' },
    begonnen: { icon: 'half', text: 'Begonnen' },
    fertig: { icon: 'done', text: 'Erledigt' }
  };
  function marke(m, art, icon, text) {
    m.className = 'np-stand np-stand--' + art;
    m.textContent = '';
    m.appendChild(A.icon(icon));
    var sp = document.createElement('span'); sp.textContent = text; m.appendChild(sp);
  }

  function zeichnen(lektionen) {
    var S = window.KursStand;
    var st = S.alle(lektionen);
    var akt = S.aktuell(lektionen, st);
    var heute = S.heuteIso();
    var aktNr = akt ? lektionen[akt.index].nr : null;

    /* „Jetzt dran“: der erste Termin, bei dem die aktuelle Lektion steht */
    var ortAkt = aktNr ? seite.querySelector('[data-nr="' + aktNr + '"]') : null;
    var ziel = ortAkt ? ortAkt.closest('.lp-station') : null;

    $$('.lp-station', seite).forEach(function (li) {
      var ort = li.querySelector('.lp-seite[data-nr]');
      /* Im HTML steht das geplante Datum (kurs.yaml); ein verschobener Termin geht vor */
      var frei = A.termine.eintrag('V' + li.getAttribute('data-termin')).ab || li.getAttribute('data-freigabe');
      var ausstehend = !!frei && !S.freigegeben(frei, heute);
      var ist = li === ziel;
      var s = null;
      if (ort) {
        var nr = ort.getAttribute('data-nr');
        for (var i = 0; i < lektionen.length; i++) if (lektionen[i].nr === nr) s = st[i];
      }
      var art = s ? s.status : 'offen';

      var m = ort && ort.querySelector('[data-stand]');
      if (m) {
        var zeigen = true;
        if (art === 'fertig') marke(m, 'fertig', TEXT.fertig.icon, TEXT.fertig.text);
        else if (art === 'begonnen') marke(m, 'begonnen', TEXT.begonnen.icon, TEXT.begonnen.text);
        else if (ausstehend) marke(m, 'offen', TEXT.offen.icon, S.freigabeText(frei));
        else zeigen = false;
        m.hidden = !zeigen;
      }
      var z = ort && ort.querySelector('[data-zahlen]');
      if (z) {
        var teile = [];
        if (s && art === 'begonnen') {
          if (s.abschnitte.gesamt) teile.push(s.abschnitte.fertig + ' von ' + s.abschnitte.gesamt);
          if (s.aufgaben.gesamt) teile.push(s.aufgaben.geloest + ' von ' + s.aufgaben.gesamt);
        }
        z.textContent = teile.join(' · ');
        /* Vorleseform: die Kurzform „3 von 11“ allein sagt nicht, wovon */
        if (teile.length) z.setAttribute('aria-label', 'Abschnitte ' + s.abschnitte.fertig + ' von ' + s.abschnitte.gesamt + (s.aufgaben.gesamt ? ', Aufgaben ' + s.aufgaben.geloest + ' von ' + s.aufgaben.gesamt + ' gelöst' : ''));
        else z.removeAttribute('aria-label');
      }

      li.classList.toggle('is-fertig', art === 'fertig' && !ist);
      li.classList.toggle('is-spaeter', ausstehend && !ist && art === 'offen');
      li.classList.toggle('is-aktuell', ist);
      if (ist) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      var kopf = li.querySelector('.lp-aktuell');
      if (ist && !kopf) {
        kopf = document.createElement('p');
        kopf.className = 'lp-aktuell';
        var text = li.querySelector('.lp-text');
        text.insertBefore(kopf, text.firstChild);
      }
      if (kopf) {
        if (ist) kopf.textContent = akt.wartet ? 'Als Nächstes' : 'Jetzt dran';
        else kopf.parentNode.removeChild(kopf);
      }
    });

    var sprung = seite.querySelector('[data-lp-sprung]');
    if (sprung) {
      sprung.textContent = '';
      if (ziel) {
        var a = document.createElement('a');
        a.href = '#' + ziel.id;
        a.textContent = 'Zu deinem Stand: Termin ' + ziel.getAttribute('data-termin') + ' (' + lektionen[akt.index].kurz + ')';
        sprung.appendChild(a);
        sprung.hidden = false;
      } else sprung.hidden = true;
    }
    return ziel;
  }

  /* Semester: das aktuelle und frühere offen, ein späteres eingeklappt; ohne aktuellen Termin alle offen.
     Nur beim ersten Zeichnen, damit die Wahl der Lernenden bei späteren Aktualisierungen bleibt. */
  function semesterZustand(ziel) {
    var sem = ziel ? ziel.closest('.lp-phase') : null;
    var aktSem = sem ? Number(sem.getAttribute('data-semester')) : null;
    $$('.lp-phase', seite).forEach(function (d) {
      d.open = aktSem == null || Number(d.getAttribute('data-semester')) <= aktSem;
    });
  }
  /* Ein Anker (#v05, #termin-12) in einem eingeklappten Semester öffnet es und wird angesteuert */
  function ankerOeffnen() {
    var id = '';
    try { id = decodeURIComponent((location.hash || '').slice(1)); } catch (e) { id = ''; }
    var n = id ? document.getElementById(id) : null;
    var d = n ? n.closest('details') : null;
    if (!d) return false;
    if (!d.open) d.open = true;
    n.scrollIntoView({ block: 'start' });
    return true;
  }
  window.addEventListener('hashchange', ankerOeffnen);

  var erstes = true;
  function start() {
    Promise.all([A.kurs(), window.KursStand.ladeWahl()]).then(function (r) {
      var d = A.termine.anwenden(r[0]);
      var lektionen = d.lektionen || [];
      var ziel = zeichnen(lektionen);
      if (erstes) {
        erstes = false;
        semesterZustand(ziel);
        var angesteuert = ankerOeffnen();
        /* Beim Öffnen den aktuellen Termin in den Blick holen, außer ein Anker wurde ausdrücklich angesteuert */
        if (ziel && !location.hash && !angesteuert) {
          var r = ziel.getBoundingClientRect();
          if (r.top < 120 || r.bottom > window.innerHeight - 20) {
            var ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            ziel.scrollIntoView({ block: 'center', behavior: ruhig ? 'auto' : 'smooth' });
          }
        }
      }
      var zeit = null;
      try {
        if (KS && KS.abonnieren) KS.abonnieren('inf-mb/', function () { clearTimeout(zeit); zeit = setTimeout(function () { zeichnen(lektionen); }, 400); });
      } catch (e) { /* egal */ }
    }).catch(function () { /* ohne Daten bleibt die statische Liste */ });
  }

  if (document.readyState === 'complete') start();
  else document.addEventListener('DOMContentLoaded', start);
})();
