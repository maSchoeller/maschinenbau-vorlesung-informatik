/* =============================================================
   app/heute.js – Seite „Heute“ (Rolle Navigation)
   Rangfolge: 1 Dein nächster Schritt (ein Block, ein Hauptknopf) · 2 Offene Aufgaben · 3 ein dezenter Hinweis.
   Der Platz für die Kurs-Challenge (data-app-slot="lager", index.astro) gehört app/lager.js.
   Ohne Stand bleibt der statisch gerenderte Einstieg („Starte mit Termin 01“) stehen. Kennungen („V01“) bleiben Schlüssel;
   angezeigt wird immer KursApp.termin.lang/kurz (kern.js).
   Liest den Stand über KursStand (stand.js), die letzte Seite aus inf-mb/app/zuletzt.
   Darüber: Verweis auf den Startcheck, solange einer offen und noch nicht abgegeben ist (eigener, reservierter Platz).
   ============================================================= */
(function () {
  'use strict';
  var A = window.KursApp, KS = window.KursSpeicher;
  var wurzel = document.querySelector('[data-heute]');
  if (!A || !wurzel) return;

  var OFFEN_AUFGABEN = 3, OFFEN_HOECHSTENS = 5;
  var HINWEIS_SCHLUESSEL = 'inf-mb-app:heute-hinweise';
  var termine = null, hinweis = null, kontoStatus, planOffen = false;

  function el(tag, attr, kinder) {
    var e = document.createElement(tag);
    Object.keys(attr || {}).forEach(function (k) {
      if (k === 'text') e.textContent = attr[k];
      else if (attr[k] != null && attr[k] !== false) e.setAttribute(k, attr[k] === true ? '' : attr[k]);
    });
    (kinder || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function ic(id) { return A.icon(id); }
  function plural(n, e, m) { return n + ' ' + (n === 1 ? e : m); }

  var STAND = {
    offen: { icon: 'circle', text: 'Offen' },
    begonnen: { icon: 'half', text: 'Begonnen' },
    fertig: { icon: 'done', text: 'Fertig' }
  };
  function standMarke(s) {
    return el('span', { class: 'np-stand np-stand--' + s }, [ic(STAND[s].icon), el('span', { text: STAND[s].text })]);
  }

  /* ── Hinweise wegklicken (nur dieses Gerät) ─────────────── */
  function weggeklickt() {
    try { return JSON.parse(localStorage.getItem(HINWEIS_SCHLUESSEL)) || {}; } catch (e) { return {}; }
  }
  function wegmerken(id) {
    var w = weggeklickt(); w[id] = 1;
    try { localStorage.setItem(HINWEIS_SCHLUESSEL, JSON.stringify(w)); } catch (e) { /* gesperrt: Hinweis kommt wieder */ }
  }
  function installiert() {
    try { return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; } catch (e) { return false; }
  }

  /* ── Zuletzt besucht ────────────────────────────────────── */
  function zuletzt() {
    var z = null;
    try { z = KS && KS.sofort.lesen('inf-mb/app/zuletzt'); } catch (e) { z = null; }
    if (!z || typeof z.url !== 'string') return null;
    /* nur Seiten dieser App: relativer Pfad, .html, optionaler Anker */
    if (!/^[a-z0-9][a-z0-9\/_.-]*\.html(#[A-Za-z0-9_:.-]*)?$/i.test(z.url)) return null;
    /* nur Lerneinheiten und Labore taugen als „Weiter“; Navigationsseiten (Glossar, Lernpfad, Konto …) nicht */
    if (!z.lektion && !/^lektionen\//.test(z.url)) return null;
    return z;
  }
  /* ── Bausteine ──────────────────────────────────────────── */
  function zuletztZeile(z, t) {
    /* kleine Zeile unter dem Block, wenn die letzte Seite zu einem anderen Termin gehört */
    var ziel = z && z.lektion ? termine.filter(function (x) { return x.nr === z.lektion; })[0] : null;
    var name = ziel ? A.termin.lang(ziel.nr) + ' · ' + ziel.kurz : String(z.titel || 'Zuletzt geöffnete Seite').replace(/\s*·\s*Informatik Maschinenbau\s*$/, '');
    return el('p', { class: 'k-small k-muted np-meta' }, ['Zuletzt geöffnet: ', el('a', { href: A.url(z.url), text: name })]);
  }

  /* Ein Teil des Termins als Statuszeile: Name, Status mit Symbol und Text, Fortschritt, schlichter Link */
  function zeile(name, stand, text, href) {
    return el('li', { class: 'np-zeile' }, [
      el('span', { class: 'np-zeile__name', text: name }),
      el('span', { class: 'np-zeile__stand' }, [standMarke(stand), text ? el('span', { class: 'k-muted', text: text }) : null]),
      el('a', { class: 'np-zeile__link', href: href }, ['öffnen', el('span', { class: 'np-sr', text: ' ' + name })])
    ]);
  }

  function lektionBlock(t, s, wartet, z) {
    var v = s.verstehen, l = s.labor;
    var beginn = hatLaborBeginn(t);
    var vStand = v.ganz ? (v.gesamt || v.aufgaben ? 'fertig' : 'offen') : (v.fertig || v.geloest ? 'begonnen' : 'offen');
    var lStand = !l.vorhanden ? 'offen' : (l.ganz ? 'fertig' : (l.geloest || beginn ? 'begonnen' : 'offen'));
    var vText = [v.gesamt ? v.fertig + ' von ' + plural(v.gesamt, 'Abschnitt', 'Abschnitten') : '',
      v.aufgaben ? v.geloest + ' von ' + plural(v.aufgaben, 'Aufgabe', 'Aufgaben') : ''].filter(Boolean).join(' · ');
    var lText = l.gesamt ? l.geloest + ' von ' + plural(l.gesamt, 'Aufgabe', 'Aufgaben') + ' gelöst' : '';

    var vLink = t.lerneinheit + (v.offenAnker && (v.fertig || v.geloest) ? '#' + v.offenAnker : '');
    var lLink = (t.labor || t.lerneinheit) + (l.offenAnker && (l.geloest || beginn) ? '#' + l.offenAnker : '');

    /* Der eine Hauptknopf: zuerst die zuletzt geöffnete Seite dieses Termins (wenn ihr Teil nicht fertig ist),
       sonst der erste unfertige Teil, Theorie vor Programmieren */
    var zuHier = z && z.lektion === t.nr;
    var zuPfad = zuHier ? z.url.split('#')[0] : '';
    var zuLabor = zuHier && !!t.labor && (zuPfad === t.labor || zuPfad.slice(-(t.labor.length + 1)) === '/' + t.labor);
    var knopf;
    if (zuHier && ((zuLabor && l.vorhanden && !l.ganz) || (!zuLabor && !v.ganz))) {
      knopf = { text: zuLabor ? 'Weiter mit Programmieren' : 'Weiter mit Theorie', href: z.url };
    } else if (!v.ganz) {
      knopf = { text: v.fertig || v.geloest ? 'Weiter mit Theorie' : 'Theorie starten', href: vLink };
    } else if (l.vorhanden && !l.ganz) {
      knopf = { text: l.geloest || beginn ? 'Weiter mit Programmieren' : 'Programmieren starten', href: lLink };
    } else {
      knopf = { text: 'Nochmal lesen', href: vLink };
    }

    return el('section', { class: 'np-block', 'aria-labelledby': 'h-lektion' }, [
      el('p', { class: 'np-kicker', text: 'Dein nächster Schritt' }),
      el('h2', { id: 'h-lektion', text: A.termin.lang(t.nr) + ' · ' + t.kurz }),
      el('p', { class: 'np-hook', text: t.hook }),
      wartet ? el('p', { class: 'k-small k-muted', text: 'Dieser Termin ist erst ' + window.KursStand.freigabeText(t.freigabe).replace(/^ab /, 'ab dem ') + ' freigegeben. Du kannst schon hineinschauen.' }) : null,
      el('a', { class: 'k-btn np-gross', href: A.url(knopf.href) }, [el('span', { class: 'np-gross__text', text: knopf.text }), ic('chevron-right')]),
      el('ul', { class: 'np-zeilen' }, [
        zeile('Theorie', vStand, vText, A.url(vLink)),
        l.vorhanden ? zeile('Programmieren', lStand, lText, A.url(lLink)) : null
      ]),
      z && !zuHier ? zuletztZeile(z, t) : null
    ]);
  }
  function hatLaborBeginn(t) {
    /* Nur prüfbare Teile der Seite „Programmieren“ zählen als ihr Beginn: nicht Extra, nicht Übungen der Theorie */
    var seite = { aufgaben: (t.aufgaben || []).filter(function (a) { return a.seite !== 'theorie'; }) };
    try { var b = window.KursApp.fortschritt.nurPruefbare(seite, KS.sofort.lesen(KS.pfad(t.nr, 'begonnen')) || {}); return Object.keys(b).length > 0; } catch (e) { return false; }
  }

  function fertigBlock(z) {
    /* Solange noch nicht alle Termine des Plans Seiten haben, ist „alles fertig“ nur der aktuelle Stand */
    if (planOffen) {
      return el('section', { class: 'np-block', 'aria-labelledby': 'h-lektion' }, [
        el('h2', { id: 'h-lektion', text: 'Du bist auf dem aktuellen Stand' }),
        el('p', { text: 'Stark. Die Seiten zum nächsten Termin werden rechtzeitig vor dem Termin freigeschaltet.' }),
        el('a', { class: 'k-btn', href: A.url('lernpfad.html') }, [el('span', { text: 'Zum Lernpfad' }), ic('chevron-right')]),
        z ? zuletztZeile(z) : null
      ]);
    }
    return el('section', { class: 'np-block', 'aria-labelledby': 'h-lektion' }, [
      el('h2', { id: 'h-lektion', text: 'Alle Lektionen sind abgeschlossen' }),
      el('p', { text: 'Stark. Jetzt lohnt sich die Wiederholung vor der Klausur.' }),
      el('a', { class: 'k-btn', href: A.url('lernpfad.html') }, [el('span', { text: 'Zum Lernpfad' }), ic('chevron-right')]),
      z ? zuletztZeile(z) : null
    ]);
  }

  /* Offene Aufgaben (Seite „Programmieren“): die nächsten ungelösten aus dem zuletzt gehaltenen Termin, auch wenn er
     geschafft ist; danach je älterem, noch nicht geschafftem Termin eine Zeile. Ohne gehaltenen Termin zählt der letzte
     begonnene. Einträge: {t, a} (Aufgabe) oder {t, l} (Termin). */
  function offenes(st) {
    var S = window.KursStand, letzter = -1;
    termine.forEach(function (t, i) { if (t.freigabe && S.freigegeben(t.freigabe)) letzter = i; });
    if (letzter < 0) st.forEach(function (s, i) { if (s.begonnen) letzter = i; });
    if (letzter < 0) return { aufgaben: [], aeltere: [] };
    var programm = function (t) { return S.offeneAufgaben(t).filter(function (a) { return a.seite !== 'theorie'; }); };
    var aeltere = [];
    for (var i = letzter - 1; i >= 0; i--) {
      if (st[i].labor.vorhanden && !st[i].labor.ganz) aeltere.push({ t: termine[i], l: st[i].labor });
    }
    return { aufgaben: programm(termine[letzter]).slice(0, OFFEN_AUFGABEN).map(function (a) { return { t: termine[letzter], a: a }; }), aeltere: aeltere };
  }
  function offenesBlock(o) {
    var liste = o.aufgaben.concat(o.aeltere).slice(0, OFFEN_HOECHSTENS);
    if (!liste.length) return null;
    var rest = o.aufgaben.length + o.aeltere.length - liste.length;
    return el('section', { class: 'np-block', 'aria-labelledby': 'h-offen' }, [
      el('h2', { id: 'h-offen', text: 'Offene Aufgaben' }),
      el('ul', { class: 'np-offen' }, liste.map(function (w) {
        var titel = w.a ? w.a.titel : w.t.kurz;
        var meta = w.a ? (w.a.sterne ? 'Stufe ' + w.a.sterne + ' von 4' : '') : w.l.geloest + ' von ' + plural(w.l.gesamt, 'Aufgabe', 'Aufgaben') + ' gelöst';
        var anker = w.a ? w.a.id : w.l.offenAnker;
        return el('li', {}, [
          el('a', { class: 'np-aufgabe', href: A.url(w.t.labor + (anker ? '#' + anker : '')) }, [
            el('span', { class: 'np-aufgabe__lektion', text: A.termin.kurz(w.t.nr) }),
            el('span', { class: 'np-aufgabe__text' }, [el('strong', { text: titel }), meta ? el('span', { class: 'k-small k-muted', text: meta }) : null]),
            ic('chevron-right')
          ])
        ]);
      })),
      rest > 0 ? el('p', { class: 'k-small k-muted', text: 'Und ' + plural(rest, 'weiterer Termin', 'weitere Termine') + ' mit offenen Aufgaben.' }) : null
    ]);
  }

  /* Hinweis: höchstens einer, wegklickbar */
  function hinweisBlock(h) {
    if (!h) return null;
    var live = el('span', { class: 'np-sr', 'aria-live': 'polite' });
    var box = el('aside', { class: 'np-hinweis', 'aria-label': 'Hinweis' });
    var zu = el('button', { type: 'button', class: 'np-hinweis__zu', 'aria-label': 'Hinweis ausblenden' }, [ic('x')]);
    zu.addEventListener('click', function () {
      wegmerken(h.id);
      /* der Fokus würde mit der Box verschwinden: zur Überschrift der Seite, damit Tastaturnutzer nicht oben landen */
      var ziel = document.querySelector('main h1') || document.querySelector('h1');
      if (ziel) { if (!ziel.hasAttribute('tabindex')) ziel.setAttribute('tabindex', '-1'); ziel.focus({ preventScroll: true }); }
      hinweis = null;
      box.textContent = '';
      live.textContent = 'Hinweis ausgeblendet.';
      box.appendChild(live);
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 1500);
    });
    box.appendChild(el('p', {}, [el('span', { text: h.text + ' ' }), el('a', { href: A.url(h.ziel || 'konto.html') }, [h.link])]));
    box.appendChild(zu);
    return box;
  }
  function hinweisWaehlen() {
    var w = weggeklickt();
    if (kontoStatus === false && !w.konto) return { id: 'konto', text: 'Mit einem Konto bleibt dein Stand auf allen deinen Geräten gleich.', link: 'Konto öffnen' };
    if (!installiert() && !w.installieren) return { id: 'installieren', text: 'Du kannst den Kurs als App installieren und auch ohne Netz lernen.', link: 'So geht es', ziel: 'konto.html#offline' };
    return null;
  }

  /* ── Offener Startcheck ──────────────────────────────────── */
  /* Der Platz steht in index.astro schon bereit: beim Erscheinen verschiebt sich nichts */
  var startcheckOrt = document.querySelector('[data-startcheck-hinweis]');
  var STARTCHECK_TAKT = 30000;
  function startcheckZeigen(offen) {
    if (!offen === !startcheckOrt.firstChild) return;   /* unverändert: Fokus nicht verlieren */
    startcheckOrt.textContent = '';
    if (offen) startcheckOrt.appendChild(el('p', {}, [
      el('span', { text: 'Der Startcheck ist offen. ' }),
      el('a', { href: A.url('startcheck.html'), text: 'Zum Startcheck' })
    ]));
  }
  function startcheckPruefen() {
    if (!startcheckOrt) return;
    if (kontoStatus === false) { startcheckZeigen(false); return; }
    if (!kontoStatus || document.visibilityState === 'hidden') return;
    A.api('startcheck').then(function (d) { startcheckZeigen(!!(d && d.offen && !d.abgegeben)); }, function () { /* offline oder gebremst: so lassen */ });
  }

  /* ── Zusammenbau ─────────────────────────────────────────── */
  function zeichnen() {
    var S = window.KursStand;
    var st = S.alle(termine);
    var z = zuletzt();
    var irgendwas = z || st.some(function (s) { return s.begonnen; });
    if (!irgendwas) { wurzel.removeAttribute('data-laedt'); return; }   /* erster Besuch: statischer Einstieg bleibt */

    var akt = S.aktuell(termine, st);
    var teile = [];
    if (akt) {
      teile.push(lektionBlock(termine[akt.index], st[akt.index], akt.wartet, z));
    } else {
      teile.push(fertigBlock(z));
    }
    teile.push(offenesBlock(offenes(st)));
    teile.push(hinweisBlock(hinweis));
    wurzel.textContent = '';
    teile.forEach(function (t) { if (t) wurzel.appendChild(t); });
    wurzel.removeAttribute('data-laedt');
  }

  function start() {
    var sicherheit = setTimeout(function () { wurzel.removeAttribute('data-laedt'); }, 2500);
    Promise.all([A.kurs(), window.KursStand.ladeWahl()]).then(function (r) {
      var d = A.termine.anwenden(r[0]);
      termine = d.lektionen || [];   /* Lektionen mit Seiten; die 22 Termine des Plans zeigt der Lernpfad */
      planOffen = (d.termine || []).some(function (t) { return !t.lektion; });
      clearTimeout(sicherheit);
      hinweis = null;
      zeichnen();
      /* Konto-Status danach nachladen; nur der Hinweis hängt daran */
      var weiter = A.konto && A.konto.status ? A.konto.status() : Promise.resolve(null);
      return weiter.then(function (k) { kontoStatus = k ? !!k.angemeldet : undefined; }, function () { kontoStatus = undefined; });
    }).then(function () {
      if (!termine) return;
      hinweis = hinweisWaehlen();
      zeichnen();
      startcheckPruefen();
    }).catch(function () {
      clearTimeout(sicherheit);
      wurzel.removeAttribute('data-laedt');
    });

    /* Änderungen von außen (anderes Gerät, anderer Tab) übernehmen */
    var zeit = null;
    function neu() { clearTimeout(zeit); zeit = setTimeout(function () { if (termine) zeichnen(); }, 400); }
    try { if (KS && KS.abonnieren) KS.abonnieren('inf-mb/', neu); } catch (e) { /* egal */ }
    A.an('konto', function (k) { kontoStatus = !!(k && k.angemeldet); hinweis = hinweisWaehlen(); neu(); startcheckPruefen(); });
    setInterval(startcheckPruefen, STARTCHECK_TAKT);
    document.addEventListener('visibilitychange', startcheckPruefen);
  }

  /* Die deferred Skripte (stand.js) sind erst bei DOMContentLoaded alle da */
  if (document.readyState === 'complete') start();
  else document.addEventListener('DOMContentLoaded', start);
})();
