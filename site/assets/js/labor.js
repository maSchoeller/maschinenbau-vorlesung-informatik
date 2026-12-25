/* =============================================================
   labor.js – die Seite „Programmieren“ als Arbeitsfläche
   - zeigt immer genau eine Aufgabe (.l-task), Navigation über Hash-Anker und ‹ › in der Kopfzeile
   - Aufgabenliste („5/8“) als Überlagerung
   - Stationen mit Arbeitsfeld: zwei Spalten mit ziehbarem Teiler (links Auftrag, rechts Knöpfe, Feld, Ergebnis),
     feste Höhe, jede Spalte rollt für sich; alle anderen eine Spalte in Lesebreite
   - Tastaturmodus samt Zeichenleiste, solange die Bildschirmtastatur offen ist
   Braucht aufgaben.js (Fortschritts-Speicher). Die Befehls-Bibliothek hängt editor.js in die Kopfzeile.
   ============================================================= */
(function () {
  'use strict';
  var lab = document.querySelector('[data-lab]');
  if (!lab) return;

  var LESSON = document.body.getAttribute('data-lesson') || 'V03';
  var BASE_TITLE = 'Programmieren ' + (window.KursTermine ? window.KursTermine.lang(LESSON) : LESSON) + ' · Informatik Maschinenbau';   // sichtbar „Termin 01“, die Kennung bleibt Schlüssel
  var MARK = { open: 'circle', part: 'half', done: 'done' };  // Icon-IDs im Sprite
  var MARK_TXT = { open: 'offen', part: 'begonnen', done: 'gelöst' };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'class') n.className = attrs[k]; else if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  /* ── Speicher (gleicher Schlüssel wie kurs.js/aufgaben.js) ── */
  var KS = window.KursSpeicher;
  function bucket(name) { return KS.sofort.lesen(KS.pfad(LESSON, name)) || {}; }
  function markSeen(id) {
    var g = bucket('gesehen');
    if (g[id]) return false;
    g[id] = 1; KS.sofort.schreiben(KS.pfad(LESSON, 'gesehen'), g); return true;
  }

  /* ── Aufgaben (Stationen) einsammeln ─────────────────────── */
  var tasks = $$('.l-task', lab);
  var index = {};
  tasks.forEach(function (t, i) { index[t.id] = i; });
  var current = -1;

  /* ── Arbeitsfläche: Aufgabenstellung links, Arbeitsfeld rechts ──
     Gilt für jede Station mit Arbeitsfeld, außer Lernstationen (data-art="lernen"). Läuft, nachdem aufgaben.js und
     pap-editor.js ihre Bedienteile gebaut haben. Die Aufgabe (.a-task) selbst wird zum Zweispalter, damit alles,
     was zu ihr gehört, in ihr bleibt:
       .l-lese   Stationskopf, Einleitung, Aufgabentext, Plan, Roboterwelt
       .l-griff  ziehbarer Teiler
       .l-werk   Knopfleiste (fester Platz), Editor bzw. Arbeitsfeld, darunter Ausgabe und Ergebnisse */
  var FELD = { code: '.k-lauf, .a-editor', run: '.k-lauf, .a-editor', klausur: '.k-lauf, .a-editor', gap: '.a-gap__code, .k-copy:has(> .a-gap__code)', trace: '.a-trace', parsons: '.a-p-cols', 'pap-zeichnen': '.ped-task' };
  var LINKS = '.a-explain, .a-help, .k-roboter';   // gehört zum Auftrag, auch wenn es hinter dem Arbeitsfeld steht
  function kinder(n) { return Array.prototype.slice.call(n.children); }
  function anhaengen(ziel, liste) { liste.forEach(function (k) { if (k) ziel.appendChild(k); }); }

  function baueRechts(a, werk, rest) {
    var art = a.getAttribute('data-a'), editor = art === 'code' || art === 'run' || art === 'klausur';
    var feld = rest.filter(function (k) { return k.matches(FELD[art]); })[0];
    var leiste = art === 'trace' ? $('.a-bar', feld) : rest.filter(function (k) { return k.classList.contains('a-bar'); })[0];
    var melde = el('div', { class: 'l-melde' });
    var rollt = el('div', { class: 'l-rollt', tabindex: '-1' });
    var unten = el('div', { class: 'l-unten' }, [melde, rollt]);
    if (leiste) {
      /* Meldungen stehen in ihrer eigenen Zeile fester Höhe: Sie verschieben weder Knöpfe noch Arbeitsfeld */
      anhaengen(melde, [$('.a-sum', leiste), $('.a-status', leiste), $('.k-term__abbruch', leiste)]);
      /* Der Umschalter für die Eingabe gehört zur Ausgabe; „Lösung“ und „Zurücksetzen“ stehen rechts in der Meldezeile,
         damit die Knopfleiste auch in schmalen Spalten einzeilig bleibt. Ablauf und Zeilen behalten ihre zwei Knöpfe. */
      var umschalter = $('.k-imodus', leiste);
      if (umschalter) rollt.appendChild(umschalter);
      if (art !== 'trace' && art !== 'parsons') {
        var neben = kinder(leiste).filter(function (b) { return b.matches('.k-btn--link'); });
        if (neben.length) { var rechts = el('span', { class: 'l-neben' }); anhaengen(rechts, neben); melde.appendChild(rechts); }
      }
      /* „Prüfen“ zuerst */
      var haupt = kinder(leiste).filter(function (b) { return /^(Prüfen|Abgeben und prüfen|Zeile prüfen)$/.test(b.textContent); })[0];
      if (haupt) leiste.insertBefore(haupt, leiste.firstChild);
      /* „Von vorn“ zuletzt: Solange es fehlt, bleibt keine Lücke zwischen den Knöpfen */
      var vorn = $('.a-trace__vorn', leiste);
      if (vorn) leiste.appendChild(vorn);
      werk.appendChild(leiste);
    }
    if (art === 'trace') anhaengen(melde, [$('.a-trace__msg', feld)]);
    if (art === 'parsons') anhaengen(melde, [$('.a-p-fb', a)]);
    rest = rest.filter(function (k) { return k.parentNode === a; });
    if (editor) {
      var zone = el('div', { class: 'l-feld' }, [feld]);
      var aus = $('.k-lauf__aus', feld);
      if (aus) rollt.appendChild(aus);
      werk.appendChild(zone);
    } else if (art === 'pap-zeichnen') {
      werk.appendChild(feld);
    } else rollt.appendChild(feld);
    anhaengen(rollt, rest.filter(function (k) { return k !== feld && k !== leiste; }));
    werk.appendChild(unten);
    werk.classList.add('l-werk--' + (editor ? 'editor' : (art === 'pap-zeichnen' ? 'plan' : 'frei')));
    /* Neues Ergebnis, neuer Tipp, Lösung: in der unteren Fläche ins Bild rollen. Neben dem Editor rollt nur sie, nie die Seite;
       steht der Auftrag über dem Editor (pap-breite.js), muss sie selbst erst ins Bild;
       einspaltig (Hochformat) hat sie keine eigene Höhe, dort rollt die Station gerade so weit, dass die Rückmeldung zu sehen ist. */
    function zeige(n) {
      if (!n) return;
      rollt.scrollTop += n.getBoundingClientRect().top - rollt.getBoundingClientRect().top - 4;
      if (!werk.classList.contains('l-werk--frei')) { untenInsBild(); return; }
      /* Nur bis zur Zusammenfassung und dem ersten nicht bestandenen Test: So bleiben die Felder darüber im Bild */
      if (n.classList.contains('a-results')) n = $('.a-tests > .is-bad', n) || n.firstElementChild || n;
      if (n.getBoundingClientRect().bottom > window.innerHeight - 12) n.scrollIntoView({ block: 'nearest' });
    }
    function untenInsBild() { if (a.classList.contains('l-plan-unten')) unten.scrollIntoView({ block: 'nearest' }); }
    new MutationObserver(function (liste) {
      var ziel = null;
      liste.forEach(function (m) {
        var t = m.target;
        if (m.type === 'attributes') { if (!t.hidden && t.matches('.a-solution, .a-scheme')) ziel = t; }
        else if (t.classList.contains('a-results') && m.addedNodes.length) ziel = t;
        else if (t.classList.contains('a-hintbox') && m.addedNodes.length) ziel = m.addedNodes[0];
      });
      if (ziel) zeige(ziel);
    }).observe(rollt, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
    unten.addEventListener('click', ausgabeOben);
    if (leiste) leiste.addEventListener('click', ausgabeOben);
    if (editor) werk.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) untenInsBild(); });
    function ausgabeOben(e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (b && /^(Ausführen|Zurücksetzen|Neu schreiben)$/.test(b.textContent)) rollt.scrollTop = 0;
      if (b && editor && /^(Ausführen|Prüfen|Abgeben und prüfen)$/.test(b.textContent)) untenInsBild();
    }
    /* Was später an die Aufgabe gehängt wird (z. B. „Ich hänge“ aus app/protokoll.js), gehört in die untere Fläche */
    new MutationObserver(function (liste) {
      liste.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1 || n.parentNode !== a || n.matches('.l-lese, .l-griff, .l-werk')) return;
          (n.classList.contains('k-roboter') ? $('.l-lese', a) : rollt).appendChild(n);
        });
      });
    }).observe(a, { childList: true });
  }

  function baueFlaeche(sec) {
    if (sec.getAttribute('data-art') === 'lernen') return;
    var aufgaben = kinder(sec).filter(function (k) {
      return k.matches('.a-task[data-a]') && FELD[k.getAttribute('data-a')] && kinder(k).some(function (c) { return c.matches(FELD[k.getAttribute('data-a')]); });
    });
    if (!aufgaben.length) return;
    var kopf = $('.l-task__head', sec), mehrere = aufgaben.length > 1;
    var davor = [], vorige = null;
    kinder(sec).forEach(function (k) {
      if (k === kopf && mehrere) return;
      if (aufgaben.indexOf(k) < 0) { davor.push(k); return; }
      var lese = el('div', { class: 'l-lese' }), werk = el('div', { class: 'l-werk' });
      var eigene = kinder(k), art = k.getAttribute('data-a'), ab = -1;
      eigene.forEach(function (c, i) { if (ab < 0 && c.matches(art === 'trace' ? FELD.trace : '.a-bar, ' + FELD[art])) ab = i; });
      anhaengen(lese, davor);
      anhaengen(lese, eigene.filter(function (c, i) { return i < ab || c.matches(LINKS); }));
      var rest = eigene.filter(function (c, i) { return i >= ab && !c.matches(LINKS); });
      k.classList.add('l-split');
      k.appendChild(lese);
      k.appendChild(el('div', { class: 'l-griff', role: 'separator', tabindex: '0', 'aria-orientation': 'vertical', 'aria-label': 'Breite der Aufgabenstellung', 'aria-valuemin': '0', 'aria-valuemax': String(RASTEN[RASTEN.length - 1]) }));
      k.appendChild(werk);
      /* Das Eingabefeld zum gewählten Plan-Symbol sitzt links unter dem Auftrag */
      if (art === 'pap-zeichnen' && $('.ped-panel', k)) lese.appendChild($('.ped-panel', k));
      baueRechts(k, werk, rest);
      davor = []; vorige = lese;
    });
    anhaengen(vorige, davor);
    sec.classList.add('l-task--flaeche');
    if (mehrere) {
      /* Mehrere Aufgaben in einer Station: eine zur Zeit, Umschalter im Stationskopf */
      var wahl = el('div', { class: 'l-wahl', role: 'group', 'aria-label': 'Aufgabe dieser Station' });
      var knoepfe = aufgaben.map(function (a, i) {
        var b = el('button', { type: 'button', class: 'l-wahl__knopf', text: 'Aufgabe ' + (i + 1) });
        b.addEventListener('click', function () { waehle(i); });
        wahl.appendChild(b); return b;
      });
      var waehle = function (n) {
        aufgaben.forEach(function (a, i) { a.hidden = i !== n; knoepfe[i].setAttribute('aria-pressed', i === n ? 'true' : 'false'); });
        messen(aufgaben[n]);
      };
      kopf.appendChild(wahl);
      waehle(0);
    }
    $$('.l-griff', sec).forEach(teiler);
  }

  /* ── Teiler: folgt dem Finger 1:1, rastet beim Loslassen (auch mit Schwung), je Gerät gemerkt ── */
  var RASTEN = [0, 40, 60];
  var TEILER_KEY = 'inf-mb-app:teiler';
  var anteil = 40;
  try { var gemerkt = localStorage.getItem(TEILER_KEY); if (RASTEN.indexOf(Number(gemerkt)) >= 0 && gemerkt !== null) anteil = Number(gemerkt); } catch (e) { /* ohne Speicher: 40 % */ }
  function setzeAnteil(p) {
    document.documentElement.style.setProperty('--teiler', p + '%');
    document.documentElement.classList.toggle('teiler-zu', p < 2);
    $$('.l-griff', lab).forEach(function (g) { g.setAttribute('aria-valuenow', String(Math.round(p))); });
  }
  function raste(p) {
    anteil = RASTEN.reduce(function (a, r) { return Math.abs(r - p) < Math.abs(a - p) ? r : a; });
    setzeAnteil(anteil);
    try { localStorage.setItem(TEILER_KEY, String(anteil)); } catch (e) { /* gilt nur für diese Seite */ }
  }
  function teiler(griff) {
    var zug = null;
    var split = griff.parentNode;
    griff.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      e.preventDefault();
      /* Wer mitten im Einrasten zugreift, übernimmt die Stelle, die gerade zu sehen ist */
      var lese = griff.previousElementSibling.getBoundingClientRect(), breite = split.getBoundingClientRect().width;
      var jetzt = 100 * lese.width / breite;
      document.documentElement.classList.add('teiler-zieht');
      setzeAnteil(jetzt);
      griff.setPointerCapture(e.pointerId);
      zug = { x: e.clientX, p: jetzt, breite: breite, spur: [[e.timeStamp, jetzt]] };
    });
    griff.addEventListener('pointermove', function (e) {
      if (!zug) return;
      var p = zug.p + 100 * (e.clientX - zug.x) / zug.breite;
      var max = RASTEN[RASTEN.length - 1];
      if (p > max) p = max + (p - max) / 3;   // hinter der letzten Raste zäher
      p = Math.max(0, p);
      zug.spur.push([e.timeStamp, p]);
      if (zug.spur.length > 4) zug.spur.shift();
      setzeAnteil(p);
    });
    function ende(e) {
      if (!zug) return;
      var a = zug.spur[0], b = zug.spur[zug.spur.length - 1];
      var v = e.timeStamp - b[0] < 80 && b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0;   // % je ms
      zug = null;
      document.documentElement.classList.remove('teiler-zieht');
      raste(b[1] + v * 120);
    }
    griff.addEventListener('pointerup', ende);
    griff.addEventListener('pointercancel', ende);
    griff.addEventListener('dblclick', function () { raste(40); });
    griff.addEventListener('keydown', function (e) {
      var i = RASTEN.indexOf(anteil), k = e.key;
      var n = k === 'ArrowLeft' ? i - 1 : k === 'ArrowRight' ? i + 1 : k === 'Home' ? 0 : k === 'End' ? RASTEN.length - 1 : null;
      if (n === null) return;
      e.preventDefault();
      raste(RASTEN[Math.max(0, Math.min(RASTEN.length - 1, n))]);
    });
  }

  /* Editoren neu vermessen, nachdem sie sichtbar geworden sind */
  function messen(wurzel) {
    requestAnimationFrame(function () {
      $$('textarea.ke-source', wurzel).forEach(function (ta) {
        var c = window.KursEditor && window.KursEditor.controller(ta);
        if (c && c.view && c.view.requestMeasure) c.view.requestMeasure();
      });
    });
  }

  /* Knobelaufgaben (data-knobel, Teil K) sind freiwillig: Status und Bearbeitung wie bei jeder Aufgabe, aber sie
     zählen nirgends mit. countable() ist die Menge, die zählt („x/11“, Fortschritt); statusNodes() die, deren
     Status die Liste zeigt (mit Knobelaufgaben). */
  function statusNodes(sec) { return $$('[data-a][data-id]:not([data-count="0"])', sec); }
  function countable(sec) { return $$('[data-a][data-id]:not([data-count="0"]):not([data-knobel]):not([data-freiwillig])', sec); }
  function istKnobel(sec) { return sec.hasAttribute('data-knobel'); }
  function stars(n) { n = parseInt(n, 10) || 0; if (!n) return null; return window.KStars(n, 4); }
  function setMark(node, s) { node.textContent = ''; node.appendChild(window.KIcon(MARK[s])); }
  /* Zeitangaben werden nicht mehr angezeigt (Festlegung des Dozenten, 2026-12-01: nur der Fortschritt zählt).
     data-min und data-zuhause dürfen in den Seiten stehen bleiben, die Oberfläche zeigt sie nicht. */
  function minText() { return ''; }
  function starLabel(n) { n = parseInt(n, 10) || 0; return n ? 'Schwierigkeit ' + n + ' von 4' : ''; }

  function statusOf(sec) {
    var nodes = statusNodes(sec);
    if (!nodes.length) return bucket('gesehen')[sec.id] ? 'done' : 'open';
    var sv = bucket('aufg'), st = bucket('begonnen');
    var solved = nodes.filter(function (n) { return sv[n.getAttribute('data-id')]; }).length;
    if (solved === nodes.length) return 'done';
    if (solved > 0 || nodes.some(function (n) { return st[n.getAttribute('data-id')]; })) return 'part';
    return 'open';
  }

  /* ── Kopf jeder Station, Liste, Auswahlmenü ──────────────── */
  /* P: die eine Liste. A, B, R und K: ältere Form mit Gruppen */
  var partName = { P: 'Aufgaben', A: 'Im Termin', B: 'Zu Hause', R: 'Roboterwelt', K: 'Extra' };
  var partNo = { P: 0, A: 0, B: 0, R: 0, K: 0 }, partTotal = { P: 0, A: 0, B: 0, R: 0, K: 0 };
  function teilVon(t) { return t.getAttribute('data-gruppe') === 'roboter' ? 'R' : t.getAttribute('data-part'); }   // Roboteraufträge sind freiwillig wie Teil K, stehen aber in einer eigenen Gruppe
  tasks.forEach(function (t) { if (!t.hasAttribute('data-nonumber')) partTotal[teilVon(t)]++; });
  var listBox = $('[data-lab-items]', lab);
  var items = {};

  ['P', 'A', 'B', 'R', 'K'].forEach(function (part) {
    var inPart = tasks.filter(function (t) { return teilVon(t) === part; });
    if (!inPart.length) return;
    var kn = part === 'K' || part === 'R';
    var titel = part === 'B' ? 'Zu Hause weiter' + (lab.getAttribute('data-training') === 'freiwillig' ? ' (freiwillig)' : '') : partName[part];
    var h = el('h2', { class: 'lab__group' + (kn ? ' lab__group--knobel' : '') + (part === 'B' ? ' lab__group--zuhause' : ''), text: titel });
    var ol = el('ol', { class: 'lab__items' + (kn ? ' lab__items--knobel' : '') });
    inPart.forEach(function (t) {
      var nonum = t.hasAttribute('data-nonumber');
      if (!nonum) partNo[part]++;
      var n = partNo[part];
      var title = t.getAttribute('data-title');
      var st = stars(t.getAttribute('data-stars'));
      var metaMin = minText(t.getAttribute('data-min'));
      var meta = !!(st || metaMin);
      // Kopf der Station
      var kick = $('.l-task__kicker', t);
      if (kick) kick.textContent = part === 'P' ? 'Aufgabe ' + n + ' von ' + partTotal.P : kn ? partName[part] + ' · freiwillig' : partName[part] + ' · ' + (nonum ? 'Zum Schluss' : (part === 'B' ? 'Aufgabe ' : 'Station ') + n + ' von ' + partTotal[part]);
      var mt = $('.l-task__meta', t);
      if (mt) {
        var bits = [];
        if (st) { var sp = el('span', {}, [stars(t.getAttribute('data-stars')), el('span', { class: 'k-sr', text: starLabel(t.getAttribute('data-stars')) })]); bits.push(sp); }
        var m = minText(t.getAttribute('data-min')); if (m) bits.push(m);
        var ex = t.getAttribute('data-extra'); if (ex) bits.push(ex);
        bits.forEach(function (b, i) { if (i) mt.appendChild(document.createTextNode(' · ')); if (typeof b === 'string') mt.appendChild(document.createTextNode(b)); else mt.appendChild(b); });
        mt.hidden = !bits.length;
        var stat = el('span', { class: 'l-task__status', 'aria-live': 'polite' });
        mt.appendChild(stat); t._stat = stat;
      }
      // Eintrag in der Liste
      var mark = el('span', { class: 'lab__mark', 'aria-hidden': 'true' });
      if (kn) mark.setAttribute('data-frei', ''); else setMark(mark, 'open');
      var sr = el('span', { class: 'k-sr', text: kn ? ' (freiwillig)' : ' (offen)' });
      var name = el('span', { class: 'lab__name' }, [el('span', { class: 'lab__nm', text: title })]);
      if (meta) {
        var metaEl = el('span', { class: 'lab__meta' });
        if (st) { metaEl.appendChild(stars(t.getAttribute('data-stars'))); metaEl.appendChild(el('span', { class: 'k-sr', text: starLabel(t.getAttribute('data-stars')) + (metaMin ? ', ' : '') })); }
        if (metaMin) metaEl.appendChild(document.createTextNode(metaMin));
        name.appendChild(metaEl);
      }
      var a = el('a', { class: 'lab__item', href: '#' + t.id }, [mark, name, sr]);
      ol.appendChild(el('li', null, [a]));
      items[t.id] = { a: a, mark: mark, sr: sr };
    });
    if (part !== 'P') listBox.appendChild(h);   /* „Aufgaben“ steht schon im Kopf der Liste */
    listBox.appendChild(ol);
  });

  /* Ist die Programmieraufgabe der Station gelöst, wird „Weiter“ der rote Hauptknopf (Prüfen wird dafür in aufgaben.js zweitrangig) */
  function refreshPager() {
    if (current < 0) return;
    var t = tasks[current];
    var fertig = t.classList.contains('l-task--flaeche') && statusOf(t) === 'done';
    if (next) next.classList.toggle('k-btn--ghost', !fertig);
    if (nach) nach.classList.toggle('is-dran', fertig);
  }

  function refreshStatus() {
    tasks.forEach(function (t) {
      var s = statusOf(t), it = items[t.id];
      if (!it) return;
      if (istKnobel(t) && s !== 'done') {
        /* Freiwillige Knobelaufgabe, noch nicht gelöst: kein Status in der Liste (nichts soll nach offener Pflicht aussehen) */
        it.mark.textContent = '';
        it.a.setAttribute('data-status', 'frei');
        it.sr.textContent = ' (freiwillig)';
      } else {
        setMark(it.mark, s);
        it.a.setAttribute('data-status', s);
        it.sr.textContent = ' (' + (istKnobel(t) ? 'freiwillig, ' : '') + (statusNodes(t).length ? MARK_TXT[s] : (s === 'done' ? 'angesehen' : 'offen')) + ')';
      }
      if (t._stat) {
        t._stat.textContent = '';
        if (s === 'done' && statusNodes(t).length) { t._stat.appendChild(document.createTextNode(' · gelöst')); t._stat.appendChild(window.KIcon('check')); }
        else if (s === 'part') t._stat.textContent = ' · begonnen';
      }
    });
    refreshPager();
    // Kompakte Fortschrittsangabe für die eingeklappte Leiste („3/11“)
    if (countEl) {
      var zaehl = countable(lab), geloest = bucket('aufg');
      var fertig = zaehl.filter(function (n) { return geloest[n.getAttribute('data-id')]; }).length;
      countEl.textContent = '';
      countEl.appendChild(el('span', { 'aria-hidden': 'true', text: fertig + '/' + zaehl.length }));
      countEl.appendChild(el('span', { class: 'k-sr', text: fertig + ' von ' + zaehl.length + ' Aufgaben gelöst' }));
    }
  }

  /* ── Aufgabenliste: Überlagerung unter dem Knopf „5/8“ ───── */
  var listNav = $('.lab__list', lab), listeBtn = $('[data-lab-liste]');
  var countEl = $('[data-lab-count]');
  var schleier = el('div', { class: 'app-schleier', hidden: '' });
  lab.appendChild(schleier);
  function liste(auf, fokusZurueck) {
    if (!listNav || !listeBtn) return;
    if (auf === listNav.hasAttribute('data-offen')) return;
    listNav.toggleAttribute('data-offen', auf);
    schleier.hidden = !auf;
    listeBtn.setAttribute('aria-expanded', auf ? 'true' : 'false');
    if (auf) {
      var akt = $('[aria-current="page"]', listNav) || $('.lab__item', listNav);
      if (akt) { akt.scrollIntoView({ block: 'nearest' }); akt.focus({ preventScroll: true }); }
    } else if (fokusZurueck) listeBtn.focus();
  }
  if (listeBtn) listeBtn.addEventListener('click', function () { liste(!listNav.hasAttribute('data-offen')); });
  schleier.addEventListener('click', function () { liste(false); });
  if (listNav) {
    listNav.addEventListener('click', function (e) { if (e.target.closest('.lab__item, [data-lab-zu]')) liste(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && listNav.hasAttribute('data-offen')) { e.preventDefault(); liste(false, true); } });
  }

  /* ── Anzeigen ────────────────────────────────────────────── */
  var prev = $('#lab-prev'), next = $('#lab-next');
  var vor = $('[data-lab-vor]'), nach = $('[data-lab-nach]');
  var main = $('.lab__main', lab);
  /* Blättern und „Nächster Schritt“ rollen mit der Aufgabe: unten in der linken Spalte bzw. am Ende der Station */
  var fuss = el('div', { class: 'l-fuss' });
  anhaengen(fuss, [$('.lab__pager', lab), $('.app-weiter')]);
  var ersteKnobel = null;
  tasks.forEach(function (t) { if (!ersteKnobel && istKnobel(t)) ersteKnobel = t; });
  var knobelHinweis = null;
  if (ersteKnobel && next && next.parentNode) {
    var knobelLink = el('a', { href: '#' + ersteKnobel.id, text: ersteKnobel.getAttribute('data-gruppe') === 'roboter' ? 'Zur Roboterwelt' : 'Extra ansehen' });
    knobelHinweis = el('p', { class: 'lab__knobelhint', id: 'lab-knobelhint' }, ['Das war die letzte Pflichtaufgabe. Wenn du Lust auf mehr hast, gibt es noch ' + (ersteKnobel.getAttribute('data-gruppe') === 'roboter' ? 'Roboteraufträge und ' : '') + 'Extra-Aufgaben (freiwillig). ', knobelLink]);
    knobelHinweis.hidden = true;
    next.parentNode.appendChild(knobelHinweis);
  }
  function show(id, initial) {
    var i = index[id];
    if (i === undefined) i = 0;
    if (i === current) return;
    current = i;
    tasks.forEach(function (t, k) { t.hidden = k !== i; });
    var t = tasks[i];
    Object.keys(items).forEach(function (k) {
      var it = items[k];
      if (k === t.id) it.a.setAttribute('aria-current', 'page'); else it.a.removeAttribute('aria-current');
    });
    liste(false);
    ($('.l-split:not([hidden]) .l-lese', t) || main).appendChild(fuss);
    // Zurück / Weiter
    function setLink(a, k, dir) {
      if (!a) return;
      if (k < 0 || k >= tasks.length) { a.hidden = true; return; }
      a.hidden = false;
      a.setAttribute('href', '#' + tasks[k].id);
      a.textContent = '';
      a.appendChild(el('span', { class: 'lab__pagerdir', text: dir < 0 ? '← Zurück' : 'Weiter →' }));
      a.appendChild(el('span', { class: 'lab__pagerto', text: tasks[k].getAttribute('data-title') }));
    }
    setLink(prev, i - 1, -1); setLink(next, i + 1, 1);
    [[vor, i - 1, 'Vorige Aufgabe: '], [nach, i + 1, 'Nächste Aufgabe: ']].forEach(function (x) {
      var k = x[0], ziel = tasks[x[1]];
      if (!k) return;
      if (ziel) { k.setAttribute('href', '#' + ziel.id); k.removeAttribute('aria-disabled'); k.setAttribute('aria-label', x[2] + ziel.getAttribute('data-title')); }
      else { k.removeAttribute('href'); k.setAttribute('aria-disabled', 'true'); }
    });
    refreshPager();
    // Nach der letzten Pflichtstation führt „Weiter“ nicht stillschweigend in die freiwilligen Knobelaufgaben
    var vorKnobel = !istKnobel(t) && !!tasks[i + 1] && istKnobel(tasks[i + 1]);
    if (vorKnobel && next) next.hidden = true;
    if (knobelHinweis) knobelHinweis.hidden = !vorKnobel;
    document.title = t.getAttribute('data-title') + ' · ' + BASE_TITLE;
    if (!statusNodes(t).length && t.getAttribute('data-seen') !== 'manual' && markSeen(t.id)) refreshStatus();
    messen(t);
    if (!initial) {
      main.scrollTop = 0;
      var h = $('.l-task__title', t);
      if (h) { try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
    }
  }

  function fromHash(initial) {
    var id = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    show(index[id] !== undefined ? id : tasks[0].id, initial);
  }
  window.addEventListener('hashchange', function () { fromHash(false); });
  document.addEventListener('kurs:progress', refreshStatus);
  // Code-Review gilt erst nach „Auflösen“ als erledigt. Ist die Auflösung noch gesperrt, zählt das abgegebene Markieren.
  $$('[data-seen="manual"] [data-mirror-check]', lab).forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.closest('.k-mirror');
      if (b.getAttribute('aria-disabled') === 'true' && m && !m.querySelector('.k-line[aria-pressed="true"]')) return;
      var sec = b.closest('.l-task'); if (sec && markSeen(sec.id)) refreshStatus();
    });
  });

  setzeAnteil(anteil);
  refreshStatus();
  fromHash(true);
  /* Die Bedienteile der Aufgaben entstehen erst mit DOMContentLoaded (aufgaben.js, pap-editor.js): danach aufteilen */
  function aufteilen() {
    tasks.forEach(baueFlaeche);
    setzeAnteil(anteil);
    var t = tasks[current];
    ($('.l-split:not([hidden]) .l-lese', t) || main).appendChild(fuss);
    refreshPager();
    messen(t);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aufteilen); else aufteilen();

  /* ── Bildschirmtastatur: Kopf, Titel und Ausgabe klappen weg, darüber eine Zeile mit den Zeichen für Python ── */
  var vv = window.visualViewport;
  var html = document.documentElement;
  var ZEICHEN = [['Einzug', '    ', 'Einrücken'], [':'], ['('], [')'], ['"'], ['='], ['<'], ['>'], ['←', -1, 'Cursor nach links'], ['→', 1, 'Cursor nach rechts']];
  var zeichen = el('div', { class: 'l-zeichen', role: 'toolbar', 'aria-label': 'Zeichen einfügen', hidden: '' });
  function feldMitFokus() {
    var a = document.activeElement;
    return a && lab.contains(a) && a.matches('.cm-content, textarea, input:not([type="checkbox"]):not([type="radio"])') && !a.readOnly ? a : null;
  }
  function ansicht(a) {
    var t = $$('textarea.ke-source', lab).filter(function (ta) { var c = window.KursEditor && window.KursEditor.controller(ta); return c && c.view && c.view.contentDOM === a; })[0];
    return t ? window.KursEditor.controller(t).view : null;
  }
  function tippe(was) {
    var a = feldMitFokus();
    if (!a) return;
    var view = ansicht(a);
    if (view) {
      var sel = view.state.selection.main;
      if (typeof was === 'number') view.dispatch({ selection: { anchor: Math.max(0, Math.min(view.state.doc.length, sel.head + was)) }, scrollIntoView: true });
      else view.dispatch(Object.assign(view.state.replaceSelection(was), { scrollIntoView: true, userEvent: 'input.type' }));
    } else {
      var von = a.selectionStart, bis = a.selectionEnd;
      if (typeof was === 'number') { var p = Math.max(0, von + was); a.setSelectionRange(p, p); }
      else { a.setRangeText(was, von, bis, 'end'); a.dispatchEvent(new Event('input', { bubbles: true })); }
    }
  }
  ZEICHEN.forEach(function (z) {
    var b = el('button', { type: 'button', class: 'l-zeichen__knopf', text: z[0] });
    if (z[2]) b.setAttribute('aria-label', z[2]);
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); });   // der Fokus bleibt im Feld, die Tastatur offen
    b.addEventListener('click', function () { tippe(z[1] === undefined ? z[0] : z[1]); });
    zeichen.appendChild(b);
  });
  document.body.appendChild(zeichen);
  function tastatur() {
    if (!vv) return;
    var a = feldMitFokus();
    var offen = !!a && vv.scale < 1.1 && vv.height < window.innerHeight * 0.75;
    var war = html.classList.contains('kbd-offen');
    html.classList.toggle('kbd-offen', offen);
    zeichen.hidden = !offen;
    if (!offen) return;
    html.style.setProperty('--vv-oben', vv.offsetTop + 'px');
    html.style.setProperty('--vv-hoehe', vv.height + 'px');
    if (war) return;
    requestAnimationFrame(function () {
      var view = ansicht(a);
      if (view) { view.requestMeasure(); view.dispatch({ scrollIntoView: true }); } else a.scrollIntoView({ block: 'center' });
    });
  }
  if (vv) {
    vv.addEventListener('resize', tastatur);
    vv.addEventListener('scroll', tastatur);
    document.addEventListener('focusin', tastatur);
    document.addEventListener('focusout', function () { setTimeout(tastatur, 0); });
    /* Ausführen und Prüfen schließen die Tastatur, damit die Ausgabe zu sehen ist */
    lab.addEventListener('click', function (e) {
      var a = feldMitFokus();
      if (a && html.classList.contains('kbd-offen') && e.target.closest('.a-bar button')) a.blur();
    });
  }

  window.KursLabor = { show: function (id) { location.hash = '#' + id; }, status: statusOf, refresh: refreshStatus };
})();
