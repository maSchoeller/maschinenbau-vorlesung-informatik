/* =============================================================
   pap-engine.js – Programmablaufplan (PAP) nach DIN 66001 / ISO 5807 als inline-SVG
   window.KursPAP  (reines JS, ohne DOM per node nutzbar: module.exports)

   Zwei Datenformen:
   (1) SPEC  – Zeichenbeschreibung. Eine Folge (Array) läuft von oben nach unten.
       Knotenarten: start | end | io | op | sub | conn | if | while | repeat
       if     hat yes (links, "ja") und no (rechts, "nein"); enden beide nicht in einem Ende, laufen sie zusammen.
       while  kopfgesteuerte Schleife: Raute oben, ja -> body nach unten zurück vor die Raute, nein -> rechts hinaus.
       repeat fußgesteuerte Schleife: erst body, dann Raute; ja -> Rückführung links vor den body, nein -> weiter.
       API: P.*, layout(spec, opts), svg(spec, opts), figure(spec, opts), exportSvg(spec, opts), describe(spec)
   (2) BAUM  – Bearbeitungsmodell (Editor, Baukasten). Knoten {id, k, v, ...}
       k: in | out | op | call | if | while | for | repeat | def   (if: yes/no, Schleifen und def: body)
       def: eigene Funktion, nur auf oberster Ebene. v = Kopf „name(parameter)“, body = Rumpf, ret = Rückgabewert (leer: kein return).
            Im Code stehen alle def vor dem Hauptprogramm; gezeichnet wird je Funktion ein eigener kleiner Plan (toPapAll, svgAll, marksAll).
       API: nIn/nOut/nOp/nCall/nIf/nWhile/nFor/nRepeat/nDef, toPap(baum) -> SPEC, toText(baum) -> Python,
            parseCode(python, {erweitert:true}) -> {nodes}, marks(baum) -> Einfügestellen für den Editor, hinweis(knoten) -> Schreibhinweis,
            toJson/fromJson, clone, kids, find, numberTree, countBlocks
   Ohne Option {erweitert:true} verhält sich parseCode wie im V05-Baukasten (nur if/elif/else).
   ============================================================= */
