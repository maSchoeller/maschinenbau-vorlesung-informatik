/* =============================================================
   pap-editor.js – strukturierter PAP-Editor (blockbasiert, immer gültiger PAP)
   Braucht pap-engine.js (window.KursPAP). Optional: kurs.js/editor.js (Runner), aufgaben.js (Tests),
   speicher.js (KursSpeicher; ohne ihn Fallback in localStorage/Arbeitsspeicher).

   (1) window.KursPAPEditor.create(host, opts)   Editor-Baustein (Symbolleiste, Zeichenfläche, Bedienfeld)
   (2) Seite  site/pap-editor.html               [data-pap-editor-app]: Dateien, Vorlagen, Code, Export
   (3) Aufgabentyp „PAP zeichnen“                 .k-pap-aufgabe (siehe docs/PAP-EDITOR.md)
   ============================================================= */
(function (root) {
  'use strict';
  var K = root.KursPAP;
  if (!K || typeof document === 'undefined') return;
  var doc = document;

  /* ── DOM-Hilfen ──────────────────────────────────────────── */
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function el(tag, attrs, kids) {
    var n = doc.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else n.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    return n;
  }
  function icon(id) { return root.KIcon ? root.KIcon(id) : doc.createTextNode(''); }
  var esc = K.esc, uidN = 0;
  function uid(p) { uidN += 1; return (p || 'ped') + '-' + uidN; }
  function f1(v) { return (Math.round(v * 10) / 10).toString(); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  var ZMIN = 0.4, ZMAX = 1.6;
  function lessonKey() { return doc.body.getAttribute('data-lesson') || 'V03'; }

  /* ── Symbolarten ─────────────────────────────────────────── */
  var KIND = {
    in:     { name: 'Eingabe', form: 'Parallelogramm', label: 'Variable', ph: 'z. B. spannung' },
    out:    { name: 'Ausgabe', form: 'Parallelogramm', label: 'Ausgabe (Argumente von print)', ph: 'z. B. "Wert:", x' },
    op:     { name: 'Operation', form: 'Rechteck', label: 'Anweisung', ph: 'z. B. y = 2 * x' },
    if:     { name: 'Verzweigung', form: 'Raute mit ja/nein', label: 'Bedingung', ph: 'z. B. x < 0' },
    while:  { name: 'Schleife, kopfgesteuert', form: 'Raute vor dem Rumpf', label: 'Schleife läuft, solange gilt', ph: 'z. B. x < 10' },
    repeat: { name: 'Schleife, fußgesteuert', form: 'Raute nach dem Rumpf', label: 'Schleife wiederholt, solange gilt', ph: 'z. B. x < 10' },
    for:    { name: 'Zählschleife', form: 'Raute vor dem Rumpf', label: 'Zählschleife (von … bis … oder range)', ph: 'z. B. i von 1 bis 5' },
    call:   { name: 'Unterprogramm', form: 'Rechteck mit Doppellinien', label: 'Aufruf', ph: 'z. B. text = urteil(a, b)' },
    def:    { name: 'Funktion', form: 'Start mit Namen, Ende mit Rückgabe', label: 'Funktionskopf', ph: 'z. B. umrechnen(x)' }
  };
  var WEIT = 150;   /* so weit (in Pixeln) darf ein gezogenes Symbol beim Loslassen von einer Stelle entfernt sein */
  var ORDER = ['in', 'out', 'op', 'if', 'while', 'repeat', 'for', 'call', 'def'];
  var GROSS = ['if', 'while', 'repeat', 'for'];   /* Symbole mit Rumpf oder Zweigen: lassen sich um andere legen */
  function makeNode(k) {
    if (k === 'in') return K.nIn('');
    if (k === 'out') return K.nOut('');
    if (k === 'op') return K.nOp('');
    if (k === 'call') return K.nCall('');
    if (k === 'def') return K.nDef('', [], '');
    if (k === 'if') return K.nIf('', [], []);
    if (k === 'while') return K.nWhile('', []);
    if (k === 'repeat') return K.nRepeat('', []);
    return K.nFor('', []);
  }
  /* kleine Zeichnungen für die Symbolleiste und das Menü, kleine Bilder für die Knöpfe */
  var MINI = {
    in: 'M7 6H26L21 18H2Z', out: 'M7 6H26L21 18H2Z', op: 'M3 6H25V18H3Z', call: 'M3 6H25V18H3ZM7 6V18M21 6V18', def: 'M9 6H19A6 6 0 0 1 19 18H9A6 6 0 0 1 9 6Z',
    if: 'M14 3L22 8.5L14 14L6 8.5ZM6 8.5H2.5V21M22 8.5H25.5V21',
    while: 'M16 3L23 7.5L16 12L9 7.5ZM16 12V15M11 15H21V21H11ZM11 18H4V1.5H16V3',
    repeat: 'M11 3H21V9H11ZM16 9V12M16 12L23 16.5L16 21L9 16.5ZM9 16.5H4V1.5H16V3',
    for: 'M16 3L23 7.5L16 12L9 7.5ZM16 12V18M11 18H4V1.5H16V3M11 18H16M20 18H20.1M23 18H23.1M26 18H26.1',
    ablage: 'M10 4H6V21H22V4H18M10 2.5H18V6.5H10Z'
  };
  var BILD = { zurueck: 'M9 5L4 10L9 15M4 10H14.5A5 5 0 0 1 14.5 20H10', vor: 'M15 5L20 10L15 15M20 10H9.5A5 5 0 0 0 9.5 20H14', hoch: 'M12 20V5M6 11L12 5L18 11', runter: 'M12 4V19M6 13L12 19L18 13' };
  function linien(d, w, h, cls) {
    var s = doc.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
    s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    p.setAttribute('d', d); s.appendChild(p); return s;
  }
  function mini(k) { return linien(MINI[k], 28, 24, 'ped-mini'); }

  /* Zwischenablage für alle Editoren der Seite (Pläne als JSON) */
  var ablage = null;

  /* ══════════════════════════════════════════════════════════
     (1) Editor-Baustein
     Wahl:   ein Symbol oder mehrere hintereinander (anker … sel, immer in derselben Folge)
     Stelle: punkt = { parent, slot, idx }, dort landet das nächste Symbol (im Plan das rote +)
     zeichne() baut die Zeichnung neu (Plan hat sich geändert), markiere() stellt nur Wahl und Stelle dar.
     hist: Verlauf aus { s: Plan als Text, w: Wahl und Stelle dazu }
     ══════════════════════════════════════════════════════════ */
  function create(host, opts) {
    opts = opts || {};
    var U = K.umbau;
    var allowed = (opts.allowed && opts.allowed.length ? opts.allowed : ORDER).filter(function (k) { return KIND[k]; });
    var huellen = GROSS.filter(function (k) { return allowed.indexOf(k) >= 0; });
    var tree = U.ordne(opts.json ? K.fromJson(opts.json) : []);
    var sel = null, anker = null, punkt = ans(null), stellen = [], plaene = [], zoom = 1, lastKey = null, listeners = [];
    var dok = { name: '' };   /* zu welcher Datei der Plan gehört: Rückgängig bringt mit dem alten Plan auch seinen Namen zurück */
    var halten = false;   /* Klick auf einen Knopf, den man mehrmals drückt: Er bleibt unter dem Zeiger (kein Rollen der Seite, feste Höhen) */
    var hist = [stand()], pos = 0, menu = null, menuOpener = null, eing = null, zug = null, nachZug = false, zeigerUnten = false, warGewaehlt = false, still = false;
    var id = uid('ped');

    /* Bedienelemente */
    function knopf(inhalt, name, fn, cls) {
      var b = el('button', { type: 'button', class: 'k-btn k-btn--ghost k-btn--small ' + (cls || ''), 'aria-label': name, title: name }, [inhalt]);
      b.addEventListener('click', function () { if (b.getAttribute('aria-disabled') !== 'true') fn(b); });
      return b;
    }
    function ruhend(fn) { return function (b) { halten = true; try { fn(b); } finally { halten = false; } }; }
    function bildKnopf(d, name, fn) { return knopf(linien(BILD[d], 24, 24, 'ped-bild'), name, ruhend(fn), 'ped-bk'); }
    function aus(b, ja) { b.setAttribute('aria-disabled', ja ? 'true' : 'false'); }
    var bUndo = bildKnopf('zurueck', 'Rückgängig (Strg+Z)', undo), bRedo = bildKnopf('vor', 'Wiederholen (Strg+Y)', redo);
    var bHoch = bildKnopf('hoch', 'Gewähltes Symbol nach oben (Alt+Pfeil hoch)', function () { schiebe(-1); });
    var bRunter = bildKnopf('runter', 'Gewähltes Symbol nach unten (Alt+Pfeil runter)', function () { schiebe(1); });
    var bUm = knopf('Umschließen', 'Schleife oder Verzweigung um die gewählten Symbole legen', function (b) { openMenu(b, 'um'); });
    var bWeg = knopf('Löschen', 'Gewählte Symbole löschen (Entf)', loesche, 'k-btn--gefahr');
    var bZout = knopf('−', 'Plan verkleinern', function () { setZoom(zoom - 0.2); }, 'ped-zoom');
    var bZin = knopf('+', 'Plan vergrößern', function () { setZoom(zoom + 0.2); }, 'ped-zoom');
    var bFit = knopf('Einpassen', 'Ganzen Plan einpassen', einpassen);
    var zLab = el('span', { class: 'ped-zoomlab', 'aria-hidden': 'true', text: '100 %' });
    var bar = el('div', { class: 'ped-bar', role: 'toolbar', 'aria-label': 'Plan bearbeiten' }, [
      el('div', { class: 'ped-bar__gr' }, [bUndo, bRedo]), el('div', { class: 'ped-bar__gr' }, [bHoch, bRunter, huellen.length ? bUm : null, bWeg])]);
    var leiste = el('div', { class: 'ped-palette', role: 'toolbar', 'aria-label': 'Symbol an der roten Stelle einfügen' });
    allowed.forEach(function (k, i) {
      var b = el('button', { type: 'button', class: 'ped-kachel', 'data-k': k, tabindex: i ? '-1' : '0' }, [mini(k), el('span', { text: KIND[k].name })]);
      b.addEventListener('click', function () { if (!nachZug) ausLeiste(k); });
      leiste.appendChild(b);
    });
    var wrap = el('div', { class: 'ped-pap', tabindex: '-1', role: 'region', 'aria-label': 'Programmablaufplan bearbeiten', 'aria-describedby': id + '-desc' });
    var flaeche = el('div', { class: 'ped-flaeche' }), blatt = el('div', { class: 'ped-blatt' });
    flaeche.appendChild(blatt); wrap.appendChild(flaeche);
    var zeile = el('p', { class: 'ped-melde' });
    var fuss = el('div', { class: 'ped-fuss' }, [zeile, el('div', { class: 'ped-bar ped-bar--zoom', role: 'group', 'aria-label': 'Ansicht' }, [bZout, zLab, bZin, bFit])]);
    var desc = el('p', { class: 'k-sr', id: id + '-desc' });
    var panel = el('div', { class: 'ped-panel' });
    var live = el('p', { class: 'k-sr', role: 'status', 'aria-live': 'polite' });
    var rootEl = el('div', { class: 'ped' }, [bar, leiste, wrap, fuss, desc, opts.panelHost ? null : panel, live]);
    host.appendChild(rootEl); if (opts.panelHost) opts.panelHost.appendChild(panel);

    /* ── Verlauf ── */
    function snap() { return JSON.stringify(tree, function (k, v) { return k === 'cls' || k === 'num' ? undefined : v; }); }
    function wahlStand() { return { sel: sel, anker: anker, punkt: punkt }; }
    function stand() { return { s: snap(), w: wahlStand(), dok: dok }; }
    function announce(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 20); }
    /* sichtbare Zeile unter dem Plan und Vorlesetext zugleich */
    function melde(t) { zeile.textContent = t; announce(t); }
    function fire(src) { knoepfe(); listeners.forEach(function (fn) { fn(tree, src || 'user'); }); }
    function knoepfe() {
      var r = wahl(), def = r && K.isDef(r.arr[r.von]);
      aus(bUndo, pos <= 0); aus(bRedo, pos >= hist.length - 1);
      aus(bHoch, !r || !U.schritt(tree, r, -1)); aus(bRunter, !r || !U.schritt(tree, r, 1)); aus(bUm, !r || def); aus(bWeg, !r);
      zLab.textContent = Math.round(zoom * 100) + ' %';
      aus(bZout, zoom <= ZMIN); aus(bZin, zoom >= ZMAX);
    }
    /* Änderung festhalten. key: gleiche Schlüssel hintereinander (Tippen in einem Feld) werden ein Schritt */
    function change(key) {
      var s = stand();
      if (key && key === lastKey) {
        hist[pos] = s;
        if (pos > 0 && hist[pos - 1].s === s.s) { pos -= 1; hist.length = pos + 1; key = null; }   /* zurückgetippt: kein eigener Schritt */
      } else if (s.s === hist[pos].s) { hist[pos].dok = dok; key = null; }
      else { hist.length = pos + 1; hist.push(s); pos += 1; if (hist.length > 200) { hist.shift(); pos -= 1; } }
      lastKey = key || null;
      fire('user');
    }
    function loadSnap(h, text) {
      var imFeld = !!eing;
      closeMenu(); schliesse(); ende(false);
      if (h.dok !== dok) { dok = h.dok; if (opts.beiDatei) opts.beiDatei(dok.name); }
      tree = JSON.parse(h.s); lastKey = null; sel = h.w.sel; anker = h.w.anker; punkt = h.w.punkt;
      if (!K.find(tree, sel)) sel = anker = null; else if (!K.find(tree, anker)) anker = sel;
      punkt = gueltig(punkt); alles(); fire('user'); zeigePunkt(); if (sel) keepVisible(nodeEl(sel));
      if (imFeld || doc.activeElement === doc.body) { still = true; if (sel) focusNode(); else wrap.focus({ preventScroll: true }); still = false; }
      melde(text + ' ' + naechstes());
    }
    function undo() { if (pos > 0) { pos -= 1; loadSnap(hist[pos], 'Rückgängig gemacht.'); } }
    function redo() { if (pos < hist.length - 1) { pos += 1; loadSnap(hist[pos], 'Wiederholt.'); } }

    /* ── Wahl und Stelle ── */
    function walk(arr, fn) { arr.forEach(function (n) { fn(n); K.kids(n).forEach(function (kd) { walk(kd.arr, fn); }); }); }
    function isEmpty(n) { return !String(n.v).trim(); }
    function wahl() { return sel ? U.bereich(tree, anker || sel, sel) || U.bereich(tree, sel) : null; }
    function wahlTeile() { var r = wahl(); return r ? U.symbole(r) : []; }
    function einzeln() { var w = wahlTeile(); return w.length === 1 ? w[0] : null; }
    function ans(n) { return n ? hinter(n) : { parent: null, slot: 'root', idx: tree.length }; }
    function hinter(n) {
      if (n.k === 'def') return { parent: n.id, slot: 'body', idx: n.body.length };
      if (K.isLoop(n) && !n.body.length) return { parent: n.id, slot: 'body', idx: 0 };
      if (n.k === 'if' && !n.yes.length) return { parent: n.id, slot: 'yes', idx: 0 };
      var f = K.find(tree, n.id); return { parent: f.parent ? f.parent.id : null, slot: f.slot, idx: f.idx + 1 };
    }
    function gueltig(p) {
      var a = p && U.reihe(tree, p); if (!a) return ans(sel ? K.find(tree, sel).node : null);
      var nd = a === tree ? tree.filter(K.isDef).length : 0;
      return { parent: p.parent, slot: p.slot, idx: Math.max(nd, Math.min(p.idx, a.length)) };
    }
    function gleich(a, b) { return a.parent === b.parent && a.slot === b.slot && a.idx === b.idx; }
    function waehle(a, b) {
      var r = U.bereich(tree, a, b), ia = 0, ib = 0;
      if (!r) { a = b; r = U.bereich(tree, b); }
      if (!r) { sel = anker = null; return; }
      U.symbole(r).forEach(function (n, i) { if (U.enthaelt([n], a)) ia = r.von + i; if (U.enthaelt([n], b)) ib = r.von + i; });
      anker = r.arr[ia].id; sel = r.arr[ib].id; lastKey = null;
      punkt = hinter(r.arr[r.bis]);
      if (r.von !== r.bis) punkt = { parent: r.parent, slot: r.slot, idx: r.bis + 1 };
    }
    function nameVon(n) { return K.isLoop(n) ? 'Schleife' : n.k === 'if' ? 'Verzweigung' : n.k === 'def' ? 'Funktion' : 'Symbol'; }
    /* Für Meldungen nach einer Änderung: der Text statt der Nummer, denn die Nummern haben sich gerade verschoben */
    function wer(ns) {
      var t = String(ns[0].v).trim();
      return ns.length > 1 ? ns.length + ' Symbole' : t ? '„' + (t.length > 24 ? t.slice(0, 23) + '…' : t) + '“' : nameVon(ns[0]) + ' ohne Text';
    }
    function nummern(r) { var a = r.arr[r.von].num, b = r.arr[r.bis].num; return r.von === r.bis ? 'Symbol ' + a : 'Symbole ' + Math.min(a, b) + ' bis ' + Math.max(a, b); }
    /* Wohin geht es? „in die Schleife (Symbol 2), nach Symbol 3“ */
    function wohin(t) {
      var p = t.parent ? K.find(tree, t.parent) : null, arr = U.reihe(tree, t) || tree, v = arr[t.idx - 1], n = arr[t.idx], ort = '', stelle;
      if (p) ort = p.node.k === 'def' ? 'in die Funktion ' + (String(p.node.v).trim() || p.node.num) : p.node.k === 'if' ? 'in den Zweig „' + (t.slot === 'yes' ? 'ja' : 'nein') + '“ von Symbol ' + p.node.num : 'in die Schleife (Symbol ' + p.node.num + ')';
      if (v && K.isDef(v)) v = null;
      if (v) stelle = K.kids(v).length ? 'hinter die ' + nameVon(v) + ' (Symbol ' + v.num + ')' : 'nach Symbol ' + v.num;
      else if (n) stelle = 'vor Symbol ' + n.num;
      else stelle = p ? '' : 'zwischen Start und Ende';
      return ort && stelle ? ort + ', ' + stelle : ort || stelle;
    }
    function naechstes() { return 'Nächstes Symbol: ' + wohin(punkt) + '.'; }
    function ruhe() { zeile.textContent = naechstes(); }

    /* ── Zeichnung ── */
    function nodeEl(nid) { return blatt.querySelector('.pap-n[data-id="' + nid + '"]'); }
    function svgEls() { return $$('svg.pap', blatt); }
    function eigen(g) { return String(g.getAttribute('data-id')).replace(/^end-/, ''); }
    function marke(mm, i) {
      var a = '<g class="ped-mark' + (mm.leer ? ' ped-mark--leer' : '') + '" data-m="' + i + '" transform="translate(' + f1(mm.x) + ' ' + f1(mm.y) + ')" role="button" tabindex="-1" aria-label="' + esc('Symbol einfügen, ' + wohin(mm.targets[0])) + '">';
      if (!mm.leer) return a + '<circle class="ped-mark-hit" r="16"/><circle class="ped-mark-dot" r="9.5"/><path class="ped-mark-plus" d="M-4.5 0H4.5M0 -4.5V4.5"/></g>';
      var s = mm.targets[0].slot, t = s === 'root' ? 'Symbol' : s === 'body' ? 'Rumpf' : '', b = t ? 48 : 22, h = t ? 15 : 13;
      return a + '<rect class="ped-mark-dot" x="' + -b + '" y="' + -h + '" width="' + 2 * b + '" height="' + 2 * h + '" rx="' + h + '"/><path class="ped-mark-plus" d="' + (t ? 'M-35.5 0H-26.5M-31 -4.5V4.5' : 'M-4.5 0H4.5M0 -4.5V4.5') + '"/>' + (t ? '<text class="ped-mark-t" x="8" y="4.6" text-anchor="middle">' + t + '</text>' : '') + '</g>';
    }
    function zeichne() {
      var ak = doc.activeElement, hatte = blatt.contains(ak) ? (ak.classList.contains('ped-mark') ? 'm' : 'n') : '';
      K.numberTree(tree);
      walk(tree, function (n) { n.cls = isEmpty(n) ? 'is-gap' : ''; });
      plaene = K.marksAll(tree); stellen = [];
      var nMain = K.countBlocks(tree.filter(function (n) { return !K.isDef(n); }));
      blatt.innerHTML = plaene.map(function (p, pi) {
        var head = p.def ? String(p.def.v).trim() || 'ohne Namen' : '', dazu = '';
        p.marks.forEach(function (mm) { mm.plan = pi; dazu += marke(mm, stellen.length); stellen.push(mm); });
        p.lay.nodes.forEach(function (n) {
          var f = K.find(tree, n.id);
          if (f && K.hinweis(f.node)) dazu += '<g class="ped-achtung" data-w="' + esc(n.id) + '" aria-hidden="true" transform="translate(' + f1(n._x + n._s.w / 2 - (K.kids(f.node).length ? n._s.w * 0.12 : 2)) + ' ' + f1(n._y + (K.kids(f.node).length ? n._s.h * 0.2 : 2)) + ')"><circle r="9.5"/><path d="M0 -5V1.2M0 4.6V4.7"/></g>';
        });
        var one = K.svg(p.spec, { edit: true, cls: 'pap--edit', label: 'x', minw: 1 });
        one = one.replace('role="img" aria-label="x"', 'role="group" data-p="' + pi + '" aria-label="' + esc(p.def ? 'Funktion ' + head + ', ' + plural(K.countBlocks(p.def.body), 'Symbol', 'Symbole') + ' im Rumpf' : 'Programmablaufplan, ' + plural(nMain, 'Symbol', 'Symbole') + ' zwischen Start und Ende') + '"');
        one = one.replace('>', '><rect class="ped-rumpf" rx="8" display="none"/>').replace(/<\/svg>$/, dazu + '</svg>');
        return plaene.length > 1 ? '<div class="ped-plan"><p class="ped-plan__title" aria-hidden="true">' + (p.def ? 'Funktion ' + esc(head) : 'Hauptprogramm') + '</p>' + one + '</div>' : one;
      }).join('');
      svgEls().forEach(function (e) { e.style.setProperty('--ped-zoom', String(zoom)); });
      desc.textContent = K.describeAll(tree);
      markiere();
      still = true;   /* Fokus nur zurückgeben, dabei nichts wählen */
      if (hatte === 'm') { var m = $('.ped-mark.is-aktiv', blatt); if (m) m.focus({ preventScroll: true }); }
      else if (hatte) { var g = nodeEl(sel) || $('.pap-n[tabindex="0"]', blatt) || $('.ped-mark.is-aktiv', blatt); if (g) g.focus({ preventScroll: true }); }
      still = false;
    }
    function markiere() {
      var w = wahlTeile(), fl = K.flat(tree), tab = sel || (fl[0] && fl[0].id), rumpf = null, f;
      punkt = gueltig(punkt);
      $$('.pap-n', blatt).forEach(function (g) {
        var gid = eigen(g), ende = /^end-/.test(g.getAttribute('data-id')); f = K.find(tree, gid);
        if (!f) { g.setAttribute('aria-hidden', 'true'); return; }
        var n = f.node, direkt = w.indexOf(n) >= 0;
        g.classList.toggle('is-sel', direkt); g.classList.toggle('is-mit', !direkt && U.enthaelt(w, gid));
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', ende ? 'Rückgabe von Funktion ' + n.v + (String(n.ret || '').trim() ? ': ' + n.ret : ': keine') : 'Symbol ' + n.num + ': ' + KIND[n.k].name + (isEmpty(n) ? ', noch leer' : ', ' + n.v) + (K.hinweis(n) ? '. Achtung: ' + K.hinweis(n) : ''));
        g.setAttribute('aria-pressed', direkt ? 'true' : 'false');
        g.setAttribute('tabindex', !ende && gid === tab ? '0' : '-1');
      });
      $$('.ped-achtung', blatt).forEach(function (g) { g.style.display = eing && eing.id === g.getAttribute('data-w') ? 'none' : ''; });
      $$('.ped-mark', blatt).forEach(function (g) {
        var an = gleich(stellen[+g.getAttribute('data-m')].targets[0], punkt);
        g.classList.toggle('is-aktiv', an); g.setAttribute('tabindex', an ? '0' : '-1');
        if (an) g.setAttribute('aria-current', 'true'); else g.removeAttribute('aria-current');
      });
      /* Rumpf der Schleife hinterlegen, um die es gerade geht: die gewählte, sonst die, in der die Stelle liegt */
      if (w.length === 1 && K.isLoop(w[0])) rumpf = w[0].id;
      else for (f = punkt.parent && K.find(tree, punkt.parent); f; f = f.parent && K.find(tree, f.parent.id)) if (K.isLoop(f.node)) { rumpf = f.node.id; break; }
      plaene.forEach(function (p, i) {
        var r = $('svg[data-p="' + i + '"] > .ped-rumpf', blatt), k = null;
        p.lay.nodes.forEach(function (n) { if (n.id === rumpf) k = n._kasten; });
        if (!k) { r.setAttribute('display', 'none'); return; }
        r.removeAttribute('display'); r.setAttribute('x', f1(k.x0)); r.setAttribute('y', f1(k.y0)); r.setAttribute('width', f1(k.x1 - k.x0)); r.setAttribute('height', f1(k.y1 - k.y0));
      });
      knoepfe(); setzeEingabe();
    }
    function keepVisible(g) {
      if (!g) return;
      var r = g.getBoundingClientRect(), w = wrap.getBoundingClientRect();
      if (r.top < w.top + 8) wrap.scrollTop -= (w.top + 8 - r.top); else if (r.bottom > w.bottom - 8) wrap.scrollTop += (r.bottom - w.bottom + 8);
      if (r.left < w.left + 8) wrap.scrollLeft -= (w.left + 8 - r.left); else if (r.right > w.right - 8) wrap.scrollLeft += (r.right - w.right + 8);
      insFenster(g);
    }
    /* Auch die Seite rollt mit, wenn die Zeichenfläche unter den Fensterrand reicht. Dann gleich so weit, dass Leiste und Fläche
       zusammen im Fenster stehen: Beim nächsten Symbol bleibt alles an seinem Platz. */
    function insFenster(g) {
      var r = g.getBoundingClientRect(), h = window.innerHeight, oben = 0, d = 0, w = wrap.getBoundingClientRect(), e = doc.elementFromPoint(Math.max(0, Math.min(window.innerWidth - 1, w.left + w.width / 2)), 2);
      if (halten || doc.documentElement.scrollHeight <= h + 1) return;
      for (; e && e !== doc.body; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) { oben = Math.max(0, e.getBoundingClientRect().bottom); break; }
      if (oben > h / 3) oben = 0;
      if (r.bottom > h - 8) d = Math.max(r.bottom - h + 8, Math.min(w.bottom - h + 8, rootEl.getBoundingClientRect().top - oben - 8));
      else if (r.top < oben + 8) d = r.top - oben - 8;
      if (d) window.scrollBy({ top: d, behavior: 'instant' });
    }
    function zeigePunkt() { keepVisible($('.ped-mark.is-aktiv', blatt)); }
    function focusNode(ruhig) { var g = sel ? nodeEl(sel) : $('.pap-n[tabindex="0"]', blatt); if (g) { g.focus({ preventScroll: true }); if (!ruhig) keepVisible(g); } }
    function alles() { zeichne(); renderPanel(); }
    /* Wahl ändern, ohne dass sich am Plan etwas ändert. Der Plan rollt dabei nicht zur Stelle: Ein zweiter Klick muss dasselbe Symbol treffen. */
    function select(nid, fokus, bisher) {
      waehle(bisher || nid, nid); markiere(); renderPanel(); ruhe(); hist[pos].w = wahlStand(); if (fokus) focusNode(fokus === 'ruhig');
    }
    function keineWahl() { sel = anker = null; markiere(); renderPanel(); ruhe(); hist[pos].w = wahlStand(); }

    /* ── Text direkt im Symbol bearbeiten ── */
    function setzeEingabe() {
      if (!eing) return;
      var lage = null, pi = 0;
      plaene.forEach(function (p, i) { p.lay.nodes.forEach(function (n) { if (n.id === (eing.feld === 'ret' ? 'end-' : '') + eing.id) { lage = n; pi = i; } }); });
      if (!lage) return;
      var s = $('svg[data-p="' + pi + '"]', blatt), r = s.getBoundingClientRect(), b = flaeche.getBoundingClientRect(), l = plaene[pi].lay, m = r.width / Math.round(l.w);
      var w = Math.max(200, (lage._s.w - 16) * m), x = r.left - b.left + (lage._x - l.x0) * m, y = r.top - b.top + (lage._y + lage._s.h / 2 - l.y0) * m;
      eing.inp.style.width = w + 'px';
      eing.inp.style.left = Math.max(2, Math.min(b.width - w - 2, x - w / 2)) + 'px'; eing.inp.style.top = y + 'px';
    }
    function setzeText(n, feld, v) { if (feld === 'prompt') n.prompt = v === '' ? undefined : v; else n[feld] = v; change(feld + ':' + n.id); zeichne(); syncPanel(); }
    function bearbeite(nid, feld) {
      schliesse();
      var f = K.find(tree, nid); if (!f) return;
      var n = f.node, m = KIND[n.k]; feld = feld || 'v';
      var inp = el('input', { type: 'text', class: 'ped-eingabe', placeholder: feld === 'ret' ? 'Rückgabe, z. B. wert' : m.ph, 'aria-label': (feld === 'ret' ? 'Rückgabe der Funktion' : m.label) + ', Symbol ' + n.num, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done' });
      inp.value = n[feld] || '';
      eing = { id: nid, feld: feld, inp: inp, alt: n[feld] || '' };
      flaeche.appendChild(inp);
      inp.addEventListener('input', function () { eing.getippt = true; var x = K.find(tree, nid); if (x) setzeText(x.node, feld, inp.value); });
      inp.addEventListener('keydown', function (e) {
        e.stopPropagation();
        if (e.isComposing) return;
        /* noch nichts getippt: Strg+Z meint den Plan, nicht das leere Feld */
        if ((e.ctrlKey || e.metaKey) && !e.altKey && /^[zy]$/i.test(e.key) && !eing.getippt) { e.preventDefault(); if (e.key.toLowerCase() === 'y' || e.shiftKey) redo(); else undo(); return; }
        if (e.key === 'Enter') { e.preventDefault(); schliesse(); focusNode(); ruhe(); }
        else if (e.key === 'Escape') { e.preventDefault(); var x = K.find(tree, nid), alt = eing.alt; if (x && (x.node[feld] || '') !== alt) setzeText(x.node, feld, alt); schliesse(); focusNode(); ruhe(); }
      });
      inp.addEventListener('blur', function () { if (doc.hasFocus()) schliesse(); });
      markiere(); inp.focus({ preventScroll: true }); inp.select(); keepVisible(inp);
    }
    function schliesse() {
      if (!eing) return;
      var e = eing; eing = null; e.inp.remove(); lastKey = null; markiere(); syncPanel();
    }

    /* ── Bedienfeld zum gewählten Symbol ── */
    /* geht: false graut den Knopf aus. Er bleibt stehen, damit kein anderer unter den Zeiger rückt */
    function btn(text, key, fn, aria, geht) {
      var b = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--ghost', 'data-a': key, text: text, 'aria-label': aria || null, title: aria || null, 'aria-disabled': geht === false ? 'true' : null });
      b.addEventListener('click', function () { if (geht !== false) ruhend(fn)(b); }); return b;
    }
    function feld(n, key, label, ph) {
      var inp = el('input', { type: 'text', placeholder: ph || '', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': label + ', Symbol ' + n.num, 'data-f': key, 'data-a': 'f:' + key });
      inp.value = n[key] === undefined ? '' : n[key];
      inp.addEventListener('input', function () { var f = K.find(tree, n.id); if (f) setzeText(f.node, key, inp.value); });
      inp.addEventListener('blur', function () { lastKey = null; });
      inp.addEventListener('keydown', function (e) { if (!e.isComposing && (e.key === 'Enter' || e.key === 'Escape')) { e.preventDefault(); focusNode(); } });
      return el('label', { class: 'k-field ped-field' }, [el('span', { text: label }), inp]);
    }
    function codeZeile(n) {
      return K.toLines([n], 0, []).filter(function (l) { return l.id === n.id && l.role !== 'pass' && l.role !== 'else'; }).map(function (l) { return l.text; }).join(' … ').replace(': … break', ': break');
    }
    function syncPanel() {
      var n = einzeln(), h = $('.ped-code-zeile', panel); if (!n || !h) return;
      $$('[data-f]', panel).forEach(function (i) { var v = n[i.getAttribute('data-f')]; if (i !== doc.activeElement && i.value !== (v || '')) i.value = v || ''; if (i.getAttribute('data-f') === 'prompt') i.placeholder = (n.v || 'x') + ': '; });
      var w = K.hinweis(n), offen = eing && eing.id === n.id; h.innerHTML = '';
      h.classList.toggle('is-warn', !!w && !offen);
      if (isEmpty(n)) h.textContent = 'Noch ohne Text.';
      else if (w && !offen) h.textContent = w;
      else if (!opts.ohneCode) { h.appendChild(doc.createTextNode('Im Code: ')); h.appendChild(el('code', { class: 'k-i', text: codeZeile(n) })); }
    }
    function renderPanel() {
      var ak = doc.activeElement, key = panel.contains(ak) ? ak.getAttribute('data-a') : null, r = wahl(), alt = $('.ped-mitte', panel);
      panel.style.minHeight = halten ? panel.offsetHeight + 'px' : ''; alt = halten && alt ? alt.offsetHeight + 'px' : '';
      panel.innerHTML = '';
      if (!r) {
        panel.appendChild(el('p', { class: 'ped-hint', text: tree.length ? 'Klicke ein Symbol an, um es zu bearbeiten. Ein zweiter Klick öffnet den Text. Ein gewähltes Symbol lässt sich an eine andere Stelle ziehen.' : 'Der Plan ist noch leer. Klicke ein Symbol in der Leiste an oder ziehe es in den Plan.' }));
        return;
      }
      var n = r.arr[r.von], eins = r.von === r.bis, act = el('div', { class: 'ped-actions' }), eigene = el('div', { class: 'ped-actions' }), mitte = el('div', { class: 'ped-mitte' }), fields = el('div', { class: 'ped-fields' });
      panel.appendChild(el('h3', { class: 'ped-ptitle', text: eins ? 'Symbol ' + n.num + ': ' + KIND[n.k].name : nummern(r) }));
      mitte.style.minHeight = alt; panel.appendChild(mitte);
      if (eins) {
        fields.appendChild(feld(n, 'v', KIND[n.k].label, KIND[n.k].ph));
        if (n.k === 'in') {
          var typ = el('select', { 'aria-label': 'Datentyp der Eingabe, Symbol ' + n.num, 'data-a': 'typ' }, [
            el('option', { value: 'float', text: 'Zahl mit Komma (float)' }), el('option', { value: 'int', text: 'ganze Zahl (int)' }), el('option', { value: 'str', text: 'Text (str)' })]);
          typ.value = n.typ || 'float';
          typ.addEventListener('change', function () { n.typ = typ.value === 'float' ? undefined : typ.value; change(); zeichne(); syncPanel(); });
          fields.appendChild(el('label', { class: 'k-field ped-field' }, [el('span', { text: 'Datentyp' }), typ]));
          fields.appendChild(feld(n, 'prompt', 'Aufforderung', (n.v || 'x') + ': '));
        }
        if (n.k === 'def') fields.appendChild(feld(n, 'ret', 'Rückgabe', 'leer: kein return'));
        var arten = allowed.filter(function (k) { return k !== n.k && U.kannWerden(n, k); });
        if (arten.length) {
          var ks = el('select', { 'aria-label': 'Symbolart von Symbol ' + n.num, 'data-a': 'art' });
          ORDER.forEach(function (k) { if (k === n.k || arten.indexOf(k) >= 0) ks.appendChild(el('option', { value: k, text: KIND[k].name })); });
          ks.value = n.k;
          ks.addEventListener('change', function () { U.umwandeln(n, ks.value); punkt = hinter(n); change(); alles(); melde('Symbol ' + n.num + ' ist jetzt: ' + KIND[n.k].name + '. ' + naechstes()); });
          fields.appendChild(el('label', { class: 'k-field ped-field' }, [el('span', { text: 'Symbolart' }), ks]));
        }
        mitte.appendChild(fields);
        mitte.appendChild(el('p', { class: 'ped-code-zeile' }));
        if (K.isLoop(n)) {
          eigene.appendChild(btn('Nächstes hinein', 'hinein', function () { var x = U.hinein(tree, n.id); fertig(wer([x]) + ' steht jetzt in der Schleife.'); }, 'Nächstes Symbol in die Schleife hineinnehmen', !!r.arr[r.bis + 1]));
          eigene.appendChild(btn('Letztes heraus', 'heraus', function () { var x = U.heraus(tree, n.id); fertig(wer([x]) + ' steht jetzt hinter der Schleife.'); }, 'Letztes Symbol aus der Schleife herausnehmen', !!n.body.length));
        }
        if (GROSS.indexOf(n.k) >= 0) eigene.appendChild(btn(nameVon(n) + ' auflösen', 'nur', function () { loeseAuf(n); }, 'Nur die ' + nameVon(n) + ' entfernen, der Inhalt bleibt', K.countBlocks([n]) > 1));
      } else mitte.appendChild(el('p', { class: 'ped-hint', text: 'Du kannst sie zusammen ziehen, verschieben, löschen' + (huellen.length ? ' oder mit einer Schleife oder Verzweigung umschließen.' : '.') }));
      if (!K.isDef(n)) {
        act.appendChild(btn('Duplizieren', 'dup', dupliziere));
        if (huellen.length) {
          act.appendChild(btn('Voriges dazu', 'plusvor', function () { select(r.arr[r.von - 1].id, false, r.arr[r.bis].id); }, 'Voriges Symbol dazuwählen', !!r.arr[r.von - 1] && !K.isDef(r.arr[r.von - 1])));
          act.appendChild(btn('Nächstes dazu', 'plusnach', function () { select(r.arr[r.bis + 1].id, false, r.arr[r.von].id); }, 'Nächstes Symbol dazuwählen', !!r.arr[r.bis + 1]));
        }
      }
      if (act.firstChild) panel.appendChild(act);
      if (eigene.firstChild) panel.appendChild(eigene);
      syncPanel();
      if (key) { var z = $('[data-a="' + key + '"]', panel); if (z) z.focus({ preventScroll: true }); else focusNode(); }
    }

    /* ── Operationen ── */
    /* nach einer Umstellung: festhalten, zeichnen, sagen was geschah und wohin das nächste Symbol kommt */
    function fertig(text, p) {
      if (sel) { var r = wahl(); if (r) waehle(anker, sel); }
      if (p) punkt = p;
      change(); alles(); zeigePunkt(); keepVisible(sel && nodeEl(sel));
      melde(text + ' ' + naechstes());
    }
    function insertAt(t, kind) {
      var n = makeNode(kind);
      if (kind === 'def') t = { parent: null, slot: 'root', idx: tree.filter(K.isDef).length };
      if (!U.einfuegen(tree, t, [n])) return;
      sel = anker = n.id; fertig(KIND[kind].name + ' eingefügt.'); bearbeite(n.id);
    }
    function umschliesse(r, kind) {
      var h = makeNode(kind), wen = wer(U.symbole(r)), slot = kind === 'if' ? 'yes' : 'body';
      if (!U.umschliessen(r, h)) return;
      sel = anker = h.id; fertig((kind === 'if' ? 'Verzweigung' : 'Schleife') + ' um ' + wen + ' gelegt.', { parent: h.id, slot: slot, idx: h[slot].length }); bearbeite(h.id);
    }
    function ausLeiste(kind) {
      var r = wahl();
      if (r && r.von !== r.bis && GROSS.indexOf(kind) >= 0) umschliesse(r, kind); else insertAt(punkt, kind);
    }
    function loesche() {
      var r = wahl(); if (!r) return;
      var ns = U.symbole(r), inner = K.countBlocks(ns) - ns.length, wen = wer(ns), v = r.arr[r.von - 1], n = r.arr[r.bis + 1], p = { parent: r.parent, slot: r.slot, idx: r.von };
      if (v && K.isDef(v) !== K.isDef(ns[0])) v = null;
      r.arr.splice(r.von, ns.length);
      sel = anker = v ? v.id : r.parent || (n ? n.id : null);
      var warImPanel = panel.contains(doc.activeElement);
      fertig(wen + ' gelöscht' + (inner ? ' (mit ' + plural(inner, 'enthaltenem Symbol', 'enthaltenen Symbolen') + ')' : '') + '.', p);
      if (warImPanel || blatt.contains(doc.activeElement)) focusNode();
    }
    function loeseAuf(n) {
      var name = nameVon(n), inhalt = U.aufloesen(tree, n.id); if (!inhalt) return;
      anker = inhalt[0].id; sel = inhalt[inhalt.length - 1].id; fertig(name + ' entfernt, der Inhalt ist geblieben.');
    }
    function schiebe(d) {
      var r = wahl(); if (!r) return;
      var t = U.schritt(tree, r, d), wen = wer(U.symbole(r));
      if (!t) { melde(wen + (r.von === r.bis ? ' steht' : ' stehen') + ' schon ganz ' + (d > 0 ? 'unten.' : 'oben.')); return; }
      if (U.verschieben(tree, r, t)) fertig(wen + ' verschoben.');
    }
    function setzeEin(ns, t, text) {
      ns = ns.filter(function (n) { return !K.isDef(n); }); if (!ns.length || !U.einfuegen(tree, t, ns)) return;
      anker = ns[0].id; sel = ns[ns.length - 1].id; fertig(text);
    }
    function dupliziere() {
      var r = wahl(); if (!r || K.isDef(r.arr[r.von])) return;
      setzeEin(K.fromJson(K.toJson(U.symbole(r))), { parent: r.parent, slot: r.slot, idx: r.bis + 1 }, wer(U.symbole(r)) + ' dupliziert.');
    }
    function kopiere() { var r = wahl(); if (!r || K.isDef(r.arr[r.von])) return false; ablage = K.toJson(U.symbole(r)); melde(wer(U.symbole(r)) + ' kopiert. Strg+V fügt an der roten Stelle ein.'); return true; }
    function fuegeEin() {
      if (!ablage) return;
      var ns = K.fromJson(ablage), fremd = false; walk(ns, function (n) { if (allowed.indexOf(n.k) < 0) fremd = true; });
      if (fremd) { melde('In dieser Aufgabe gibt es nicht alle kopierten Symbole.'); return; }
      setzeEin(ns, punkt, 'Eingefügt.');
    }
    function stepSel(d, dazu) {
      var r = wahl(), fl = K.flat(tree), i;
      if (!fl.length) return;
      if (dazu && r) { i = r.arr.indexOf(K.find(tree, sel).node) + d; if (r.arr[i] && !K.isDef(r.arr[i])) select(r.arr[i].id, true, anker); return; }
      i = fl.map(function (n) { return n.id; }).indexOf(sel);
      i = i < 0 ? (d > 0 ? 0 : fl.length - 1) : Math.max(0, Math.min(fl.length - 1, i + d));
      select(fl[i].id, true);
    }

    /* ── Menü an der Einfügestelle (art 'ein') und zum Umschließen (art 'um') ── */
    function closeMenu(back) {
      if (!menu) return;
      menu.remove(); menu = null;
      doc.removeEventListener('pointerdown', onDocDown, true); doc.removeEventListener('scroll', onScroll, true);
      if (back && menuOpener && doc.contains(menuOpener)) menuOpener.focus({ preventScroll: true });
    }
    function onDocDown(e) { if (menu && !menu.contains(e.target)) closeMenu(); }
    function onScroll(e) { if (menu && e.target !== menu) closeMenu(); }
    function openMenu(anchor, art) {
      closeMenu(); schliesse(); menuOpener = anchor;
      var r = art === 'um' ? wahl() : null, titel = r ? 'Um ' + nummern(r) + ' legen' : 'Symbol einfügen ' + wohin(punkt), items = [];
      if (art === 'um' && (!r || K.isDef(r.arr[r.von]))) return;
      menu = el('div', { class: 'ped-menu', role: 'menu', 'aria-label': titel }, [el('p', { class: 'ped-menu__title', text: titel })]);
      (r ? huellen : allowed).forEach(function (k) {
        if (k === 'def' && punkt.parent) return;   /* Funktionen stehen nur auf der obersten Ebene */
        var b = el('button', { type: 'button', role: 'menuitem', class: 'ped-menu__item' }, [mini(k), el('span', { text: KIND[k].name })]);
        b.addEventListener('click', function () { closeMenu(); if (r) umschliesse(wahl(), k); else insertAt(punkt, k); });
        menu.appendChild(b); items.push(b);
      });
      if (!r && ablage) {
        var ab = el('button', { type: 'button', role: 'menuitem', class: 'ped-menu__item' }, [mini('ablage'), el('span', { text: 'Kopiertes einfügen' })]);
        ab.addEventListener('click', function () { closeMenu(); fuegeEin(); }); menu.appendChild(ab); items.push(ab);
      }
      menu.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && !e.altKey && /^[zyv]$/i.test(e.key)) { closeMenu(true); tasten(e); return; }
        var i = items.indexOf(doc.activeElement), z = { ArrowDown: (i + 1) % items.length, ArrowUp: (i - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[e.key];
        if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); closeMenu(true); }
        else if (z !== undefined) { e.preventDefault(); items[z].focus(); }
      });
      doc.body.appendChild(menu);
      var a = anchor.getBoundingClientRect(), mw = menu.offsetWidth, mh = menu.offsetHeight, left = a.right + 10, top = a.top - 12;
      if (r) { left = a.left; top = a.bottom + 6; }
      else if (left + mw > root.innerWidth - 8) left = a.left - mw - 10;
      menu.style.left = Math.max(8, Math.min(root.innerWidth - mw - 8, left)) + 'px';
      menu.style.top = Math.max(8, Math.min(root.innerHeight - mh - 8, top)) + 'px';
      doc.addEventListener('pointerdown', onDocDown, true);
      items[0].focus({ preventScroll: true });
      setTimeout(function () { if (menu) doc.addEventListener('scroll', onScroll, true); }, 60);
    }
    function nimmStelle(i, auf) {
      punkt = stellen[i].targets[0]; keineWahl();
      if (auf) openMenu($('.ped-mark[data-m="' + i + '"]', blatt), 'ein');
    }

    /* ── Ziehen mit Maus, Stift und Finger: neue Symbole aus der Leiste, Symbole im Plan, Auswahlrahmen ── */
    function mitteVon(mm) {
      var s = $('svg[data-p="' + mm.plan + '"]', blatt).getBoundingClientRect(), l = plaene[mm.plan].lay, m = s.width / Math.round(l.w);
      return [s.left + (mm.x - l.x0) * m, s.top + (mm.y - l.y0) * m];
    }
    function naechste(x, y, max, taugt) {
      var best = -1, d = max;
      stellen.forEach(function (mm, i) { if (taugt && !taugt[i]) return; var c = mitteVon(mm), e = Math.hypot(c[0] - x, c[1] - y); if (e < d) { d = e; best = i; } });
      return best;
    }
    function imPlan(x, y) { var w = wrap.getBoundingClientRect(); return x >= w.left && x <= w.right && y >= w.top && y <= w.bottom; }
    function beginne(e, z) {
      if (zug) ende(false);
      zug = z; z.x = z.lx = e.clientX; z.y = z.ly = e.clientY; z.pid = e.pointerId; z.an = false;
      doc.addEventListener('pointermove', bewege); doc.addEventListener('pointerup', hoch); doc.addEventListener('pointercancel', abbruch); doc.addEventListener('keydown', zugTaste, true);
    }
    function starte() {
      zug.an = true; closeMenu(); schliesse();
      if (zug.art === 'rahmen') { zug.el = el('div', { class: 'ped-rahmen' }); flaeche.appendChild(zug.el); }
      else {
        if (zug.art === 'plan' && !U.enthaelt(wahlTeile(), zug.id)) select(zug.id);
        var r = zug.art === 'plan' ? wahl() : null, ns = r ? U.symbole(r) : [];
        zug.r = r;
        zug.ns = ns;
        /* Stellen direkt neben und in dem Gezogenen zählen mit, ändern aber nichts: Wer kaum bewegt oder zurückkehrt, verschiebt nichts */
        zug.taugt = stellen.map(function (mm) {
          var t = mm.targets[0]; if (!r) return zug.kind !== 'def';
          return !(t.parent && U.enthaelt(ns, t.parent)) && !(U.reihe(tree, t) === r.arr && t.idx >= r.von && t.idx <= r.bis + 1);
        });
        $$('.ped-mark', blatt).forEach(function (g) { g.classList.toggle('is-tabu', !zug.taugt[+g.getAttribute('data-m')]); });
        zug.el = el('div', { class: 'ped-geist', text: r ? nummern(r) : KIND[zug.kind].name }); doc.body.appendChild(zug.el);
        rootEl.classList.add('is-zieht');
      }
      zug.uhr = setInterval(rolle, 30);
    }
    function rolle() {
      if (!zug || !imPlan(zug.lx, zug.ly)) return;
      var w = wrap.getBoundingClientRect(), R = 36, sx = zug.lx < w.left + R ? -9 : zug.lx > w.right - R ? 9 : 0, sy = zug.ly < w.top + R ? -9 : zug.ly > w.bottom - R ? 9 : 0;
      if (sx || sy) { wrap.scrollLeft += sx; wrap.scrollTop += sy; ziele(); }
    }
    function ziele() {
      var x = zug.lx, y = zug.ly;
      if (zug.art === 'rahmen') {
        var b = flaeche.getBoundingClientRect(), x0 = zug.fx, y0 = zug.fy, x1 = x - b.left, y1 = y - b.top, st = zug.el.style;
        st.left = Math.min(x0, x1) + 'px'; st.top = Math.min(y0, y1) + 'px'; st.width = Math.abs(x1 - x0) + 'px'; st.height = Math.abs(y1 - y0) + 'px';
        return;
      }
      zug.el.style.transform = 'translate(' + (x + 14) + 'px,' + (y + 12) + 'px)';
      var um = null, i = -1, bleibt = false, u, g, w;
      if (imPlan(x, y)) {
        u = doc.elementFromPoint(x, y); u = u && u.closest && u.closest('.pap-n'); g = u && blatt.contains(u) ? K.find(tree, eigen(u)) : null;
        if (zug.art === 'plan') {
          i = g && U.enthaelt(zug.ns, g.node.id) ? -2 : naechste(x, y, WEIT);
          bleibt = i === -2 || (i >= 0 && !zug.taugt[i]); if (bleibt) i = -1;
        } else {
          if (g && GROSS.indexOf(zug.kind) >= 0 && !K.isDef(g.node)) { w = wahl(); um = w && w.von !== w.bis && U.symbole(w).indexOf(g.node) >= 0 ? w : U.bereich(tree, g.node.id); }
          if (!um) i = naechste(x, y, 1e9, zug.taugt);
        }
      }
      zug.um = um; zug.ziel = i;
      $$('.is-ziel', blatt).forEach(function (e) { e.classList.remove('is-ziel'); });
      (um ? U.symbole(um).map(function (n) { return nodeEl(n.id); }) : i >= 0 ? [$('.ped-mark[data-m="' + i + '"]', blatt)] : []).forEach(function (e) { if (e) e.classList.add('is-ziel'); });
      zeile.textContent = um ? 'Loslassen: ' + nameVon({ k: zug.kind }) + ' um ' + nummern(um) + ' legen.' : i >= 0 ? 'Loslassen: ' + wohin(stellen[i].targets[0]) + '.' : zug.kind === 'def' && imPlan(x, y) ? 'Loslassen: neue Funktion anlegen.' : bleibt ? 'Loslassen: bleibt an seiner Stelle.' : imPlan(x, y) ? 'Zieh das Symbol näher an ein Plus.' : 'Außerhalb des Plans loslassen bricht ab.';
    }
    function bewege(e) {
      if (!zug || e.pointerId !== zug.pid) return;
      zug.lx = e.clientX; zug.ly = e.clientY;
      if (!zug.an) { if (Math.hypot(zug.lx - zug.x, zug.ly - zug.y) < 6) return; starte(); }
      ziele();
    }
    function hoch(e) { if (zug && e.pointerId === zug.pid) { zug.lx = e.clientX; zug.ly = e.clientY; ende(true); } }
    function abbruch(e) { if (zug && e.pointerId === zug.pid) ende(false); }
    /* Während des Ziehens gilt nur Esc: Rückgängig oder Löschen würden den Plan unter dem Zeiger austauschen */
    function zugTaste(e) { if (zug && zug.an) { e.preventDefault(); e.stopPropagation(); if (e.key === 'Escape') ende(false); } }
    function ende(ok) {
      var z = zug; if (!z) return;
      doc.removeEventListener('pointermove', bewege); doc.removeEventListener('pointerup', hoch); doc.removeEventListener('pointercancel', abbruch); doc.removeEventListener('keydown', zugTaste, true);
      if (!z.an) { zug = null; return; }
      if (ok) ziele();
      zug = null; clearInterval(z.uhr); rootEl.classList.remove('is-zieht');
      var kasten = z.el.getBoundingClientRect(); z.el.remove();
      $$('.is-ziel,.is-tabu', blatt).forEach(function (g) { g.classList.remove('is-ziel', 'is-tabu'); });
      /* Der Klick, den das Loslassen auslöst, zählt nicht. Nach Esc kommt es erst später. */
      nachZug = true; if (ok) setTimeout(function () { nachZug = false; }, 0); else doc.addEventListener('pointerup', function () { setTimeout(function () { nachZug = false; }, 0); }, { once: true });
      if (!ok) { ruhe(); return; }
      if (z.art === 'rahmen') {
        var drin = K.flat(tree).filter(function (n) { var g = nodeEl(n.id); if (!g) return false; var r = g.firstChild.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x >= kasten.left && x <= kasten.right && y >= kasten.top && y <= kasten.bottom; });
        if (drin.length) select(drin[drin.length - 1].id, true, drin[0].id); else keineWahl();
      } else if (z.art === 'neu') {
        if (z.um) umschliesse(z.um, z.kind); else if (z.ziel >= 0) insertAt(stellen[z.ziel].targets[0], z.kind); else if (z.kind === 'def' && imPlan(z.lx, z.ly)) insertAt(punkt, 'def'); else ruhe();
      } else if (z.ziel >= 0) {
        if (U.verschieben(tree, z.r, stellen[z.ziel].targets[0])) { fertig(wer(z.ns) + ' verschoben.'); focusNode(); }
      } else ruhe();
    }
    doc.addEventListener('pointerdown', function () { nachZug = false; }, true);
    leiste.addEventListener('pointerdown', function (e) { var b = e.target.closest('.ped-kachel'); if (b && e.button === 0) beginne(e, { art: 'neu', kind: b.getAttribute('data-k') }); });
    leiste.addEventListener('keydown', function (e) {
      var l = $$('.ped-kachel', leiste), i = l.indexOf(doc.activeElement), z = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: l.length - 1 }[e.key];
      if (i < 0 || z === undefined) return;
      e.preventDefault(); z = (z + l.length) % l.length; l.forEach(function (b, k) { b.setAttribute('tabindex', k === z ? '0' : '-1'); }); l[z].focus();
    });
    wrap.addEventListener('pointerdown', function (e) {
      zeigerUnten = true; warGewaehlt = false; mx = e.clientX; my = e.clientY;
      var g = e.target.closest('.pap-n'), f = g && K.find(tree, eigen(g));
      if (e.target === (eing && eing.inp)) return;
      root.getSelection().removeAllRanges();   /* sonst gelten Strg+C und Strg+V dem markierten Seitentext */
      if (f) {
        var r = wahl(), drin = wahlTeile().indexOf(f.node) >= 0;   /* mit dem Finger nur am gewählten Symbol selbst, sonst rollt der Plan */
        warGewaehlt = !!r && r.von === r.bis && r.arr[r.von] === f.node;
        if (e.button === 0 && !e.shiftKey && !K.isDef(f.node) && (e.pointerType === 'mouse' || drin)) beginne(e, { art: 'plan', id: f.node.id });
      } else if (e.button === 0 && e.pointerType === 'mouse' && !e.target.closest('.ped-mark') && e.target !== wrap) {
        var b = flaeche.getBoundingClientRect(); beginne(e, { art: 'rahmen', fx: e.clientX - b.left, fy: e.clientY - b.top });
      }
    });
    doc.addEventListener('pointerup', function () { setTimeout(function () { zeigerUnten = false; }, 0); });
    doc.addEventListener('pointercancel', function () { zeigerUnten = false; });
    /* Finger auf einem gewählten Symbol: ziehen statt rollen */
    wrap.addEventListener('touchmove', function (e) { if (zug && e.cancelable) e.preventDefault(); }, { passive: false });

    /* ── Klicks und Tasten im Plan ── */
    wrap.addEventListener('click', function (e) {
      if (nachZug || e.target.closest('.ped-eingabe')) return;
      var g = e.target.closest('.pap-n'), f = g && K.find(tree, eigen(g)), i;
      if (f) {
        if (e.shiftKey && sel) { select(f.node.id, 'ruhig', anker); return; }
        if (warGewaehlt && f.node.id === sel) { bearbeite(sel, /^end-/.test(g.getAttribute('data-id')) ? 'ret' : 'v'); return; }
        select(f.node.id, 'ruhig'); return;
      }
      /* Bildschirmleser lösen Klicks ohne Koordinaten aus: dann zählt die Marke selbst */
      var m = e.target.closest('.ped-mark');
      i = m && !e.clientX && !e.clientY ? +m.getAttribute('data-m') : naechste(e.clientX, e.clientY, 28);
      if (m && i < 0) i = +m.getAttribute('data-m');
      if (i >= 0) nimmStelle(i, true); else { keineWahl(); wrap.focus({ preventScroll: true }); }
    });
    /* Zeile unter dem Plan: wohin führt die Stelle unter dem Mauszeiger? Nur bei echter Bewegung: Nach einer Änderung kann
       eine Stelle unter den ruhenden Zeiger rutschen, dann bleibt die Meldung stehen. */
    var mx = -1, my = -1;
    wrap.addEventListener('pointermove', function (e) {
      var ruht = e.clientX === mx && e.clientY === my; mx = e.clientX; my = e.clientY;
      if (zug || ruht || e.pointerType === 'touch') return;
      var m = e.target.closest('.ped-mark');
      if (m) zeile.textContent = 'Hier einfügen: ' + wohin(stellen[+m.getAttribute('data-m')].targets[0]) + '.'; else if (/^Hier einfügen/.test(zeile.textContent)) ruhe();
    });
    wrap.addEventListener('pointerleave', function () { if (!zug && /^Hier einfügen/.test(zeile.textContent)) ruhe(); });
    wrap.addEventListener('keydown', function (e) {
      var m = e.target.closest('.ped-mark'), g = e.target.closest('.pap-n'), ab = e.key === 'ArrowDown', auf = e.key === 'ArrowUp', i;
      if (e.ctrlKey || e.metaKey) return;
      if (m) {
        i = +m.getAttribute('data-m');
        if (e.key === 'Enter' || e.key === ' ' || e.key === '+' || e.key === 'Insert') { e.preventDefault(); nimmStelle(i, true); }
        else if (ab || auf) { e.preventDefault(); i = Math.max(0, Math.min(stellen.length - 1, i + (ab ? 1 : -1))); nimmStelle(i); m = $('.ped-mark.is-aktiv', blatt); m.focus({ preventScroll: true }); keepVisible(m); announce('Stelle: ' + wohin(punkt)); }
        return;
      }
      if (!g) return;
      if (!sel) select(eigen(g));
      if (ab || auf) { e.preventDefault(); if (e.altKey) schiebe(ab ? 1 : -1); else stepSel(ab ? 1 : -1, e.shiftKey); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); loesche(); }
      else if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); if (einzeln()) bearbeite(sel); }
      else if (e.key === 'Escape' && anker !== sel) { e.preventDefault(); select(sel, true); }
      else if (e.key === '+' || e.key === 'Insert') {
        e.preventDefault();
        var r = wahl(); if (e.key === 'Insert' && e.shiftKey && !K.isDef(r.arr[r.von])) { punkt = { parent: r.parent, slot: r.slot, idx: r.von }; markiere(); }
        openMenu($('.ped-mark.is-aktiv', blatt) || g, 'ein');
      }
    });
    function tasten(e) {
      var tag = e.target.tagName, k = e.key.toLowerCase(), tat = null; if (!(e.ctrlKey || e.metaKey) || e.altKey || /^(INPUT|TEXTAREA)$/.test(tag)) return;
      if (k === 'z') tat = e.shiftKey ? redo : undo; else if (k === 'y') tat = redo;
      else if (tag !== 'SELECT' && !root.getSelection().toString()) tat = { c: kopiere, x: function () { if (kopiere()) loesche(); }, v: fuegeEin, d: dupliziere, a: function () { var m = tree.filter(function (n) { return !K.isDef(n); }); if (m.length) select(m[m.length - 1].id, true, m[0].id); } }[k];
      if (tat) { e.preventDefault(); tat(); }
    }
    rootEl.addEventListener('keydown', tasten);
    panel.addEventListener('keydown', function (e) { if (!rootEl.contains(panel)) tasten(e); });   /* im Labor und auf der Editor-Seite steht das Bedienfeld in der anderen Spalte */
    blatt.addEventListener('focusin', function (e) {
      var g = e.target.closest('.pap-n'); if (zeigerUnten || still || !g) return;
      var nid = eigen(g); if (K.find(tree, nid) && !U.enthaelt(wahlTeile(), nid)) select(nid);
    });
    root.addEventListener('resize', function () { closeMenu(); setzeEingabe(); if (eing) keepVisible(eing.inp); });

    /* ── Zoom ── */
    function setZoom(z, min) { zoom = Math.max(min || ZMIN, Math.min(ZMAX, Math.round(z * 100) / 100)); svgEls().forEach(function (e) { e.style.setProperty('--ped-zoom', String(zoom)); }); knoepfe(); setzeEingabe(); }
    function einpassen() {
      setZoom(1);
      var b = 0, h = flaeche.offsetHeight; plaene.forEach(function (p) { b = Math.max(b, p.lay.w); });
      setZoom(Math.floor(Math.min(1, (wrap.clientWidth - 26) / b, (wrap.clientHeight - 26) / h) * 50) / 50, 0.2); wrap.scrollTop = wrap.scrollLeft = 0;
    }
    wrap.addEventListener('wheel', function (e) {
      if (!e.ctrlKey) return;
      e.preventDefault(); var alt = zoom, w = wrap.getBoundingClientRect(), x = e.clientX - w.left, y = e.clientY - w.top;
      setZoom(zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1)); var q = zoom / alt; wrap.scrollLeft = (wrap.scrollLeft + x) * q - x; wrap.scrollTop = (wrap.scrollTop + y) * q - y;
    }, { passive: false });

    /* ── Austausch ── */
    function cleanTree() { return K.fromJson(K.toJson(tree)); }
    /* Startplan einer Aufgabe: Gearbeitet wird vor der fertigen Ausgabe am Ende, nicht dahinter */
    function startStelle() { var l = tree[tree.length - 1]; if (tree.length > 1 && l.k === 'out') punkt = { parent: null, slot: 'root', idx: tree.length - 1 }; }
    function neuerBaum(t, start) { closeMenu(); schliesse(); ende(false); tree = U.ordne(t); sel = anker = null; punkt = ans(null); if (start) startStelle(); }
    function hasGaps() { var g = false; walk(tree, function (n) { if (isEmpty(n)) g = true; }); return g; }
    function hinweise() { var l = []; K.numberTree(tree); walk(tree, function (n) { var h = K.hinweis(n); if (h) l.push({ num: n.num, text: h }); }); return l.sort(function (a, b) { return a.num - b.num; }); }
    function svgText(title, scale) { return K.exportSvgAll(cleanTree(), { title: title || 'Programmablaufplan', scale: scale || 1 }); }
    function pngBlob(scale) {
      scale = scale || 2;
      return new Promise(function (resolve, reject) {
        var txt = svgText('Programmablaufplan', scale), img = new Image();
        img.onload = function () {
          var c = doc.createElement('canvas'); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
          var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
          c.toBlob(function (b) { if (b) resolve(b); else reject(new Error('PNG konnte nicht erzeugt werden.')); }, 'image/png');
        };
        img.onerror = function () { reject(new Error('PNG konnte nicht erzeugt werden.')); };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(txt);
      });
    }
    var ctl = {
      el: rootEl,
      getTree: function () { return tree; },
      getJson: function () { return K.toJson(tree); },
      /* json ersetzt den Plan; o.history=false: Verlauf neu beginnen (Laden), sonst als Schritt festhalten; o.start: Startplan einer Aufgabe */
      setJson: function (json, o) {
        neuerBaum(K.fromJson(json), o && o.start);
        if (o && o.history === false) { hist = [stand()]; pos = 0; lastKey = null; alles(); fire('load'); } else { change(); alles(); }
        ruhe();
      },
      /* Datei, zu der die folgenden Stände gehören */
      neueDatei: function (nm) { dok = { name: nm }; },
      benenne: function (nm) { dok.name = nm; },
      replaceTree: function (nodes) { neuerBaum(nodes); change(); alles(); ruhe(); },
      undo: undo, redo: redo, select: function (nid) { select(nid, true); },
      canUndo: function () { return pos > 0; }, canRedo: function () { return pos < hist.length - 1; },
      hasGaps: hasGaps, hinweise: hinweise, svgText: svgText, pngBlob: pngBlob, announce: announce,
      codeText: function () { return K.toText(cleanTree()); },
      onChange: function (fn) { listeners.push(fn); },
      focus: function () { var g = $('.pap-n[tabindex="0"]', blatt) || $('.ped-mark.is-aktiv', blatt); if (g) g.focus(); },
      zoom: setZoom
    };
    if (opts.json) { startStelle(); hist = [stand()]; }
    alles(); ruhe();
    return ctl;
  }

  /* ══════════════════════════════════════════════════════════
     Speicher-Adapter: KursSpeicher, sonst localStorage, sonst Arbeitsspeicher
     ══════════════════════════════════════════════════════════ */
  var Spei = (function () {
    var LS = 'dhbw-inf-mb:pap-editor', mem = {};
    function ks() { return root.KursSpeicher && typeof root.KursSpeicher.speichern === 'function' ? root.KursSpeicher : null; }
    function lsRead() { try { var r = root.localStorage.getItem(LS); if (r) return JSON.parse(r) || {}; } catch (e) { /* weiter */ } return mem; }
    function lsWrite(o) { mem = o; try { root.localStorage.setItem(LS, JSON.stringify(o)); } catch (e) { /* weiter */ } }
    return {
      art: function () { return ks() ? 'Speicher' : 'Browser'; },
      save: function (pfad, wert) {
        if (ks()) return ks().speichern(pfad, wert);
        var o = lsRead(); o[pfad] = { wert: wert, geaendert: new Date().toISOString() }; lsWrite(o); return Promise.resolve();
      },
      load: function (pfad) {
        if (ks()) return ks().laden(pfad);
        var e = lsRead()[pfad]; return Promise.resolve(e ? e.wert : undefined);
      },
      list: function (prefix) {
        if (ks()) return ks().liste(prefix).then(function (l) { return (l || []).map(function (x) { return { pfad: x.pfad, geaendert: x.geaendert }; }); });
        var o = lsRead();
        return Promise.resolve(Object.keys(o).filter(function (k) { return k.indexOf(prefix) === 0; }).map(function (k) { return { pfad: k, geaendert: o[k].geaendert }; }));
      },
      remove: function (pfad) {
        if (ks()) return ks().loeschen(pfad);
        var o = lsRead(); delete o[pfad]; lsWrite(o); return Promise.resolve();
      }
    };
  })();

  /* ── Datei speichern/Download ── */
  function saveBlob(blob, name) {
    var url = URL.createObjectURL(blob), a = el('a', { href: url, download: name });
    doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function fileName(n) { return String(n || 'pap').trim().replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, '-').slice(0, 60) || 'pap'; }

  /* ── Python-Panel: Editor + Runner wie in den Lektionen ── */
  function codePanel(host, o) {
    o = o || {};
    var pre = el('pre', { 'data-run': 'ja' }, [el('code', { text: '# Hier erscheint der Python-Code' })]);
    host.appendChild(pre);
    if (root.KursRunner && root.KursRunner.enhance) root.KursRunner.enhance(pre);
    var box = $('.k-runner', host), ta = box ? $('.k-runner__code', box) : null;
    if (!ta) { ta = el('textarea', { class: 'ped-plain', rows: '12', spellcheck: 'false', 'aria-label': 'Python-Code' }); host.innerHTML = ''; host.appendChild(ta); }
    box = box || host;
    box.classList.add('ped-code');
    var lastSet = '', autoStdin = null, handlers = [];
    function get() { return root.KursEditor && root.KursEditor.getValue ? root.KursEditor.getValue(ta) : ta.value; }
    function setStdin(code) {
      var rn = box._kRunner;
      if (!rn || !rn.stdinTa) return;
      var n = (code.match(/\binput\s*\(/g) || []).length;
      if (!n) return;
      var want = new Array(n + 1).join('5\n').replace(/\n$/, '');
      if (!rn.stdinTa.value.trim() || rn.stdinTa.value === autoStdin) { rn.stdinTa.value = want; autoStdin = want; try { rn.stdinTa.dispatchEvent(new Event('input')); } catch (e) { /* weiter */ } }
    }
    function set(code) {
      lastSet = code;
      if (get() !== code) {
        if (root.KursEditor && root.KursEditor.setValue) root.KursEditor.setValue(ta, code); else { ta.value = code; ta.dispatchEvent(new Event('input')); }
      }
      setStdin(code);
    }
    ta.addEventListener('input', function () { handlers.forEach(function (fn) { fn(get() !== lastSet); }); });
    return { ta: ta, box: box, get: get, set: set, onDirty: function (fn) { handlers.push(fn); }, dirty: function () { return get() !== lastSet; } };
  }

  /* ══════════════════════════════════════════════════════════
     Vorlagen (als Python-Text, die Engine macht daraus den Plan)
     ══════════════════════════════════════════════════════════ */
  var TEMPLATES = [
    { name: 'Werkstoffvorschlag', code: [
      'spannung = float(input("Maximale Spannung in MPa: "))', 'temperatur = float(input("Betriebstemperatur in °C: "))',
      'if spannung <= 0 or temperatur < -50 or temperatur > 600:', '    print("Eingabe unplausibel - bitte Werte prüfen")', 'else:',
      '    if temperatur > 300:', '        if spannung <= 200:', '            werkstoff = "16Mo3 (warmfest)"', '        else:', '            werkstoff = "Sonderwerkstoff - Rücksprache Konstruktion"',
      '    else:', '        if spannung <= 140:', '            werkstoff = "S235JR"', '        elif spannung <= 220:', '            werkstoff = "C45E"', '        else:', '            werkstoff = "42CrMo4 (vergütet)"',
      '    print("Empfohlener Werkstoff:", werkstoff)'].join('\n') },
    { name: 'Abkühlkurve', code: [
      'temperatur = 850.0', 'umgebung = 20.0', 'k = 0.08', 'ziel = 60.0', 'minuten = 0', 'while temperatur > ziel:',
      '    temperatur = temperatur - k * (temperatur - umgebung)', '    minuten = minuten + 1', 'print(f"Nach {minuten} Minuten: {temperatur:.1f} °C")'].join('\n') },
    { name: 'Mittelwert der ersten 5 Minuten (Zählschleife)', code: [
      'k = 0.08', 'umgebung = 20.0', 't = 850.0', 'summe = 0.0', 'for minute in range(1, 6):', '    t = t - k * (t - umgebung)', '    summe = summe + t',
      '    print(f"Minute {minute}: {t:6.1f} °C")', 'print(f"Mittelwert: {summe / 5:.1f} °C")'].join('\n') },
    { name: 'Eingabe prüfen (fußgesteuerte Schleife)', code: [
      'while True:', '    wert = float(input("Messwert (größer 0): "))', '    if not wert <= 0:', '        break', 'print("Messwert:", wert)'].join('\n') },
    { name: 'Betrag einer Zahl (Verzweigung)', code: [
      'x = float(input("x: "))', 'if x < 0:', '    betrag = -x', 'else:', '    betrag = x', 'print("Betrag:", betrag)'].join('\n') }
  ];

  /* ══════════════════════════════════════════════════════════
     (2) Seite pap-editor.html
     ══════════════════════════════════════════════════════════ */
  function initPage(app) {
    var PRE = 'inf-mb/pap-editor/', FILE = PRE + 'datei:', DRAFT = PRE + 'entwurf';
    var edHost = $('[data-ped="editor"]', app), codeHost = $('[data-ped="code"]', app), filesHost = $('[data-ped="files"]', app), exportHost = $('[data-ped="export"]', app), codeBar = $('[data-ped="codebar"]', app);
    var ctl = create(edHost, { allowed: ORDER, panelHost: $('[data-ped="panel"]', app), beiDatei: function (nm) { name = nm; nameIn.value = nm; } });
    var cp = codePanel(codeHost);
    var name = '', dirty = false, saveTimer = null;

    /* Kopf: Name, Neu, Speichern, Vorlage, Gespeicherte */
    var nameIn = el('input', { type: 'text', id: 'ped-name', placeholder: 'z. B. Werkstoffwahl', maxlength: '60', autocomplete: 'off', spellcheck: 'false' });
    var bNew = el('button', { type: 'button', class: 'k-btn k-btn--ghost', text: 'Neu' });
    var bSave = el('button', { type: 'button', class: 'k-btn', text: 'Speichern' });
    var tplSel = el('select', { id: 'ped-tpl' }, [el('option', { value: '', text: 'Vorlage laden …' })]);
    TEMPLATES.forEach(function (t, i) { tplSel.appendChild(el('option', { value: String(i), text: t.name })); });
    var status = el('p', { class: 'ped-status', role: 'status', 'aria-live': 'polite' });
    var openList = el('ul', { class: 'ped-files' });
    var details = el('details', { class: 'ped-open' }, [el('summary', { text: 'Gespeicherte PAPs' }), openList]);
    filesHost.appendChild(el('div', { class: 'ped-filebar' }, [
      el('label', { class: 'k-field ped-name', for: 'ped-name' }, [el('span', { text: 'Name des PAP' }), nameIn]),
      el('div', { class: 'ped-filebtns' }, [bSave, bNew]),
      el('label', { class: 'k-field ped-tpl', for: 'ped-tpl' }, [el('span', { text: 'Vorlage' }), tplSel])
    ]));
    filesHost.appendChild(details); filesHost.appendChild(status);

    function say(t, bad) { status.className = 'ped-status' + (bad ? ' is-bad' : ''); status.textContent = t; }
    function codeHint() { return $('[data-ped="codehint"]', app); }

    /* Plan <-> Code */
    function syncCode() { var t = ctl.codeText(); cp.set(t); var h = codeHint(); if (h) { h.textContent = t ? (ctl.hasGaps() ? 'Gestrichelte Symbole haben noch keinen Text, dort fehlt der Code noch.' : 'Der Code entsteht live aus dem Plan. Du kannst ihn ausführen, kopieren oder von Hand ändern.') : 'Noch kein Code: Füge Symbole in den Plan ein.'; h.className = 'k-small k-muted'; } }
    cp.onDirty(function (d) { var h = codeHint(); if (!h) return; if (d) { h.textContent = 'Der Code wurde von Hand geändert. Mit „Code → PAP“ übernimmst du ihn in den Plan. Jede Änderung am Plan ersetzt den Code wieder.'; h.className = 'k-small ped-warn'; } else { h.className = 'k-small k-muted'; } });
    var bCode = el('button', { type: 'button', class: 'k-btn', text: 'Code → PAP' });
    var codeMsg = el('p', { class: 'ped-status', role: 'status', 'aria-live': 'polite' });
    codeBar.appendChild(bCode); codeBar.appendChild(codeMsg);
    bCode.addEventListener('click', function () {
      var src = cp.get();
      try {
        var r = K.parseCode(src, { erweitert: true });
        ctl.replaceTree(r.nodes);
        syncCode();
        codeMsg.className = 'ped-status is-ok';
        codeMsg.textContent = r.nodes.length ? 'Gelesen: ' + plural(K.countBlocks(r.nodes), 'Symbol', 'Symbole') + '. Der Plan zeigt jetzt den Ablauf deines Codes.' : 'Der Code ist leer, der Plan auch.';
      } catch (e) {
        codeMsg.className = 'ped-status is-bad';
        codeMsg.textContent = e.message + ' Der Plan bleibt wie er war.';
      }
    });

    /* Änderungen: Code nachführen, Entwurf sichern */
    ctl.onChange(function (tree, src) {
      syncCode();
      if (src === 'user') { dirty = true; showDirty(); }
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () { Spei.save(DRAFT, { name: name, baum: ctl.getJson(), dirty: dirty }); }, 500);
    });
    function showDirty() { if (dirty) say('Ungespeicherte Änderungen. Der Entwurf bleibt in diesem Browser erhalten.'); }
    nameIn.addEventListener('input', function () { name = nameIn.value; dirty = true; ctl.benenne(name); });

    function loadInto(json, nm, msg) {
      ctl.neueDatei(nm || ''); ctl.setJson(json, { history: true });
      name = nm || ''; nameIn.value = name; dirty = false; syncCode(); say(msg);
    }
    bNew.addEventListener('click', function () { loadInto([], '', 'Neuer, leerer Plan. „Rückgängig“ holt den vorigen Plan zurück.'); ctl.focus(); });
    tplSel.addEventListener('change', function () {
      if (tplSel.value === '') return;
      var t = TEMPLATES[parseInt(tplSel.value, 10)];
      try { var r = K.parseCode(t.code, { erweitert: true }); ctl.neueDatei(''); ctl.replaceTree(r.nodes); name = ''; nameIn.value = ''; dirty = true; syncCode(); say('Vorlage „' + t.name + '“ geladen. „Rückgängig“ holt den vorigen Plan zurück.'); }
      catch (e) { say('Vorlage konnte nicht gelesen werden: ' + e.message, true); }
      tplSel.value = '';
    });
    bSave.addEventListener('click', function () {
      var nm = nameIn.value.trim();
      if (!nm) { say('Gib dem PAP zuerst einen Namen.', true); nameIn.focus(); return; }
      name = nm; ctl.benenne(nm);
      Spei.save(FILE + nm, { name: nm, baum: ctl.getJson(), version: 1 }).then(function () {
        dirty = false; say('Gespeichert als „' + nm + '“ (' + (Spei.art() === 'Speicher' ? 'im Kursspeicher' : 'in diesem Browser') + ').'); refreshList();
      }, function (e) { say('Speichern fehlgeschlagen: ' + (e && e.message ? e.message : e), true); });
    });
    function fmtDate(iso) { try { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }); } catch (e) { return ''; } }
    function refreshList() {
      Spei.list(FILE).then(function (l) {
        l.sort(function (a, b) { return String(b.geaendert).localeCompare(String(a.geaendert)); });
        openList.innerHTML = '';
        details.querySelector('summary').textContent = 'Gespeicherte PAPs (' + l.length + ')';
        if (!l.length) openList.appendChild(el('li', { class: 'k-muted k-small', text: 'Noch nichts gespeichert.' }));
        l.forEach(function (x) {
          var nm = x.pfad.slice(FILE.length);
          var bo = el('button', { type: 'button', class: 'k-btn k-btn--ghost k-btn--small', text: 'Öffnen', 'aria-label': 'PAP „' + nm + '“ öffnen' });
          var bd = el('button', { type: 'button', class: 'k-btn k-btn--link k-btn--small', text: 'Löschen', 'aria-label': 'PAP „' + nm + '“ löschen' });
          var armed = false;
          bo.addEventListener('click', function () {
            Spei.load(x.pfad).then(function (v) { if (v && v.baum) loadInto(v.baum, nm, '„' + nm + '“ geöffnet.'); else say('Diese Datei ist leer oder beschädigt.', true); });
          });
          bd.addEventListener('click', function () {
            if (!armed) { armed = true; bd.textContent = 'Wirklich löschen?'; setTimeout(function () { armed = false; bd.textContent = 'Löschen'; }, 3500); return; }
            Spei.remove(x.pfad).then(function () { say('„' + nm + '“ gelöscht.'); refreshList(); });
          });
          openList.appendChild(el('li', null, [el('span', { class: 'ped-files__name' }, [nm, el('small', { text: ' ' + fmtDate(x.geaendert) })]), bo, bd]));
        });
      });
    }
    details.addEventListener('toggle', function () { if (details.open) refreshList(); });
    refreshList();

    /* Export */
    var bSvg = el('button', { type: 'button', class: 'k-btn k-btn--ghost', text: 'Als SVG speichern' });
    var bPng = el('button', { type: 'button', class: 'k-btn k-btn--ghost', text: 'Als PNG speichern' });
    var expMsg = el('p', { class: 'ped-status', role: 'status', 'aria-live': 'polite' });
    exportHost.appendChild(el('div', { class: 'ped-exp' }, [bSvg, bPng]));
    exportHost.appendChild(expMsg);
    bSvg.addEventListener('click', function () {
      if (!ctl.getTree().length) { expMsg.textContent = 'Der Plan ist noch leer.'; return; }
      saveBlob(new Blob([ctl.svgText(name || 'PAP')], { type: 'image/svg+xml' }), fileName(name) + '.svg');
      expMsg.textContent = 'SVG-Datei erzeugt (' + fileName(name) + '.svg).';
    });
    bPng.addEventListener('click', function () {
      if (!ctl.getTree().length) { expMsg.textContent = 'Der Plan ist noch leer.'; return; }
      ctl.pngBlob(2).then(function (b) { saveBlob(b, fileName(name) + '.png'); expMsg.textContent = 'PNG-Datei erzeugt (' + fileName(name) + '.png).'; }, function (e) { expMsg.textContent = e.message; });
    });

    /* Start: Entwurf wiederherstellen, sonst leer */
    Spei.load(DRAFT).then(function (d) {
      if (d && d.baum && d.baum.length) { ctl.setJson(d.baum, { history: false }); name = d.name || ''; nameIn.value = name; ctl.benenne(name); dirty = !!d.dirty; syncCode(); say('Dein letzter Entwurf wurde wiederhergestellt.'); }
      else syncCode();
    }, syncCode);
    syncCode();
    app._ped = { ctl: ctl, code: cp, store: Spei, templates: TEMPLATES };
    root.KursPAPEditorPage = app._ped;
  }

  /* ══════════════════════════════════════════════════════════
     (3) Aufgabentyp „PAP zeichnen“
     ══════════════════════════════════════════════════════════ */
  function readScript(box, role) { var s = $('script[data-role="' + role + '"]', box); return s ? s.textContent.replace(/^\s+/, '').replace(/\s+$/, '') : ''; }
  function readJson(box, role) { var t = readScript(box, role); if (!t) return null; try { return JSON.parse(t); } catch (e) { return null; } }

  function mountTask(box) {
    if (box._pedInit) return; box._pedInit = true;
    var tid = box.getAttribute('data-id') || uid('pap-aufgabe');
    var timeout = parseInt(box.getAttribute('data-timeout') || '8000', 10);
    var erlaubt = (box.getAttribute('data-erlaubt') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var tests = readScript(box, 'tests'), startJson = readJson(box, 'start'), solJson = readJson(box, 'solution');
    var lesson = lessonKey(), pfad = 'inf-mb/' + lesson.toLowerCase() + '/pap:' + tid;
    var hintsList = $('.a-hints', box);
    var edHost = el('div', { class: 'ped-task' });
    var bCheck = el('button', { type: 'button', class: 'k-btn', text: 'Prüfen' });
    var bReset = el('button', { type: 'button', class: 'k-btn k-btn--link', text: 'Zurücksetzen' });
    var status = el('span', { class: 'a-status', role: 'status', 'aria-live': 'polite' });
    var bar = el('div', { class: 'a-bar' }, [bCheck, bReset]);
    var results = el('div', { class: 'a-results', 'aria-live': 'polite' });
    var hintBox = el('div', { class: 'a-hintbox' }), solBox = null, bHint = null, bSol = null;
    var codeDet = el('details', { class: 'ped-details' }, [el('summary', { text: 'Erzeugten Python-Code ansehen und ausführen' })]);
    var codeHost = el('div'); codeDet.appendChild(codeHost);
    var running = false, cp = null;

    box.appendChild(edHost); box.appendChild(bar); box.appendChild(results); box.appendChild(hintBox);
    /* data-ohne-code: der erzeugte Code bleibt verborgen (die Aufgabe liefert ihn nicht vorab, z. B. wenn er die nächste Station löst) */
    if (!box.hasAttribute('data-ohne-code')) box.appendChild(codeDet);
    var ctl = create(edHost, { allowed: erlaubt.length ? erlaubt : ORDER, json: startJson || [], ohneCode: box.hasAttribute('data-ohne-code') });
    bar.appendChild(status);

    if (hintsList) {
      var items = $$('li', hintsList), shown = 0;
      hintsList.hidden = true;
      bHint = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--ghost', text: 'Tipp 1 von ' + items.length });
      bHint.addEventListener('click', function () {
        if (shown >= items.length) return;
        var b = el('div', { class: 'a-hint' }, [el('strong', { text: 'Tipp ' + (shown + 1) + ': ' })]);
        var sp = el('span'); sp.innerHTML = items[shown].innerHTML; b.appendChild(sp); hintBox.appendChild(b); shown++;
        protokoll('tipp', shown);
        bHint.textContent = 'Tipp ' + Math.min(shown + 1, items.length) + ' von ' + items.length;
        if (shown >= items.length) bHint.disabled = true;
      });
      bar.insertBefore(bHint, status);
    }
    if (solJson) {
      var solTree = K.fromJson(solJson);
      solBox = el('div', { class: 'a-solution', hidden: true }, [el('strong', { text: 'Musterlösung' })]);
      var fig = el('div'); fig.innerHTML = '<div class="pap-wrap">' + K.svgAll(solTree, { label: 'Musterlösung: ' + K.describeAll(solTree), minw: 1 }) + '</div>';
      solBox.appendChild(fig);
      /* data-ohne-code gilt auch für die Musterlösung: kein erzeugter Python-Code */
      if (!box.hasAttribute('data-ohne-code')) solBox.appendChild(el('pre', { class: 'k-code', 'data-run': 'no', text: K.toText(solTree) }));
      bSol = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--link', text: 'Musterlösung ansehen' });
      /* Lösungsfreigabe (app/loesungen.js; ohne sie ist alles sichtbar) */
      var L = root.KursLoesung;
      var sperre = function () {
        var frei = !L || L.frei(box);
        bSol.setAttribute('aria-disabled', frei ? 'false' : 'true');
        bSol.title = frei ? '' : L.abText(box);
        if (!frei) { solBox.hidden = true; bSol.textContent = 'Musterlösung ansehen'; }
      };
      sperre(); if (L) L.an(sperre);
      bSol.addEventListener('click', function () {
        if (L && !L.frei(box)) { status.textContent = L.abText(box); return; }
        solBox.hidden = !solBox.hidden; bSol.textContent = solBox.hidden ? 'Musterlösung ansehen' : 'Musterlösung verbergen';
        if (!solBox.hidden) protokoll('loesungGesehen');
      });
      bar.insertBefore(bSol, status); box.appendChild(solBox);
    }
    /* Code anzeigen (läuft erst beim Öffnen, spart Editor-Aufbau) */
    function syncCode() { if (cp) cp.set(ctl.codeText()); }
    codeDet.addEventListener('toggle', function () { if (codeDet.open) { if (!cp) cp = codePanel(codeHost); syncCode(); } });

    function A() { return root.KursAufgaben; }
    /* Lernprotokoll (app/protokoll.js; fehlt es, passiert nichts) */
    function protokoll(was, info) {
      var P = root.KursProtokoll;
      if (!P || !P[was]) return;
      try { P[was](doc.body.getAttribute('data-lesson'), tid, info); } catch (e) { /* weiter */ }
    }
    function markStarted() { var a = A(); if (a && a.store && a.store.setStarted) { try { if (a.store.setStarted(lessonKey(), tid) && a.update) a.update(); } catch (e) { /* weiter */ } } }
    function markSolved() {
      var a = A();
      if (a && a.store && a.store.setSolved) { try { a.store.setSolved(lessonKey(), tid); } catch (e) { /* weiter */ } }
      box.classList.add('is-solved');
      var head = $('.a-task__head', box);
      if (head && !$('.a-badge', head)) head.appendChild(el('span', { class: 'a-badge' }, [icon('check'), 'gelöst']));
      if (a && a.update) a.update();
    }
    function persist(solved) { Spei.save(pfad, { baum: ctl.getJson(), geloest: !!solved, stand: new Date().toISOString() }); }
    var persistTimer = null;
    ctl.onChange(function (tree, src) {
      syncCode();
      if (src !== 'user') return;
      markStarted();
      protokoll('eingabe');
      clearTimeout(persistTimer); persistTimer = setTimeout(function () { persist(box.classList.contains('is-solved')); }, 600);
    });
    Spei.load(pfad).then(function (v) { if (v && v.baum && v.baum.length) { ctl.setJson(v.baum, { history: false }); status.textContent = 'Dein letzter Stand wurde geladen.'; } });
    var done = A() && A().store ? (A().store.solved(lessonKey()) || {})[tid] : false;
    if (done) { box.classList.add('is-solved'); var h0 = $('.a-task__head', box); if (h0 && !$('.a-badge', h0)) h0.appendChild(el('span', { class: 'a-badge' }, [icon('check'), 'gelöst'])); }

    function banner(ok, text, extra) { results.innerHTML = ''; var b = el('div', { class: 'a-banner ' + (ok ? 'is-ok' : 'is-bad') }, [text]); if (extra) b.appendChild(extra); results.appendChild(b); }
    function showResults(r) {
      results.innerHTML = '';
      if (r.loadError) { banner(false, 'Python konnte nicht gestartet werden. Bist du online? (' + r.loadError + ')'); return false; }
      if (r.timedOut) { banner(false, 'Abgebrochen nach ' + (timeout / 1000) + ' s. Läuft in deinem Plan eine Schleife endlos? Prüfe, ob sich die Schleifenbedingung irgendwann ändert.'); return false; }
      if (r.jsError) { banner(false, 'Interner Fehler beim Prüfen: ' + r.jsError.split('\n').slice(-2).join(' ')); return false; }
      if (r.fatal) {
        /* Erst die Hinweise zu den Symbolen, dann der Fehlertext von Python. Ohne sichtbaren Code (data-ohne-code) bleibt er weg. */
        var ex = el('div'), hw = ctl.hinweise(), ohne = box.hasAttribute('data-ohne-code');
        hw.forEach(function (h) { ex.appendChild(el('p', { class: 'a-hinttext', text: 'Symbol ' + h.num + ': ' + h.text })); });
        if (ohne && !hw.length) ex.appendChild(el('p', { class: 'a-hinttext', text: 'Lies jedes Symbol noch einmal: Stimmen die Namen, die Klammern und die Rechenzeichen?' }));
        if (!ohne) { ex.appendChild(el('pre', { class: 'a-trace-text', text: r.fatal })); if (r.hint) ex.appendChild(el('p', { class: 'a-hinttext', text: 'Hinweis: ' + r.hint })); }
        banner(false, ohne ? 'Dein Plan läuft so noch nicht: ' : 'Der aus deinem Plan erzeugte Code läuft noch nicht: ', ex); return false;
      }
      var ok = 0, list = el('ul', { class: 'a-tests' });
      r.results.forEach(function (t) {
        if (t.ok) ok++;
        var li = el('li', { class: t.ok ? 'is-ok' : 'is-bad' }, [
          el('span', { class: 'a-tests__mark', 'aria-hidden': 'true' }, [icon(t.ok ? 'check' : 'x')]),
          el('span', { class: 'k-sr', text: t.ok ? 'Bestanden: ' : 'Nicht bestanden: ' }), el('span', { class: 'a-tests__title', text: t.t })]);
        if (!t.ok && t.m) li.appendChild(el('div', { class: 'a-tests__msg', text: t.m }));
        list.appendChild(li);
      });
      var total = r.results.length, all = total > 0 && ok === total;
      results.appendChild(el('div', { class: 'a-banner ' + (all ? 'is-ok' : 'is-bad'), text: total === 0 ? 'Keine Tests gefunden.' : (all ? (total === 1 ? 'Test bestanden.' : 'Alle ' + total + ' Tests bestanden.') + ' Aufgabe gelöst.' : ok + ' von ' + total + ' Tests bestanden. Lies die Meldungen bei den nicht bestandenen Einträgen.') }));
      results.appendChild(list);
      return all;
    }
    function check() {
      if (running) return;
      var tr = ctl.getTree();
      if (!tr.length) { banner(false, 'Der Plan ist noch leer. Füge aus der Leiste über dem Plan Symbole zwischen Start und Ende ein.'); return; }
      if (ctl.hasGaps()) { banner(false, 'Ein Symbol hat noch keinen Text (gestrichelt im Plan). Fülle es aus, dann prüft der Test deinen Ablauf.'); return; }
      var a = A();
      if (!a || !a.runPython) { banner(false, 'Die Prüfung braucht aufgaben.js und kurs.js auf dieser Seite.'); return; }
      if (!tests) { banner(false, 'Für diese Aufgabe sind keine Tests hinterlegt.'); return; }
      running = true; bCheck.disabled = true; status.textContent = '';
      status.appendChild(el('span', { class: 'k-spinner', 'aria-hidden': 'true' })); status.appendChild(doc.createTextNode(root.KursPy && !root.KursPy.worker ? 'Python lädt (einmalig 10 MB) …' : 'läuft …'));
      var geprueft = ctl.codeText();
      a.runPython('test', geprueft, [], tests, 'programm', timeout).then(function (r) {
        running = false; bCheck.disabled = false; status.textContent = '';
        var all = showResults(r);
        if (!r.loadError && !r.jsError) {
          var res = r.results || [], rot = res.filter(function (t) { return !t.ok; })[0];
          protokoll('versuch', { ok: all, code: geprueft, gesamt: res.length, bestanden: res.filter(function (t) { return t.ok; }).length,
            fehler: all ? null : (r.timedOut ? 'Zeitlimit' : (r.fatal || (rot && rot.m) || 'Ergebnis')) });
        }
        status.textContent = all ? 'bestanden' : 'geprüft';
        if (all) { markSolved(); persist(true); }
      });
    }
    bCheck.addEventListener('click', check);
    bReset.addEventListener('click', function () { ctl.setJson(startJson || [], { history: true, start: true }); results.innerHTML = ''; status.textContent = 'zurückgesetzt'; });
    box._ped = ctl;
  }

  function initAll() {
    $$('[data-pap-editor-app]').forEach(initPage);
    $$('.k-pap-aufgabe').forEach(mountTask);
  }
  root.KursPAPEditor = { create: create, mountTask: mountTask, templates: TEMPLATES, kinds: KIND, speicher: Spei };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', initAll); else initAll();
})(window);
