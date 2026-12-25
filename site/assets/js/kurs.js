/* =============================================================
   kurs.js – Fortschritt, Quiz-Engine, Python-Runner (Pyodide), Aufdecken
   Kein Framework, kein Build. Seite funktioniert auch ohne localStorage.
   ============================================================= */
(function () {
  'use strict';

  var PYODIDE_VERSION = 'v0.26.4';
  /* Selbst gehostet (Lern-App): window.KURS_PYODIDE_BASIS (absolute URL, Schrägstrich am Ende); sonst CDN wie bisher */
  var PYODIDE_LOKAL = !!window.KURS_PYODIDE_BASIS;
  var PYODIDE_BASE = window.KURS_PYODIDE_BASIS || ('https://cdn.jsdelivr.net/pyodide/' + PYODIDE_VERSION + '/full/');

  /* ── Hilfsfunktionen ─────────────────────────────────────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  /* ── (a) Speicher über KursSpeicher (speicher.js) ───────── */
  var Store = {
    /* über KursSpeicher (speicher.js): Pfad inf-mb/<lektion>/<schluessel> */
    get: function (lesson, key) {
      return window.KursSpeicher.sofort.lesen(window.KursSpeicher.pfad(lesson, key));
    },
    set: function (lesson, key, value) {
      var p = window.KursSpeicher.pfad(lesson, key);
      if (value === null || value === undefined) window.KursSpeicher.sofort.loeschen(p);
      else window.KursSpeicher.sofort.schreiben(p, value);
    }
  };

  /* ── Bearbeitungsstand (Quiz, Vorhersage, Fehlersuche; Schlüssel siehe docs/app/ARCHITEKTUR.md, 4.4a) ──
     Ein Eintrag je Frage, Vorhersage oder Fehlersuche, entprellt gespeichert, beim Laden wiederhergestellt.
     Vorhersage und Fehlersuche haben keine eigene Kennung: Der Schlüssel enthält eine Kennung ihres Inhalts,
     ändert sich der Text, beginnt die Aufgabe von vorn. */
  var KEIN_STAND = { pfad: '', lesen: function () {}, aendern: function () {}, sichern: function () {}, loeschen: function () {}, wiederherstellen: function () {} };
  function stand(schluessel) {
    var l = document.body.getAttribute('data-lesson');
    return l && window.KursSpeicher && window.KursSpeicher.stand ? window.KursSpeicher.stand(l, schluessel) : KEIN_STAND;
  }
  function kurzHash(t) { return window.KursSpeicher && window.KursSpeicher.hash ? window.KursSpeicher.hash(t) : String(String(t).length); }

  /* ── Lernprotokoll (app/protokoll.js; fehlt es, passiert nichts) ── */
  function protokoll(was, id, info) {
    var P = window.KursProtokoll;
    if (!P || !P[was]) return;
    try { P[was](document.body.getAttribute('data-lesson'), id, info); } catch (e) { /* die Aufgabe läuft auch ohne */ }
  }

  /* ── Fortschritt pro Abschnitt ───────────────────────────── */
  function doneSections(lesson) { return Store.get(lesson, 'done') || {}; }

  function updateProgress(lesson) {
    var sections = $$('.k-section[data-section]');
    var done = doneSections(lesson);
    var n = 0;
    sections.forEach(function (s) {
      var id = s.getAttribute('data-section');
      if (done[id]) n++;
      var link = $('.k-toc a[href="#' + id + '"]');
      if (link) link.classList.toggle('is-done', !!done[id]);
    });
    var pct = sections.length ? Math.round(100 * n / sections.length) : 0;
    $$('[data-progress-for="' + lesson + '"]').forEach(function (p) {
      var fill = $('.k-progress__fill', p);
      var txt = $('.k-progress__text', p);
      var bar = $('.k-progress__bar', p);
      if (fill) fill.style.width = pct + '%';
      if (txt) txt.textContent = n + ' von ' + sections.length + ' Abschnitten';
      if (bar) { bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100'); bar.setAttribute('aria-valuenow', String(pct)); bar.setAttribute('aria-label', 'Fortschritt ' + (window.KursTermine ? window.KursTermine.lang(lesson.toUpperCase()) : lesson.toUpperCase())); }
    });
  }

  /* Abschnitt automatisch erledigt: Das Ende (.k-done) war sichtbar UND der Abschnitt war insgesamt mindestens
     LESEZEIT Sekunden zu mindestens 30 % im Bild (Tab im Hintergrund zählt nicht). Der Selbstcheck (Abschnitt mit
     .k-quiz) gilt stattdessen als erledigt, wenn jede Frage einmal geprüft wurde (initQuiz ruft sec._markDone).
     „Rückgängig“ merkt sich den Abschnitt unter dem Schlüssel done-aus (Karte Abschnitt -> 1), damit die
     Automatik ihn nicht gleich wieder markiert; der Schlüssel done bleibt unverändert (Heute und Lernpfad zählen ihn).
     Prüfskripte können die Lesezeit mit window.KURS_LESEZEIT (Sekunden, vor kurs.js) verkürzen. */
  function lesezeitSek() { return typeof window.KURS_LESEZEIT === 'number' ? window.KURS_LESEZEIT : 20; }
  function abschnittsName(sec) {
    var h = $('.k-section__title', sec) || $('h2', sec);
    return h ? h.textContent.replace(/\s+/g, ' ').trim() : 'Abschnitt';
  }

  function initProgress() {
    var lesson = document.body.getAttribute('data-lesson');
    if (!lesson) return;
    var refs = {};   // id -> {sec, box, zeit, endeGesehen, sichtbar, setze}
    function ausKarte() { return Store.get(lesson, 'done-aus') || {}; }
    function schreibe(id, an, aus) {
      var d = doneSections(lesson);
      if (an) d[id] = 1; else delete d[id];
      Store.set(lesson, 'done', d);
      var a = ausKarte();
      if (aus === true) a[id] = 1; else if (aus === false) delete a[id];
      Store.set(lesson, 'done-aus', Object.keys(a).length ? a : null);
    }
    $$('.k-section[data-section]').forEach(function (sec) {
      var id = sec.getAttribute('data-section');
      var inner = $('.k-section__inner', sec) || sec;
      var hatQuiz = !!$('.k-quiz', sec);
      var ref = refs[id] = { sec: sec, zeit: 0, endeGesehen: false, sichtbar: false, hatQuiz: hatQuiz };
      var box = el('div', { class: 'k-done' });
      var line = el('p', { class: 'k-done__status' });
      var btn = el('button', { type: 'button', class: 'k-btn k-btn--link k-btn--small' });
      box.appendChild(line);
      function ist() { return !!doneSections(lesson)[id]; }
      function zeige() {
        line.textContent = '';
        if (ist()) {
          line.classList.add('is-done');
          line.appendChild(window.KIcon('check'));
          line.appendChild(document.createTextNode('Abschnitt erledigt · '));
          btn.textContent = 'Rückgängig';
        } else {
          line.classList.remove('is-done');
          line.appendChild(document.createTextNode(hatQuiz ? 'Wird als erledigt markiert, wenn du alle Fragen geprüft hast. ' : 'Wird als erledigt markiert, wenn du bis hier gelesen hast. '));
          btn.textContent = 'Jetzt erledigt';
        }
        line.appendChild(btn);
      }
      /* an=true: manuell (hebt die Sperre auf) oder automatisch (null: Sperre unverändert); an=false: Rückgängig, sperrt die Automatik */
      function setze(an, manuell) {
        if (ist() === an) return;
        schreibe(id, an, an ? (manuell ? false : null) : true);
        zeige(); updateProgress(lesson);
        announce(abschnittsName(sec) + (an ? ': Abschnitt als erledigt markiert.' : ': Markierung zurückgenommen.'));
      }
      ref.setze = setze;
      btn.addEventListener('click', function () { var war = ist(); setze(!war, !war); btn.focus(); });
      zeige();
      /* Selbstcheck meldet sich hier (siehe initQuiz); nach „Rückgängig“ nicht erneut automatisch */
      sec._markDone = function () {
        if (!ausKarte()[id] && !ist()) setze(true, false);
      };
      inner.appendChild(box);
      ref.box = box;
    });
    updateProgress(lesson);

    /* Lesen erkennen: nur Abschnitte ohne Selbstcheck, noch nicht erledigt und nicht zurückgenommen */
    if ('IntersectionObserver' in window) {
      var offen = Object.keys(refs).filter(function (id) { return !refs[id].hatQuiz && !doneSections(lesson)[id] && !ausKarte()[id]; });
      if (offen.length) {
        var endeIo = new IntersectionObserver(function (es) {
          es.forEach(function (en) {
            if (!en.isIntersecting) return;
            offen.forEach(function (id) { if (refs[id].box === en.target) refs[id].endeGesehen = true; });
            endeIo.unobserve(en.target);
          });
        });
        var secIo = new IntersectionObserver(function (es) {
          es.forEach(function (en) { offen.forEach(function (id) { if (refs[id].sec === en.target) refs[id].sichtbar = en.isIntersecting; }); });
        });
        offen.forEach(function (id) { endeIo.observe(refs[id].box); secIo.observe(refs[id].sec); });
        var tick = setInterval(function () {
          if (document.visibilityState !== 'visible') return;   // Tab im Hintergrund: Zeit steht
          var vh = window.innerHeight || document.documentElement.clientHeight;
          var uebrig = 0;
          offen.forEach(function (id) {
            var r = refs[id];
            if (r.fertig) return;
            if (doneSections(lesson)[id] || ausKarte()[id]) { r.fertig = true; return; }
            uebrig++;
            if (!r.sichtbar) return;
            var b = r.sec.getBoundingClientRect();
            var sicht = Math.min(b.bottom, vh) - Math.max(b.top, 0);
            if (sicht >= Math.min(.3 * b.height, .3 * vh)) r.zeit += 1;   // mind. 30 % des Abschnitts (bei sehr langen: 30 % des Fensters)
            if (r.endeGesehen && r.zeit >= lesezeitSek()) { r.fertig = true; r.setze(true, false); }
          });
          if (!uebrig) clearInterval(tick);
        }, 1000);
      }
    }

    // aktive Sprungmarke
    if ('IntersectionObserver' in window) {
      var links = $$('.k-toc a[href^="#"]');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
            links.forEach(function (a) { if (a.classList.contains('is-active')) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
          }
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      $$('.k-section[id]').forEach(function (s) { io.observe(s); });
    }
  }

  function initIndexProgress() {
    $$('[data-lesson-progress]').forEach(function (n) {
      var lesson = n.getAttribute('data-lesson-progress');
      var total = parseInt(n.getAttribute('data-total') || '7', 10);
      var c = Object.keys(doneSections(lesson)).length;
      if (c > 0) { n.textContent = 'Theorie: ' + c + ' von ' + total + ' Abschnitten erledigt'; n.hidden = false; }
    });
  }

  /* ── Lösungsfreigabe (app/loesungen.js; ohne sie ist alles sichtbar) ── */
  /* ort: die Aufgabe. Liegt sie in „Zu Hause“ (data-part="B"), gilt das spätere Datum */
  function loesungFrei(ort) { var L = window.KursLoesung; return !L || L.frei(ort); }
  function abText(ort) { var L = window.KursLoesung; return L ? L.abText(ort) : ''; }
  function beiFreigabe(fn) { var L = window.KursLoesung; if (L) L.an(fn); }
  function sperrKnopf(b, ort) {
    var frei = loesungFrei(ort);
    b.setAttribute('aria-disabled', frei ? 'false' : 'true');
    b.title = frei ? '' : abText(ort);
  }

  /* ── (d) Aufdeck-Knöpfe ──────────────────────────────────── */
  function initReveal() {
    $$('[data-reveal]').forEach(function (btn) {
      var target = document.getElementById(btn.getAttribute('data-reveal'));
      if (!target) return;
      var showTxt = btn.getAttribute('data-label-show') || btn.textContent.trim();
      var hideTxt = btn.getAttribute('data-label-hide') || 'Lösung verbergen';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', target.id);
      target.hidden = true;
      var sperre = el('span', { class: 'loes-sperre', role: 'status' });
      btn.parentNode.insertBefore(sperre, btn.nextSibling);
      function stelle() {
        sperrKnopf(btn, btn);
        sperre.textContent = loesungFrei(btn) ? '' : abText(btn);
        if (!loesungFrei(btn)) { target.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.textContent = showTxt; }
      }
      stelle(); beiFreigabe(stelle);
      btn.addEventListener('click', function () {
        if (!loesungFrei(btn)) return;
        var open = target.hidden;
        target.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.textContent = open ? hideTxt : showTxt;
      });
    });
  }

  /* ── (b) Quiz-Engine ─────────────────────────────────────── */
  function parseNum(s) {
    s = String(s).replace(/[\s '’]/g, '').replace(/,/g, '.');
    if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, '');
    if (s === '' || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN;
    return parseFloat(s);
  }
  function normOut(s) {
    return String(s).replace(/\r/g, '').split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean).join('\n');
  }

  /* Reihenfolge mischen: Fragen und Antworten stehen bei jedem Aufruf anders, damit sich aus der
     Position nichts ablesen lässt. Die Knoten tauschen nur ihre Plätze; was sonst zwischen ihnen steht,
     bleibt, wo es ist. Für Prüfskripte abschaltbar: window.KURS_NICHT_MISCHEN = true (vor kurs.js). */
  function mische(knoten) {
    if (window.KURS_NICHT_MISCHEN || knoten.length < 2) return knoten;
    var plaetze = knoten.map(function (n) { var m = document.createComment(''); n.parentNode.insertBefore(m, n); return m; });
    var neu = knoten.slice();
    for (var i = neu.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = neu[i]; neu[i] = neu[j]; neu[j] = t; }
    neu.forEach(function (n, k) { plaetze[k].parentNode.replaceChild(n, plaetze[k]); });
    return neu;
  }

  function initQuiz(quiz) {
    var qs = mische($$('.k-q', quiz));
    var scoreBox = $('[data-score]', quiz);
    var lesson = document.body.getAttribute('data-lesson');
    var quizId = quiz.getAttribute('data-quiz') || 'quiz';
    var state = {}; // id -> {answered, pts}
    var total = 0, stelleWieder = false;
    qs.forEach(function (q) { total += parseFloat(q.getAttribute('data-points') || '1'); });

    function renderScore() {
      var got = 0, answered = 0;
      Object.keys(state).forEach(function (k) { if (state[k].answered) { answered++; got += state[k].pts; } });
      if (scoreBox) {
        scoreBox.innerHTML = '';
        scoreBox.appendChild(el('span', { class: 'k-score__val', text: got + ' / ' + total + ' Punkte' }));
        var pct = total ? Math.round(100 * got / total) : 0;
        var msg = answered < qs.length
          ? answered + ' von ' + qs.length + ' Aufgaben bearbeitet. Punkte gibt es nur für den ersten Versuch.'
          : (pct >= 50 ? 'Bestanden (' + pct + ' %). ' : 'Noch unter 50 % (' + pct + ' %). ') + (got < total ? 'Schau dir die Erklärungen zu den Aufgaben ohne volle Punktzahl nochmal an.' : 'Volle Punktzahl.');
        scoreBox.appendChild(el('span', { text: msg, role: 'status' }));
      }
      if (lesson && answered === qs.length && qs.length && !stelleWieder) {
        Store.set(lesson, 'quiz-' + quizId, { got: got, total: total });
        var sec = quiz.closest('.k-section');
        if (sec && sec._markDone) sec._markDone();
      }
    }

    qs.forEach(function (q, idx) {
      var type = q.getAttribute('data-type');
      var pts = parseFloat(q.getAttribute('data-points') || '1');
      var id = q.getAttribute('data-id') || ('q' + idx);
      var akteId = 'quiz.' + quizId + '.' + id;
      q.setAttribute('data-akte', akteId);
      state[id] = { answered: false, pts: 0, tries: 0 };
      var explSrc = $('.k-q__expl', q);
      var explHTML = explSrc ? explSrc.innerHTML : '';
      if (explSrc) explSrc.hidden = true;
      var fb = el('div', { class: 'k-q__fb', role: 'status', 'aria-live': 'polite', tabindex: '-1', hidden: '' });
      /* Unsichtbar dahinter liegt die Erklärung und hält ihren Platz frei: nichts rutscht, wenn sie erscheint */
      var platz = el('div', { class: 'k-q__platz' }), mass = el('div', { class: 'k-q__mass', 'aria-hidden': 'true' });
      mass.innerHTML = '<strong>Richtig.</strong>' + (type !== 'mc' ? '<div>Lösung</div>' : '') + '<div>' + explHTML + '</div>';
      $$('[id]', mass).forEach(function (n) { n.removeAttribute('id'); });
      platz.appendChild(fb); platz.appendChild(mass);
      platz.appendChild(el('span', { class: 'k-q__nr', text: 'Frage ' + (idx + 1) + ' von ' + qs.length }));
      var fuss = el('footer', { class: 'k-karte__fuss' });
      var actions = el('div', { class: 'k-q__actions' });
      var checkBtn = el('button', { type: 'button', class: 'k-btn k-btn--small', text: 'Prüfen', 'aria-disabled': 'true' });
      var retryBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--link', text: 'Nochmal versuchen', hidden: '' });
      var loesungBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--link', text: 'Lösung zeigen', hidden: '' });
      actions.appendChild(checkBtn); actions.appendChild(retryBtn); actions.appendChild(loesungBtn);
      var getAnswer, markOptions, markWrongOnly, leereAntwort, lockInputs, setAnswer, optTexte = '';
      /* Bearbeitungsstand: frage:<quiz>.<frage> = {v, f, p (Punkte im ersten Versuch), a (mc: gewählte Antworten in Reihenfolge der Vorlage; sonst Text), ok, o (zum Nochmal-Versuch geöffnet)} */
      var stFrage = lesson ? stand('frage:' + quizId + '.' + id) : KEIN_STAND;

      if (type === 'mc') {
        var list = $('.k-q__options', q);
        var vorlage = $$('li', list);
        optTexte = vorlage.map(function (li) { return li.textContent.trim() + (li.hasAttribute('data-correct') ? '+' : ''); }).join('\n');
        var items = mische(vorlage.slice());
        var multi = items.filter(function (li) { return li.hasAttribute('data-correct'); }).length > 1;
        var fs = el('fieldset');
        fs.appendChild(el('legend', { class: 'k-sr', text: 'Antwortmöglichkeiten' }));
        var inputs = [];
        items.forEach(function (li, i) {
          var inp = el('input', { type: multi ? 'checkbox' : 'radio', name: quizId + '-' + id, id: quizId + '-' + id + '-' + i });
          var lab = el('label', { class: 'k-q__opt', 'for': inp.id });
          lab.appendChild(inp);
          var span = el('span'); span.innerHTML = li.innerHTML; lab.appendChild(span);
          lab._correct = li.hasAttribute('data-correct');
          inputs.push({ inp: inp, lab: lab, nr: vorlage.indexOf(li) });
          fs.appendChild(lab);
        });
        list.replaceWith(fs);
        getAnswer = function () {
          var sel = inputs.filter(function (o) { return o.inp.checked; });
          if (!sel.length) return null;
          var ok = inputs.every(function (o) { return o.inp.checked === o.lab._correct; });
          return { ok: ok, a: sel.map(function (o) { return o.nr; }).sort(function (x, y) { return x - y; }) };
        };
        markOptions = function () { inputs.forEach(function (o) { o.lab.classList.toggle('is-right', o.lab._correct); o.lab.classList.toggle('is-wrong', o.inp.checked && !o.lab._correct); }); };
        markWrongOnly = function () { inputs.forEach(function (o) { o.lab.classList.toggle('is-wrong', o.inp.checked && !o.lab._correct); }); };
        leereAntwort = function () { inputs.forEach(function (o) { o.inp.checked = false; }); };
        lockInputs = function (lock) { inputs.forEach(function (o) { o.inp.disabled = lock; if (!lock) { o.lab.classList.remove('is-right', 'is-wrong'); } }); };
        setAnswer = function (a) {
          if (!Array.isArray(a) || !a.every(function (n) { return n >= 0 && n < inputs.length && n === Math.floor(n); })) return false;
          inputs.forEach(function (o) { o.inp.checked = a.indexOf(o.nr) >= 0; });
          return true;
        };
        q.appendChild(fs); // ensure position
        fuss.appendChild(platz); fuss.appendChild(actions); q.appendChild(fuss);
      } else {
        var input = el('input', { type: 'text', class: 'k-q__input', id: quizId + '-' + id + '-in', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
        var label = el('label', { 'for': input.id, class: 'k-sr', text: 'Deine Antwort' });
        var row = el('div'); row.appendChild(label); row.appendChild(input);
        fuss.appendChild(platz); fuss.appendChild(actions); q.appendChild(row); q.appendChild(fuss);
        var ans = q.getAttribute('data-answer') || '';
        if (type === 'num') {
          input.setAttribute('inputmode', 'decimal');
          input.setAttribute('placeholder', q.getAttribute('data-unit') ? 'Zahl in ' + q.getAttribute('data-unit') : 'Zahl');
        } else {
          input.setAttribute('placeholder', 'Ausgabe wie in Python');
        }
        input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); checkBtn.click(); } });
        getAnswer = function () {
          var v = input.value;
          if (!v.trim()) return null;
          if (type === 'num') {
            var x = parseNum(v), target = parseFloat(ans);
            var tol = parseFloat(q.getAttribute('data-tol') || '0');
            var rel = parseFloat(q.getAttribute('data-tol-rel') || '0');
            if (isNaN(x)) return { ok: false, invalid: true };
            return { ok: Math.abs(x - target) <= Math.max(tol, Math.abs(target) * rel) + 1e-12, a: v };
          }
          var mine = normOut(v);
          return { ok: ans.split('|').some(function (a) { return normOut(a.replace(/\\n/g, '\n')) === mine; }), a: v };
        };
        markOptions = function (ok) { input.style.borderColor = ok ? 'var(--k-ok)' : 'var(--k-bad)'; };
        leereAntwort = function () { input.value = ''; };
        lockInputs = function (lock) { input.readOnly = lock; if (!lock) input.style.borderColor = ''; };
        setAnswer = function (a) { if (typeof a !== 'string') return false; input.value = a; return true; };
        optTexte = ans;
      }
      /* „Prüfen“ wird erst kräftig, wenn etwas gewählt oder getippt ist */
      function pruefbar() { checkBtn.setAttribute('aria-disabled', getAnswer() ? 'false' : 'true'); }
      q.addEventListener('input', pruefbar); q.addEventListener('change', pruefbar);
      var frageF = kurzHash([type, q.getAttribute('data-answer') || '', q.getAttribute('data-points') || '', q.getAttribute('data-tol') || '', q.getAttribute('data-tol-rel') || '', optTexte].join('|'));
      /* Zwei Stufen: Beim ersten falschen Prüfen sieht man nur, was man selbst falsch gewählt hat (Lösung und Erklärung bleiben
         verborgen, damit man sich erst erinnern muss). Erst das zweite Prüfen oder „Lösung zeigen“ löst auf.
         phase 0 = frisch, 1 = erster Versuch falsch, 2 = aufgelöst. Punkte zählen nur für den ersten Versuch. */
      var letzter = null, offen = false, phase = 0;
      var wartet = null;   // Ergebnis, das aufgelöst werden soll, sobald die Lösungen freigegeben sind
      function frageStand() {
        if (!state[id].answered || !letzter) return null;
        var o = { v: 1, f: frageF, p: state[id].pts, ok: letzter.ok ? 1 : 0 };
        if (phase === 1) o.s = 1;   // Lösung noch verborgen (ältere Stände ohne s: aufgelöst)
        if (offen) o.o = 1; else o.a = letzter.a;
        return o;
      }
      function sichere() { if (!stelleWieder) stFrage.aendern(frageStand); }
      function koepfe(text, ok, pointsTxt) {
        fb.hidden = false;
        fb.className = 'k-q__fb ' + (ok ? 'is-right' : 'is-wrong');
        fb.innerHTML = '';
        var fbHead = el('strong');
        fbHead.appendChild(window.KIcon(ok ? 'check' : 'x'));
        fbHead.appendChild(document.createTextNode(' ' + text + (pointsTxt || '')));
        fb.appendChild(fbHead);
      }
      function nurFalsches() {
        if (type === 'mc') markWrongOnly(); else markOptions(false);
      }
      /* Solange gesperrt ist, steht der Satz mit dem Tag gleich in der Rückmeldung (nichts springt beim Klick) */
      function sperrZeile() {
        var z = $('.k-q__sperre', fb);
        if (loesungFrei(q)) { if (z) fb.removeChild(z); if (!fb.firstChild) fb.hidden = true; return; }
        if (!z) fb.appendChild(z = el('p', { class: 'k-q__sperre k-small k-muted' }));
        z.textContent = 'Lösung: ' + abText(q);
      }
      /* Erster Versuch falsch: nur Falsches markieren, kein Hinweis auf die Lösung */
      function ersterFehler(pointsTxt) {
        phase = 1; offen = false;
        lockInputs(true); nurFalsches();
        koepfe('Nicht ganz. Versuch es noch einmal.', false, pointsTxt);
        sperrZeile();
        checkBtn.hidden = true; retryBtn.hidden = false; loesungBtn.hidden = false;
      }
      /* Aufgelöst: richtige Antworten und Erklärung zeigen. art: erst | zweit | loesung */
      function aufloesen(res, art, pointsTxt) {
        phase = 2; offen = false; wartet = null;
        lockInputs(true); markOptions(res.ok);
        var text = res.ok ? (art === 'erst' ? 'Richtig.' : 'Richtig im zweiten Versuch.') : (art === 'loesung' ? 'So sieht die Lösung aus.' : 'Nicht ganz.');
        koepfe(text, res.ok, pointsTxt);
        if (!res.ok && type !== 'mc' && ans) {
          var l = ans.split('|')[0].replace(/\\n/g, '\n');
          fb.appendChild(el('div', { text: 'Lösung: ' + l + (q.getAttribute('data-unit') && type === 'num' ? ' ' + q.getAttribute('data-unit') : '') }));
        }
        if (explHTML) { var d = el('div'); d.innerHTML = explHTML; fb.appendChild(d); }
        checkBtn.hidden = true; retryBtn.hidden = true; loesungBtn.hidden = true;
        var anker = stelleWieder ? null : actions;
        setTimeout(function () { releasePres(q, anker); }, 0);
      }
      /* Eingabe wieder frei und leer: zweiter Versuch */
      function neuerVersuch() {
        lockInputs(false); leereAntwort(); pruefbar();
        fb.hidden = true; fb.innerHTML = ''; retryBtn.hidden = true; checkBtn.hidden = false; loesungBtn.hidden = false;
        offen = true; wartet = null;
        /* gesperrt: Der Satz mit dem Tag steht schon da, „Lösung zeigen“ verschiebt dann nichts */
        if (!loesungFrei(q)) { fb.hidden = false; fb.className = 'k-q__fb'; sperrZeile(); }
      }

      /* Der gedrückte Knopf verschwindet: Fokus auf den nächsten Knopf, sonst auf die Rückmeldung */
      function fokusWeiter() { (retryBtn.hidden ? fb : retryBtn).focus({ preventScroll: true }); }
      checkBtn.addEventListener('click', function () {
        var perKnopf = document.activeElement === checkBtn;
        var res = getAnswer();
        if (!res) { fb.hidden = false; fb.className = 'k-q__fb is-wrong'; fb.textContent = 'Wähle oder tippe erst eine Antwort.'; return; }
        if (res.invalid) { fb.hidden = false; fb.className = 'k-q__fb is-wrong'; fb.textContent = 'Das ist keine Zahl. Beispiel: 3,5 oder 1e-3.'; return; }
        state[id].tries++;
        letzter = { ok: res.ok, a: res.a };
        protokoll('versuch', akteId, { ok: res.ok, bestanden: res.ok ? 1 : 0, gesamt: 1, fehler: res.ok ? null : 'Ergebnis' });
        if (phase !== 0 && !res.ok && loesungFrei(q)) protokoll('loesungGesehen', akteId);   // zweites falsches Prüfen löst auf
        if (phase === 0) {
          state[id].answered = true; state[id].pts = res.ok ? pts : 0;
          if (res.ok) aufloesen(res, 'erst', ' +' + pts + ' P.');
          else ersterFehler(' 0 von ' + pts + ' P. (erster Versuch).');
        } else if (res.ok || loesungFrei(q)) {
          aufloesen(res, 'zweit');
        } else ersterFehler('');   // gesperrt: weiter probieren, nichts auflösen
        if (perKnopf) fokusWeiter();
        renderScore();
        sichere();
      });
      retryBtn.addEventListener('click', function () {
        neuerVersuch();
        sichere();
        var f = $('input:not([disabled])', q); if (f) f.focus();
      });
      loesungBtn.addEventListener('click', function () {
        if (phase !== 1) return;
        if (!loesungFrei(q)) { fb.hidden = false; if (!fb.firstChild) fb.className = 'k-q__fb'; sperrZeile(); return; }
        protokoll('loesungGesehen', akteId);
        if (letzter && letzter.a != null) setAnswer(letzter.a);   // die eigene (falsche) Antwort neben der Lösung zeigen
        letzter = { ok: false, a: letzter ? letzter.a : null };
        aufloesen({ ok: false }, 'loesung'); fokusWeiter();
        sichere();
      });
      sperrKnopf(loesungBtn, q);
      beiFreigabe(function () {
        sperrKnopf(loesungBtn, q);
        if (loesungFrei(q)) {
          sperrZeile();
          if (wartet) aufloesen(wartet, 'zweit');
        } else if (phase === 2 && letzter && !letzter.ok) {   // nachträglich gesperrt: Aufgelöstes zurücknehmen
          wartet = { ok: false, a: letzter.a };
          lockInputs(false); ersterFehler('');
        } else if (phase === 1 && !offen) sperrZeile();
      });
      stFrage.wiederherstellen(function (w) {
        if (!w || w.f !== frageF || state[id].answered || !(w.p >= 0 && w.p <= pts)) return false;
        var res = null;
        if (!w.o) {
          if (w.a == null) {          // „Lösung zeigen“ im zweiten Versuch ohne eigene Antwort: aufgelöst, falsch
            if (w.ok) return false;
            res = { ok: false, a: null };
          } else {
            if (!setAnswer(w.a)) return false;
            res = getAnswer(); if (!res || res.invalid) return false;
          }
        }
        stelleWieder = true;
        try {
          state[id].answered = true; state[id].pts = w.p; state[id].tries = 1;
          if (w.o) {          // zum zweiten Versuch geöffnet (ältere Stände ohne s: ebenso, die Lösung bleibt verborgen)
            letzter = { ok: false, a: null }; phase = 1; neuerVersuch(); renderScore();
            return;
          }
          letzter = { ok: res.ok, a: res.a };
          if (w.s && !res.ok) ersterFehler('');
          else if (!res.ok && !loesungFrei(q)) { wartet = res; ersterFehler(''); }
          else aufloesen(res, res.ok ? (w.p > 0 || pts === 0 ? 'erst' : 'zweit') : 'zweit');
          renderScore();
        } finally { stelleWieder = false; }
      });
    });
    renderScore();
  }

  /* ── (c) Python im Browser (Pyodide im Web Worker) ───────── */
  function workerMain() {
    var pyodide = null;
    var lokal = false;   // true: Pakete aus dem eigenen Ordner, nichts von PyPI
    // Python-Hilfsfunktionen für die Code-Vervollständigung im Editor (editor.js)
    var JEDI_PY = [
      'import jedi, json',
      '_kc_last = {"tok": 0, "comps": []}',
      'def _kc_complete(code, line, col, extra=None):',
      '    try:',
      '        comps = jedi.Script(code).complete(line, col)',
      '    except Exception:',
      '        return json.dumps({"tok": 0, "items": []})',
      '    _kc_last["tok"] += 1',
      '    _kc_last["comps"] = comps',
      '    return json.dumps({"tok": _kc_last["tok"], "items": [[c.name, c.type, i] for i, c in enumerate(comps[:150])]})',
      'def _kc_doc(code, line, col, extra=None):',
      '    tok, i = json.loads(extra)',
      '    if tok != _kc_last["tok"]:',
      '        return "null"',
      '    try:',
      '        return json.dumps({"doc": (_kc_last["comps"][i].docstring(raw=False) or "")[:700]})',
      '    except Exception:',
      '        return "null"',
      'def _kc_sig(code, line, col, extra=None):',
      '    try:',
      '        sigs = jedi.Script(code).get_signatures(line, col)',
      '        if not sigs:',
      '            return "null"',
      '        s = sigs[0]',
      '        return json.dumps({"name": s.name, "index": s.index, "params": [p.to_string() for p in s.params]})',
      '    except Exception:',
      '        return "null"',
      'def _kc_help(code, line, col, extra=None):',
      '    try:',
      '        names = jedi.Script(code).help(line, col)',
      '        if not names:',
      '            return "null"',
      '        n = names[0]',
      '        return json.dumps({"name": n.name, "type": n.type, "full": n.full_name, "doc": (n.docstring(raw=False) or "")[:700]})',
      '    except Exception:',
      '        return "null"'
    ];
    function clean(msg) {
      var i = msg.indexOf('File "<exec>"');
      if (i >= 0) {
        var start = msg.lastIndexOf('\n', i);
        return 'Traceback (most recent call last):\n' + msg.slice(start + 1);
      }
      return msg;
    }
    /* ── Labor-Erweiterungen im Worker: Dateien, Pakete, reiche Ausgaben, HTTP ── */
    var curId = 0, fileCache = {}, loadedPk = {}, mplReady = false, httpReady = false, kaReady = false;
    var PK_INFO = { numpy: ['NumPy', 8], pandas: ['pandas', 16], matplotlib: ['matplotlib', 22], scipy: ['SciPy', 30] };
    self._kc_rich = function (art, daten) { self.postMessage({ type: 'rich', id: curId, art: art, daten: daten }); };
    var KURSAUSGABE_PY = [
      'import sys, types, json, js',
      '_m = types.ModuleType("kursausgabe")',
      '_m.__doc__ = "Reiche Ausgaben (Bild, 3D) an die Kursseite senden."',
      'def zeige(art, daten):',
      '    if not isinstance(daten, str):',
      '        daten = json.dumps(daten)',
      '    js._kc_rich(art, daten)',
      '_m.zeige = zeige',
      'sys.modules["kursausgabe"] = _m',
      'del _m',
      // Konsolen-Echo: Rückgabewerte von plt.plot(...) und con.execute(...) nicht als Zeile ausgeben
      '_dh = sys.displayhook',
      'def _kc_dh(v):',
      '    xs = v if isinstance(v, (list, tuple)) and v else [v]',
      '    if all(type(x).__module__.split(".")[0] in ("matplotlib", "sqlite3") for x in xs):',
      '        return',
      '    _dh(v)',
      'sys.displayhook = _kc_dh'
    ].join('\n');
    var MPL_PY = [
      'import io, base64, matplotlib',
      'matplotlib.use("Agg")',
      'import matplotlib.pyplot as _plt, kursausgabe',
      'def _kc_show(*args, **kwargs):',
      '    for num in _plt.get_fignums():',
      '        fig = _plt.figure(num)',
      '        alt = "Diagramm"',
      '        if fig.axes and fig.axes[0].get_title():',
      '            alt = "Diagramm: " + fig.axes[0].get_title()',
      '        elif fig._suptitle is not None:',
      '            alt = "Diagramm: " + fig._suptitle.get_text()',
      '        buf = io.BytesIO()',
      '        fig.savefig(buf, format="png", dpi=100, bbox_inches="tight")',
      '        kursausgabe.zeige("bild", {"png": base64.b64encode(buf.getvalue()).decode("ascii"), "alt": alt})',
      '    _plt.close("all")',
      '_plt.show = _kc_show',
      'del _kc_show',
      '_f = _plt.figure()',
      '_f.add_subplot(111).plot([0, 1])',
      '_f.savefig(io.BytesIO(), format="png")',
      '_plt.close("all")'
    ].join('\n');
    // requests: echtes requests-Paket + pyodide-http (synchrones XMLHttpRequest im Worker); relative URLs gegen die Seite auflösen
    var HTTP_PY = [
      'import js, pyodide_http, requests, urllib.parse',
      'pyodide_http.patch_all()',
      '_orig_request = requests.sessions.Session.request',
      'def _kc_request(self, method, url, *args, **kwargs):',
      '    url = urllib.parse.urljoin(str(js._kc_page), str(url))',
      '    return _orig_request(self, method, url, *args, **kwargs)',
      'requests.sessions.Session.request = _kc_request'
    ].join('\n');
    function listFiles() {
      var FS = pyodide.FS, out = {};
      FS.readdir(FS.cwd()).forEach(function (n) {
        if (n === '.' || n === '..') return;
        try {
          var st = FS.stat(n);
          if (!FS.isDir(st.mode)) out[n] = st.size + ':' + (+st.mtime);
        } catch (e) { /* ignorieren */ }
      });
      return out;
    }
    function fetchFile(u) {
      if (!fileCache[u]) {
        fileCache[u] = fetch(u).then(function (r) {
          if (!r.ok) throw new Error('Beispieldatei ' + decodeURIComponent(u.split('?')[0].split('/').pop()) + ' nicht ladbar (HTTP ' + r.status + ')');
          return r.arrayBuffer();
        }).then(function (b) { return new Uint8Array(b); });
        fileCache[u].catch(function () { delete fileCache[u]; });
      }
      return fileCache[u];
    }
    var WIPE_PY = ['import os, shutil', 'for _n in os.listdir("."):', '    _p = os.path.join(".", _n)', '    if os.path.isdir(_p) and not os.path.islink(_p):', '        shutil.rmtree(_p, ignore_errors=True)', '    else:', '        os.remove(_p)'].join(String.fromCharCode(10));
    var ZIP_PY = ['import zipfile, os', 'zipfile.ZipFile(_kc_zip).extractall(".")', 'os.remove(_kc_zip)'].join(String.fromCharCode(10));
    var PATH_PY = ['import sys, os, importlib', 'if os.getcwd() not in sys.path:', '    sys.path.insert(0, os.getcwd())', 'importlib.invalidate_caches()'].join(String.fromCharCode(10));
    function prepareFiles(m) {
      var FS = pyodide.FS;
      // frisches Arbeitsverzeichnis: Dateien und Ordner früherer Läufe entfernen
      pyodide.runPython(WIPE_PY);
      return Promise.all((m.files || []).map(function (u) {
        return fetchFile(u).then(function (data) { return { name: decodeURIComponent(u.split('?')[0].split('/').pop()), data: data }; });
      })).then(function (list) {
        list.forEach(function (f) { FS.writeFile(f.name, f.data); });
        pyodide.runPython('import sys\nsys.modules.pop("roboter", None)\nsys.modules.pop("bauteil3d", None)');   // jeder Lauf beginnt am Start und mit leerer 3D-Welt
        (m.upload || []).forEach(function (f) { FS.writeFile(f.name, f.data); });
        // ZIP-Dateien entpacken (Ordnerstruktur bleibt erhalten), das ZIP selbst verschwindet
        list.concat(m.upload || []).forEach(function (f) {
          if (!/\.zip$/i.test(f.name)) return;
          pyodide.globals.set('_kc_zip', f.name);
          pyodide.runPython(ZIP_PY);
        });
        pyodide.runPython(PATH_PY);
      });
    }
    function importsOf(text) {
      var found = {};
      ['numpy', 'pandas', 'matplotlib', 'scipy', 'requests'].forEach(function (k) {
        if (new RegExp('^[ \\t]*(?:import|from)[ \\t][^\\n#]*\\b' + k + '\\b', 'm').test(text || '')) found[k] = true;
      });
      return found;
    }
    function loadPackages(m) {
      var texts = [m.code]; if (m.scan) texts.push(m.scan);
      var imp = {};
      texts.forEach(function (t) { var f = importsOf(t); Object.keys(f).forEach(function (k) { imp[k] = true; }); });
      var need = Object.keys(PK_INFO).filter(function (k) { return imp[k] && !loadedPk[k]; });
      if ((imp.pandas || imp.matplotlib || imp.scipy) && !loadedPk.numpy && need.indexOf('numpy') < 0) need.unshift('numpy');
      if (need.length) {
        var mb = need.reduce(function (s, k) { return s + PK_INFO[k][1]; }, 0);
        self.postMessage({ type: 'status', id: m.id, text: need.map(function (k) { return PK_INFO[k][0]; }).join(', ') + ' wird geladen … nur beim ersten Mal, ca. ' + mb + ' MB' });
      }
      var quiet = { messageCallback: function () {}, errorCallback: function () {} };
      var p = Promise.resolve();
      texts.forEach(function (t) { p = p.then(function () { return pyodide.loadPackagesFromImports(t, quiet); }); });
      if (imp.requests && !httpReady) {
        self._kc_page = m.page || '';
        p = p.then(function () { return pyodide.loadPackage(['requests', 'pyodide-http'], quiet); })
          .then(function () { pyodide.runPython(HTTP_PY); httpReady = true; });
      }
      // Importe vorwärmen, damit sie nicht auf die Laufzeitgrenze des Programms zählen
      var warm = [];
      if (imp.numpy || imp.pandas || imp.matplotlib || imp.scipy) warm.push('import numpy');
      if (imp.pandas) warm.push('import warnings', 'warnings.filterwarnings("ignore", message="(?s).*Pyarrow")', 'import pandas', 'pandas.set_option("display.width", 110)', 'pandas.set_option("display.max_columns", 20)');
      if (imp.scipy) warm.push('import scipy');
      if (warm.length) p = p.then(function () { pyodide.runPython(warm.join(String.fromCharCode(10))); });
      if ((imp.matplotlib || imp.pylab) && !mplReady) {
        p = p.then(function () { pyodide.runPython(MPL_PY); mplReady = true; });
      }
      return p.then(function () {
        need.forEach(function (k) { loadedPk[k] = true; });
        self._kc_page = m.page || self._kc_page || '';
        if (need.length) self.postMessage({ type: 'status', id: m.id, text: '' });
      });
    }
    function sendNewFiles(m, before) {
      var FS = pyodide.FS, after = listFiles(), list = [], tr = [];
      Object.keys(after).forEach(function (n) {
        if (before[n] === after[n] || /\.pyc$/.test(n) || list.length >= 12) return;
        var data = FS.readFile(n);
        list.push({ name: n, data: data }); tr.push(data.buffer);
      });
      if (list.length) self.postMessage({ type: 'files', id: m.id, files: list }, tr);
    }
    /* Roboter im Lager: Hat der Lauf das Modul benutzt, schickt es die Fahrt an die Seite (auch nach einem Fehler) */
    var ROBOTER_PY = 'import sys\nif "roboter" in sys.modules:\n    sys.modules["roboter"]._abschluss(_kc_quelle)';
    function roboterFahrt(m) {
      try {
        var g = pyodide.globals.get('dict')();
        g.set('_kc_quelle', m.scan || '');
        pyodide.runPython(ROBOTER_PY, { globals: g });
        g.destroy();
      } catch (e) { /* ohne Zeichnung weiter */ }
    }
    function runJob(m) {
      curId = m.id;
      pyodide.setStdout({ batched: function (s) { self.postMessage({ type: 'out', id: m.id, text: s + '\n' }); } });
      pyodide.setStderr({ batched: function (s) { self.postMessage({ type: 'err', id: m.id, text: s + '\n' }); } });
      pyodide.setStdin({ stdin: function () { return undefined; } });
      var before = {};
      Promise.resolve().then(function () {
        if (!kaReady) { pyodide.runPython(KURSAUSGABE_PY); kaReady = true; }
        return prepareFiles(m);
      }).then(function () { return loadPackages(m); }).then(function () {
        before = listFiles();
        self.postMessage({ type: 'started', id: m.id });
        var g = pyodide.globals.get('dict')();
        if (m.harness) {
          // Harness-Modus (Konsolen-Echo, Visualisierer): Python-Hilfsprogramm statt des Codes selbst; Code kommt als _kc_src
          var v = m.vars || {};
          Object.keys(v).forEach(function (k) { g.set(k, v[k]); });
          g.set('_kc_src', m.code);
          return pyodide.runPythonAsync(m.harness, { globals: g }).then(function (r) { try { g.destroy(); } catch (x) {} return r == null ? '' : String(r); });
        }
        return pyodide.runPythonAsync(m.code, { globals: g }).then(function () { try { g.destroy(); } catch (x) {} return undefined; });
      }).then(function (result) {
        roboterFahrt(m);
        try { sendNewFiles(m, before); } catch (e) { /* ignorieren */ }
        self.postMessage({ type: 'done', id: m.id, result: result });
      }).catch(function (err) {
        roboterFahrt(m);
        try { sendNewFiles(m, before); } catch (e) { /* ignorieren */ }
        self.postMessage({ type: 'done', id: m.id, error: clean(String(err && err.message ? err.message : err)) });
      });
    }
    self.onmessage = function (e) {
      var m = e.data;
      if (m.type === 'init') {
        lokal = !!m.lokal;
        try {
          importScripts(m.base + 'pyodide.js');
          self.loadPyodide({ indexURL: m.base }).then(function (p) {
            pyodide = p;
            self.postMessage({ type: 'ready' });
          }).catch(function (err) { self.postMessage({ type: 'initerror', message: String(err) }); });
        } catch (err) { self.postMessage({ type: 'initerror', message: String(err) }); }
      } else if (m.type === 'jedi-init') {
        // Editor-Integration: Jedi per micropip nachladen und Hilfsfunktionen in den Haupt-Namensraum legen
        // Selbst gehostet: jedi und parso kommen per loadPackage aus dem eigenen Ordner, nichts von PyPI
        (lokal ? pyodide.loadPackage(['jedi']).then(function () {
          return pyodide.runPythonAsync(JEDI_PY.join('\n'));
        }) : pyodide.loadPackage('micropip').then(function () {
          return pyodide.runPythonAsync(['import micropip', "await micropip.install('jedi')"].concat(JEDI_PY).join('\n'));
        })).then(function () {
          self.postMessage({ type: 'rpc', rid: m.rid, ok: true, result: 'ok' });
        }).catch(function (err) {
          self.postMessage({ type: 'rpc', rid: m.rid, ok: false, error: String(err && err.message ? err.message : err) });
        });
      } else if (m.type === 'rpc') {
        var fn = null;
        try {
          fn = pyodide.globals.get('_kc_' + m.fn);
          if (!fn) throw new Error('Jedi nicht bereit');
          var res = fn(m.code, m.line, m.col, m.extra);
          self.postMessage({ type: 'rpc', rid: m.rid, ok: true, result: String(res) });
        } catch (err) {
          self.postMessage({ type: 'rpc', rid: m.rid, ok: false, error: String(err && err.message ? err.message : err) });
        } finally { try { if (fn) fn.destroy(); } catch (x) {} }
      } else if (m.type === 'run') {
        runJob(m);
      }
    };
  }

  /* ── Konsolen-Echo: Python-Hilfsprogramm (läuft im Worker, Code kommt als _kc_src) ──
     Oberste Ausdrucks-Anweisungen werden im 'single'-Modus kompiliert und geben so ihren repr aus
     (None bleibt still, Zuweisungen geben nichts aus). Eine Exception beendet den Lauf mit Kurz-Traceback. */
  /* Terminal-Modus (_kc_term): Eingaben kommen als JSON-Liste (_kc_inputs). Ist sie bei einem input() aufgebraucht,
     endet der Lauf mit dem Signal _KcEingabe (von BaseException abgeleitet, also an "except Exception" vorbei);
     das Ergebnis ist dann "\x1d" + Aufforderung. Auch ein nacktes "except:" hält das Signal nicht auf: Die erste
     Zeile im Handler löst es über eine Trace-Funktion erneut aus. random bekommt den Startwert _kc_seed. */
  var CONSOLE_PY = String.raw`
import ast, sys, builtins, traceback, json
_term = bool(_kc_term)
if _term:
    _lines = [str(x) for x in json.loads(_kc_inputs)]
else:
    _lines = _kc_stdin.split("\n") if _kc_stdin else []
    if _lines and _lines[-1] == "":
        _lines.pop()
_pos = 0
_need = None
class _KcEingabe(BaseException):
    pass
def _kc_stopp(prompt):
    def _tr(frame, event, arg):
        if event == "line" and frame.f_code.co_filename == "<code>":
            raise _KcEingabe(prompt)
        return _tr
    f = sys._getframe(1)
    while f is not None:
        if f.f_code.co_filename == "<code>":
            f.f_trace = _tr
        f = f.f_back
    sys.settrace(_tr)
    raise _KcEingabe(prompt)
def _kc_input(prompt=""):
    global _pos, _need
    if _term and (_need is not None or _pos >= len(_lines)):
        if _need is None:
            _need = str(prompt)
        _kc_stopp(_need)
    sys.stdout.write(str(prompt))
    if _pos >= len(_lines):
        sys.stdout.write("\n")
        raise EOFError("input() braucht eine Eingabe, aber im Feld \u201eEingaben\u201c steht keine Zeile mehr. Trage dort f\u00fcr jedes input() eine Zeile ein.")
    v = _lines[_pos]
    _pos += 1
    sys.stdout.write(v + "\n")
    return v
_orig_input = builtins.input
builtins.input = _kc_input
if _term and _kc_seed:
    import random as _rnd
    _rnd.seed(int(_kc_seed))
    if "numpy" in sys.modules:
        try:
            sys.modules["numpy"].random.seed(int(_kc_seed) % 4294967296)
        except Exception:
            pass
_result = ""
try:
    try:
        _tree = ast.parse(_kc_src, "<code>")
    except SyntaxError as e:
        _tree = None
        _result = "Traceback (most recent call last):\n  Zeile %s\nSyntaxError: %s" % (e.lineno, e.msg)
    if _tree is not None:
        _g = {"__name__": "__main__"}
        for _node in _tree.body:
            try:
                if isinstance(_node, ast.Expr):
                    _co = compile(ast.Interactive(body=[_node]), "<code>", "single")
                else:
                    _co = compile(ast.Module(body=[_node], type_ignores=[]), "<code>", "exec")
                exec(_co, _g)
            except _KcEingabe:
                break
            except SystemExit:
                break
            except BaseException as e:
                if _need is not None:
                    break
                _fr = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "<code>"]
                _ln = _fr[-1].lineno if _fr else _node.lineno
                _all = _kc_src.split("\n")
                _txt = _all[_ln - 1].strip() if 0 < _ln <= len(_all) else ""
                _msg = ("%s: %s" % (type(e).__name__, e)) if str(e) else type(e).__name__
                _result = "Traceback (most recent call last):\n  Zeile %d: %s\n%s" % (_ln, _txt, _msg)
                break
finally:
    sys.settrace(None)
    builtins.input = _orig_input
    if _need is not None:
        _result = "\x1d" + _need
        sys.stdout.write("\x1d\n")
    sys.stdout.flush()
_result
`;

  /* „from roboter import *“ genügt: Die Moduldateien der Kursbefehle kommen ohne data-files ins Arbeitsverzeichnis */
  function mitModulen(code, files) {
    ['roboter', 'bauteil3d'].forEach(function (m) {
      var da = files.some(function (f) { return f.slice(-m.length - 4) === '/' + m + '.py'; });
      if (!da && new RegExp('^(?:from|import)[ \\t]+' + m + '\\b', 'm').test(code)) files.push(rel('../py/' + m + '.py'));
    });
    return files;
  }

  var Py = {
    worker: null, ready: null, chain: Promise.resolve(), seq: 0, handler: null, statusCb: [],
    // Editor-Integration (editor.js): Jedi-Vervollständigung über denselben Worker
    status: 'idle',          // idle | python | jedi | ready | error
    jediP: null, jediFailed: false, rpcSeq: 0, rpcs: {},
    setStatus: function (s) {
      Py.status = s;
      Py.statusCb.forEach(function (cb) { try { cb(s); } catch (e) {} });
    },
    onStatus: function (cb) { Py.statusCb.push(cb); },
    rpcRaw: function (msg, timeout) {
      return new Promise(function (resolve, reject) {
        if (!Py.worker) { reject(new Error('Python nicht bereit')); return; }
        var rid = ++Py.rpcSeq;
        var t = setTimeout(function () { delete Py.rpcs[rid]; reject(new Error('Zeitüberschreitung')); }, timeout || 3000);
        Py.rpcs[rid] = { resolve: resolve, reject: reject, t: t };
        msg.rid = rid;
        Py.worker.postMessage(msg);
      });
    },
    // fn: 'complete' | 'doc' | 'sig' | 'help'; liefert geparstes JSON
    rpc: function (fn, args, timeout) {
      if (Py.status !== 'ready') return Promise.reject(new Error('Jedi nicht bereit'));
      return Py.rpcRaw({ type: 'rpc', fn: fn, code: args.code, line: args.line, col: args.col, extra: JSON.stringify(args.extra || null) }, timeout)
        .then(function (r) { return JSON.parse(r); });
    },
    ensureJedi: function () {
      if (Py.jediP) return Py.jediP;
      if (Py.jediFailed) return Promise.reject(new Error('Jedi nicht verfügbar'));
      Py.setStatus('python');
      var p = Py.ensure().then(function () {
        Py.setStatus('jedi');
        return Py.rpcRaw({ type: 'jedi-init' }, 120000);
      }).then(function () {
        Py.setStatus('ready');
      }).catch(function (err) {
        Py.jediP = null;
        if (Py.status === 'jedi') Py.jediFailed = true;   // Jedi selbst scheiterte: nicht erneut versuchen
        Py.setStatus(Py.jediFailed ? 'error' : 'idle');
        throw err;
      });
      Py.jediP = p;
      p.catch(function () {});
      return p;
    },
    ensure: function () {
      if (Py.ready) return Py.ready;
      Py.ready = new Promise(function (resolve, reject) {
        var w;
        Py.ablehnen = reject;   // reset() beendet so auch ein noch offenes Versprechen
        try {
          var blob = new Blob(['(' + workerMain.toString() + ')()'], { type: 'text/javascript' });
          w = new Worker(URL.createObjectURL(blob));
        } catch (e) { reject(new Error('Web Worker nicht verfügbar: ' + e.message)); return; }
        Py.worker = w;
        w.onmessage = function (ev) {
          if (Py.worker !== w) return;   // Nachzügler eines beendeten Workers
          var m = ev.data;
          if (m.type === 'rpc') {
            var q = Py.rpcs[m.rid];
            if (q) { clearTimeout(q.t); delete Py.rpcs[m.rid]; if (m.ok) q.resolve(m.result); else q.reject(new Error(m.error || 'Fehler')); }
          }
          else if (m.type === 'ready') resolve();
          else if (m.type === 'initerror') { reject(new Error(m.message)); Py.reset(); }
          else if (Py.handler) Py.handler(m);
        };
        w.onerror = function (ev) {
          if (Py.worker !== w) return;
          var grund = ev.message || 'Worker-Fehler';
          reject(new Error(grund));
          if (Py.handler) Py.handler({ type: 'done', id: Py.seq, error: grund });   // der laufende Lauf wartet sonst bis zum Zeitlimit
          Py.reset();
        };
        w.postMessage({ type: 'init', base: PYODIDE_BASE, lokal: PYODIDE_LOKAL });
      });
      Py.ready.catch(function () { /* wird beim Aufrufer behandelt */ });
      return Py.ready;
    },
    reset: function () {
      var w = Py.worker, ablehnen = Py.ablehnen;
      if (w) { w.onmessage = w.onerror = null; try { w.terminate(); } catch (e) {} }
      Py.worker = null; Py.ready = null; Py.handler = null; Py.ablehnen = null;
      if (ablehnen) ablehnen(new Error('Python neu gestartet'));   // nach dem Laden ohne Wirkung
      Object.keys(Py.rpcs).forEach(function (k) { var q = Py.rpcs[k]; clearTimeout(q.t); q.reject(new Error('Python neu gestartet')); });
      Py.rpcs = {}; Py.jediP = null;
      if (Py.status !== 'error') Py.setStatus('idle');
    },
    run: function (code, opts) {
      // serialisiert: immer nur ein Lauf gleichzeitig
      var stopp = opts.abbruch || {};   // {weg, jetzt}: verworfene Läufe starten nicht mehr bzw. werden beendet
      var p = Py.chain.then(function () {
        if (stopp.weg) return { abgebrochen: true };
        return Py.ensure().then(function () {
          if (stopp.weg) return { abgebrochen: true };
          return new Promise(function (resolve) {
            var id = ++Py.seq, timer = null;
            var loadLimit = Math.max(opts.timeout, 240000);   // Paket-/Dateiladen zählt nicht zur Laufzeitgrenze
            function startTimer(ms) { clearTimeout(timer); timer = setTimeout(function () { Py.reset(); resolve({ timedOut: true }); }, ms); }
            Py.handler = function (m) {
              if (m.id !== id) return;
              if (m.type === 'out') opts.onOut(m.text);
              else if (m.type === 'err') opts.onErr(m.text);
              else if (m.type === 'started') {
                startTimer(opts.timeout);
                /* Nur ein laufendes Programm kostet den Worker: Ladezeiten werden nicht abgebrochen */
                stopp.jetzt = function () { stopp.jetzt = null; clearTimeout(timer); Py.reset(); resolve({ abgebrochen: true }); };
                if (stopp.weg) stopp.jetzt();
              }
              else if (m.type === 'status') { if (opts.onStatus) opts.onStatus(m.text); }
              else if (m.type === 'rich') { if (opts.onRich) opts.onRich(m.art, m.daten); }
              else if (m.type === 'files') { if (opts.onFiles) opts.onFiles(m.files); }
              else if (m.type === 'done') { stopp.jetzt = null; clearTimeout(timer); Py.handler = null; resolve({ error: m.error, result: m.result }); }
            };
            startTimer(loadLimit);
            Py.worker.postMessage({
              type: 'run', id: id, code: code, harness: opts.harness || null, vars: opts.vars || null,
              files: mitModulen(code + '\n' + (opts.scan || ''), (opts.files || []).map(function (u) { return new URL(u, opts.baseUrl || location.href).href; })),
              upload: opts.upload || null, scan: opts.scan || null, page: location.href.split('#')[0]
            });
          });
        });
      });
      Py.chain = p.catch(function () {});
      return p;
    }
  };

  /* Lauf mit Konsolen-Echo und input()-Eingaben; Ergebnis wie Py.run, Fehler-Kurzform in r.error */
  /* opts.term: Terminal-Modus mit opts.inputs (Liste) und opts.seed; Ergebnis dann ggf. r.need = Aufforderung */
  Py.console = function (code, stdin, opts) {
    opts = opts || {};
    opts.harness = CONSOLE_PY;
    opts.vars = { _kc_stdin: stdin || '', _kc_term: !!opts.term, _kc_inputs: JSON.stringify(opts.inputs || []), _kc_seed: opts.seed || 0 };
    return Py.run(code, opts).then(function (r) {
      if (typeof r.result === 'string' && r.result.charAt(0) === '\u001d') { r.need = r.result.slice(1); r.result = ''; }
      else if (!r.error && r.result) r.error = r.result;
      return r;
    });
  };

  /* ── Eingaben für input(): im Terminal (Standard) oder vorab eintragen ──
     Die Wahl gilt je Gerät für alle Laufoberflächen (localStorage, kein Abgleich mit dem Konto). */
  var MODUS_KEY = 'kurs-eingabemodus', modusMem = null;
  Py.modus = function () {
    var v = null;
    try { v = window.localStorage.getItem(MODUS_KEY); } catch (e) { v = modusMem; }
    if (v == null) v = modusMem;
    return v === 'vorab' ? 'vorab' : 'terminal';
  };
  Py.setModus = function (m) {
    m = m === 'vorab' ? 'vorab' : 'terminal';
    modusMem = m;
    try { window.localStorage.setItem(MODUS_KEY, m); } catch (e) { /* nur für diese Seite */ }
    try { document.dispatchEvent(new CustomEvent('kurs:eingabemodus', { detail: { modus: m } })); } catch (e) { /* ältere Browser */ }
  };
  /* Segment-Steuerung wie „Verstehen | Labor“ in der Kopfzeile. Sie steht in der Knopfleiste über dem Editor;
     was der gewählte Modus bedeutet, sagt der Platzhalter der Ausgabe (Py.leerText) und der Hinweis am Knopf (title). */
  var MODUS_HINWEIS = {
    terminal: 'Beim Ausführen tippst du jede Eingabe direkt in die Ausgabe.',
    vorab: 'Alle Eingaben stehen vorher fest, eine pro Zeile.'
  };
  var imodusZaehler = 0;
  Py.modusSchalter = function (onChange) {
    var wrap = el('div', { class: 'k-imodus' });
    var label = el('span', { class: 'k-imodus__label', id: 'k-imodus-' + (++imodusZaehler), text: 'Eingaben' });
    var seg = el('div', { class: 'k-imodus__seg', role: 'group', 'aria-labelledby': label.id });
    var btns = [['terminal', 'Terminal'], ['vorab', 'Vorab']].map(function (d) {
      var b = el('button', { type: 'button', class: 'k-imodus__btn', 'data-modus': d[0], text: d[1], title: MODUS_HINWEIS[d[0]] });
      b.addEventListener('click', function () { if (Py.modus() !== d[0]) Py.setModus(d[0]); });
      seg.appendChild(b);
      return b;
    });
    wrap.appendChild(label); wrap.appendChild(seg);
    function sync() {
      var m = Py.modus();
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-modus') === m ? 'true' : 'false'); });
      if (onChange) onChange(m);
    }
    document.addEventListener('kurs:eingabemodus', sync);
    sync();
    return { el: wrap, sync: sync };
  };

  /* ── Terminal-Dialog (Wiederholungslauf) ──
     Das Programm läuft mit den bisher getippten Eingaben. Braucht es eine weitere, endet der Lauf mit der Aufforderung;
     dahinter erscheint ein Eingabefeld in der Ausgabe. Nach Enter läuft das Programm von vorn mit der längeren Liste.
     Angezeigt wird nur, was über das schon Gezeigte hinausgeht; weicht ein Lauf ab, ersetzt seine Ausgabe die Anzeige.
     cfg.exec(inputs, seed, sink) -> Promise<r> (r.need: Aufforderung, sonst Ende); sink(text, cls) für jede Ausgabe.
     cfg.onWait(prompt), cfg.onResume(), cfg.onEnd(r) (r.fail bei Ladefehler), cfg.onAbort(text). */
  var TERMS = [];
  function termsPruefen(wechsel) {
    TERMS = TERMS.filter(function (c) {
      if (!c.out.isConnected) { c.abort(null); return false; }
      if (wechsel && c.waiting() && !c.out.getClientRects().length) c.abort('Eingabe beendet, weil du die Aufgabe gewechselt hast.');
      return true;
    });
  }
  window.addEventListener('hashchange', function () { setTimeout(function () { termsPruefen(true); }, 60); });
  window.addEventListener('popstate', function () { setTimeout(function () { termsPruefen(true); }, 60); });
  Py.terminal = function (out, cfg) {
    var t = { inputs: [], seed: 0, gen: 0, shown: '', spans: [], field: null, waiting: false, complete: false };
    function put(text, cls) {
      if (!text) return;
      var s = el('span', cls ? { class: cls } : null);
      s.textContent = text;
      out.appendChild(s); t.spans.push(s);
      ansEnde(out);
    }
    function clearMine() { t.spans.forEach(function (s) { if (s.parentNode) s.parentNode.removeChild(s); }); t.spans = []; }
    function dropField() {
      var f = t.field;
      t.field = null;
      if (!f) return;
      var hadFocus = document.activeElement === f;
      if (hadFocus) { if (!out.hasAttribute('tabindex')) out.setAttribute('tabindex', '-1'); try { out.focus({ preventScroll: true }); } catch (e) { /* egal */ } }
      var zeile = f.parentNode && f.parentNode.classList && f.parentNode.classList.contains('k-term__zeile') ? f.parentNode : f;
      if (zeile.parentNode) zeile.parentNode.removeChild(zeile);
    }
    function starts(a, b) { return a.length >= b.length && a.slice(0, b.length) === b; }
    function cycle() {
      var my = t.gen, cur = '', segs = [], div = false;
      function diverge() { div = true; clearMine(); segs.forEach(function (s) { put(s[0], s[1]); }); t.shown = cur; }
      function sink(text, cls) {
        if (my !== t.gen) return;
        text = String(text).replace(/\u001d\n?/g, '');
        if (!text) return;
        segs.push([text, cls]); cur += text;
        if (div) { put(text, cls); t.shown = cur; return; }
        if (cur.length <= t.shown.length) { if (!starts(t.shown, cur)) diverge(); return; }
        if (!starts(cur, t.shown)) { diverge(); return; }
        put(cur.slice(Math.max(t.shown.length, cur.length - text.length)), cls);
        t.shown = cur;
      }
      var p;
      try { p = Promise.resolve(cfg.exec(t.inputs.slice(), t.seed, sink)); } catch (e) { p = Promise.reject(e); }
      return p.then(function (r) {
        if (my !== t.gen) return;
        r = r || {};
        if (r.timedOut || r.loadError) { t.complete = false; cfg.onEnd(r); return; }
        if (!div && cur !== t.shown) diverge();   // Lauf endete früher als der vorige: neue Ausgabe zählt
        if (typeof r.need === 'string') { warte(r.need); return; }
        t.complete = true;
        cfg.onEnd(r);
      }, function (err) {
        if (my !== t.gen) return;
        cfg.onEnd({ fail: err || new Error('Fehler') });
      });
    }
    function warte(prompt) {
      t.waiting = true;
      /* Während des Ladens oder Rechnens wurde der Code geändert: Der Dialog gehörte zum alten Programm */
      var alt = cfg.veraltet && cfg.veraltet();
      if (alt) { ctl.abort(alt); return; }
      put(prompt); t.shown += prompt;
      var name = prompt.replace(/\s+$/, '').replace(/[:\s]+$/, '') || 'Eingabe für input()';
      var inp = el('input', { type: 'text', class: 'k-term__in', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'send', 'aria-label': name + ' (Eingabe: Enter sendet, Escape bricht ab)' });
      /* Feld ohne Kasten in der Zeile der Aufforderung; dahinter ein leiser Hinweis „Enter ↵“ (nur Optik, CSS) */
      var zeile = el('span', { class: 'k-term__zeile' });
      function fit() { inp.style.width = Math.min(60, Math.max(1, inp.value.length + 1)) + 'ch'; zeile.classList.toggle('k-term__zeile--leer', !inp.value); }
      inp.addEventListener('input', fit); fit();
      inp.addEventListener('keydown', function (e) {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Enter') { e.preventDefault(); senden(inp.value); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); ctl.abort('abgebrochen'); }
      });
      zeile.addEventListener('click', function () { inp.focus(); });
      t.field = inp;
      zeile.appendChild(inp);
      out.appendChild(zeile);
      ansEnde(out);
      /* Wer inzwischen in einem anderen Feld tippt, behält den Fokus; das eigene Programm gibt ihn an die Eingabe weiter */
      var a = document.activeElement, eigen = out.closest('.k-runner, .a-task');
      var woanders = a && a !== document.body && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) && !(eigen && eigen.contains(a));
      if (!woanders) {
        try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
        try { inp.scrollIntoView({ block: 'nearest' }); } catch (e) { /* egal */ }
      }
      if (cfg.onWait) cfg.onWait(prompt);
    }
    function senden(v) {
      if (!t.waiting) return;
      t.waiting = false;
      dropField();
      put(v + '\n', 'k-term__echo'); t.shown += v + '\n';
      t.inputs.push(v);
      if (cfg.onResume) cfg.onResume();
      cycle();
    }
    var ctl = {
      out: out, put: put,
      start: function () {
        t.gen++; dropField(); clearMine();
        t.inputs = []; t.shown = ''; t.waiting = false; t.complete = false;
        t.seed = 1 + Math.floor(Math.random() * 2147483646);
        if (TERMS.indexOf(ctl) < 0) TERMS.push(ctl);
        termsPruefen(false);
        return cycle();
      },
      /* Dialog beenden (nur während des Wartens). text: Hinweis in der Ausgabe; null = still */
      abort: function (text) {
        if (!t.waiting) return false;
        t.gen++; t.waiting = false; dropField();
        if (text) put('\n');
        if (cfg.onAbort) cfg.onAbort(text || null);
        return true;
      },
      /* still beenden, egal in welchem Zustand (Zurücksetzen, neuer Lauf) */
      stop: function () { t.gen++; t.waiting = false; dropField(); },
      waiting: function () { return t.waiting; },
      complete: function () { return t.complete; },
      inputs: function () { return t.inputs.slice(); },
      hasOutput: function () { return !!t.shown; },
      submit: function (v) { senden(String(v == null ? '' : v)); }
    };
    return ctl;
  };

  /* ── Nachladen von Zusatzdateien (relativ zu kurs.js) ────── */
  var SELF = (document.currentScript && document.currentScript.src) || (function () {
    var s = $$('script[src*="kurs.js"]'); return s.length ? s[s.length - 1].src : location.href;
  })();
  function rel(p) { return new URL(p, SELF).href; }
  function ensureCss(path) {
    var url = rel(path), name = path.split('/').pop();
    var has = $$('link[rel="stylesheet"]').some(function (l) { return l.href.split('?')[0].split('/').pop() === name; });
    if (!has) document.head.appendChild(el('link', { rel: 'stylesheet', href: url }));
  }
  var scriptP = {};
  function loadScript(path) {
    if (!scriptP[path]) {
      scriptP[path] = new Promise(function (resolve, reject) {
        var s = el('script', { src: rel(path) });
        s.onload = function () { resolve(); };
        s.onerror = function () { delete scriptP[path]; reject(new Error(path + ' nicht ladbar')); };
        document.head.appendChild(s);
      });
    }
    return scriptP[path];
  }
  /* ── Labor-Erweiterungen (Hauptseite): Beispieldateien, Upload, reiche Ausgaben, erzeugte Dateien ── */
  // data-files="a.csv b.py" -> Liste der Einträge (relativ zur Seite, Py.run macht absolute URLs daraus)
  Py.parseFiles = function (str) {
    return (str || '').split(/[\s,]+/).filter(Boolean);
  };
  function fmtSize(n) { return n < 1024 ? n + ' B' : (n < 1048576 ? Math.round(n / 102.4) / 10 + ' kB' : Math.round(n / 104857.6) / 10 + ' MB'); }
  var IMG_EXT = /\.(png|jpg|jpeg|gif|svg)$/i;
  function isBinary(bytes) {
    var n = Math.min(bytes.length, 512);
    for (var i = 0; i < n; i++) if (bytes[i] === 0) return true;
    return false;
  }
  function renderFiles(holder, list) {
    var box = holder._kFiles;
    if (!box) {
      box = el('div', { class: 'k-files', role: 'group', 'aria-label': 'Erzeugte Dateien' }, [el('p', { class: 'k-files__title', text: 'Erzeugte Dateien' })]);
      holder._kFiles = box; holder.appendChild(box);
    }
    var ul = el('ul', { class: 'k-files__list' });
    box.appendChild(ul);
    list.forEach(function (f) {
      var name = f.name, bytes = f.data;
      var li = el('li', { class: 'k-files__item' });
      var head = el('div', { class: 'k-files__row' }, [el('code', { class: 'k-files__name', text: name }), el('span', { class: 'k-small k-muted', text: fmtSize(bytes.length) })]);
      var show = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--ghost', text: 'Anzeigen', 'aria-expanded': 'false' });
      var ext = name.split('.').pop().toLowerCase();
      var mime = IMG_EXT.test(name) ? (ext === 'svg' ? 'image/svg+xml' : 'image/' + (ext === 'jpg' ? 'jpeg' : ext)) : 'application/octet-stream';
      var url = URL.createObjectURL(new Blob([bytes], { type: mime }));
      var dl = el('a', { class: 'k-btn k-btn--small k-btn--link', href: url, download: name, text: 'Herunterladen' });
      var view = null;
      show.addEventListener('click', function () {
        if (view) { view.hidden = !view.hidden; show.setAttribute('aria-expanded', String(!view.hidden)); show.textContent = view.hidden ? 'Anzeigen' : 'Ausblenden'; return; }
        if (IMG_EXT.test(name) && ext !== 'svg') {
          view = el('img', { class: 'k-rich__img', src: url, alt: 'Erzeugte Datei ' + name });
        } else if (!isBinary(bytes)) {
          view = el('pre', { class: 'k-files__view', tabindex: '0', 'aria-label': 'Inhalt von ' + name });
          view.textContent = new TextDecoder().decode(bytes.subarray(0, 20000)) + (bytes.length > 20000 ? '\n… (gekürzt, vollständig über „Herunterladen“)' : '');
        } else {
          view = el('p', { class: 'k-small k-muted', text: 'Binärdatei, nur zum Herunterladen.' });
        }
        li.appendChild(view); show.setAttribute('aria-expanded', 'true'); show.textContent = 'Ausblenden';
      });
      head.appendChild(show); head.appendChild(dl);
      li.appendChild(head); ul.appendChild(li);
    });
  }
  /* Gibt es schon eine 3D-Vorschau, ein Bild oder eine Tabelle als Ausgabe? Dann ist „keine Ausgabe“ falsch. */
  function hatReicheAusgabe(out) {
    if (!out) return false;
    var sel = 'canvas, img, svg, table, .k-rich__3d, .k-rich__fig, .k-rich__roboter';
    if (out.querySelector && out.querySelector(sel)) return true;
    var h = out._kRich;
    return !!(h && h.querySelector && h.querySelector(sel));
  }
  function renderRich(holder, art, daten) {
    var d;
    try { d = typeof daten === 'string' ? JSON.parse(daten) : daten; } catch (e) { return; }
    if (art === 'bild') {
      var fig = el('figure', { class: 'k-rich__fig' }, [el('img', { class: 'k-rich__img', src: 'data:image/png;base64,' + d.png, alt: d.alt || 'Abbildung aus dem Programm' })]);
      holder.insertBefore(fig, holder._kFiles || null);
    } else if (art === 'roboter') {
      /* Roboteraufgaben haben ihre Ansicht schon (holder._kRoboter); sonst entsteht sie hier in der Ausgabe */
      var ansicht = holder._kRoboter, platz = null;
      if (!ansicht) { platz = el('div', { class: 'k-rich__roboter' }); holder.insertBefore(platz, holder._kFiles || null); }
      var fahre = function () {
        if (!ansicht) ansicht = window.KursRoboter.ansicht(platz, holder.parentNode && $('textarea', holder.closest('.k-runner') || holder.parentNode));
        ansicht.fahre(d);
      };
      if (window.KursRoboter) fahre();
      else {
        ensureCss('../css/roboter.css');
        loadScript('roboter.js').then(fahre, function () { if (platz) platz.appendChild(el('p', { class: 'k-small', text: 'Das Lager konnte nicht gezeichnet werden.' })); });
      }
    } else if (art === '3d') {
      var c = el('div', { class: 'k-rich__3d' });
      holder.insertBefore(c, holder._kFiles || null);
      var go = function () {
        try { window.Vorschau3D.zeige(c, d); }
        catch (e) { c.appendChild(el('p', { class: 'k-small', text: '3D-Vorschau nicht möglich: ' + e.message })); }
      };
      if (window.Vorschau3D) go();
      else {
        ensureCss('../css/vorschau3d.css');
        loadScript('vorschau3d.js').then(go, function () { c.appendChild(el('p', { class: 'k-small', text: '3D-Vorschau konnte nicht geladen werden.' })); });
      }
    }
  }
  /* Ausgabe-Hooks für einen Lauf. Aufruf: Py.run(code, mix({timeout, onOut, onErr}, Py.ui(outEl, {files, upload, scan}))).
     Legt unter outEl einen Bereich für Bilder, 3D und erzeugte Dateien an (wird bei jedem Lauf geleert).
     files: Liste von URLs/Pfaden; upload: Funktion oder Array [{name, data}]; scan: Quelltext für die Paket-Erkennung. */
  Py.ui = function (out, o) {
    o = o || {};
    ensureCss('../css/runner.css');
    var holder = out._kRich;
    if (!holder) { holder = el('div', { class: 'k-rich' }); out.insertAdjacentElement('afterend', holder); out._kRich = holder; }
    holder.textContent = ''; holder._kFiles = null;
    holder._kRoboter = o.roboter || null;
    out.classList.remove('k-runner__out--rich');
    var load = null;
    function status(t) {
      if (!t) { if (load && load.parentNode) load.parentNode.removeChild(load); load = null; return; }
      if (!load) { load = el('span', { class: 'sys k-loadmsg' }); out.insertBefore(load, out.firstChild); }
      load.textContent = t + '\n'; out.hidden = false;
    }
    return {
      files: o.files || null, scan: o.scan || null,
      upload: typeof o.upload === 'function' ? o.upload() : (o.upload || null),
      onStatus: status,
      onRich: function (art, daten) { out.classList.add('k-runner__out--rich'); renderRich(holder, art, daten); },
      onFiles: function (list) { renderFiles(holder, list); },
      finish: function () { status(''); }
    };
  };
  /* Ausgabekappung: emit(text, cls) bekommt höchstens max Zeilen (und 100000 Zeichen); danach der Hinweis, dann nichts mehr.
     Eine Kappe gilt für einen Lauf. Schützt die Seite vor print() in einer Endlosschleife. */
  Py.kappe = function (emit, max) {
    max = max || 500;
    var zeilen = 0, zeichen = 0, voll = false, MAXZ = 100000;
    return function (text, cls) {
      if (voll) return;
      text = String(text);
      if (!text) return;
      var ende = text.length, pos = -1, n = 0, rest = max - zeilen;
      while (n < rest) { pos = text.indexOf('\n', pos + 1); if (pos < 0) break; n++; }
      if (n === rest && pos + 1 < text.length) { ende = pos + 1; voll = true; }
      else zeilen += n;
      if (zeichen + ende > MAXZ) { ende = Math.max(0, MAXZ - zeichen); voll = true; }
      zeichen += ende;
      if (ende) emit(text.slice(0, ende), cls);
      if (voll) emit((ende && text.charAt(ende - 1) !== '\n' ? '\n' : '') + '… weitere Ausgabe abgeschnitten\n', 'sys');
    };
  };
  Py.mix = function (a, b) { Object.keys(b || {}).forEach(function (k) { a[k] = b[k]; }); return a; };
  /* Knopf „Eigene CSV laden“: gibt {el, get()} zurück; get() liefert [{name, data}] für opts.upload */
  Py.uploadUI = function (idBase) {
    var store = {};
    var input = el('input', { type: 'file', class: 'k-upload__input', id: idBase + '-file', accept: '.csv,.tsv,.txt,.json,text/csv,text/plain', multiple: '', hidden: '' });
    var btn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--ghost' });
    btn.appendChild(document.createTextNode('Eigene CSV laden'));
    var list = el('span', { class: 'k-upload__names k-small', role: 'status', 'aria-live': 'polite' });
    var note = el('p', { class: 'k-upload__note k-small k-muted', text: 'Die Datei bleibt in deinem Browser, nichts wird hochgeladen.' });
    var wrap = el('div', { class: 'k-upload' }, [el('div', { class: 'k-upload__row' }, [btn, list]), note, input]);
    btn.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () {
      Array.prototype.slice.call(input.files || []).forEach(function (f) {
        if (f.size > 20 * 1048576) { list.textContent = f.name + ' ist größer als 20 MB und wird nicht geladen.'; return; }
        var name = f.name.replace(/[\\/]/g, '_');
        f.arrayBuffer().then(function (b) {
          store[name] = new Uint8Array(b);
          list.textContent = 'Im Arbeitsverzeichnis: ' + Object.keys(store).map(function (n) { return n + ' (' + fmtSize(store[n].length) + ')'; }).join(', ');
        });
      });
      input.value = '';
    });
    return { el: wrap, get: function () { return Object.keys(store).map(function (n) { return { name: n, data: store[n] }; }); } };
  };

  /* Schritt-für-Schritt-Visualisierer: Platzhalter, lädt viz.js erst beim ersten Öffnen (viz.js ersetzt window.KursViz) */
  window.KursViz = {
    open: function (code, opts) {
      ensureCss('../css/viz.css');
      return loadScript('viz.js').then(function () {
        if (!window.KursViz || !window.KursViz._real) throw new Error('viz.js fehlerhaft');
        return window.KursViz.open(code, opts);
      });
    }
  };

  /* ── Gerüst „Leiste oben, Code und Ausgabe nebeneinander“ (Runner und Code-Aufgaben im Labor) ──
     .k-lauf (Container) > .k-lauf__raster > .k-lauf__code (Editor) + .k-lauf__aus > .k-lauf__ausinnen
     (Feld „Eingaben“ im Modus vorab, Ausgabe, Bilder/3D/Dateien). Die Knopfleiste steht davor.
     Ob die Ausgabe neben oder unter dem Code steht, entscheidet runner.css per Container-Query an der Breite.
     Die Ausgabe hat ihren Platz von Anfang an: Beim Ausführen verschiebt sich nichts. */
  Py.lauf = function (codeNode) {
    var innen = el('div', { class: 'k-lauf__ausinnen' });
    var aus = el('div', { class: 'k-lauf__aus' }, [innen]);
    var code = el('div', { class: 'k-lauf__code' });
    var raster = el('div', { class: 'k-lauf__raster' }, [code, aus]);
    var wrap = el('div', { class: 'k-lauf' }, [raster]);
    codeNode.parentNode.insertBefore(wrap, codeNode);
    /* Hat editor.js schon angehängt, steht sein Gerüst (.ke) direkt vor der Textarea: mitnehmen */
    var vor = codeNode.previousElementSibling;
    if (vor && vor.classList.contains('ke')) code.appendChild(vor);
    code.appendChild(codeNode);
    return { el: wrap, code: code, aus: innen };
  };
  /* Platzhalter der leeren Ausgabe; im Terminal-Modus mit input() sagt er, wo die Eingaben hingehören */
  Py.leerText = function (out, term) {
    out.setAttribute('data-leer', term ? 'Ausgabe erscheint hier. Eingaben für input() tippst du hier ein.' : 'Ausgabe erscheint hier.');
  };
  /* Ans Ende der Ausgabe blättern: die Ausgabe selbst und die Spalte, in der sie steht */
  function ansEnde(out) {
    out.scrollTop = out.scrollHeight;
    var s = out.closest && out.closest('.k-lauf__ausinnen');
    if (s) s.scrollTop = s.scrollHeight;
  }
  Py.ansEnde = ansEnde;

  /* ── Runner (Python-Code ausführen, Konsolen-Echo, input(), Schritt für Schritt) ── */
  var INPUT_RE = /\binput\s*\(/;

  function initRunner(box) {
    var ta = $('.k-runner__code', box);
    if (!ta || box._kInit) return;
    box._kInit = true;
    var auto = box.classList.contains('k-runner--auto');
    var original = ta.value;
    var timeout = parseInt(box.getAttribute('data-timeout') || '8000', 10);
    if (!auto) {
      var rows = Math.min(24, Math.max(4, original.split('\n').length + 1));
      ta.rows = rows;
    }
    ta.setAttribute('spellcheck', 'false'); ta.setAttribute('autocapitalize', 'off');
    if (!ta.id) ta.id = 'runner-' + Math.random().toString(36).slice(2, 8);
    if (!ta.getAttribute('aria-label')) ta.setAttribute('aria-label', 'Python-Code, editierbar');

    /* Knopfleiste über dem Editor. Links Ausführen und Schritt für Schritt (immer), dahinter erst bei Bedarf Abbrechen
       (beim Warten) und Zurücksetzen (nach einer Änderung); rechts der Eingabe-Umschalter (nur bei input()) und
       „Werkbank“ (werkbank-knopf.js). Der Status füllt den Platz dazwischen, damit rechts nichts springt.
       Im Fuß einer Karte ist es umgekehrt, siehe imFuss. */
    var runBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--ghost' });
    runBtn.appendChild(window.KIcon('play')); runBtn.appendChild(document.createTextNode('Ausführen'));
    var stepBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--ghost' });
    stepBtn.appendChild(window.KIcon('steps')); stepBtn.appendChild(document.createTextNode('Schritt für Schritt'));
    var resetBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--link', text: 'Zurücksetzen', hidden: '' });
    var abortBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--ghost k-term__abbruch', text: 'Abbrechen', hidden: '' });
    var status = el('span', { class: 'k-runner__status', role: 'status', 'aria-live': 'polite' });
    /* Fuß einer Karte: Was zeitweise erscheint, steht links der festen Knöpfe. „Ausführen“ und „Schritt für Schritt“ bleiben am rechten Rand stehen. */
    var imFuss = !!box.closest('.k-karte--lauf');
    var bar = el('div', { class: 'k-runner__bar' }, imFuss ? [status, resetBtn, abortBtn, runBtn, stepBtn] : [runBtn, stepBtn, abortBtn, resetBtn, status]);
    var out = el('pre', { class: 'k-runner__out', 'aria-live': 'polite', 'aria-label': 'Ausgabe' });

    // Eingaben für input(): im Terminal (Dialog in der Ausgabe) oder vorab im Feld „Eingaben“ über der Ausgabe
    var stdinOrig = (box.getAttribute('data-stdin') || ta.getAttribute('data-stdin') || '').replace(/\n$/, '');
    var stdinTa = el('textarea', { class: 'k-runner__stdin', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'data-no-editor': '', id: ta.id + '-stdin', placeholder: 'eine Eingabe pro Zeile' });
    stdinTa.value = stdinOrig;
    var stdinBox = el('div', { class: 'k-runner__stdinbox', hidden: '' }, [
      el('label', { class: 'k-runner__stdinlabel', 'for': stdinTa.id, text: 'Eingaben für input(), eine pro Zeile' }), stdinTa
    ]);
    function fitStdin() { stdinTa.rows = Math.min(6, Math.max(2, stdinTa.value.split('\n').length)); }
    function curCode() { return window.KursEditor && window.KursEditor.getValue ? window.KursEditor.getValue(ta) : ta.value; }
    var schalter = Py.modusSchalter(function () { syncStdinBox(); });
    bar.insertBefore(schalter.el, imFuss ? bar.firstChild : null);
    function syncStdinBox() {
      if (!schalter) return;
      var hat = INPUT_RE.test(ta.value);
      schalter.el.hidden = !hat;
      stdinBox.hidden = !hat || Py.modus() !== 'vorab';
      if (warte || (predict && !predicted)) out.setAttribute('data-leer', 'Ausgabe nach deiner Antwort');
      else Py.leerText(out, hat && Py.modus() === 'terminal');
    }
    /* „Zurücksetzen“ nur, wenn es etwas zurückzusetzen gibt: Code oder Eingaben geändert, Tipp gewählt oder Ausgabe da */
    var predict = null, predicted = null;
    function syncReset() {
      var anders = curCode() !== original || stdinTa.value !== stdinOrig || !!(predict && predicted);
      resetBtn.hidden = !anders;
    }
    stdinTa.addEventListener('input', function () { fitStdin(); syncReset(); });
    ta.addEventListener('input', function () { syncStdinBox(); syncReset(); });

    var lauf = Py.lauf(ta);
    lauf.el.parentNode.insertBefore(bar, lauf.el);
    lauf.aus.appendChild(stdinBox); lauf.aus.appendChild(out);
    fitStdin(); syncStdinBox();
    // Labor: Beispieldateien (data-files) und eigener Upload (data-upload)
    var dataFiles = Py.parseFiles(box.getAttribute('data-files') || ta.getAttribute('data-files'));
    var uploader = (box.hasAttribute('data-upload') || ta.hasAttribute('data-upload')) ? Py.uploadUI(ta.id) : null;
    if (uploader) lauf.el.insertAdjacentElement('afterend', uploader.el);

    var warte = box.hasAttribute('data-warte');   // gesperrt, bis die Vorhersage oder Frage daneben beantwortet ist
    var warteText = box.closest('.k-q') ? 'Erst antworten, dann ausführen.' : 'Tipp deine Vermutung an.';
    var tryBox = box.closest('.k-try');
    /* Vorhersage: der erste Runner eines .k-try gehört zur Vorhersage darin, auch wenn er aus einem
       Codeblock entstanden ist (MDX-Lektionen schreiben den Code als ```python). */
    predict = tryBox && $('.k-predict', tryBox);
    /* _kOhne: Die Vorhersage ist schon beantwortet, der Runner kam erst danach (data-run="nach-antwort") */
    if (predict && (predict._kOhne || (predict._kRunner && predict._kRunner !== box))) predict = null;
    /* Auch ein verdeckter Runner neben einer Vorhersage (data-run="nach-antwort") folgt demselben Ablauf:
       tippen, ausführen, Auflösung. Der Tipp bleibt unter seiner alten Kennung gespeichert (ohne Programmtext). */
    var kennCode = original;
    if (warte && predict) { warte = false; box.removeAttribute('data-warte'); kennCode = ''; }
    var stVorhersage = KEIN_STAND, vorhersageLief = false;
    if (predict) {
      predict._kRunner = box;
      status.textContent = 'Tipp deine Vermutung an.';
      var expl = $('.k-predict__expl', predict);
      if (expl) expl.hidden = true;
      var result = $('.k-predict__result', predict) || el('div', { class: 'k-predict__result' });
      if (!result.parentNode) predict.appendChild(result);
      var optsOrig = $$('.k-predict__opts button', predict);
      var opts = mische(optsOrig.slice());
      /* Mit eigenen Eingaben kann die Ausgabe von der Frage abweichen: dann nicht auf die Ausgabe zeigen; ebenso bei geändertem Code */
      var neutral = ' Das stimmt nicht. ', falschText = INPUT_RE.test(original) ? neutral : ' Die Ausgabe sieht anders aus. ';
      platzVorab(result, opts, expl, falschText);
      /* Bearbeitungsstand: tipp:<Kennung des Inhalts> = {v, t (gewählte Antwort), g (Programm lief danach)} */
      var frage = $('.k-predict__q', predict);
      stVorhersage = stand('tipp:' + kurzHash((frage ? frage.textContent : '') + '\n' + optsOrig.map(function (b) { return b.textContent + (b.hasAttribute('data-correct') ? '+' : ''); }).join('\n') + '\n' + kennCode));
      var tippStand = function () { return predicted ? { v: 1, t: predicted.textContent, g: vorhersageLief ? 1 : 0 } : null; };
      opts.forEach(function (b) {
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () {
          opts.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
          predicted = b;
          if (vorhersageLief) zeigeTipp();   // das Programm lief schon: neue Antwort gleich auswerten
          if (!running && !(term && term.waiting())) status.textContent = vorhersageLief ? '' : 'Tipp gespeichert. Jetzt ausführen.';
          knoepfe();
          syncStdinBox(); syncReset();
          stVorhersage.aendern(tippStand);
        });
      });
      var zeigeTipp = function () {
        var good = predicted.hasAttribute('data-correct');
        var res = $('.k-predict__result', predict);
        platzFrei(res);
        res.appendChild(el('strong', { text: good ? 'Dein Tipp „' + predicted.textContent + '“ stimmt. ' : 'Dein Tipp war „' + predicted.textContent + '“.' + (curCode() === original ? falschText : neutral) }));
        var ex = $('.k-predict__expl', predict);
        if (ex) { var c = el('span'); c.innerHTML = ex.innerHTML; res.appendChild(c); }
      };
      box._kVorhersage = {
        zeige: function () { vorhersageLief = true; zeigeTipp(); stVorhersage.aendern(tippStand); releasePres(tryBox, null); },
        neu: function () {
          predicted = null; vorhersageLief = false;
          opts.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
          platzVorab(result, opts, expl, falschText);
        }
      };
      stVorhersage.wiederherstellen(function (w) {
        if (!w || typeof w.t !== 'string') return false;
        var b = opts.filter(function (o) { return o.textContent === w.t; })[0];
        if (!b) return false;
        opts.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        predicted = b;
        status.textContent = w.g ? '' : 'Tipp gespeichert. Jetzt ausführen.';
        if (w.g) { vorhersageLief = true; zeigeTipp(); }
        knoepfe();
        syncStdinBox(); syncReset();
      });
    }

    function append(text, cls) {
      var s = el('span', cls ? { class: cls } : null); s.textContent = text; out.appendChild(s); ansEnde(out);
    }

    /* Ausgabe von vornherein (Merken-Karten; bei Vorhersagen nach der Antwort): im Build berechnet, ohne Python zu laden */
    var vorab = box.getAttribute('data-ausgabe');
    function zeigeVorab() { if (vorab != null && curCode() === original) { out.textContent = ''; append(vorab); out.scrollTop = 0; } }
    var zeilen = parseInt(box.getAttribute('data-zeilen') || '0', 10);
    if (/^\s*(from|import) roboter\b/m.test(original)) box.style.setProperty('--k-aus-hoehe', '25rem');   // Halle samt Bedienleiste
    else if (zeilen) box.style.setProperty('--k-aus-hoehe', 'calc(' + Math.min(14, Math.max(2, zeilen)) + ' * 1lh + 2 * var(--sp-3))');
    syncStdinBox();
    if (warte) status.textContent = warteText;
    else if (!predict) zeigeVorab();

    var running = false, hatteFokus = null;
    /* Vor der Antwort sind beide Knöpfe gesperrt, denn auch „Schritt für Schritt“ zeigt die Ausgabe. „Zurücksetzen“ wartet das Ende
       eines Laufs ab, sonst erschiene dessen Ausgabe danach. In einer Vorhersage ist „Ausführen“ nach der Antwort der Hauptknopf. */
    function knoepfe() {
      var zu = !!warte || !!(predict && !predicted);
      runBtn.disabled = !!running || zu;
      stepBtn.disabled = !!running || zu;
      resetBtn.disabled = !!running;
      runBtn.classList.toggle('k-btn--ghost', !(predict && predicted && !vorhersageLief));
    }
    knoepfe();
    /* Ein gesperrter Knopf verliert den Tastaturfokus: nach dem Lauf zurückgeben, wenn er nirgends sonst steht */
    function laeuft(an) {
      if (an && !running) hatteFokus = [runBtn, stepBtn].indexOf(document.activeElement) >= 0 ? document.activeElement : null;
      running = an; knoepfe();
      if (!an && hatteFokus) {
        if (!document.activeElement || document.activeElement === document.body) hatteFokus.focus({ preventScroll: true });
        hatteFokus = null;
      }
    }
    function busyStatus(text) {
      status.innerHTML = '';
      status.appendChild(el('span', { class: 'k-spinner', 'aria-hidden': 'true' }));
      status.appendChild(document.createTextNode(text));
    }
    function finish(r, gotOutput) {
      if (r.timedOut) append('\nAbgebrochen nach ' + (timeout / 1000) + ' s. Läuft da eine Endlosschleife?\n', 'err');
      else if (r.error) append((out.textContent && !/\n$/.test(out.textContent) ? '\n' : '') + r.error.replace(/\s+$/, '') + '\n', 'err');
      else if (!gotOutput && !hatReicheAusgabe(out)) append('(keine Ausgabe. Hast du print() benutzt?)', 'sys');
      status.textContent = r.timedOut ? 'abgebrochen' : (r.error ? 'Fehler' : 'fertig');
      if (predict && predicted) box._kVorhersage.zeige();
    }
    function loadFail(err) {
      append('Python konnte nicht gestartet werden. Bist du online? (' + err.message + ')\n', 'err');
      status.textContent = 'Ladefehler, bitte erneut versuchen';
    }

    /* Terminal-Dialog: Eingaben direkt in der Ausgabe tippen (Wiederholungslauf, siehe Py.terminal) */
    var term = null, termCode = '', vizNachLauf = false;
    /* Jeder Lauf hat eine Marke: Nach abbrechen() (Werkbank wechselt das Programm) zählt von ihm nichts mehr */
    var marke = { weg: false };
    function verwerfe() { marke.weg = true; if (marke.jetzt) marke.jetzt(); }
    function nurGueltig(m, ui) {
      ['onStatus', 'onRich', 'onFiles'].forEach(function (k) { var f = ui[k]; ui[k] = function () { if (!m.weg) f.apply(null, arguments); }; });
      return ui;
    }
    function termMode(code) { return Py.modus() === 'terminal' && INPUT_RE.test(code); }
    function getTerm() {
      if (term) return term;
      term = Py.terminal(out, {
        exec: function (inputs, seed, sink) {
          var m = marke = { weg: false };
          var rich = nurGueltig(m, Py.ui(out, { files: dataFiles, upload: uploader ? uploader.get : null, scan: termCode }));
          var cap = Py.kappe(sink);
          return Py.console(termCode, '', Py.mix({
            timeout: timeout, term: true, inputs: inputs, seed: seed, abbruch: m,
            onOut: function (t) { cap(t); },
            onErr: function (t) { cap(t, 'err'); }
          }, rich)).then(function (r) { rich.finish(); return r; }, function (e) { rich.finish(); throw e; });
        },
        veraltet: function () { return curCode() !== termCode ? 'Code geändert. Starte das Programm neu mit „Ausführen“.' : null; },
        onWait: function () {
          laeuft(false); abortBtn.hidden = false;
          status.textContent = vizNachLauf ? 'Tippe erst die Eingaben.' : 'wartet auf Eingabe';
        },
        onResume: function () { laeuft(true); abortBtn.hidden = true; busyStatus('läuft …'); },
        onEnd: function (r) {
          abortBtn.hidden = true;
          if (r.fail) loadFail(r.fail); else finish(r, term.hasOutput());
          laeuft(false);
          var viz = vizNachLauf; vizNachLauf = false;
          if (viz && !r.fail && !r.timedOut) openViz(termCode, { inputs: term.inputs() });
        },
        onAbort: function (text) {
          abortBtn.hidden = true; vizNachLauf = false;
          if (text) { append('(' + text + ')\n', 'sys'); status.textContent = text.split('.')[0]; }   // der ganze Satz steht in der Ausgabe
          laeuft(false);
        }
      });
      return term;
    }
    abortBtn.addEventListener('click', function () { if (term) term.abort('abgebrochen'); runBtn.focus(); });
    // Code geändert, während das Programm auf eine Eingabe wartet: Dialog sauber beenden
    ta.addEventListener('input', function () { if (term && term.waiting() && curCode() !== termCode) term.abort('Code geändert. Starte das Programm neu mit „Ausführen“.'); });

    function run(opt) {
      if (running || runBtn.disabled) return;
      if (term) term.stop();
      vizNachLauf = !!(opt && opt.viz);
      abortBtn.hidden = true;
      laeuft(true); out.textContent = '';
      busyStatus(!Py.worker ? 'Python lädt (einmalig 10 MB) …' : 'läuft …');
      var code = curCode();
      if (termMode(code)) { termCode = code; getTerm().start(); return; }
      var m = marke = { weg: false };
      var gotOutput = false, cap = Py.kappe(append);
      var rich = nurGueltig(m, Py.ui(out, { files: dataFiles, upload: uploader ? uploader.get : null, scan: code }));
      Py.console(code, stdinTa.value, Py.mix({
        timeout: timeout, abbruch: m,
        onOut: function (t) { if (m.weg) return; gotOutput = true; cap(t); },
        onErr: function (t) { if (m.weg) return; gotOutput = true; cap(t, 'err'); }
      }, rich)).then(function (r) {
        rich.finish();
        if (!m.weg) finish(r, gotOutput);
      }).catch(function (err) {
        rich.finish();
        if (!m.weg) loadFail(err);
      }).then(function () { if (!m.weg) laeuft(false); });
    }
    /* Lauf oder Dialog ohne Meldung verwerfen: Ausgabe leer, Knöpfe frei */
    function abbrechen() {
      verwerfe();
      if (term) term.stop();
      vizNachLauf = false; abortBtn.hidden = true;
      if (running) laeuft(false);
      out.textContent = ''; status.textContent = '';
      out.classList.remove('k-runner__out--rich');
      if (out._kRich) out._kRich.textContent = '';
    }
    function openViz(code, o) {
      status.textContent = '';
      window.KursViz.open(code, Py.mix({ opener: stepBtn, timeout: timeout, files: dataFiles, upload: uploader ? uploader.get() : null }, o)).catch(function (err) {
        status.textContent = 'Visualisierer nicht ladbar: ' + err.message;
      });
    }
    runBtn.addEventListener('click', function () { run(); });
    /* Schritt für Schritt braucht alle Eingaben vorab. Im Terminal-Modus: die Eingaben des letzten vollständigen Laufs
       desselben Codes; gibt es keinen, läuft erst der Dialog, danach öffnet sich der Visualisierer. */
    stepBtn.addEventListener('click', function () {
      var code = curCode();
      if (!termMode(code)) { openViz(code, { stdin: stdinTa.value }); return; }
      if (term && term.complete() && termCode === code) { openViz(code, { inputs: term.inputs() }); return; }
      if (term && term.waiting() && termCode === code) {
        vizNachLauf = true;
        status.textContent = 'Tippe erst die Eingaben.';
        return;
      }
      if (running || runBtn.disabled) return;
      run({ viz: true });
    });
    ta.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); } });
    resetBtn.addEventListener('click', function () {
      if (term) term.abort(null);
      vizNachLauf = false;
      ta.value = original; stdinTa.value = stdinOrig; fitStdin(); syncStdinBox();
      if (window.KursEditor && window.KursEditor.setValue) { try { window.KursEditor.setValue(ta, original); } catch (e) { /* Textfeld genügt */ } }
      out.textContent = ''; status.textContent = 'zurückgesetzt';
      if (out._kRich) out._kRich.textContent = '';
      if (predict) { box._kVorhersage.neu(); stVorhersage.loeschen(); status.textContent = 'Tipp deine Vermutung an.'; }
      else if (warte) status.textContent = warteText;   // die Ausgabe bliebe sonst nicht verborgen
      else zeigeVorab();
      knoepfe(); syncStdinBox(); syncReset();
      /* Mit Vorhersage ist „Ausführen“ jetzt gesperrt: Fokus auf die erste Antwort, sonst auf „Ausführen“ */
      var fokus = runBtn.disabled ? $('.k-predict__opts button:not([disabled]), .k-predict input:not([disabled])', box.closest('.k-try') || box) : runBtn;
      if (fokus) fokus.focus();
    });
    function frei() {
      if (!warte) return;
      warte = false; box.removeAttribute('data-warte');
      status.textContent = '';
      knoepfe(); syncStdinBox(); zeigeVorab(); syncReset();
    }
    box._kRunner = { run: run, frei: frei, abbrechen: abbrechen, ta: ta, stdinTa: stdinTa, out: out, terminal: function () { return term; } };
  }

  /* ── Jeder Python-Codeblock (pre > code) wird ein Runner ──── */
  // Ausnahmen: data-run="no" am pre, code oder einem Vorfahren; Ausgaben, Tracebacks, Quizfragen (Lösung stünde sonst direkt daneben)
  var NORUN = '[data-run="no"], .k-runner, .ke, .cm-editor, .k-q, .k-quiz, .a-spec, .a-banner, .a-out, .a-gap, .a-trace, .a-hint, .a-solution, .kb-out, .kb-err__msg, .ke-info, .k-runner__out, .k-sr, svg, textarea';
  var editorLoading = false;
  function attachEditor(ta) {
    if (window.KursEditor) { window.KursEditor.attach(ta, {}); return; }
    if (editorLoading || $('script[src*="editor.js"]')) return;   // vorhandenes editor.js hängt sich selbst an
    editorLoading = true;
    loadScript('editor.js').then(function () { if (window.KursEditor) window.KursEditor.attach(ta, {}); }, function () { /* einfache Textarea bleibt */ });
  }
  function makeRunner(code, o) {
    o = o || {};
    var lines = code.split('\n').length;
    var ta = el('textarea', { class: 'k-runner__code py-editor', rows: String(Math.max(1, lines)), 'aria-label': o.label || 'Python-Code, ausführbar' });
    ta.value = code;
    var box = el('div', { class: 'k-runner k-runner--auto' }, [ta]);
    if (o.stdin != null && o.stdin !== '') box.setAttribute('data-stdin', o.stdin);
    if (o.timeout) box.setAttribute('data-timeout', o.timeout);
    if (o.files) box.setAttribute('data-files', o.files);
    if (o.upload) box.setAttribute('data-upload', '');
    if (o.ausgabe != null) box.setAttribute('data-ausgabe', o.ausgabe);
    if (o.zeilen) box.setAttribute('data-zeilen', o.zeilen);
    if (o.warte) box.setAttribute('data-warte', '');
    return box;
  }
  var NORUN_LATE = NORUN.replace('.k-q, .k-quiz, ', '');
  function runnableText(pre, late) {
    var code = pre.querySelector(':scope > code');
    if (!code) return null;
    var sel = late ? NORUN_LATE : NORUN;
    if (pre.closest(sel) || code.closest(sel)) return null;
    if (/\blanguage-(?!py)/.test(code.className + ' ' + pre.className)) return null;
    var t = code.textContent.replace(/^\n+/, '').replace(/\s+$/, '');
    if (!t.trim() || /^\s*Traceback\b/.test(t)) return null;
    return t;
  }
  // data-run="nach-antwort": erst nur Highlighting, wird nach der Antwort auf die Quizfrage oder Vorhersage zum Runner
  function holdPre(pre) {
    if (pre._kHold) return;
    pre._kHold = true;
    var hint = el('p', { class: 'k-runhint k-small k-muted', text: 'Nach deiner Antwort kannst du den Code ausführen.' });
    pre._kHint = hint;
    pre.parentNode.insertBefore(hint, pre.nextSibling);
    if (window.KursEditor && window.KursEditor.lib && window.KursEditor.lib.loadBundle) {
      window.KursEditor.lib.loadBundle().then(function () {
        var code = pre.querySelector(':scope > code');
        var hl = window.KursEditor.lib.codeBlock(code.textContent.replace(/\s+$/, ''));
        code.innerHTML = hl.firstChild.innerHTML;
      }).catch(function () { /* ohne Farben weiter */ });
    }
  }
  /* Der Code über der Frage wird nach der Antwort größer: Die Frage bleibt stehen, der Code wächst nach oben weg.
     Der Editor lädt nach, deshalb gut eine Sekunde lang; wer selbst rollt oder tippt, hat Vorrang. */
  function halteStelle(anker) {
    var box = anker.parentElement, y = anker.getBoundingClientRect().top, ende = Date.now() + 1500, aus = false;
    while (box && box !== document.body && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    if (!box || box === document.body) box = document.scrollingElement || document.documentElement;
    var stopp = function () { aus = true; }, was = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    was.forEach(function (n) { window.addEventListener(n, stopp, { capture: true, passive: true }); });
    (function nach() {
      if (!aus && anker.isConnected && Date.now() < ende) {
        var d = anker.getBoundingClientRect().top - y;
        if (Math.abs(d) >= 1) box.scrollTo({ top: box.scrollTop + d, behavior: 'instant' });
        window.requestAnimationFrame(nach);
      } else was.forEach(function (n) { window.removeEventListener(n, stopp, { capture: true }); });
    })();
  }
  function releasePres(q, anker) {
    $$('.k-runner[data-warte]', q).forEach(function (box) { if (box._kRunner) box._kRunner.frei(); });
    var pres = $$('pre[data-run="nach-antwort"]', q);
    if (anker && pres.length) halteStelle(anker);
    pres.forEach(function (pre) {
      if (pre._kHint && pre._kHint.parentNode) pre._kHint.parentNode.removeChild(pre._kHint);
      pre._kRelease = true;
      convertPre(pre);
    });
  }
  function convertPre(pre) {
    if (pre._kDone || !pre.parentNode) return;
    var late = pre.getAttribute('data-run') === 'nach-antwort';
    var text = runnableText(pre, late);
    /* Neben einer Vorhersage steht der Runner gleich da, aber gesperrt: Nach der Antwort kommt nur die Ausgabe dazu, nichts rutscht */
    /* Dasselbe gilt für eine Frage, deren Programm schon zu sehen ist (nicht in der Erklärung): sonst wüchse die Karte beim Auflösen */
    var karte = pre.closest('.k-try'), frage = pre.closest('.k-q');
    var warte = late && !pre._kRelease && text != null && (!!(karte && $('.k-predict', karte)) || !!(frage && !pre.closest('.k-q__expl, .k-q__platz')));
    if (late && !warte && !pre._kRelease) { if (text != null) holdPre(pre); return; }
    if (text == null) return;
    pre._kDone = true;
    var target = pre.parentNode.classList && pre.parentNode.classList.contains('k-copy') ? pre.parentNode : pre;
    var code = pre.querySelector(':scope > code');
    var box = makeRunner(text, {
      stdin: pre.getAttribute('data-stdin') != null ? pre.getAttribute('data-stdin') : code.getAttribute('data-stdin'),
      timeout: pre.getAttribute('data-timeout'),
      files: pre.getAttribute('data-files') || code.getAttribute('data-files'),
      upload: pre.hasAttribute('data-upload') || code.hasAttribute('data-upload'),
      ausgabe: pre.getAttribute('data-ausgabe'), zeilen: pre.getAttribute('data-zeilen'), warte: warte,
      label: pre.getAttribute('aria-label')
    });
    target.parentNode.replaceChild(box, target);
    initRunner(box);
    attachEditor($('.k-runner__code', box));
  }
  function enhanceRunners(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.tagName === 'PRE') convertPre(root);
    else if (root.querySelectorAll) $$('pre', root).forEach(convertPre);
  }

  /* ── Lazy: Begriffs-Hinweise (abbr.k-begriff) ────────────── */
  function lazyFeatures(root) {
    if (!root || root.nodeType !== 1) return;
    if ((root.matches && root.matches('abbr.k-begriff')) || (root.querySelector && root.querySelector('abbr.k-begriff'))) {
      ensureCss('../css/begriff.css');
      loadScript('begriff.js').then(function () { if (window.KursBegriff) window.KursBegriff.scan(root); }, function () { /* ohne Popover weiter */ });
    }
  }

  /* ── KI-Spiegel: Fehler markieren ────────────────────────── */
  function initMirror(m) {
    var lines = $$('.k-line', m);
    var btn = $('[data-mirror-check]', m);
    var verdict = $('.k-verdict', m);
    if (!btn) return;
    /* Bearbeitungsstand: fehler:<Kennung des Inhalts> = {v, s (markierte Zeilen, ab 0), a (aufgelöst)} */
    var kopf = $('h3', m);
    var mirrorF = kurzHash((kopf ? kopf.textContent : '') + '\n' + lines.map(function (l) { return l.textContent; }).join('\n') + '\n' + lines.map(function (l) { return l.getAttribute('data-bug') || ''; }).join(','));
    var st = stand('fehler:' + mirrorF), akteId = 'fehler.' + mirrorF;
    m.setAttribute('data-akte', akteId);
    var aufgeloest = false, stelleWieder = false;
    var wartet = false;   // gemerkt als aufgelöst, zurzeit aber gesperrt
    var teilText = '';    // Rückmeldung der Prüfung, solange nicht aufgelöst ist
    var fehlversuch = false;   // erste falsche Prüfung verbraucht: die nächste löst auf (wenn freigegeben)
    var neuBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--link', text: 'Von vorn beginnen', hidden: '' });
    btn.insertAdjacentElement('afterend', neuBtn);
    function gewaehlt() { return lines.map(function (l, i) { return l.getAttribute('aria-pressed') === 'true' || (aufgeloest && (l.classList.contains('is-hit') || l.classList.contains('is-false'))) ? i : -1; }).filter(function (i) { return i >= 0; }); }
    function mirrorStand() {
      var g = gewaehlt();
      neuBtn.hidden = !g.length && !aufgeloest;
      return g.length || aufgeloest ? { v: 1, s: g, a: aufgeloest || wartet ? 1 : 0, e: fehlversuch ? 1 : 0 } : null;
    }
    function speichern() { if (!stelleWieder) st.aendern(mirrorStand); neuBtn.hidden = !gewaehlt().length && !aufgeloest; }
    lines.forEach(function (l) {
      l.setAttribute('aria-pressed', 'false');
      l.addEventListener('click', function () {
        if (l.hasAttribute('data-locked')) return;
        l.setAttribute('aria-pressed', l.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        if (teilText) { teilText = ''; lines.forEach(function (x) { x.classList.remove('is-hit', 'is-false'); }); sperrSatz(true); }
        speichern();
      });
    });
    function vonVorn() {
      aufgeloest = false; wartet = false; fehlversuch = false; teilText = '';
      lines.forEach(function (l) {
        l.classList.remove('is-hit', 'is-miss', 'is-false'); l.removeAttribute('data-locked'); l.removeAttribute('aria-label');
        l.setAttribute('aria-pressed', 'false');
      });
      $$('[data-mirror-after]', m).forEach(function (n) { n.hidden = true; });
      btn.hidden = false; neuBtn.hidden = true;
      sperrSatz();
    }
    /* Solange gesperrt ist, steht der Satz von Anfang an da (nichts springt beim Klick) */
    function sperrSatz(markiert) {
      if (!verdict || aufgeloest) return;
      var frei = loesungFrei(m);
      verdict.textContent = frei
        ? (teilText || (fehlversuch ? 'Beim nächsten Prüfen siehst du die Auflösung.' : ''))
        : (teilText ? teilText + ' ' : markiert ? 'Deine Markierungen sind gemerkt. ' : '') + 'Erklärung: ' + abText(m);
      verdict.hidden = !verdict.textContent;
    }
    neuBtn.addEventListener('click', function () { vonVorn(); st.loeschen(); if (lines[0]) lines[0].focus(); });
    function aufloesen() {
      aufgeloest = true;
      var bugs = {}, found = {}, falseAlarms = 0;
      lines.forEach(function (l) {
        var b = l.getAttribute('data-bug');
        var sel = l.getAttribute('aria-pressed') === 'true';
        l.setAttribute('data-locked', '1');
        if (b) { bugs[b] = true; if (sel) { found[b] = true; l.classList.add('is-hit'); } else l.classList.add('is-miss'); }
        else if (sel) { falseAlarms++; l.classList.add('is-false'); }
        l.removeAttribute('aria-pressed');
        if (b) l.setAttribute('aria-label', 'Fehlerzeile: ' + l.textContent.trim());
      });
      var nb = Object.keys(bugs).length, nf = Object.keys(found).length;
      if (verdict) {
        verdict.textContent = nf + ' von ' + nb + ' Fehlern gefunden' + (falseAlarms ? ', ' + falseAlarms + ' Fehlalarm' + (falseAlarms > 1 ? 'e' : '') + ' (durchgestrichen)' : '') + '. ' +
          (nf === nb && !falseAlarms ? 'Sauber geprüft.' : 'Grün = gefunden, gelb = übersehen.');
        verdict.hidden = false;
      }
      $$('[data-mirror-after]', m).forEach(function (n) { n.hidden = false; });
      btn.hidden = true;
      return { ok: nf === nb && !falseAlarms, bestanden: nf, gesamt: nb, fehler: nf === nb && !falseAlarms ? null : 'Ergebnis' };
    }
    /* Prüfen, ohne aufzulösen (gesperrt, oder der erste Versuch): Treffer und Fehlalarme werden gezeigt, Übersehenes und
       die Erklärung nicht. */
    function nurPruefen() {
      var nb = 0, nf = 0, fa = 0;
      lines.forEach(function (l) {
        var b = l.getAttribute('data-bug'), sel = l.getAttribute('aria-pressed') === 'true';
        l.classList.remove('is-hit', 'is-false');
        if (b) nb++;
        if (b && sel) { nf++; l.classList.add('is-hit'); } else if (!b && sel) { fa++; l.classList.add('is-false'); }
      });
      if (nf === nb && !fa) return aufloesen();
      teilText = nf + ' von ' + nb + ' Fehlern gefunden' + (fa ? ', ' + fa + ' Fehlalarm' + (fa > 1 ? 'e' : '') + ' (durchgestrichen)' : '') + '. Ändere deine Markierungen und prüfe erneut.';
      if (loesungFrei(m)) { fehlversuch = true; teilText += ' Beim nächsten Mal siehst du die Auflösung.'; }
      sperrSatz(true);
      return { ok: false, bestanden: nf, gesamt: nb, fehler: 'Ergebnis' };
    }
    btn.addEventListener('click', function () {
      var frei = loesungFrei(m);
      if (!frei && !gewaehlt().length) { teilText = ''; sperrSatz(false); verdict.textContent = 'Markiere erst Zeilen. Erklärung: ' + abText(m); return; }
      var erg = frei && fehlversuch ? aufloesen() : nurPruefen();
      protokoll('versuch', akteId, erg);
      if (aufgeloest) protokoll('loesungGesehen', akteId);
      speichern();
    });
    st.wiederherstellen(function (w) {
      if (!w || !Array.isArray(w.s) || !w.s.every(function (i) { return i >= 0 && i < lines.length && i === Math.floor(i); })) return false;
      stelleWieder = true;
      try {
        vonVorn();
        fehlversuch = !!w.e;
        w.s.forEach(function (i) { lines[i].setAttribute('aria-pressed', 'true'); });
        if (w.a) { if (loesungFrei(m)) aufloesen(); else wartet = true; } else if (fehlversuch) sperrSatz(false);
        neuBtn.hidden = !w.s.length && !w.a;
      } finally { stelleWieder = false; }
    });
    sperrSatz();
    beiFreigabe(function () {
      if (loesungFrei(m)) {
        sperrSatz();
        if (wartet) { wartet = false; stelleWieder = true; try { aufloesen(); } finally { stelleWieder = false; } }
        return;
      }
      if (aufgeloest) {   // nachträglich gesperrt: Markierungen behalten, Auflösung zurücknehmen
        var g = lines.map(function (l) { return l.classList.contains('is-hit') || l.classList.contains('is-false'); });
        stelleWieder = true;
        try { vonVorn(); lines.forEach(function (l, i) { l.setAttribute('aria-pressed', g[i] ? 'true' : 'false'); }); } finally { stelleWieder = false; }
        wartet = true; neuBtn.hidden = false;
      }
      sperrSatz();
    });
  }

  /* ── Video-Fallback ──────────────────────────────────────── */
  function initVideo() {
    $$('.k-video video').forEach(function (v) {
      var miss = $('.k-video__missing', v.parentNode);
      function fail() { if (miss) { miss.hidden = false; v.hidden = true; } }
      v.addEventListener('error', fail);
      var src = $$('source', v);
      src.forEach(function (s) { s.addEventListener('error', fail); });
      if (v.error || v.networkState === 3) fail();
      setTimeout(function () { if (v.networkState === 3 || v.error) fail(); }, 1500);
    });
  }

  /* ── Kopieren-Knopf für Codeblöcke und Editoren ──────────── */
  var COPY_SEL = 'pre.k-code, pre.ke-code, .a-syntax pre, .a-solution pre, .a-gap__code, .a-trace__code, .k-codelines';
  var COPY_SKIP = '.a-spec, .a-banner, .k-runner__out, .a-out, .kb-out, .kb-err__msg, .cm-editor, .a-hint';
  var COPY_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 3h9a2 2 0 0 1 2 2v11h-2V5H8V3Zm-3 4h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm0 2v10h9V9H5Z"/></svg>';
  var liveEl = null;
  function announce(msg) {
    if (!liveEl) {
      liveEl = el('div', { class: 'k-sr', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', id: 'k-copy-live' });
      document.body.appendChild(liveEl);
    }
    liveEl.textContent = '';
    setTimeout(function () { liveEl.textContent = msg; }, 30);
  }
  function fallbackCopy(text) {
    var prev = document.activeElement;
    var ta = el('textarea', { readonly: '', 'aria-hidden': 'true', tabindex: '-1' });
    ta.value = text;
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
    document.body.appendChild(ta);
    var ok = false;
    try { ta.select(); ta.setSelectionRange(0, text.length); ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.parentNode.removeChild(ta);
    if (prev && prev.focus) { try { prev.focus({ preventScroll: true }); } catch (e) { /* ignorieren */ } }
    return ok;
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext !== false) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function blockText(node) {
    var t;
    if (node.matches('.k-codelines, .a-trace__code')) {
      t = $$('li', node).map(function (li) { return li.textContent.replace(/\s+$/, ''); }).join('\n');
    } else if (node.matches('.a-gap__code')) {
      t = Array.prototype.map.call(node.childNodes, function (c) { return c.nodeType === 3 ? c.data : (c.tagName === 'INPUT' ? c.value : c.textContent); }).join('');
    } else t = node.textContent;
    return t.replace(/\s+$/, '') + '\n';
  }
  function copyBar(getText, sprache) {
    /* Ein Plan ist kein Python: Überschrift „Plan“ (Tabelle, Programm) und nichts zum Kopieren */
    if (sprache === 'plan' || sprache === 'tabelle' || sprache === 'befehle') return el('div', { class: 'k-copy__bar' }, [el('span', { class: 'k-copy__lang', text: sprache === 'plan' ? 'Plan' : sprache === 'befehle' ? 'Programm' : 'Tabelle' })]);
    var btn = el('button', { type: 'button', class: 'k-copy__btn', 'aria-label': 'Code kopieren' });
    btn.innerHTML = COPY_ICON + '<span class="k-copy__label">Kopieren</span>';
    var label = btn.querySelector('.k-copy__label');
    var timer = null;
    btn.addEventListener('click', function () {
      copyText(getText()).then(function (ok) {
        clearTimeout(timer);
        label.textContent = ok ? 'Kopiert' : 'Nicht möglich';
        if (ok && window.KIcon) label.appendChild(window.KIcon('check'));
        btn.setAttribute('data-state', ok ? 'done' : 'fail');
        announce(ok ? 'Code in die Zwischenablage kopiert.' : 'Kopieren nicht möglich. Bitte den Code markieren und mit Strg plus C kopieren.');
        timer = setTimeout(function () { label.textContent = 'Kopieren'; btn.removeAttribute('data-state'); }, 2000);
      });
    });
    return el('div', { class: 'k-copy__bar' }, [el('span', { class: 'k-copy__lang', text: 'Python' }), btn]);
  }
  function enhanceBlock(node) {
    if (node.hasAttribute('data-copy') || node.closest('.k-copy') || node.closest(COPY_SKIP)) return;
    node.setAttribute('data-copy', '1');
    var wrap = el('div', { class: 'k-copy' });
    node.parentNode.insertBefore(wrap, node);
    wrap.appendChild(copyBar(function () { return blockText(node); }, node.getAttribute('data-sprache')));
    wrap.appendChild(node);
  }
  function enhanceEditor(ke) {
    if (ke.hasAttribute('data-copy')) return;
    var ta = ke.nextElementSibling;
    if (!ta || ta.tagName !== 'TEXTAREA') return;
    ke.setAttribute('data-copy', '1');
    ke.insertBefore(copyBar(function () {
      var v = window.KursEditor && window.KursEditor.getValue ? window.KursEditor.getValue(ta) : ta.value;
      return String(v).replace(/\s+$/, '') + '\n';
    }), ke.firstChild);
  }
  function enhanceCopy(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches && root.matches('.ke')) enhanceEditor(root);
    else if (root.matches && root.matches(COPY_SEL)) enhanceBlock(root);
    if (root.querySelectorAll) {
      $$('.ke', root).forEach(enhanceEditor);
      $$(COPY_SEL, root).forEach(enhanceBlock);
    }
  }
  function initCopy() {
    enhanceCopy(document.body);
    if (!window.MutationObserver) return;
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1 || (n.closest && n.closest('.cm-editor'))) return;
          enhanceCopy(n);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* Platz für die Auflösung vorab: längste falsche Antwort samt Erklärung, unsichtbar (kein Sprung beim Antippen) */
  function platzVorab(res, opts, expl, zusatz) {
    var lang = opts.map(function (o) { return o.textContent; }).sort(function (a, b) { return b.length - a.length; })[0] || '';
    res.innerHTML = ''; res.style.minHeight = '';
    res.classList.add('is-vorab'); res.setAttribute('aria-hidden', 'true');
    res.appendChild(el('strong', { text: 'Dein Tipp war „' + lang + '“.' + zusatz }));
    if (expl) { var vor = el('span'); vor.innerHTML = expl.innerHTML; $$('[id]', vor).forEach(function (n) { n.removeAttribute('id'); }); res.appendChild(vor); }
  }
  /* Auflösung kann kürzer sein als ihr Platz: Höhe halten, nichts rutscht hoch */
  function platzFrei(res) {
    if (res.offsetHeight) { res.style.boxSizing = 'border-box'; res.style.minHeight = res.offsetHeight + 'px'; }
    res.classList.remove('is-vorab'); res.removeAttribute('aria-hidden');
    res.innerHTML = '';
  }

  /* ── Vorhersage ohne Code ────────────────────────────────────
     Steht in einem .k-try kein Runner (z. B. nur ein Plan zum Lesen), gibt es nichts auszuführen:
     Der Klick auf eine Antwort löst sofort auf und speichert den Stand (tipp:<Kennung>, g = 1). */
  function initVorhersageOhneRunner(predict) {
    if (predict._kRunner || predict._kOhne) return;
    var tryBox = predict.closest('.k-try');
    if (tryBox && $('.k-runner:not([data-warte])', tryBox)) return;
    predict._kOhne = true;
    var expl = $('.k-predict__expl', predict);
    if (expl) expl.hidden = true;
    var res = $('.k-predict__result', predict);
    if (!res) { res = el('div', { class: 'k-predict__result' }); predict.appendChild(res); }
    res.setAttribute('aria-live', 'polite');
    var optsOrig = $$('.k-predict__opts button', predict);
    var opts = mische(optsOrig.slice());
    var frage = $('.k-predict__q', predict);
    var st = stand('tipp:' + kurzHash((frage ? frage.textContent : '') + '\n' + optsOrig.map(function (b) { return b.textContent + (b.hasAttribute('data-correct') ? '+' : ''); }).join('\n') + '\n'));
    /* Kein Programm in der Karte: Die Auflösung steht im Fuß, vorher die Aufforderung */
    if (tryBox && tryBox.classList.contains('k-karte') && $$('.k-predict', tryBox).length === 1 && !$('.k-runner, .a-task, pre[data-run="nach-antwort"]', tryBox)) {
      var fuss = el('footer', { class: 'k-karte__fuss k-predict__fuss' });
      fuss.appendChild(res); fuss.appendChild(el('p', { class: 'k-predict__bitte k-muted', text: 'Tipp deine Vermutung an.' }));
      tryBox.appendChild(fuss);
    }
    platzVorab(res, opts, expl, ' Das stimmt nicht. ');
    function zeige(b, geklickt) {
      opts.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      var gut = b.hasAttribute('data-correct');
      platzFrei(res);
      res.appendChild(el('strong', { text: gut ? 'Dein Tipp „' + b.textContent + '“ stimmt. ' : 'Dein Tipp war „' + b.textContent + '“, das stimmt nicht. ' }));
      if (expl) { var c = el('span'); c.innerHTML = expl.innerHTML; res.appendChild(c); }
      if (tryBox) setTimeout(function () { releasePres(tryBox, geklickt ? b : null); }, 0);
    }
    opts.forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { zeige(b, true); st.aendern(function () { return { v: 1, t: b.textContent, g: 1 }; }); });
    });
    st.wiederherstellen(function (w) {
      if (!w || typeof w.t !== 'string') return false;
      var b = opts.filter(function (o) { return o.textContent === w.t; })[0];
      if (!b) return false;
      zeige(b);
    });
  }

  /* ── Umschalter: Pfeiltasten wechseln (alle Termine gleich) ──
     Gilt für jede Gruppe aus Knöpfen mit „gedrückt“. Bausteine, die das selbst tun, haben die Taste schon abgefangen. */
  document.addEventListener('keydown', function (e) {
    var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    var b = d && !e.defaultPrevented && !e.altKey && !e.ctrlKey && !e.metaKey && e.target.closest ? e.target.closest('button[aria-pressed]') : null;
    var gruppe = b && b.closest('.b-seg, .b-wahl, .k-seg');
    /* v09-was: Dort sind die Knöpfe Aktionen am Rechner, eine Pfeiltaste darf keine auslösen */
    if (!gruppe || gruppe.classList.contains('v09-was')) return;
    var alle = $$('button[aria-pressed]', gruppe).filter(function (x) { return !x.disabled && !x.hidden && x.getAttribute('aria-disabled') !== 'true'; });
    var i = alle.indexOf(b);
    if (i < 0 || alle.length < 2) return;
    e.preventDefault();
    var z = alle[(i + d + alle.length) % alle.length];
    z.focus(); z.click();
  });

  /* ── Start ───────────────────────────────────────────────── */
  function init() {
    initProgress();
    initIndexProgress();
    initReveal();
    $$('.k-quiz').forEach(initQuiz);
    ensureCss('../css/runner.css');
    $$('.k-runner').forEach(initRunner);
    enhanceRunners(document.body);      // vor initCopy: Codeblöcke werden Runner, nicht erst Kopier-Blöcke
    $$('.k-predict').forEach(initVorhersageOhneRunner);
    $$('.k-mirror').forEach(initMirror);
    initVideo();
    initCopy();
    lazyFeatures(document.body);
    if (window.MutationObserver) {
      new MutationObserver(function (muts) {
        muts.forEach(function (m) {
          Array.prototype.forEach.call(m.addedNodes, function (n) {
            if (n.nodeType !== 1) return;
            if (n.closest && n.closest('.cm-editor')) return;
            enhanceRunners(n); lazyFeatures(n);
          });
        });
      }).observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.KursPy = Py; // für Tests/Debug
  window.KursRunner = { make: makeRunner, init: initRunner, enhance: enhanceRunners };
  window.KursCopy = { enhance: enhanceCopy, copyText: copyText };
})();