(function (root) {
  'use strict';

  var CH = 6.3, LH = 17, VG = 28, COLG = 22, SK = 14, ARW = 9, PAD = 14, RET = 30, EMPTY = 46;
  var uidN = 0;
  function autoId() { uidN += 1; return 'p' + uidN; }
  function mk(t, text, extra) { var n = { id: autoId(), t: t, text: text }; if (extra) Object.keys(extra).forEach(function (k) { n[k] = extra[k]; }); return n; }
  var P = {
    start: function (id, text, extra) { var n = mk('start', text || 'Start', extra); n.id = id || 'start'; return n; },
    end: function (id, text, extra) { var n = mk('end', text || 'Ende', extra); if (id) n.id = id; return n; },
    io: function (text, id, extra) { var n = mk('io', text, extra); if (id) n.id = id; return n; },
    op: function (text, id, extra) { var n = mk('op', text, extra); if (id) n.id = id; return n; },
    sub: function (text, id, extra) { var n = mk('sub', text, extra); if (id) n.id = id; return n; },
    conn: function (text, id) { var n = mk('conn', String(text)); if (id) n.id = id; return n; },
    iff: function (text, yes, no, id, extra) { var n = mk('if', text, extra); n.yes = yes || []; n.no = no || []; if (id) n.id = id; return n; },
    whil: function (text, body, id, extra) { var n = mk('while', text, extra); n.body = body || []; if (id) n.id = id; return n; },
    repeat: function (text, body, id, extra) { var n = mk('repeat', text, extra); n.body = body || []; if (id) n.id = id; return n; }
  };

  function textW(s) { return s.length * CH; }
  function wrap(text, max) {
    var out = [];
    String(text).split('\n').forEach(function (para) {
      var words = para.split(/\s+/).filter(Boolean), line = '';
      if (!words.length) { out.push(''); return; }
      words.forEach(function (w) {
        if (!line) line = w;
        else if ((line + ' ' + w).length <= max) line += ' ' + w;
        else { out.push(line); line = w; }
      });
      out.push(line);
    });
    return out;
  }
  function maxLine(lines) { var m = 0; lines.forEach(function (l) { m = Math.max(m, textW(l)); }); return m; }
  function isDia(n) { return n.t === 'if' || n.t === 'while' || n.t === 'repeat'; }

  function sizeOf(n) {
    var t = n.t, L, tx;
    if (t === 'start' || t === 'end') { tx = n.text || (t === 'start' ? 'Start' : 'Ende'); n.lines = [tx]; return { w: Math.max(96, textW(tx) + 44), h: 34 }; }
    if (t === 'conn') { n.lines = [String(n.text)]; return { w: 32, h: 32 }; }
    if (t === 'op' || t === 'io' || t === 'sub') {
      n.lines = wrap(n.text, n.wrapAt || 22); L = maxLine(n.lines);
      var w = L + 28 + (t === 'io' && n.shape !== 'op' ? 2 * SK : 0) + (t === 'sub' ? 16 : 0);
      return { w: Math.max(t === 'io' ? 120 : 98, Math.ceil(w)), h: Math.max(38, n.lines.length * LH + 18) };
    }
    n.lines = wrap(n.text, n.wrapAt || 20); L = maxLine(n.lines);
    var H = n.lines.length * LH;
    return { w: Math.max(136, Math.ceil(L / 0.54 + 10)), h: Math.max(78, Math.ceil(H / 0.44 + 10)) };
  }

  function measureSeq(seq, ed) {
    var l = 0, r = 0;
    (seq || []).forEach(function (n) { var m = measureNode(n, ed); l = Math.max(l, m.l); r = Math.max(r, m.r); });
    return { l: l, r: r };
  }
  function measureNode(n, ed) {
    n._s = sizeOf(n);
    var hw = n._s.w / 2;
    if (n.t === 'if') {
      var y = measureSeq(n.yes, ed), no = measureSeq(n.no, ed), aussen = hw + (ed ? 18 : 0);
      if (ed) [y, no].forEach(function (z) { z.l = Math.max(z.l, 30); z.r = Math.max(z.r, 30); });   /* Platz für die Einfügestelle im leeren Zweig */
      var a = Math.max(aussen, y.r + COLG / 2), b = Math.max(aussen, no.l + COLG / 2);
      return (n._m = { l: Math.max(a + y.l, hw), r: Math.max(b + no.r, hw), a: a, b: b });
    }
    if (n.t === 'while' || n.t === 'repeat') {
      var bm = measureSeq(n.body, ed), L = Math.max(bm.l, hw) + RET;
      /* while: rechts läuft die Linie "nein" hinaus, repeat: rechts nichts */
      var R = n.t === 'while' ? Math.max(hw + 46, bm.r + COLG) : Math.max(bm.r, hw);
      return (n._m = { l: L, r: R, innen: Math.max(bm.r, hw) });
    }
    return (n._m = { l: hw, r: hw });
  }
  function lastPt(e) { return e.pts[e.pts.length - 1]; }
  function simplify(pts) {
    var out = [];
    pts.forEach(function (p) {
      var q = out[out.length - 1];
      if (q && Math.abs(q[0] - p[0]) < 0.01 && Math.abs(q[1] - p[1]) < 0.01) return;
      out.push([p[0], p[1]]);
    });
    for (var i = out.length - 2; i > 0; i--) {
      var a = out[i - 1], b = out[i], c = out[i + 1];
      if ((Math.abs(a[0] - b[0]) < 0.01 && Math.abs(b[0] - c[0]) < 0.01) || (Math.abs(a[1] - b[1]) < 0.01 && Math.abs(b[1] - c[1]) < 0.01)) out.splice(i, 1);
    }
    return out;
  }
  function maxExitY(exits) { var m = -1e9; exits.forEach(function (e) { m = Math.max(m, lastPt(e)[1]); }); return m; }

  /* Knoten n unter die offenen Ausgänge exits setzen und die Linien dorthin ziehen. Gibt die Oberkante zurück. */
  function attach(n, x, exits, y0, ctx) {
    var top;
    if (!exits.length) top = y0;
    else {
      var maxY = maxExitY(exits);
      var need = exits.length > 1 || exits.some(function (e) { return Math.abs(lastPt(e)[0] - x) > 0.5; });
      var mergeY = maxY + VG * 0.55;
      top = need ? maxY + VG + 12 : maxY + VG;
      /* erster Knoten eines Zweigs darf die Raute nicht berühren */
      exits.forEach(function (e) {
        if (!e.dia) return;
        /* beginnt der Zweig mit einer Schleife, darf auch deren Rückführung (links) die Raute nicht schneiden */
        var d = e.dia, links = Math.max(n._s.w / 2, ctx.kante), rel = e.side < 0 ? (x + n._s.w / 2) - d.cx : d.cx - (x - links);
        if (rel + 10 > -d.hw) top = Math.max(top, d.yc + d.hh * (1 + (rel + 10) / d.hw) + (ctx.kante && e.side > 0 && !ctx.edit ? 12 : 0));
      });
      top += ctx.vor;
      exits.forEach(function (e) {
        var pts = e.pts.slice(), p = lastPt(e);
        if (need) { pts.push([p[0], mergeY]); pts.push([x, mergeY]); }
        pts.push([x, top]);
        var ed = { from: e.id, to: n.id, label: e.label || '', show: e.show, side: e.side, pts: simplify(pts), noArrow: !!n.noArrow };
        if (e.lab) ed.lab = e.lab;
        ctx.edges.push(ed);
      });
    }
    ctx.vor = 0; ctx.kante = 0;
    n._x = x; n._y = top; ctx.nodes.push(n);
    if (!ctx.ft) ctx.ft = { y: top, id: n.id };
    return top;
  }

  function placeSeq(seq, x, exits, y0, ctx) {
    (seq || []).forEach(function (n) { exits = placeOne(n, x, exits, y0, ctx); });
    return exits;
  }
  /* Bearbeitungsansicht (layout(spec, {edit:true})): Jede Einfügestelle bekommt ihren eigenen Platz auf der Linie.
     vorH: zusätzliche Höhe über dem ersten gezeichneten Symbol von n. So liegen „vor der Schleife“ (über dem Einlauf der
     Rückführung) und „erste Stelle im Rumpf“ (darunter) getrennt. */
  var STUFE = VG / 2, LEER = 64;
  function vorH(n) {
    if (n.t === 'while') return 18;
    if (n.t === 'repeat') return n.body.length ? 32 + vorH(n.body[0]) : 62;
    return 0;
  }
  /* Lose Enden auf (x, y) zusammenführen: danach gibt es genau einen Ausgang in der Mitte */
  function sammle(exits, x, y, ctx) {
    exits.forEach(function (e) {
      var pts = e.pts.slice(), p = lastPt(e);
      pts.push([p[0], y]); pts.push([x, y]);
      var ed = { from: e.id, to: '', label: e.label || '', show: e.show, side: e.side, pts: simplify(pts), noArrow: true };
      if (e.lab) ed.lab = e.lab;
      ctx.edges.push(ed);
    });
    return exits.length ? [{ id: exits[0].id, label: '', pts: [[x, y]] }] : [];
  }
  function placeOne(n, x, exits, y0, ctx) {
    var s, top, hw, hh, yc, m;
    if (n.t === 'repeat') {
      /* fußgesteuert: erst der Rumpf, dann die Raute; "ja" führt links zurück vor den Rumpf */
      var saved = ctx.ft; ctx.ft = null;
      ctx.kante = Math.max(ctx.kante, n._m.l);
      if (ctx.edit) ctx.vor += n.body.length ? 32 : 62;
      if (n.body.length) exits = placeSeq(n.body, x, exits, y0, ctx);
      top = attach(n, x, exits, y0, ctx);
      var ft = ctx.ft; ctx.ft = saved || ft;
      s = n._s; m = n._m; hw = s.w / 2; hh = s.h / 2; yc = top + hh;
      var ey = ctx.edit ? ft.y - (n.body.length ? vorH(n.body[0]) + 28 : 58) : ft.y - 12;
      n._vorY = ft.y - vorH(n) - STUFE;
      n._yc = yc; n._ey = ey; n._retX = x - m.l;
      ctx.edges.push({ from: n.id, to: ft.id, label: 'ja', show: n.yesLabel !== '', side: -1, pts: simplify([[x - hw, yc], [x - m.l, yc], [x - m.l, ey], [x, ey]]) });
      n._exitY = yc + hh;
      n._leerY = top - 30;
      n._kasten = { x0: x - m.l - 8, x1: x + m.innen + 10, y0: ey - 7, y1: yc + hh + 5 };
      return [{ id: n.id, label: 'nein', show: n.noLabel !== '', side: 1, lab: [x + 12, yc + hh + 13, 'start'], pts: [[x, yc + hh]] }];
    }
    if (n.t === 'while') { ctx.kante = Math.max(ctx.kante, n._m.l); if (ctx.edit) ctx.vor += 18; }
    top = attach(n, x, exits, y0, ctx);
    s = n._s; hw = s.w / 2; hh = s.h / 2; yc = top + hh; m = n._m;
    n._vorY = top - vorH(n) - STUFE;
    if (n.t === 'if') {
      var dia = { cx: x, yc: yc, hw: hw, hh: hh };
      var yes0 = [{ id: n.id, label: 'ja', show: n.yesLabel !== '', side: -1, dia: dia, pts: [[x - hw, yc], [x - m.a, yc]] }];
      var no0 = [{ id: n.id, label: 'nein', show: n.noLabel !== '', side: 1, dia: dia, pts: [[x + hw, yc], [x + m.b, yc]] }];
      n._yc = yc; n._yesX = x - m.a; n._noX = x + m.b;
      var ye = placeSeq(n.yes, x - m.a, yes0, yc, ctx), ne = placeSeq(n.no, x + m.b, no0, yc, ctx);
      exits = ye.concat(ne);
      if (ctx.edit && exits.length) {
        n._leerY = yc + 34;
        n._exitY = Math.max(maxExitY(exits) + VG, yc + hh + 22);
        return sammle(exits, x, n._exitY, ctx);
      }
      /* beide Zweige leer: erst unterhalb der Raute zusammenführen, nicht mitten durch sie */
      if (!n.yes.length && !n.no.length) exits.forEach(function (e) { e.pts.push([lastPt(e)[0], yc + hh]); });
      n._exitY = maxExitY(exits);
      return exits;
    }
    if (n.t === 'while') {
      /* kopfgesteuert: ja nach unten durch den Rumpf, Rückführung links in die Linie über der Raute, nein rechts hinaus */
      var ey2 = top - 12;
      var ja = { id: n.id, label: 'ja', show: n.yesLabel !== '', side: 1, lab: [x + 12, yc + hh + 13, 'start'], pts: [[x, yc + hh]] };
      var bex;
      n._yc = yc; n._ey = ey2; n._retX = x - m.l;
      if (n.body.length) bex = placeSeq(n.body, x, [ja], yc, ctx);
      else { ja.pts.push([x, yc + hh + (ctx.edit ? LEER : EMPTY)]); bex = [ja]; n._leerY = yc + hh + 40; }
      var retY = maxExitY(bex) + (ctx.edit ? (n.body.length ? VG : 8) : VG * 0.55);
      bex.forEach(function (e) {
        var pts = e.pts.slice(), p = lastPt(e);
        pts.push([p[0], retY]); pts.push([x - m.l, retY]); pts.push([x - m.l, ey2]); pts.push([x, ey2]);
        var ed = { from: e.id, to: n.id, label: e.label || '', show: e.show, side: e.side, pts: simplify(pts) };
        if (e.lab) ed.lab = e.lab;
        ctx.edges.push(ed);
      });
      n._exitY = retY;
      n._kasten = { x0: x - m.l - 8, x1: x + m.innen + 10, y0: ey2 - 7, y1: retY + 7 };
      var rx = x + m.r, nein = [{ id: n.id, label: 'nein', show: n.noLabel !== '', side: 1, pts: [[x + hw, yc], [rx, yc], [rx, retY]] }];
      if (!ctx.edit) return nein;
      n._exitY = retY + 16;
      return sammle(nein, x, n._exitY, ctx);
    }
    n._exitY = top + s.h;
    if (n.t === 'end' || n.open) return [];
    return [{ id: n.id, label: '', pts: [[x, top + s.h]] }];
  }

  /* o.edit: Bearbeitungsansicht mit Platz für die Einfügestellen (nur im Editor); ohne o wie in den Lektionen und im Export */
  function layout(spec, o) {
    var seq = Array.isArray(spec) ? spec : spec.nodes, edit = !!(o && o.edit);
    measureSeq(seq, edit);
    var ctx = { nodes: [], edges: [], ft: null, edit: edit, vor: 0, kante: 0 };
    if (edit && seq.length === 2) {
      var anfang = placeOne(seq[0], 0, [], 0, ctx);
      ctx.vor = 36; placeOne(seq[1], 0, anfang, 0, ctx);   /* leerer Plan: Platz für die erste Stelle */
    } else placeSeq(seq, 0, [], 0, ctx);
    var x0 = 1e9, x1 = -1e9, y1 = -1e9;
    ctx.nodes.forEach(function (n) { x0 = Math.min(x0, n._x - n._s.w / 2); x1 = Math.max(x1, n._x + n._s.w / 2); y1 = Math.max(y1, n._y + n._s.h); });
    ctx.edges.forEach(function (e) { e.pts.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }); });
    ctx.edges.forEach(function (e) { if (e.show && e.label && !e.lab) { var p = e.pts[0]; if (e.side < 0) x0 = Math.min(x0, p[0] - 36); else x1 = Math.max(x1, p[0] + 40); } else if (e.show && e.label && e.lab) x1 = Math.max(x1, e.lab[0] + 36); });
    return { nodes: ctx.nodes, edges: ctx.edges, x0: x0 - PAD, y0: -PAD, w: x1 - x0 + 2 * PAD, h: y1 + 2 * PAD };
  }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function f1(v) { return (Math.round(v * 10) / 10).toString(); }

  function shapeSvg(n) {
    var s = n._s, x = n._x, y = n._y, w = s.w, h = s.h, cx = x, cy = y + h / 2, d, cls = 'pap-shape';
    if (n.t === 'start' || n.t === 'end') return '<rect class="' + cls + '" x="' + f1(x - w / 2) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + h + '" rx="' + h / 2 + '"/>';
    if (n.t === 'conn') return '<circle class="' + cls + '" cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + w / 2 + '"/>';
    if (n.t === 'op' || (n.t === 'io' && n.shape === 'op')) return '<rect class="' + cls + '" x="' + f1(x - w / 2) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + h + '"/>';
    if (n.t === 'sub') return '<rect class="' + cls + '" x="' + f1(x - w / 2) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + h + '"/><path class="pap-line pap-line--in" d="M' + f1(x - w / 2 + 9) + ' ' + f1(y) + 'V' + f1(y + h) + 'M' + f1(x + w / 2 - 9) + ' ' + f1(y) + 'V' + f1(y + h) + '"/>';
    if (n.t === 'io') { d = 'M' + f1(x - w / 2 + SK) + ' ' + f1(y) + 'H' + f1(x + w / 2) + 'L' + f1(x + w / 2 - SK) + ' ' + f1(y + h) + 'H' + f1(x - w / 2) + 'Z'; return '<path class="' + cls + '" d="' + d + '"/>'; }
    d = 'M' + f1(x) + ' ' + f1(y) + 'L' + f1(x + w / 2) + ' ' + f1(cy) + 'L' + f1(x) + ' ' + f1(y + h) + 'L' + f1(x - w / 2) + ' ' + f1(cy) + 'Z';
    return '<path class="' + cls + '" d="' + d + '"/>';
  }
  function nodeSvg(n, o) {
    var s = n._s, cy = n._y + s.h / 2, lines = n.lines, k, out = '';
    var cls = 'pap-n pap-n--' + n.t + (n.cls ? ' ' + n.cls : '');
    out += '<g class="' + cls + '" data-id="' + esc(n.id) + '" data-bid="' + esc(n.id) + '">' + shapeSvg(n);
    for (k = 0; k < lines.length; k++) {
      out += '<text class="pap-t" x="' + f1(n._x) + '" y="' + f1(cy - (lines.length - 1) * LH / 2 + k * LH + 4.6) + '" text-anchor="middle">' + esc(lines[k]) + '</text>';
    }
    if (n.num && o.badges !== false) {
      var bx = n._x - s.w / 2 + (isDia(n) ? s.w * 0.12 : 4), by = n._y + (isDia(n) ? s.h * 0.2 : 2);
      out += '<g class="pap-badge"><circle cx="' + f1(bx) + '" cy="' + f1(by) + '" r="9"/><text x="' + f1(bx) + '" y="' + f1(by + 3.8) + '" text-anchor="middle">' + n.num + '</text></g>';
    }
    return out + '</g>';
  }
  function edgeSvg(e) {
    var pts = e.pts, d = 'M' + pts.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L'), out;
    out = '<g class="pap-e" data-from="' + esc(e.from) + '" data-to="' + esc(e.to) + '" data-lab="' + esc(e.label) + '"><path class="pap-hit" d="' + d + '"/><path class="pap-line" d="' + d + '"/>';
    if (!e.noArrow && pts.length > 1) {
      var a = pts[pts.length - 2], b = pts[pts.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
      dx /= len; dy /= len;
      var bx = b[0] - dx * ARW, by = b[1] - dy * ARW, px = -dy * 4.6, py = dx * 4.6;
      out += '<path class="pap-ah" d="M' + f1(b[0]) + ' ' + f1(b[1]) + 'L' + f1(bx + px) + ' ' + f1(by + py) + 'L' + f1(bx - px) + ' ' + f1(by - py) + 'Z"/>';
    }
    if (e.show && e.label) {
      var p = pts[0];
      if (e.lab) out += '<text class="pap-lab" x="' + f1(e.lab[0]) + '" y="' + f1(e.lab[1]) + '" text-anchor="' + (e.lab[2] || 'start') + '">' + esc(e.label) + '</text>';
      else out += '<text class="pap-lab" x="' + f1(p[0] + e.side * 6) + '" y="' + f1(p[1] - 6) + '" text-anchor="' + (e.side < 0 ? 'end' : 'start') + '">' + esc(e.label) + '</text>';
    }
    return out + '</g>';
  }

  /* Ablauf in Worten (aria-label) */
  function describeSeq(seq) {
    var parts = [];
    (seq || []).forEach(function (n) {
      if (n.t === 'if') {
        var y = describeSeq(n.yes), no = describeSeq(n.no);
        parts.push('Verzweigung „' + n.text + '“: bei ja ' + (y || 'weiter') + '; bei nein ' + (no || 'weiter'));
      } else if (n.t === 'while') {
        parts.push('Schleife, solange „' + n.text + '“ mit ja beantwortet wird: ' + (describeSeq(n.body) || 'nichts') + ', dann zurück vor die Raute; bei nein weiter');
      } else if (n.t === 'repeat') {
        parts.push('Schleife: ' + (describeSeq(n.body) || 'nichts') + ', dann Verzweigung „' + n.text + '“: bei ja zurück an den Anfang der Schleife, bei nein weiter');
      } else if (n.t === 'start' || n.t === 'end') parts.push(n.text || (n.t === 'start' ? 'Start' : 'Ende'));
      else if (n.t === 'io') parts.push(n.shape === 'op' ? 'Rechteck „' + n.text + '“' : n.text);
      else if (n.t === 'op') parts.push(n.text);
      else if (n.t === 'conn') parts.push('Übergangsstelle ' + n.text);
      else if (n.t === 'sub') parts.push('Unterprogramm ' + n.text);
    });
    return parts.join(', dann ');
  }
  function describe(spec) { return 'Programmablaufplan: ' + describeSeq(Array.isArray(spec) ? spec : spec.nodes) + '.'; }

  /* spec -> SVG-Text. opts: label, cls, minw (Anteil der Breite, ab dem gescrollt wird), badges */
  function svg(spec, o) {
    o = o || {};
    var lay = layout(spec, o), out = '';
    var W = Math.round(lay.w), H = Math.round(lay.h);
    var label = o.label || describe(spec);
    lay.edges.forEach(function (e) { out += edgeSvg(e); });
    lay.nodes.forEach(function (n) { out += nodeSvg(n, o); });
    var minw = Math.round(W * (o.minw || 0.78));
    return '<svg class="pap' + (o.cls ? ' ' + o.cls : '') + '" xmlns="http://www.w3.org/2000/svg" viewBox="' + f1(lay.x0) + ' ' + f1(lay.y0) + ' ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '" style="--pap-min:' + minw + 'px;--pap-max:' + W + 'px">' + out + '</svg>';
  }
  function figure(spec, o) { return '<div class="pap-wrap">' + svg(spec, o) + '</div>'; }

  /* Eigenständiges SVG (Export/PNG): Stile eingebettet, feste Größe, weißer Hintergrund, keine Nummernmarken */
  var EXPORT_CSS = '.pap-shape{fill:#fff;stroke:#1a1a1a;stroke-width:1.8;stroke-linejoin:round}.pap-line{fill:none;stroke:#1a1a1a;stroke-width:1.8;stroke-linejoin:round}' +
    '.pap-line--in{stroke-width:1.5}.pap-ah{fill:#1a1a1a;stroke:none}.pap-hit{display:none}.pap-badge{display:none}' +
    'text{font-family:Arial,Helvetica,sans-serif;font-size:13.5px;fill:#1a1a1a}.pap-lab{font-size:12.5px;font-weight:700}';
  function exportSvg(spec, o) {
    o = o || {};
    var lay = layout(spec), out = '', sc = o.scale || 1;
    var W = Math.round(lay.w), H = Math.round(lay.h);
    lay.edges.forEach(function (e) { out += edgeSvg(e); });
    lay.nodes.forEach(function (n) { var c = n.num; n.num = 0; out += nodeSvg(n, { badges: false }); n.num = c; });
    return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="' + Math.round(W * sc) + '" height="' + Math.round(H * sc) + '" viewBox="' + f1(lay.x0) + ' ' + f1(lay.y0) + ' ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || describe(spec)) + '"><title>' + esc(o.title || 'Programmablaufplan') + '</title><style>' + EXPORT_CSS + '</style>' +
      '<rect x="' + f1(lay.x0) + '" y="' + f1(lay.y0) + '" width="' + W + '" height="' + H + '" fill="#fff"/>' + out + '</svg>';
  }

  /* ══════════════════════════════════════════════════════════
     BAUM (Bearbeitungsmodell)
     ══════════════════════════════════════════════════════════ */
  var uid = 0;
  function nid() { uid += 1; return 'b' + uid; }
  function nIn(v, typ, prompt) { var n = { id: nid(), k: 'in', v: v }; if (typ) n.typ = typ; if (prompt !== undefined) n.prompt = prompt; return n; }
  function nOut(v) { return { id: nid(), k: 'out', v: v }; }
  function nOp(v) { return { id: nid(), k: 'op', v: v }; }
  function nCall(v) { return { id: nid(), k: 'call', v: v }; }
  function nIf(v, yes, no) { return { id: nid(), k: 'if', v: v, yes: yes || [], no: no || [] }; }
  function nWhile(v, body) { return { id: nid(), k: 'while', v: v, body: body || [] }; }
  function nFor(v, body) { return { id: nid(), k: 'for', v: v, body: body || [] }; }
  function nRepeat(v, body) { return { id: nid(), k: 'repeat', v: v, body: body || [] }; }
  function nDef(v, body, ret) { return { id: nid(), k: 'def', v: v, body: body || [], ret: ret === undefined ? '' : String(ret) }; }
  function isDef(n) { return n.k === 'def'; }
  function isLoop(n) { return n.k === 'while' || n.k === 'for' || n.k === 'repeat'; }
  /* Unterfolgen eines Knotens als [{slot, arr}] */
  function kids(n) {
    if (n.k === 'if') return [{ slot: 'yes', arr: n.yes }, { slot: 'no', arr: n.no }];
    if (isLoop(n) || n.k === 'def') return [{ slot: 'body', arr: n.body }];
    return [];
  }

  /* Namen wie in Python: auch mit Umlauten. Als Baustein für reguläre Ausdrücke mit der Kennung u */
  var NAME = '[\\p{L}_][\\p{L}\\p{N}_]*';
  var ZEICHENKETTE = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/;
  /* ≤ ≥ ≠ − · × -> Python-Schreibweise (außerhalb von Zeichenketten); „Text“ und ‚Text‘ -> "Text" */
  function toPy(s) {
    var map = { '≤': '<=', '≥': '>=', '≠': '!=', '−': '-', '·': '*', '×': '*' };
    return String(s).replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|#.*$)|[„“”]([^„“”"\\]*)[“”]|[‚‘]([^‚‘’"\\]*)[‘’]|([≤≥≠−·×])/g, function (m, str, typo, halb, ch) { return str ? str : ch ? map[ch] : '"' + (typo !== undefined ? typo : halb) + '"'; });
  }
  /* Anweisung, Ausgabe, Aufruf und Rückgabe: wie toPy, dazu und/oder/nicht wie im Plan. Zeichenketten, Kommentare und Namen hinter einem Punkt bleiben. */
  var WORT = { und: 'and', oder: 'or', nicht: 'not' };
  function satzPy(s) {
    return toPy(s).replace(new RegExp('(' + ZEICHENKETTE.source + '|#.*$|\\.\\s*' + NAME + ')|' + NAME, 'gu'), function (m, fest, ab, ganz) {
      if (fest || !Object.prototype.hasOwnProperty.call(WORT, m)) return m;
      /* nur als Verknüpfung: hinter dem Wort steht ein Wert, vor und/oder auch. Sonst ist es ein Name, z. B. dict(nicht=1) */
      var vor = ganz.slice(0, ab), nach = ganz.slice(ab + m.length);
      return /^\s*[^\s=)\]},.:;+*\/%<>!#]/.test(nach) && (m === 'nicht' || /[^\s=(\[{,:;+\-*\/%<>!]\s*$/.test(vor)) ? WORT[m] : m;
    });
  }
  /* Was nur zur Raute oder nur zum Code gehört, fällt weg: „while x < 3:“, „solange x < 3?“ -> „x < 3“ */
  function kopf(v) {
    return String(v).trim().replace(/[\s?:]+$/, '').replace(/^(?:if|elif|while|for|wenn|falls|solange|für)\s+(?=\S)(?![=<>!+*\/%.,)\]]|-\s|(?:and|or|und|oder|in|is)\s)/, '');
  }
  /* Bedingung, wie sie im Plan steht -> Python: ein einzelnes = ist ein Vergleich, und/oder/nicht sind and/or/not.
     Zeichenketten und Klammern von Aufrufen (benannte Argumente) bleiben, wie sie sind. */
  function condPy(s) {
    var tiefe = 0, aufruf = [];
    return toPy(s).replace(new RegExp('(' + ZEICHENKETTE.source + ')|([\\p{L}_][\\p{L}\\p{N}_.]*)(\\s*\\()?|[(\\[{]|[)\\]}]|[=<>!:]=|=[<>]|=', 'gu'), function (m, str, w, kl) {
      if (str) return m;
      if (w) {
        var neu = Object.prototype.hasOwnProperty.call(WORT, w) ? WORT[w] : w;
        if (kl) { tiefe += 1; aufruf[tiefe] = neu === w && !/^(?:and|or|not|in|is|if|else)$/.test(w); }
        return neu + (kl || '');
      }
      if (/^[(\[{]$/.test(m)) { tiefe += 1; aufruf[tiefe] = false; return m; }
      if (/^[)\]}]$/.test(m)) { tiefe = Math.max(0, tiefe - 1); return m; }
      return m === '=' && !(tiefe && aufruf[tiefe]) ? '==' : m;
    });
  }
  /* „print(x)“ im Symbol Ausgabe: gemeint ist x */
  function outPy(v) {
    var s = satzPy(String(v).trim()), m = /^print\s*\((.*)\)$/.exec(s), t = 0, i, ohne;
    if (!m) return s;
    ohne = m[1].replace(new RegExp(ZEICHENKETTE.source, 'g'), '');
    for (i = 0; i < ohne.length; i++) { if (ohne[i] === '(') t++; else if (ohne[i] === ')' && --t < 0) return s; }
    return m[1].trim();
  }
  function pyStr(s) { return '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'; }
  function condOf(n, dflt) { return condPy(kopf(n.v)) || dflt; }   /* ein Fragezeichen am Ende der Raute gehört nicht in den Code */
  function forOf(n) { return forPy(toPy(kopf(n.v))); }
  function lineOf(n) {
    var v = String(n.v).trim();
    if (n.k === 'in') {
      if (!v) return 'pass  # Lücke: Variable eintragen';
      var typ = n.typ || 'float', call;
      if (n.prompt === undefined) call = 'input("' + v + ': ")';
      else call = 'input(' + (n.prompt === '' ? '' : pyStr(n.prompt)) + ')';
      return v + ' = ' + (typ === 'str' ? call : typ + '(' + call + ')');
    }
    if (n.k === 'out') return 'print(' + outPy(v) + ')';
    if (n.k === 'call') return satzPy(v) || 'pass  # Lücke: Aufruf eintragen';
    return satzPy(v) || 'pass  # Lücke: Anweisung eintragen';
  }
  function ifLines(n, level, out, kw) {
    out.push({ ind: level, text: kw + ' ' + condOf(n, 'True') + ':', id: n.id, role: kw });
    if (n.yes.length) toLines(n.yes, level + 1, out); else out.push({ ind: level + 1, text: 'pass', id: n.id, role: 'pass' });
    if (n.no.length === 1 && n.no[0].k === 'if') ifLines(n.no[0], level, out, 'elif');
    else if (n.no.length) { out.push({ ind: level, text: 'else:', id: n.id, role: 'else' }); toLines(n.no, level + 1, out); }
  }
  function retPy(n) { return satzPy(String(n.ret === undefined ? '' : n.ret).trim()).replace(/^return(?![\p{L}\p{N}_])\s*/u, ''); }
  function defLines(n, level, out) {
    /* Anfängereingaben abfangen: „def f(x):“ statt „f(x)“; ein Kopf ohne name(...) ist eine Lücke */
    var head = toPy(String(n.v).trim()).replace(/^def\s+/, '').replace(/\s*:$/, '').trim();
    if (!new RegExp('^' + NAME + '\\s*\\(.*\\)$', 'u').test(head)) head = '';
    if (!head) { out.push({ ind: level, text: 'pass  # Lücke: Funktionskopf eintragen', id: n.id, role: 'def' }); return; }
    out.push({ ind: level, text: 'def ' + head + ':', id: n.id, role: 'def' });
    var ret = retPy(n);
    if (n.body.length) toLines(n.body, level + 1, out); else if (!ret) out.push({ ind: level + 1, text: 'pass', id: n.id, role: 'pass' });
    if (ret) out.push({ ind: level + 1, text: 'return ' + ret, id: n.id, role: 'return' });
  }
  function negate(c) { return /\b(and|or)\b|\bif\b|\belse\b/.test(c) ? 'not (' + c + ')' : 'not ' + c; }
  function toLines(nodes, level, out) {
    out = out || [];
    nodes.forEach(function (n) {
      if (n.k === 'if') ifLines(n, level, out, 'if');
      else if (n.k === 'def') defLines(n, level, out);
      else if (n.k === 'while') {
        out.push({ ind: level, text: 'while ' + condOf(n, 'False') + ':', id: n.id, role: 'while' });
        if (n.body.length) toLines(n.body, level + 1, out); else out.push({ ind: level + 1, text: 'pass', id: n.id, role: 'pass' });
      } else if (n.k === 'for') {
        out.push({ ind: level, text: 'for ' + (forOf(n) || 'i in range(0)') + ':' + (forOf(n) ? '' : '  # Lücke: Zählschleife eintragen'), id: n.id, role: 'for' });
        if (n.body.length) toLines(n.body, level + 1, out); else out.push({ ind: level + 1, text: 'pass', id: n.id, role: 'pass' });
      } else if (n.k === 'repeat') {
        out.push({ ind: level, text: 'while True:', id: n.id, role: 'while' });
        if (n.body.length) toLines(n.body, level + 1, out);
        out.push({ ind: level + 1, text: 'if ' + negate(condOf(n, 'False')) + ':', id: n.id, role: 'if' });
        out.push({ ind: level + 2, text: 'break', id: n.id, role: 'break' });
      } else out.push({ ind: level, text: lineOf(n), id: n.id, role: n.k });
    });
    return out;
  }
  function linesText(lines) { return lines.map(function (l) { return new Array(l.ind * 4 + 1).join(' ') + l.text; }).join('\n'); }
  /* Funktionen stehen im Code immer vor dem Hauptprogramm, jede durch eine Leerzeile getrennt */
  function toText(nodes) {
    var defs = nodes.filter(isDef), rest = nodes.filter(function (n) { return !isDef(n); }), parts = [];
    defs.forEach(function (d) { parts.push(linesText(toLines([d], 0, []))); });
    if (rest.length) parts.push(linesText(toLines(rest, 0, [])));
    return parts.join('\n\n');
  }
  function numberTree(nodes, c) {
    if (!c) {
      /* oberste Ebene: erst der Hauptplan, dann die Funktionen (Reihenfolge wie in der Zeichnung) */
      c = { n: 0 };
      numberTree(nodes.filter(function (n) { return !isDef(n); }), c);
      numberTree(nodes.filter(isDef), c);
      return c.n;
    }
    nodes.forEach(function (n) {
      if (n.k === 'repeat') { numberTree(n.body, c); c.n += 1; n.num = c.n; return; }
      c.n += 1; n.num = c.n;
      kids(n).forEach(function (kd) { numberTree(kd.arr, c); });
    });
    return c.n;
  }
  function countBlocks(nodes) { var c = 0; nodes.forEach(function (n) { c += 1; kids(n).forEach(function (kd) { c += countBlocks(kd.arr); }); }); return c; }
  /* Python-Schreibweise -> PAP-Schreibweise, Zeichenketten bleiben. anweisung: dort ist = die Zuweisung, der Vergleich bleibt == */
  function nice(s, anweisung) {
    var map = { '<=': '≤', '>=': '≥', '!=': '≠', '==': anweisung ? '==' : '=', and: 'und', or: 'oder', not: 'nicht' };
    return String(s).replace(new RegExp('(' + ZEICHENKETTE.source + ')|[<>!=]=|' + NAME, 'gu'), function (m, str) { return !str && Object.prototype.hasOwnProperty.call(map, m) ? map[m] : m; });
  }
  /* Wer in die Zählschleife schreibt, was die Raute zeigt („i von 1 bis n“, auch mit „, Schritt s“), bekommt „i in range(1, n + 1)“.
     Vor und hinter „Schritt“ steht ein Trenner (max_schritte ist ein Name), und hinter „in“ zählt nur ein einfacher Anfangswert (range(von, bis + 1) ist Python).
     Auch „i in 1 bis 5“, „i = 1 bis 5“, „mit Schrittweite 2“ und „in 2er-Schritten“. */
  var ZAEHL = new RegExp('^(?:für\\s+)?(' + NAME + ')(?:\\s+von\\s+|(?:\\s+in\\s+|\\s*=\\s*)(?=-?\\s*[\\p{L}\\p{N}_]+\\s+bis\\s))(.+?)\\s+bis\\s+(.*?[\\p{L}\\p{N}_)\\]])(?:(?:\\s*,\\s*|\\s+)(?:mit\\s+)?(?:der\\s+)?Schritt(?:weite)?(?:\\s*[=:]\\s*|\\s+)(-?\\s*[\\p{L}\\p{N}_]+)|\\s*,?\\s*in\\s+(\\d+)er[\\s-]*Schritten)?$', 'iu');
  function forPy(s) {
    var m = ZAEHL.exec(s);
    if (!m) return s;
    var st = m[5] || (m[4] ? m[4].replace(/\s+/g, '') : ''), neg = st.charAt(0) === '-', bis = m[3];
    var minus = !neg && /^(.+?)\s*-\s*1$/.exec(bis);
    var ende = /^-?\d+$/.test(bis) ? String(parseInt(bis, 10) + (neg ? -1 : 1)) : minus ? minus[1] : bis + (neg ? ' - 1' : ' + 1');
    return m[1] + ' in range(' + m[2] + ', ' + ende + (st ? ', ' + st : '') + ')';
  }
  /* Raute einer Zählschleife: „i in range(1, 11)“ -> „i von 1 bis 10“. Alles, was nicht so aussieht, bleibt wie es ist (nice). */
  function forText(v) {
    var s = forPy(toPy(kopf(v))), m = new RegExp('^(' + NAME + ')\\s+in\\s+range\\((.*)\\)$', 'u').exec(s);
    if (!m) return nice(s || '…');
    var args = [], depth = 0, cur = '', i, ch;
    for (i = 0; i < m[2].length; i++) {
      ch = m[2][i];
      if (ch === '(' || ch === '[') depth++; else if (ch === ')' || ch === ']') depth--;
      if (ch === ',' && depth === 0) { args.push(cur.trim()); cur = ''; } else cur += ch;
    }
    args.push(cur.trim());
    if (args.length > 3 || args.some(function (a) { return !a; })) return nice(s);
    if (args.length === 3) {
      /* range(a, b, schritt): „i von a bis b − 1, Schritt s“. „bis“ heißt „nicht weiter als“. Bei negativem Schritt (nur Zahlen) ist der Endwert b + 1. */
      var st = args[2], neg = /^-\s*\d+$/.test(st), stop = args[1], plus = /^(.+?)\s*\+\s*1$/.exec(stop), ende;
      if (/^-/.test(st) && !neg) return nice(s);
      if (neg) {
        if (!/^-?\d+$/.test(stop)) return nice(s);
        ende = String(parseInt(stop, 10) + 1);
      } else if (/^-?\d+$/.test(stop)) ende = String(parseInt(stop, 10) - 1);
      else if (plus) ende = plus[1];
      else ende = (/[+\-*\/ ]/.test(stop.replace(/^-/, '')) ? '(' + stop + ')' : stop) + ' − 1';
      return m[1] + ' von ' + nice(args[0]) + ' bis ' + nice(ende) + ', Schritt ' + (neg ? '−' + st.replace(/^-\s*/, '') : nice(st));
    }
    var a = args.length === 2 ? args[0] : '0', b = args[args.length - 1], bis, pl = /^(.+?)\s*\+\s*1$/.exec(b);
    if (/^-?\d+$/.test(b)) bis = String(parseInt(b, 10) - 1);
    else if (pl) bis = pl[1];
    else bis = (/[+\-*\/ ]/.test(b.replace(/^-/, '')) ? '(' + b + ')' : b) + ' − 1';
    return m[1] + ' von ' + nice(a) + ' bis ' + nice(bis);
  }
  function outText(v) {
    var s = outPy(v);
    if (!s) return 'Ausgabe: …';
    var m = /^"([^"]*)"$|^'([^']*)'$/.exec(s);
    return 'Ausgabe: ' + (m ? (m[1] !== undefined ? m[1] : m[2]) : s);
  }
  function convSeq(arr) {
    var conv = convSeq;
    return arr.map(function (n) {
        var c = { num: n.num, cls: n.cls }, t = nice(String(n.v).trim() || '…', true);
        if (n.k === 'in') return P.io((String(n.v).trim() || '…') + ' einlesen', n.id, c);
        if (n.k === 'out') return P.io(outText(n.v), n.id, c);
        if (n.k === 'op') return P.op(t, n.id, c);
        if (n.k === 'call') return P.sub(String(n.v).trim() || '…', n.id, c);
        /* Die Anzeige hängt das Fragezeichen selbst an; wer es schon getippt hat, sieht keines doppelt (wie condOf im Code) */
        var f = nice(kopf(n.v) || '…') + '?';
        if (n.k === 'for') return P.whil(forText(n.v) + '?', conv(n.body), n.id, c);
        if (n.k === 'while') return P.whil(f, conv(n.body), n.id, c);
        if (n.k === 'repeat') return P.repeat(f, conv(n.body), n.id, c);
        return P.iff(f, conv(n.yes), conv(n.no), n.id, c);
    });
  }
  function toPap(tree) {
    return [P.start('start')].concat(convSeq(tree.filter(function (n) { return !isDef(n); })), [P.end('end')]);
  }
  /* Plan einer Funktion: Start mit „name(parameter)“, Rumpf, am Ende „Rückgabe wert“ (ohne return: normales Ende) */
  function toPapDef(d) {
    var ret = String(d.ret === undefined ? '' : d.ret).trim(), c = { num: d.num, cls: d.cls };
    return [P.start(d.id, String(d.v).trim() || '…', c)].concat(convSeq(d.body), [P.end('end-' + d.id, ret ? 'Rückgabe ' + nice(ret, true) : 'Ende')]);
  }
  /* Alle Pläne: Hauptplan zuerst, dann je Funktion einer. [{def: Knoten|null, spec}] */
  function toPapAll(tree) {
    var out = [{ def: null, spec: toPap(tree) }];
    tree.filter(isDef).forEach(function (d) { out.push({ def: d, spec: toPapDef(d) }); });
    return out;
  }

  /* Python-Text -> Baum. Ohne o.erweitert wie im V05-Baukasten (nur Zuweisung/Aufruf, if, elif, else). */
  function parseCode(src, o) {
    o = o || {};
    var ext = !!o.erweitert;
    var raw = String(src).replace(/\t/g, '    ').split('\n'), lines = [];
    raw.forEach(function (l, k) {
      if (!l.trim() || /^\s*#/.test(l)) return;
      var tx = l.trim();
      tx = tx.replace(new RegExp('(' + ZEICHENKETTE.source + ')|\\s*#.*$', 'g'), function (m, str) { return str || ''; });
      lines.push({ no: k + 1, ind: l.match(/^ */)[0].length, text: tx });
    });
    var pos = 0, defInd = null, defNames = {}, hauptGesehen = false;
    function fail(l, msg) { var e = new Error('Zeile ' + l.no + ': ' + msg); e.line = l.no; throw e; }
    function litStr(a) {
      a = String(a).trim();
      if (!a) return '';
      var m = /^"((?:[^"\\]|\\.)*)"$|^'((?:[^'\\]|\\.)*)'$/.exec(a);
      if (!m) return undefined;
      a = m[1] !== undefined ? m[1] : m[2];
      if (/\\/.test(a.replace(/\\["'\\]/g, ''))) return undefined;   /* \n und Ähnliches kann das Symbol Eingabe nicht darstellen */
      return a.replace(/\\(["'\\])/g, '$1');
    }
    function re(muster) { return new RegExp(muster.replace(/NAME/g, NAME), 'u'); }
    function simple(text) {
      var m;
      if (ext) {
        m = re('^(NAME)\\s*=\\s*(?:(float|int)\\(\\s*input\\((.*)\\)\\s*\\)|input\\((.*)\\))$').exec(text);
        if (m) {
          /* Nur eine schlichte Aufforderung passt ins Symbol Eingabe. Alles andere (f-Text, zwei Eingaben, .lower()) bleibt als Operation stehen, wie es ist. */
          var typ = m[2] || 'str', pr = litStr(m[2] ? m[3] : m[4]);
          return pr === undefined ? nOp(text) : nIn(m[1], typ === 'float' ? '' : typ, pr);
        }
      } else {
        m = re('^(NAME)\\s*=\\s*float\\(\\s*input\\(.*\\)\\s*\\)$').exec(text);
        if (m && text.split('input(').length === 2) return nIn(m[1]);
      }
      m = /^print\((.*)\)$/.exec(text);
      if (m) return nOut(m[1]);
      m = re('^(?:NAME\\s*=\\s*)?(NAME)\\(.*\\)$').exec(text);
      if (ext && m && defNames[m[1]]) return nCall(text);
      if (ext && /^[\p{L}_][\p{L}\p{N}_.]*\(.*\)$/u.test(text) && !/^input\(/.test(text)) return nCall(text);
      return nOp(text);
    }
    var HEAD_ERR = ext
      ? 'Dieser Editor kennt nur if, elif, else, while, for und def mit Doppelpunkt. Andere Blockköpfe (try, with …) kommen später im Kurs.'
      : 'Dieser Baukasten kennt nur if, elif und else mit Doppelpunkt. Andere Blockköpfe (while, for, def …) kommen später im Kurs.';
    function parseBlock(ind) {
      var out = [];
      while (pos < lines.length) {
        var l = lines[pos];
        if (l.ind < ind) break;
        if (ind === 0 && !(ext && /^def(?![A-Za-z0-9_])/.test(l.text))) hauptGesehen = true;
        if (l.ind > ind) fail(l, 'Diese Zeile ist weiter eingerückt als die Zeile davor. Eine Einrückung ist nur nach einem Doppelpunkt erlaubt.');
        if (/^(elif\b|else\b)/.test(l.text)) fail(l, l.text.split(/[\s:]/)[0] + ' steht ohne passendes if auf derselben Einrückungsstufe.');
        if (/^if\b/.test(l.text)) out.push(parseIf(l, ind, 'if'));
        else if (ext && /^while\b/.test(l.text)) out.push(parseWhile(l, ind));
        else if (ext && /^for\b/.test(l.text)) out.push(parseFor(l, ind));
        else if (ext && /^def\b/.test(l.text)) out.push(parseDef(l, ind));
        else if (ext && /^return\b/.test(l.text)) out.push(parseReturn(l, ind));
        else {
          if (/:$/.test(l.text)) fail(l, HEAD_ERR);
          out.push(simple(l.text)); pos += 1;
        }
      }
      return out;
    }
    function parseBody(ind, head) {
      var next = lines[pos];
      if (!next || next.ind <= ind) fail(head, 'Nach dem Doppelpunkt muss eine eingerückte Zeile folgen.');
      var rumpf = parseBlock(next.ind);
      /* pass ist nur der Platzhalter für einen leeren Rumpf, im Plan steht dafür kein Symbol */
      return ext && rumpf.length === 1 && rumpf[0].k === 'op' && rumpf[0].v === 'pass' ? [] : rumpf;
    }
    function parseIf(l, ind, kw) {
      var m = new RegExp('^' + kw + '\\s+(.*?)\\s*:$').exec(l.text);
      if (!m) { if (!/:$/.test(l.text)) fail(l, 'Nach der Bedingung fehlt der Doppelpunkt.'); fail(l, 'Hinter ' + kw + ' fehlt die Bedingung.'); }
      if (!m[1]) fail(l, 'Hinter ' + kw + ' fehlt die Bedingung.');
      pos += 1;
      var n = nIf(m[1], [], []);
      n.yes = parseBody(ind, l);
      var nx = lines[pos];
      if (nx && nx.ind === ind && /^elif\b/.test(nx.text)) n.no = [parseIf(nx, ind, 'elif')];
      else if (nx && nx.ind === ind && /^else\b/.test(nx.text)) {
        if (!/^else\s*:$/.test(nx.text)) fail(nx, 'else hat keine Bedingung, nur den Doppelpunkt: else:');
        pos += 1; n.no = parseBody(ind, nx);
      }
      return n;
    }
    function unparen(c) {
      c = c.trim();
      if (c.charAt(0) === '(' && c.charAt(c.length - 1) === ')') {
        var d = 0, k;
        for (k = 0; k < c.length; k++) { if (c.charAt(k) === '(') d++; else if (c.charAt(k) === ')') { d--; if (d === 0 && k < c.length - 1) return c; } }
        return c.slice(1, -1).trim();
      }
      return c;
    }
    /* „not a and b“ verneint nur a: Das ist keine fußgesteuerte Schleife mit der Bedingung „a and b“ */
    function eineVerneinung(v) {
      var c = v.replace(/^not\s+/, '').trim();
      return unparen(c) !== c || !/\b(and|or|if|else)\b/.test(c.replace(new RegExp(ZEICHENKETTE.source, 'g'), '""'));
    }
    function parseWhile(l, ind) {
      var m = /^while\s+(.*?)\s*:$/.exec(l.text);
      if (!m) { if (!/:$/.test(l.text)) fail(l, 'Nach der Bedingung fehlt der Doppelpunkt.'); fail(l, 'Hinter while fehlt die Bedingung.'); }
      pos += 1;
      var body = parseBody(ind, l);
      if (m[1] === 'True') {
        /* while True: ... if not bedingung: break  ->  fußgesteuerte Schleife */
        var last = body[body.length - 1];
        if (last && last.k === 'if' && !last.no.length && last.yes.length === 1 && last.yes[0].k === 'op' && last.yes[0].v === 'break' && /^not\s+\S/.test(last.v) && eineVerneinung(last.v)) {
          return nRepeat(unparen(last.v.replace(/^not\s+/, '')), body.slice(0, -1));
        }
      }
      return nWhile(m[1], body);
    }
    function parseDef(l, ind) {
      if (ind !== 0 || defInd !== null) fail(l, 'Eine Funktion mit def steht ganz links, nicht in einer Schleife, Verzweigung oder anderen Funktion.');
      if (hauptGesehen) fail(l, 'Funktionen stehen mit def vor dem Hauptprogramm.');
      var m = re('^def\\s+(NAME)\\s*\\((.*)\\)\\s*:$').exec(l.text);
      if (!m) {
        if (!/:$/.test(l.text)) fail(l, 'Nach dem Funktionskopf fehlt der Doppelpunkt.');
        fail(l, 'Der Funktionskopf sieht so aus: def name(parameter):');
      }
      var params = m[2].trim() ? m[2].split(',').map(function (p) { return p.trim(); }) : [];
      params.forEach(function (p) {
        if (/[=:*]/.test(p)) fail(l, 'Parameter stehen ohne Standardwert und ohne Typ in der Klammer, z. B. def name(x, y):');
        if (!re('^NAME$').test(p)) fail(l, 'Ein Parameter ist ein Name, z. B. def name(x, y):');
      });
      if (params.length > 2) fail(l, 'Eine Funktion hat hier höchstens zwei Parameter.');
      pos += 1;
      defInd = lines[pos] ? lines[pos].ind : null;
      var body = parseBody(ind, l);
      defInd = null;
      var ret = '', last = body[body.length - 1];
      if (last && last.k === '__return') { ret = last.v; body.pop(); }
      if (body.length === 1 && body[0].k === 'op' && body[0].v === 'pass') body = [];
      defNames[m[1]] = true;
      return nDef(m[1] + '(' + params.join(', ') + ')', body, ret);
    }
    function parseReturn(l, ind) {
      if (defInd === null) fail(l, 'return gehört in eine Funktion mit def.');
      var nx = lines[pos + 1];
      if (ind !== defInd || (nx && nx.ind >= ind)) fail(l, 'return steht nur am Ende der Funktion.');
      pos += 1;
      return { id: nid(), k: '__return', v: l.text.replace(/^return\s*/, '') };
    }
    function parseFor(l, ind) {
      var m = /^for\s+(.*?)\s*:$/.exec(l.text);
      if (!m) { if (!/:$/.test(l.text)) fail(l, 'Nach der Schleifenvorgabe fehlt der Doppelpunkt.'); fail(l, 'Hinter for fehlt die Vorgabe, z. B. for i in range(1, 6):'); }
      if (!re('^NAME(\\s*,\\s*NAME)*\\s+in\\s+\\S').test(m[1])) fail(l, 'Nach for erwartet Python „variable in …“, z. B. for i in range(1, 6):');
      pos += 1;
      return nFor(m[1], parseBody(ind, l));
    }
    if (!lines.length) return { nodes: [] };
    if (lines[0].ind !== 0) fail(lines[0], 'Das Programm beginnt ganz links, ohne Einrückung.');
    var nodes = parseBlock(0);
    if (pos < lines.length) fail(lines[pos], 'Die Einrückung passt zu keiner Zeile davor.');
    return { nodes: nodes };
  }

  /* ── Baum-Hilfen: Kopie, JSON, Suche ── */
  function clone(tree) { return JSON.parse(JSON.stringify(tree)); }
  function toJson(tree) {
    function strip(arr) {
      return arr.map(function (n) {
        var o = { k: n.k, v: n.v };
        if (n.typ) o.typ = n.typ;
        if (n.prompt !== undefined) o.prompt = n.prompt;
        if (n.k === 'def') o.ret = n.ret === undefined ? '' : n.ret;
        kids(n).forEach(function (kd) { o[kd.slot] = strip(kd.arr); });
        return o;
      });
    }
    return strip(tree);
  }
  /* JSON -> Baum mit frischen Ids; akzeptiert auch {baum:[...]} */
  function fromJson(json) {
    if (json && !Array.isArray(json) && json.baum) json = json.baum;
    function build(arr) {
      return (arr || []).map(function (j) {
        var n = { id: nid(), k: j.k, v: j.v === undefined ? '' : String(j.v) };
        if (j.typ) n.typ = j.typ;
        if (j.prompt !== undefined) n.prompt = j.prompt;
        if (j.k === 'if') { n.yes = build(j.yes); n.no = build(j.no); }
        else if (j.k === 'while' || j.k === 'for' || j.k === 'repeat') n.body = build(j.body);
        else if (j.k === 'def') { n.body = build(j.body); n.ret = j.ret === undefined ? '' : String(j.ret); }
        return n;
      });
    }
    return build(json);
  }
  /* Suche nach id: {node, arr, idx, parent, slot} */
  function find(tree, id) {
    var res = null;
    (function walk(arr, parent, slot) {
      for (var i = 0; i < arr.length && !res; i++) {
        if (arr[i].id === id) { res = { node: arr[i], arr: arr, idx: i, parent: parent, slot: slot }; return; }
        kids(arr[i]).forEach(function (kd) { if (!res) walk(kd.arr, arr[i], kd.slot); });
      }
    })(tree, null, 'root');
    return res;
  }
  /* alle Knoten in Lese-/Codereihenfolge (Vorreihenfolge, bei repeat: Rumpf zuerst) */
  function flat(tree) {
    var out = [];
    function walk(arr) {
      arr.forEach(function (n) {
        if (n.k === 'repeat') { walk(n.body); out.push(n); return; }
        out.push(n); kids(n).forEach(function (kd) { walk(kd.arr); });
      });
    }
    walk(tree.filter(function (n) { return !isDef(n); }));
    walk(tree.filter(isDef));
    return out;
  }

  /* Schreibhinweis zu einem Symbol, sonst ''. Prüft nur, was sicher nicht als Python lesbar wäre oder sicher nie läuft; leere Symbole melden sich anderswo. */
  var WOERTER = /^(?:and|or|not|in|is|if|else|for|lambda|await)$/;
  var ZAHL = '0[xXbBoO][\\da-fA-F_]+|(?:\\d[\\d_]*\\.?[\\d_]*|\\.\\d+)(?:[eE][+-]?\\d+)?[jJ]?';
  /* Rest des Codes ohne Zeichenketten und Kommentar: Jede Zeichenkette wird zu "" */
  function kahl(code) { return code.replace(new RegExp('(?:[rbfRBF]{1,2})?(?:' + ZEICHENKETTE.source + ')|#.*$|' + NAME, 'gu'), function (m) { return m[0] === '#' ? '' : /["']$/.test(m) ? ' "" ' : m; }); }
  function aussen(rest) {   /* nur, was in keiner Klammer steht */
    var t = 0; return rest.replace(/[\s\S]/g, function (c) { if (/[(\[{]/.test(c)) { t += 1; return t === 1 ? '(' : ''; } if (/[)\]}]/.test(c)) { t -= 1; return t ? '' : ')'; } return t ? '' : c; });
  }
  function klammern(rest) {
    var offen = [], paar = { ')': '(', ']': '[', '}': '{' }, i, c;
    if (/["'„“”‚‘’]/.test(rest.replace(/""/g, ''))) return 'Ein Anführungszeichen fehlt: Text beginnt und endet mit ".';
    for (i = 0; i < rest.length; i++) {
      c = rest[i];
      if ('([{'.indexOf(c) >= 0) offen.push(c);
      else if (paar[c] && offen.pop() !== paar[c]) return 'Eine schließende Klammer hat keine öffnende.';
    }
    return offen.length ? 'Eine Klammer ist noch offen.' : '';
  }
  /* zwei Wörter oder Werte ohne Rechenzeichen oder Komma dazwischen */
  function wortpaar(rest) {
    var w = rest.match(new RegExp(ZAHL + '|[\\p{L}_][\\p{L}\\p{N}_.]*|""|\\S', 'gu')) || [], istWort = function (t) { return /^(?:[\p{L}\p{N}_]|\.\d|"")/u.test(t) && !WOERTER.test(t); };
    return w.some(function (t, i) { return i > 0 && istWort(w[i - 1]) && istWort(t) && !(t === '""' && w[i - 1] === '""'); });
  }
  function hinweis(n) {
    var v = String(n.v).trim(), bed = n.k === 'if' || n.k === 'while' || n.k === 'repeat', code, rest, frei, h, m;
    if (n.k === 'def' && String(n.ret || '').trim()) {
      rest = kahl(retPy(n)); h = klammern(rest) || (wortpaar(rest) ? 'dort steht ein Wert oder ein Name, z. B. ergebnis.' : '');
      if (h) return 'Rückgabe: ' + h;
    }
    if (!v) return '';
    if (n.k === 'in') return new RegExp('^' + NAME + '$', 'u').test(v) ? '' : 'Hier steht nur der Name der Variablen, ohne Leerzeichen, z. B. spannung.';
    code = n.k === 'out' ? outPy(v) : n.k === 'for' ? forOf(n) : bed ? condOf(n, '') : satzPy(v);
    rest = kahl(code); h = klammern(rest); if (h) return h;
    frei = aussen(rest).trim();
    if (n.k === 'def') return new RegExp('^' + NAME + '\\s*\\(.*\\)$', 'u').test(code.replace(/^def\s+/, '').replace(/\s*:$/, '')) && !wortpaar(rest.replace(/^def\s+/, '')) ? '' : 'Der Kopf besteht aus Name und Klammern, z. B. umrechnen(x).';
    if (n.k === 'for') {
      if (!new RegExp('^' + NAME + '(\\s*,\\s*' + NAME + ')*\\s+in\\s+\\S', 'u').test(code) || wortpaar(rest)) return 'Schreib zum Beispiel „i von 1 bis 5“ oder „i in range(1, 6)“.';
      m = /\sin\s+range\(\s*(-?\d+)\s*,\s*(-?\d+)\s*(?:,\s*(-?\d+)\s*)?\)$/.exec(code);
      if (m && +(m[3] || 1) > 0 && +m[1] >= +m[2]) return 'So läuft die Schleife nie. Rückwärts zählt sie mit negativem Schritt: i von 5 bis 1, Schritt -1.';
      if (m && +m[3] < 0 && +m[1] <= +m[2]) return 'So läuft die Schleife nie: Mit negativem Schritt zählt sie rückwärts.';
      return '';
    }
    if (n.k === 'op' && /^(?:import|from|del|global|nonlocal|assert|raise|if|for|while|with|return|try|def|class)(?![\p{L}\p{N}_])/u.test(code)) return '';
    if (n.k === 'op') {
      if (/:=/.test(frei) || new RegExp('^' + NAME + '\\s*==', 'u').test(frei)) return 'Eine Zuweisung hat nur ein =, z. B. x = 5.';
      if (/(?:\+\+|--)$/.test(frei)) return 'Um 1 erhöhen heißt in Python i = i + 1.';
      m = /^((?:[^=<>!+\-*\/%&|^@:]|[<>!+\-*\/%&|^@:](?!=)|[=<>!+\-*\/%&|^@:]=)*?)=(?!=)(.*)$/.exec(frei);
      if (m && !m[2].trim()) return 'Rechts vom = fehlt der Wert.';
      if (m && (!m[1].trim() || (/[+\-*\/%<>]|^\d/.test(m[1]) && !/^\*|,\s*\*/.test(m[1])))) return 'Links vom = steht nur der Name der Variablen, z. B. y = x + 1.';
      if (m && /^\s*-?\d+,\d+\s*$/.test(m[2])) return 'Kommazahlen haben in Python einen Punkt, z. B. 3.5.';
    }
    if (bed) {
      if (/=[<>]/.test(rest)) return 'Das Gleichheitszeichen steht hinten: >= oder <=.';
      if (/<>/.test(rest)) return 'Ungleich schreibst du != oder ≠.';
      if (/&&|\|\|/.test(rest)) return 'Schreib „und“ statt && und „oder“ statt ||.';
      if (/\d,\d/.test(frei)) return 'Kommazahlen haben in Python einen Punkt, z. B. 3.5.';
      if (/^[<>=!%\/*]/.test(frei)) return 'Vor dem Vergleich fehlt der Wert, z. B. x < 10.';
    }
    if (n.k === 'out' && /:/.test(frei) && !/lambda/.test(frei)) return 'Hier steht nur, was ausgegeben wird, z. B. "Ergebnis:", x.';
    if (/(?:[+\-*\/%<>=]|(?:^|[^\p{L}\p{N}_])(?:and|or|not|in|is))$/u.test(frei)) return 'Hinter dem letzten Zeichen fehlt noch ein Wert.';
    if (!wortpaar(rest)) return '';
    return n.k === 'out' ? 'Text steht in Anführungszeichen, mehrere Teile trennt ein Komma: "Wert:", x' : n.k === 'call' ? 'Ein Aufruf besteht aus Name und Klammern, z. B. umrechnen(x).' : bed ? 'Zwischen zwei Werten fehlt ein Vergleich, z. B. x < 10.' : 'Das ist kein Python. Schreib eine Anweisung, z. B. x = x + 1.';
  }

  /* ══════════════════════════════════════════════════════════
     Einfügestellen für den Editor
     Gibt das SPEC samt Layout (Bearbeitungsansicht) und die Stellen zurück, an denen ein neues Symbol eingefügt werden kann.
     marks[k] = { x, y, leer, targets: [{ parent: id|null, slot: 'root'|'yes'|'no'|'body', idx, label }] }
     Jede Stelle liegt für sich auf der Linie, targets hat deshalb immer genau einen Eintrag. leer: einzige Stelle in einem
     leeren Rumpf, Zweig oder Plan. Reihenfolge: wie im Plan von oben nach unten, Rümpfe und Zweige an ihrem Platz.
     ══════════════════════════════════════════════════════════ */
  function marksOf(spec, seq, parent, slot, startId, mapIdx) {
    var lay = layout(spec, { edit: true }), byId = {}, out = [];
    lay.nodes.forEach(function (n) { byId[n.id] = n; });
    function add(x, y, parent, slot, idx, label) {
      if (mapIdx && parent === null) idx = mapIdx(idx);
      out.push({ x: x, y: y, leer: label === 'hinein', targets: [{ parent: parent, slot: slot, idx: idx, label: label }] });
    }
    function seqMarks(arr, parent, slot, ex, ey) {
      if (!arr.length) { add(ex, ey, parent, slot, 0, 'hinein'); return; }
      arr.forEach(function (n, i) {
        var b = byId[n.id];
        add(b._x, b._vorY, parent, slot, i, 'davor');
        if (n.k === 'if') {
          seqMarks(n.yes, n.id, 'yes', b._yesX, b._leerY);
          seqMarks(n.no, n.id, 'no', b._noX, b._leerY);
        } else if (isLoop(n)) seqMarks(n.body, n.id, 'body', b._x, b._leerY);
      });
      var last = byId[arr[arr.length - 1].id];
      add(last._x, last._exitY + STUFE, parent, slot, arr.length, 'danach');
    }
    seqMarks(seq, parent, slot, 0, byId[startId]._y + byId[startId]._s.h + 32);
    return { spec: spec, lay: lay, marks: out };
  }
  /* Einfügestellen des Hauptplans (Funktionen stehen nicht darin). Die idx der obersten Ebene zählen im ganzen Baum. */
  function marks(tree) {
    var main = tree.filter(function (n) { return !isDef(n); });
    return marksOf(toPap(tree), main, null, 'root', 'start', function (i) {
      if (i < main.length) return tree.indexOf(main[i]);
      return main.length ? tree.indexOf(main[main.length - 1]) + 1 : tree.length;
    });
  }
  /* Alle Pläne mit Einfügestellen: [{def: Knoten|null, spec, lay, marks}], Hauptplan zuerst. Im Plan einer Funktion
     sind die Stellen { parent: def.id, slot: 'body' }. */
  function marksAll(tree) {
    var out = [Object.assign({ def: null }, marks(tree))];
    tree.filter(isDef).forEach(function (d) {
      out.push(Object.assign({ def: d }, marksOf(toPapDef(d), d.body, d.id, 'body', d.id, null)));
    });
    return out;
  }

  /* Beschreibung aller Pläne (für Screenreader) */
  function describeAll(tree) {
    var plans = toPapAll(tree);
    return plans.map(function (p) { return p.def ? 'Funktion ' + (String(p.def.v).trim() || 'ohne Namen') + ': ' + describeSeq(p.spec) + '.' : describe(p.spec); }).join(' ');
  }
  /* Alle Pläne als SVG-Text untereinander (Hauptplan, dann je Funktion), jeder mit eigener Überschrift */
  function svgAll(tree, o) {
    o = o || {};
    var plans = toPapAll(tree);
    if (plans.length === 1) return svg(plans[0].spec, o);
    return plans.map(function (p) {
      var head = p.def ? '<p class="pap-plan__title">Funktion ' + esc(String(p.def.v).trim() || '…') + '</p>' : '<p class="pap-plan__title">Hauptprogramm</p>';
      return '<div class="pap-plan">' + head + svg(p.spec, p.def ? Object.assign({}, o, { label: 'Funktion ' + String(p.def.v).trim() + ': ' + describeSeq(p.spec) }) : o) + '</div>';
    }).join('');
  }
  /* Eigenständiges SVG aller Pläne untereinander (Export/PNG) */
  function exportSvgAll(tree, o) {
    o = o || {};
    var plans = toPapAll(tree);
    if (plans.length === 1) return exportSvg(plans[0].spec, o);
    var sc = o.scale || 1, GAP = 10, lays = plans.map(function (p) { return layout(p.spec); }), W = 0, H = 0, out = '', y = 0;
    lays.forEach(function (l) { W = Math.max(W, Math.round(l.w)); H += Math.round(l.h) + GAP; });
    H -= GAP;
    lays.forEach(function (lay, k) {
      var e = '', dx = (W - Math.round(lay.w)) / 2 - lay.x0, dy = y - lay.y0;
      lay.edges.forEach(function (ed) { e += edgeSvg(ed); });
      lay.nodes.forEach(function (n) { var c = n.num; n.num = 0; e += nodeSvg(n, { badges: false }); n.num = c; });
      out += '<g transform="translate(' + f1(dx) + ' ' + f1(dy) + ')">' + e + '</g>';
      y += Math.round(lay.h) + GAP;
    });
    return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="' + Math.round(W * sc) + '" height="' + Math.round(H * sc) + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || describeAll(tree)) + '"><title>' + esc(o.title || 'Programmablaufplan') + '</title><style>' + EXPORT_CSS + '</style>' +
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#fff"/>' + out + '</svg>';
  }

  /* ══════════════════════════════════════════════════════════
     Umbau des Baums für den Editor. Alle Funktionen ändern den Baum an Ort und Stelle und lassen ihn gültig.
     Stelle: { parent: id|null, slot: 'root'|'yes'|'no'|'body', idx }. Bereich: { arr, parent, slot, von, bis } mit den Symbolen
     arr[von..bis] (bis einschließlich), die alle in derselben Folge stehen.
     ══════════════════════════════════════════════════════════ */
  var U = {};
  U.reihe = function (tree, t) {
    if (!t.parent) return tree;
    var f = find(tree, t.parent), n = f && f.node;
    return !n ? null : (n[t.slot] || null);
  };
  function kette(tree, id) {   /* Weg von der obersten Ebene bis zum Symbol */
    var out = [], f = find(tree, id);
    while (f) { out.unshift({ arr: f.arr, idx: f.idx, parent: f.parent, slot: f.slot }); f = f.parent ? find(tree, f.parent.id) : null; }
    return out;
  }
  /* Kleinster Bereich, der beide Symbole enthält. Liegen sie in verschiedenen Zweigen, ist es die Verzweigung selbst. */
  U.bereich = function (tree, a, b) {
    var ka = kette(tree, a), kb = kette(tree, b === undefined || b === null ? a : b), i = 0;
    if (!ka.length || !kb.length) return null;
    while (i + 1 < ka.length && i + 1 < kb.length && ka[i].idx === kb[i].idx && ka[i + 1].arr === kb[i + 1].arr) i++;
    var x = ka[i], y = kb[i], r = { arr: x.arr, parent: x.parent ? x.parent.id : null, slot: x.slot, von: Math.min(x.idx, y.idx), bis: Math.max(x.idx, y.idx) };
    if (r.von !== r.bis && !x.parent) for (var k = r.von; k <= r.bis; k++) if (isDef(r.arr[k])) return null;   /* Funktionen stehen für sich */
    return r;
  };
  U.symbole = function (r) { return r.arr.slice(r.von, r.bis + 1); };
  /* Funktionen gehören nach vorn: So liegen die Symbole des Hauptplans immer nebeneinander */
  U.ordne = function (tree) {
    var d = tree.filter(isDef), m = tree.filter(function (n) { return !isDef(n); });
    d.concat(m).forEach(function (n, i) { tree[i] = n; });
    return tree;
  };
  U.einfuegen = function (tree, t, nodes) {
    var arr = U.reihe(tree, t); if (!arr) return false;
    var i = Math.max(0, Math.min(t.idx, arr.length));
    if (arr === tree) { var nd = tree.filter(isDef).length; i = nodes.length && isDef(nodes[0]) ? Math.min(i, nd) : Math.max(i, nd); }
    else if (nodes.some(isDef)) return false;
    Array.prototype.splice.apply(arr, [i, 0].concat(nodes));
    return true;
  };
  U.enthaelt = function (nodes, id) { return nodes.some(function (n) { return n.id === id || kids(n).some(function (kd) { return U.enthaelt(kd.arr, id); }); }); };
  /* Bereich an eine andere Stelle setzen. false: Ziel liegt im Bereich selbst, oder es ändert sich nichts. */
  U.verschieben = function (tree, r, t) {
    var ns = U.symbole(r), ziel = U.reihe(tree, t);
    if (!ziel || (t.parent && ns.some(isDef)) || (t.parent && U.enthaelt(ns, t.parent))) return false;
    if (ziel === r.arr && t.idx >= r.von && t.idx <= r.bis + 1) return false;
    var idx = t.idx - (ziel === r.arr && t.idx > r.bis ? ns.length : 0);
    r.arr.splice(r.von, ns.length);
    return U.einfuegen(tree, { parent: t.parent, slot: t.slot, idx: idx }, ns);
  };
  /* Ein Schritt nach oben (-1) oder unten (1) in Leserichtung: in Schleifen und Zweige hinein und wieder hinaus.
     Liefert die neue Stelle oder null, wenn es nicht weitergeht. */
  U.schritt = function (tree, r, d) {
    var ns = U.symbole(r), nb = r.arr[d > 0 ? r.bis + 1 : r.von - 1], kd;
    if (isDef(ns[0])) {
      if (!nb || !isDef(nb)) return null;
      return { parent: null, slot: 'root', idx: d > 0 ? r.bis + 2 : r.von - 1 };
    }
    if (nb && !isDef(nb)) {
      kd = kids(nb);
      if (!kd.length) return { parent: r.parent, slot: r.slot, idx: d > 0 ? r.bis + 2 : r.von - 1 };
      kd = d > 0 ? kd[0] : kd[kd.length - 1];
      return { parent: nb.id, slot: kd.slot, idx: d > 0 ? 0 : kd.arr.length };
    }
    var p = r.parent ? find(tree, r.parent) : null;
    if (!p || isDef(p.node)) return null;
    if (d > 0 && r.slot === 'yes') return { parent: p.node.id, slot: 'no', idx: 0 };
    if (d < 0 && r.slot === 'no') return { parent: p.node.id, slot: 'yes', idx: p.node.yes.length };
    return { parent: p.parent ? p.parent.id : null, slot: p.slot, idx: d > 0 ? p.idx + 1 : p.idx };
  };
  /* Schleife oder Verzweigung um den Bereich legen: Die Symbole wandern in den Rumpf oder in den Zweig „ja“ */
  U.umschliessen = function (r, huelle) {
    var ns = U.symbole(r), ziel = huelle.k === 'if' ? huelle.yes : huelle.body;
    if (!ziel || isDef(huelle) || ns.some(isDef)) return false;
    Array.prototype.push.apply(ziel, ns);
    r.arr.splice(r.von, ns.length, huelle);
    return true;
  };
  /* Nur die Schleife oder Verzweigung entfernen, der Inhalt bleibt an ihrer Stelle (erst „ja“, dann „nein“) */
  U.aufloesen = function (tree, id) {
    var f = find(tree, id); if (!f || !kids(f.node).length || isDef(f.node)) return null;
    var inhalt = kids(f.node).reduce(function (a, kd) { return a.concat(kd.arr); }, []);
    Array.prototype.splice.apply(f.arr, [f.idx, 1].concat(inhalt));
    return inhalt;
  };
  /* Symbolart ändern, der Text der alten Art bleibt gemerkt (n.merk), damit der Weg zurück nichts kostet */
  U.kannWerden = function (n, k) {
    if (n.k === k) return true;
    if (isDef(n) || k === 'def') return false;
    var gross = kids(n).length > 0, neuGross = k === 'if' || k === 'while' || k === 'repeat' || k === 'for';
    if (gross !== neuGross) return false;
    return !(n.k === 'if' && n.no.length);
  };
  U.umwandeln = function (n, k) {
    if (n.k === k || !U.kannWerden(n, k)) return n.k === k;
    var alt = n.k, art = function (x) { return x === 'for' ? 'for' : kids({ k: x, yes: [], no: [], body: [] }).length ? 'bed' : 'text'; };
    if (art(alt) !== art(k)) { n.merk = n.merk || {}; n.merk[art(alt)] = n.v; n.v = n.merk[art(k)] || ''; }
    if (alt === 'if') { n.body = n.yes; delete n.yes; delete n.no; }
    else if (k === 'if') { n.yes = n.body; n.no = []; delete n.body; }
    if (alt === 'in') { n.merk = n.merk || {}; n.merk.ein = { typ: n.typ, prompt: n.prompt }; delete n.typ; delete n.prompt; }
    if (k === 'in' && n.merk && n.merk.ein) { n.typ = n.merk.ein.typ; n.prompt = n.merk.ein.prompt; }
    n.k = k;
    return true;
  };
  /* Nächstes Symbol hinter der Schleife hineinnehmen / letztes Symbol des Rumpfs hinausgeben */
  U.hinein = function (tree, id) {
    var f = find(tree, id), nx = f && f.arr[f.idx + 1]; if (!f || !isLoop(f.node) || !nx) return null;
    f.arr.splice(f.idx + 1, 1); f.node.body.push(nx); return nx;
  };
  U.heraus = function (tree, id) {
    var f = find(tree, id); if (!f || !isLoop(f.node) || !f.node.body.length) return null;
    var l = f.node.body.pop(); f.arr.splice(f.idx + 1, 0, l); return l;
  };

  var api = {
    P: P, layout: layout, svg: svg, figure: figure, describe: describe, exportSvg: exportSvg,
    toLines: toLines, toText: toText, toPap: toPap, parseCode: parseCode, numberTree: numberTree, countBlocks: countBlocks,
    nIn: nIn, nOut: nOut, nOp: nOp, nCall: nCall, nIf: nIf, nWhile: nWhile, nFor: nFor, nRepeat: nRepeat, nDef: nDef, isDef: isDef,
    forText: forText, nice: nice, toPy: toPy, kids: kids, isLoop: isLoop, find: find, flat: flat, clone: clone, toJson: toJson, fromJson: fromJson, marks: marks,
    toPapAll: toPapAll, marksAll: marksAll, describeAll: describeAll, svgAll: svgAll, exportSvgAll: exportSvgAll,
    esc: esc, hinweis: hinweis, umbau: U, version: 4
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
  if (typeof document === 'undefined') return;
  root.KursPAP = api;
})(typeof window !== 'undefined' ? window : globalThis);
