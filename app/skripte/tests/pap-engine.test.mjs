/* Selbsttest PAP-Zeichner (site/assets/js/pap-engine.js): erzeugter Code */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { SITE } from '../../src/lib/pfade.mjs';

const P = createRequire(path.join(SITE, 'assets', 'js', 'x.js'))('./pap-engine.js');

test('Raute mit Fragezeichen am Ende: kein Fragezeichen im erzeugten Code', () => {
  const baum = [P.nIn('alter', 'int'), P.nIf('alter >= 16?', [P.nOut('"Einlass"')], [P.nOut('"Kein Einlass"')])];
  const code = P.toText(baum);
  assert.match(code, /^if alter >= 16:$/m);
  assert.ok(!code.includes('?'), code);
});

test('Fragezeichen mit Leerzeichen davor und doppelt, in elif und in Schleifen', () => {
  const zweite = P.nIf('x > 5 ??', [P.nOut('1')], [P.nOut('2')]);
  const code = P.toText([P.nIf('x < 0 ?', [P.nOut('0')], [zweite]), P.nWhile('x < 3?', [P.nOp('x = x + 1')])]);
  assert.match(code, /^if x < 0:$/m);
  assert.match(code, /^elif x > 5:$/m);
  assert.match(code, /^while x < 3:$/m);
  assert.ok(!code.includes('?'), code);
});

test('Ein Fragezeichen in einer Zeichenkette bleibt, und Bedingungen ohne Fragezeichen ändern sich nicht', () => {
  assert.match(P.toText([P.nIf('antwort == "ja?"', [], [])]), /^if antwort == "ja\?":$/m);
  assert.match(P.toText([P.nIf('a ≤ b and c ≠ d', [], [])]), /^if a <= b and c != d:$/m);
  assert.match(P.toText([P.nIf('', [], [])]), /^if True:$/m);
});

test('Der erzeugte Code mit Fragezeichen ist als Python lesbar (Zeile endet auf Doppelpunkt)', () => {
  const zeilen = P.toLines([P.nIf('geld >= 1.5?', [P.nOut('"Cola"')], [])], 0, []);
  assert.equal(zeilen[0].text, 'if geld >= 1.5:');
});

test('Plan-Anzeige: ein getipptes Fragezeichen in der Raute wird nicht verdoppelt', () => {
  const alle = (s, f) => { const r = []; (function lauf(a) { for (const n of a) { if (f(n)) r.push(n.text); for (const k of ['yes', 'no', 'body']) if (n[k]) lauf(n[k]); } })(s); return r; };
  const spec = P.toPap([P.nIf('alter < 18?', [P.nOut('"Kind"')], [P.nOut('"Erwachsen"')]), P.nIf('x > 1', [], []), P.nWhile('x < 3 ??', [P.nOp('x = x + 1')])]);
  const texte = alle(spec, (n) => n.type === 'if' || n.type === 'while' || n.kind === 'if' || n.kind === 'while' || /\?$/.test(n.text || ''));
  assert.ok(texte.includes('alter < 18?'), JSON.stringify(texte));
  assert.ok(texte.includes('x > 1?'), JSON.stringify(texte));
  assert.ok(texte.includes('x < 3?'), JSON.stringify(texte));
  assert.ok(!texte.some((t) => /\?\?/.test(t)), JSON.stringify(texte));
});

test('Zählschleife: die Raute zeigt „i von a bis b − 1“ statt range', () => {
  assert.equal(P.forText('i in range(1, 11)'), 'i von 1 bis 10');
  assert.equal(P.forText('i in range(1, 11)?'), 'i von 1 bis 10');
  assert.equal(P.forText('zahl in range(0, 8)'), 'zahl von 0 bis 7');
  assert.equal(P.forText('k in range(8)'), 'k von 0 bis 7');
  assert.equal(P.forText('i in range(1, n + 1)'), 'i von 1 bis n');
  assert.equal(P.forText('i in range(n)'), 'i von 0 bis n − 1');
  assert.equal(P.forText('i in range(n + 1)'), 'i von 0 bis n');
  assert.equal(P.forText('i in range(a, 2 * n)'), 'i von a bis (2 * n) − 1');
  assert.equal(P.forText('i in range(5, 0, -1)'), 'i von 5 bis 1, Schritt −1');
  assert.equal(P.forText('i in range(2, 20, 3)?'), 'i von 2 bis 19, Schritt 3');
  assert.equal(P.forText('i in range(0, 11, 2)'), 'i von 0 bis 10, Schritt 2');
  assert.equal(P.forText('i in range(10, 0, -k)'), 'i in range(10, 0, -k)');
  assert.equal(P.forText('y in range(0, hoehe + 1, abstand)'), 'y von 0 bis hoehe, Schritt abstand');
  assert.equal(P.forText('x in range(0, breite, abstand)'), 'x von 0 bis breite − 1, Schritt abstand');
  assert.equal(P.forText('i in range(a, b, -2)'), 'i in range(a, b, -2)');
  assert.equal(P.forText('x in werte'), 'x in werte');
});

test('Zählschleife im Plan: Raute mit „von … bis …?“, der erzeugte Code bleibt range', () => {
  const baum = [P.nFor('i in range(1, 11)', [P.nOp('summe = summe + i')])];
  const alle = []; (function lauf(a) { for (const n of a) { alle.push(n.text || ''); for (const k of ['yes', 'no', 'body']) if (n[k]) lauf(n[k]); } })(P.toPap(baum));
  assert.ok(alle.includes('i von 1 bis 10?'), JSON.stringify(alle));
  assert.match(P.toText(baum), /^for i in range\(1, 11\):$/m);
});

/* ── Blocktyp „Funktion“ (def) ── */
const stationBaum = () => [
  P.nDef('kmh_in_ms(v)', [P.nOp('wert = v / 3.6')], 'wert'),
  P.nIn('kmh', undefined, 'kmh: '),
  P.nCall('ms = kmh_in_ms(kmh)'),
  P.nOut('f"{ms:.1f} m/s"'),
];
const stationCode = 'def kmh_in_ms(v):\n    wert = v / 3.6\n    return wert\n\nkmh = float(input("kmh: "))\nms = kmh_in_ms(kmh)\nprint(f"{ms:.1f} m/s")';

test('Funktion: Code mit def und return, Funktionen stehen vor dem Hauptprogramm', () => {
  assert.equal(P.toText(stationBaum()), stationCode);
  /* egal, wo der Block im Baum steht */
  const spaet = stationBaum(); spaet.push(spaet.shift());
  assert.equal(P.toText(spaet), stationCode);
});

test('Funktion: ohne Rückgabe kein return, ohne Rumpf pass, ohne Parameter, leerer Kopf ist eine Lücke', () => {
  assert.equal(P.toText([P.nDef('zeige()', [P.nOut('"Hallo"')], '')]), 'def zeige():\n    print("Hallo")');
  assert.equal(P.toText([P.nDef('nichts()', [], '')]), 'def nichts():\n    pass');
  assert.equal(P.toText([P.nDef('eins()', [], '1')]), 'def eins():\n    return 1');
  assert.equal(P.toText([P.nDef('', [P.nOut('1')], 'x')]), 'pass  # Lücke: Funktionskopf eintragen');
  assert.equal(P.toText([P.nDef('f(a, b)', [], 'a − b')]), 'def f(a, b):\n    return a - b');
  const zwei = P.toText([P.nDef('a(x)', [], 'x'), P.nDef('b(y)', [], 'y'), P.nOut('1')]);
  assert.equal(zwei, 'def a(x):\n    return x\n\ndef b(y):\n    return y\n\nprint(1)');
});

test('Funktion: Rundlauf Code -> Baum -> Code und JSON mit Rückgabe', () => {
  const baum = P.parseCode(stationCode, { erweitert: true }).nodes;
  assert.deepEqual(baum.map((n) => n.k), ['def', 'in', 'call', 'out']);
  assert.equal(baum[0].v, 'kmh_in_ms(v)');
  assert.equal(baum[0].ret, 'wert');
  assert.equal(baum[2].k, 'call', 'Aufruf der eigenen Funktion ist ein Unterprogramm-Symbol');
  assert.equal(P.toText(baum), stationCode);
  const json = P.toJson(baum);
  assert.equal(json[0].ret, 'wert');
  const neu = P.fromJson(JSON.parse(JSON.stringify(json)));
  assert.equal(neu[0].ret, 'wert');
  assert.equal(neu[0].body.length, 1);
  assert.equal(P.toText(neu), stationCode);
  assert.equal(P.toText(P.fromJson({ baum: json })), stationCode);
});

test('Funktion: Parser mit pass, ohne Rückgabe, mit Verzweigung im Rumpf', () => {
  const b = P.parseCode('def zeige(nr):\n    if nr > 1:\n        print(nr)\n    else:\n        pass\n\nzeige(3)', { erweitert: true }).nodes;
  assert.equal(b[0].k, 'def'); assert.equal(b[0].ret, ''); assert.equal(b[0].body[0].k, 'if');
  assert.equal(b[1].k, 'call');
  const leer = P.parseCode('def tu():\n    pass', { erweitert: true }).nodes[0];
  assert.deepEqual(leer.body, []);
});

test('Funktion: Fehler mit Zeilennummer (return mitten im Rumpf, def im Block, drei Parameter, Standardwert, ohne erweitert)', () => {
  const fehler = (code, muster) => assert.throws(() => P.parseCode(code, { erweitert: true }), (e) => muster.test(e.message) && Number.isInteger(e.line), code);
  fehler('def f(x):\n    return x\n    print(1)', /Zeile 2: return steht nur am Ende/);
  fehler('def f(x):\n    if x > 0:\n        return 1\n    return 2', /Zeile 3: return steht nur am Ende/);
  fehler('x = 1\nif x > 0:\n    def f():\n        pass', /Zeile 3: Eine Funktion mit def steht ganz links/);
  fehler('def f():\n    def g():\n        pass', /Zeile 2: Eine Funktion mit def steht ganz links/);
  fehler('def f(a, b, c):\n    return a', /Zeile 1: Eine Funktion hat hier höchstens zwei Parameter/);
  fehler('def f(a, b=2):\n    return a', /Zeile 1: Parameter stehen ohne Standardwert/);
  fehler('def f(a)\n    return a', /Zeile 1: Nach dem Funktionskopf fehlt der Doppelpunkt/);
  fehler('x = 1\nreturn x', /Zeile 2: return gehört in eine Funktion/);
  assert.throws(() => P.parseCode('def f():\n    pass'), /Zeile 1/, 'ohne erweitert bleibt def ein Fehler wie bisher');
});

test('Funktion: Nummerierung (Hauptplan zuerst), Suche und Lese-Reihenfolge', () => {
  const baum = stationBaum();
  P.numberTree(baum);
  assert.deepEqual(baum.map((n) => n.num), [4, 1, 2, 3]);
  assert.equal(baum[0].body[0].num, 5);
  assert.deepEqual(P.flat(baum).map((n) => n.k), ['in', 'call', 'out', 'def', 'op']);
  assert.equal(P.find(baum, baum[0].body[0].id).parent.k, 'def');
  assert.equal(P.find(baum, baum[0].body[0].id).slot, 'body');
});

test('Funktion: Zeichnung je Funktion ein Plan, Start mit Name, Ende mit Rückgabe, Aufruf als Unterprogramm', () => {
  const baum = stationBaum();
  P.numberTree(baum);
  const plaene = P.toPapAll(baum);
  assert.equal(plaene.length, 2);
  assert.equal(plaene[0].def, null);
  const haupt = plaene[0].spec.map((n) => n.t + ':' + n.text);
  assert.deepEqual(haupt, ['start:Start', 'io:kmh einlesen', 'sub:ms = kmh_in_ms(kmh)', 'io:Ausgabe: f"{ms:.1f} m/s"', 'end:Ende']);
  const fkt = plaene[1].spec.map((n) => n.t + ':' + n.text);
  assert.deepEqual(fkt, ['start:kmh_in_ms(v)', 'op:wert = v / 3.6', 'end:Rückgabe wert']);
  const ohne = P.toPapAll([P.nDef('zeige()', [P.nOut('"x"')], '')])[1].spec.map((n) => n.text);
  assert.deepEqual(ohne, ['zeige()', 'Ausgabe: x', 'Ende']);
  /* ohne Funktion bleibt alles beim Alten: ein Plan, Start und Ende */
  assert.equal(P.toPapAll([P.nOut('1')]).length, 1);
  assert.equal(P.toPap([P.nOut('1')]).length, 3);
  const svg = P.svgAll(baum, {});
  assert.equal((svg.match(/<svg /g) || []).length, 2);
  assert.match(svg, /Funktion kmh_in_ms\(v\)/);
  assert.match(svg, /pap-n--sub/);
  assert.match(P.describeAll(baum), /Funktion kmh_in_ms\(v\): kmh_in_ms\(v\), dann wert = v \/ 3\.6, dann Rückgabe wert\./);
  const ex = P.exportSvgAll(baum, {});
  assert.match(ex, /^<\?xml/); assert.match(ex, /Rückgabe wert/); assert.match(ex, /translate\(/);
  const einfach = [P.nOut('1')];
  assert.equal(P.exportSvgAll(einfach, {}), P.exportSvg(P.toPap(einfach), {}), 'ohne Funktion derselbe Export wie bisher');
});

test('Funktion: Einfügestellen im Funktionsplan liegen im Rumpf (slot body), Hauptplan zählt im ganzen Baum', () => {
  const baum = stationBaum();
  P.numberTree(baum);
  const alle = P.marksAll(baum);
  assert.equal(alle.length, 2);
  const imRumpf = alle[1].marks.flatMap((m) => m.targets);
  assert.ok(imRumpf.length >= 2);
  imRumpf.forEach((t) => { assert.equal(t.slot, 'body'); assert.equal(t.parent, baum[0].id); });
  assert.deepEqual(imRumpf.map((t) => t.idx).sort(), [0, 1]);
  /* Hauptplan: die Stellen verweisen auf Plätze im Baum, an dem die def-Knoten vorn stehen (idx 1 bis 4) */
  const haupt = alle[0].marks.flatMap((m) => m.targets);
  assert.ok(haupt.every((t) => t.parent === null && t.slot === 'root'));
  assert.deepEqual(haupt.map((t) => t.idx).sort(), [1, 2, 3, 4]);
  assert.deepEqual(P.marks(baum).marks.flatMap((m) => m.targets).map((t) => t.idx).sort(), [1, 2, 3, 4]);
  /* leerer Funktionsrumpf: eine Stelle „hinein“ */
  const leer = P.marksAll([P.nDef('f()', [], '')])[1].marks;
  assert.equal(leer.length, 1); assert.equal(leer[0].targets[0].label, 'hinein');
});

test('Funktion: gezeichneter Plan mit Funktionsblock ergibt den Code, die Startdaten nur das Hauptprogramm', () => {
  const haupt = [
    { k: 'in', v: 'kmh', prompt: 'kmh: ' },
    { k: 'call', v: 'ms = kmh_in_ms(kmh)' },
    { k: 'out', v: 'f"{ms:.1f} m/s"' },
  ];
  const loesung = [{ k: 'def', v: 'kmh_in_ms(v)', ret: 'wert', body: [{ k: 'op', v: 'wert = v / 3.6' }] }, ...haupt];
  assert.equal(P.toText(P.fromJson(loesung)), stationCode);
  assert.match(P.toText(P.fromJson(haupt)), /^kmh = float\(input\("kmh: "\)\)\nms = kmh_in_ms\(kmh\)\nprint\(f"\{ms:\.1f\} m\/s"\)$/);
});

test('Funktion: Anfängereingaben im Kopf und in der Rückgabe führen nicht zu Syntaxfehlern', () => {
  assert.equal(P.toText([P.nDef('def f(x)', [], 'return x')]), 'def f(x):\n    return x');
  assert.equal(P.toText([P.nDef('f(x):', [], 'x')]), 'def f(x):\n    return x');
  assert.equal(P.toText([P.nDef('def f(x):', [P.nOp('y = x')], 'return y')]), 'def f(x):\n    y = x\n    return y');
  assert.equal(P.toText([P.nDef('f', [], 'x')]), 'pass  # Lücke: Funktionskopf eintragen');
});

test('Funktion: Code mit def hinter dem Hauptprogramm wird mit Zeilennummer abgelehnt', () => {
  assert.throws(() => P.parseCode('y = f(2)\ndef f(x):\n    return x', { erweitert: true }), (e) => e.line === 2 && /vor dem Hauptprogramm/.test(e.message));
  const ok = P.parseCode('def f(x):\n    return x\ny = f(2)', { erweitert: true });
  assert.equal(ok.nodes.length, 2, 'def zuerst ist erlaubt');
});

/* Termin 08 bis 10: vorgegebene Funktion in den Startdaten, Eingaben mit typ int, import random als erster Knoten */
test('Startdaten mit fertiger Funktion (k: def) und zwei Eingaben mit typ int ergeben den Code, den der Zuschnitt verlangt', () => {
  const start = [
    { k: 'def', v: 'ist_gerade(n)', body: [], ret: 'n % 2 == 0' },
    { k: 'in', v: 'a', typ: 'int', prompt: 'a: ' },
    { k: 'in', v: 'b', typ: 'int', prompt: 'b: ' },
  ];
  const baum = P.fromJson(start);
  assert.equal(baum[0].k, 'def');
  assert.equal(P.toText(baum), 'def ist_gerade(n):\n    return n % 2 == 0\n\na = int(input("a: "))\nb = int(input("b: "))');
  /* die Funktion steht vor dem Hauptprogramm, auch wenn sie in den Startdaten hinten steht */
  const hinten = P.fromJson([start[1], start[2], start[0]]);
  assert.equal(P.toText(hinten), P.toText(baum));
  /* Rundlauf Code -> Baum -> Code */
  const code = P.toText(baum);
  assert.equal(P.toText(P.parseCode(code, { erweitert: true }).nodes), code);
});

test('Plan mit def und Verzweigung: die Antwort steht in einer Variablen, die Funktion hat ein Ende (Rückgabe antwort)', () => {
  const baum = P.fromJson([{ k: 'def', v: 'sieger(summe)', body: [
    { k: 'op', v: 'antwort = "Ben"' },
    { k: 'if', v: 'summe % 2 == 0', yes: [{ k: 'op', v: 'antwort = "Anna"' }], no: [] },
  ], ret: 'antwort' }, { k: 'call', v: 'print(sieger(7))' }]);
  const code = P.toText(baum);
  assert.equal(code, 'def sieger(summe):\n    antwort = "Ben"\n    if summe % 2 == 0:\n        antwort = "Anna"\n    return antwort\n\nprint(sieger(7))');
  const alle = P.toPapAll(baum);
  assert.equal(alle.length, 2);
  assert.ok(P.svgAll(baum, { label: 'Test', minw: 1 }).length > 100, 'Zeichnung entsteht');
});

test('import random als erste Operation im Hauptplan: steht vor dem Hauptprogramm, nach den Funktionen, und überlebt den Rundlauf', () => {
  const baum = P.fromJson([
    { k: 'op', v: 'import random' },
    { k: 'op', v: 'geheim = random.randint(1, 100)' },
    { k: 'def', v: 'hinweis(geraten, geheim)', body: [], ret: '"Zu klein"' },
    { k: 'out', v: 'hinweis(30, geheim)' },
  ]);
  const code = P.toText(baum);
  assert.equal(code, 'def hinweis(geraten, geheim):\n    return "Zu klein"\n\nimport random\ngeheim = random.randint(1, 100)\nprint(hinweis(30, geheim))');
  assert.equal(P.toText(P.parseCode(code, { erweitert: true }).nodes), code);
  assert.ok(P.svgAll(baum, { label: 'Test', minw: 1 }).includes('import random'), 'die Operation steht im Plan');
});

test('Schleife über eine Liste: Raute heißt „p in punkte?“, Code bleibt for p in punkte (Termin 12 und 13)', () => {
  assert.equal(P.forText('p in punkte'), 'p in punkte');
  assert.equal(P.forText('w in wuerfe?'), 'w in wuerfe');
  assert.equal(P.forText('i in range(len(haeufigkeit))'), 'i von 0 bis len(haeufigkeit) − 1');
  const baum = [P.nOp('punkte = [3, 1, 2]'), P.nOp('summe = 0'), P.nFor('p in punkte', [P.nOp('summe = summe + p')]), P.nOut('summe')];
  assert.equal(P.toText(baum), 'punkte = [3, 1, 2]\nsumme = 0\nfor p in punkte:\n    summe = summe + p\nprint(summe)');
  assert.match(P.describeAll(baum), /p in punkte\?/);
  const svg = P.svgAll(baum);
  assert.ok(String(svg).includes('p in punkte?'));
});

test('Zählschleife: „i von 1 bis n“ im Feld wird zu range, die Raute zeigt denselben Text', () => {
  for (const [eingabe, kopf] of [['i von 1 bis n', 'for i in range(1, n + 1):'], ['i von 1 bis 5?', 'for i in range(1, 6):'], ['i von 1 bis n - 1', 'for i in range(1, n):'], ['i von 5 bis 1, Schritt −1', 'for i in range(5, 0, -1):']]) {
    assert.equal(P.toText([P.nFor(eingabe, [])]).split('\n')[0], kopf);
    assert.equal(P.forText(eingabe), eingabe.replace('?', '').replace(' - ', ' − '));
  }
});

/* ── Bearbeitungsansicht und Umbau (Editor) ── */
const kopie = (b) => JSON.parse(JSON.stringify(b));
const stelle = (parent, slot, idx) => ({ parent, slot, idx });

test('Alltagsschreibweise im Symbol ergibt lesbaren Python-Code', () => {
  assert.equal(P.toText([P.nWhile('x > 0 und nicht y = 5', [P.nOp('x = x - 1')])]), 'while x > 0 and not y == 5:\n    x = x - 1');
  assert.equal(P.toText([P.nIf('a = 1 oder b >= 2', [P.nOut('„ja“')], [])]), 'if a == 1 or b >= 2:\n    print("ja")');
  assert.equal(P.toText([P.nIf('wort == "rot und grün"', [], [])]).split('\n')[0], 'if wort == "rot und grün":', 'Text in Anführungszeichen bleibt');
});

test('Hinweis nur bei sicher unlesbaren Einträgen', () => {
  for (const n of [P.nOut('Hallo Welt'), P.nOut('"Hallo'), P.nOp('x = (1 + 2'), P.nWhile('x =< 3', []), P.nFor('i', []), P.nIn('meine zahl')]) assert.ok(P.hinweis(n), n.v);
  for (const n of [P.nOut('"Hallo Welt", x'), P.nOp('x = (1 + 2)'), P.nWhile('x <= 3 und nicht fertig', []), P.nFor('i von 1 bis 5', []), P.nIn('zahl'), P.nOp('liste.append(x)'), P.nOp('import random'), P.nOp('')]) assert.equal(P.hinweis(n), '', n.v);
});

test('Leere Rümpfe und Zweige: pass im Code, und der Rückweg liest sie wieder als leer', () => {
  const code = P.toText([P.nWhile('a < 1', []), P.nIf('a > 0', [], [P.nOp('b = 1')])]);
  const zurueck = P.parseCode(code, { erweitert: true });
  assert.equal(P.toText(zurueck.nodes), code);
  assert.equal(zurueck.nodes[0].body.length, 0);
});

test('Einfügestellen: jede führt an genau ein Ziel, keine zwei liegen aufeinander', () => {
  for (const art of [P.nWhile, P.nRepeat, P.nFor]) for (const rumpf of [[], [P.nOp('a = 1')]]) {
    const m = P.marks([P.nOp('x = 0'), art('i von 1 bis 5', rumpf), P.nOut('x')]).marks;
    assert.equal(m.length, 4 + rumpf.length + 1);
    assert.ok(m.every((s) => s.targets.length === 1));
    m.forEach((s, i) => m.slice(i + 1).forEach((t) => assert.ok(Math.hypot(s.x - t.x, s.y - t.y) >= 30, `${s.x}/${s.y} und ${t.x}/${t.y}`)));
  }
});

test('Umschließen, Art wechseln und auflösen: der Inhalt bleibt', () => {
  const baum = [P.nOp('a = 1'), P.nOp('b = 2'), P.nOut('b')];
  const h = P.nWhile('a < 3', []);
  P.umbau.umschliessen(P.umbau.bereich(baum, baum[0].id, baum[1].id), h);
  assert.equal(P.toText(baum), 'while a < 3:\n    a = 1\n    b = 2\nprint(b)');
  const s = P.find(baum, h.id).node;
  P.umbau.umwandeln(s, 'repeat');
  assert.equal(P.toText(baum), 'while True:\n    a = 1\n    b = 2\n    if not a < 3:\n        break\nprint(b)');
  P.umbau.umwandeln(s, 'for');
  P.umbau.umwandeln(s, 'while');
  assert.match(P.toText(baum), /^while a < 3:/, 'die Bedingung kommt beim Zurückwechseln wieder');
  P.umbau.aufloesen(baum, s.id);
  assert.equal(P.toText(baum), 'a = 1\nb = 2\nprint(b)');
});

test('Nachbarn in die Schleife nehmen und wieder herausgeben', () => {
  const s = P.nWhile('a < 3', []), baum = [s, P.nOp('a = 1'), P.nOut('a')];
  assert.ok(P.umbau.hinein(baum, s.id));
  assert.equal(P.toText(baum), 'while a < 3:\n    a = 1\nprint(a)');
  assert.ok(P.umbau.heraus(baum, s.id));
  assert.equal(P.toText(baum), 'while a < 3:\n    pass\na = 1\nprint(a)');
});

test('Eine Schleife lässt sich nicht in sich selbst schieben', () => {
  const s = P.nWhile('a < 3', [P.nOp('a = 1')]), baum = [s, P.nOut('a')], vorher = P.toText(baum);
  P.umbau.verschieben(baum, P.umbau.bereich(baum, s.id, s.id), stelle(s.id, 'body', 1));
  assert.equal(P.toText(baum), vorher);
});

test('Beliebige Umbauten: kein Symbol geht verloren, und der Code lässt sich wieder als derselbe Plan lesen', () => {
  let z = 7;
  const w = (n) => { z = (z * 48271) % 2147483647; return z % n; };
  for (let lauf = 0; lauf < 60; lauf++) {
    const baum = [P.nOp('a = 1'), P.nIf('a > 0', [P.nOp('b = 2')], [P.nOp('c = 3')]), P.nWhile('a < 5', [P.nOp('a = a + 1'), P.nRepeat('b < 9', [P.nOp('b = b + 1')])]), P.nFor('i in range(3)', []), P.nOut('a')];
    const ids = P.flat(baum).map((n) => n.id).sort().join();
    for (let k = 0; k < 25; k++) {
      const alle = P.flat(baum), n = alle[w(alle.length)], r = P.umbau.bereich(baum, n.id, n.id);
      const ziele = P.marks(baum).marks.map((m) => m.targets[0]);
      if (w(3)) P.umbau.verschieben(baum, r, ziele[w(ziele.length)]);
      else { const t = P.umbau.schritt(baum, r, w(2) ? 1 : -1); if (t) P.umbau.verschieben(baum, r, t); }
      if (P.isLoop(n)) P.umbau[w(2) ? 'hinein' : 'heraus'](baum, n.id);
      if (n.k === 'while' || n.k === 'repeat') P.umbau.umwandeln(n, w(2) ? 'while' : 'repeat');
    }
    assert.equal(P.flat(baum).map((n) => n.id).sort().join(), ids);
    const code = P.toText(baum), zurueck = P.parseCode(code, { erweitert: true });
    assert.ok(zurueck.nodes, code);
    assert.equal(P.toText(zurueck.nodes), code);
  }
});

test('Die Zeichnung in den Lektionen kennt keine Bearbeitungsabstände', () => {
  const baum = [P.nWhile('a < 3', [P.nOp('a = a + 1')]), P.nOut('a')];
  const vorher = P.svg(P.toPap(kopie(baum)));
  P.marks(baum);
  assert.equal(P.svg(P.toPap(baum)), vorher);
});

test('Namen mit Umlauten in Funktion, Zählschleife und Code -> Plan', () => {
  const code = 'def fläche(länge, höhe):\n    return länge * höhe\n\ngröße = float(input("Größe: "))\nfor zähler in range(1, 4):\n    print(fläche(zähler, größe))';
  assert.equal(P.toText(P.parseCode(code, { erweitert: true }).nodes), code);
  assert.equal(P.toText([P.nFor('zähler von 1 bis 3', [])]).split('\n')[0], 'for zähler in range(1, 4):');
  assert.equal(P.forText('größe in range(1, 5)'), 'größe von 1 bis 4');
});

test('Code -> Plan ändert keine Zeile, in der mit input() gerechnet wird', () => {
  for (const zeile of ['x = float(input("A: ")) + float(input("B: "))', 'n = input("Name: ").lower()', 'x = float(input(f"Wert {i}: "))', 'x = input("a\\nb")', 'x = input(text)', 'x = input("sag \\"ja\\"")', 'x = int(input())']) {
    assert.equal(P.toText(P.parseCode(zeile, { erweitert: true }).nodes), zeile);
  }
  assert.equal(P.toText(P.parseCode('print("a # b")  # Kommentar', { erweitert: true }).nodes), 'print("a # b")');
});

test('Hinweise zu typischen Anfängereinträgen, keine Fehlalarme bei gültigem Python', () => {
  const z = (k, v) => P.fromJson([{ k, v }])[0];
  const falsch = { op: ['Zähler erhöhen', 'i++', 'x := 3', 'x + 1 = y', 'x =', 'x = 3,5', 'x = 5 *'], while: ['x < 3,5', 'x <> 3', 'a && b', 'x <', 'a und', '= 5'], out: ['Ausgabe: x', 'x y', 'x +'], call: ['umrechnen x', 'f(2 3)'], for: ['5 mal', 'i von 5 bis 1', 'i von 1 bis 5, Schritt -1'], def: ['f', 'f(a b)'] };
  const richtig = { op: ['a[i+1] = 3', 'a, b = b, a', 'x: int = 5', 'from math import sqrt', 'x = 1e-3 + 0xFF + 10_000', 'x = y == 3', 's = "a = b"', 'x = 1  # erhöhe den Wert', 'd = dict(a=1)', 'x **= 2', 'x = 3 if y else 4', 'x = f"a {b}"'], while: ['x in (1,2)', '0 < x <= 5', 'f(a=1) > 3', '-x < 3', 'nicht fertig'], out: ['f"{x:.2f}"', 'x, end=""', '3, 5', 'liste[1:3]', '‚Hallo‘'], call: ['x = f(a, b=3)', 'größe(ü)'], for: ['i von 5 bis 1, Schritt -1', 'p in punkte', 'i in range(5)'], def: ['fläche(a, b)', 'f()'] };
  for (const k in falsch) for (const v of falsch[k]) assert.ok(P.hinweis(z(k, v)), k + ': ' + v);
  for (const k in richtig) for (const v of richtig[k]) assert.equal(P.hinweis(z(k, v)), '', k + ': ' + v);
});

test('Schrittweite in Alltagssprache, und/oder/nicht in Anweisung und Rückgabe', () => {
  for (const v of ['i von 1 bis 9, Schrittweite 2', 'i von 1 bis 9 mit Schritt 2', 'i von 1 bis 9 schritt 2', 'i von 1 bis 9 in 2er-Schritten', 'i in 1 bis 9, Schritt 2']) assert.equal(P.toText([P.nFor(v, [])]).split('\n')[0], 'for i in range(1, 10, 2):', v);
  assert.equal(P.toText([P.nDef('f(a, b)', [P.nOp('x = a und nicht b')], 'x oder b')]), 'def f(a, b):\n    x = a and not b\n    return x or b');
  assert.equal(P.toText([P.nOp('x = "und"  # und so')]), 'x = "und"  # und so');
  assert.equal(P.nice('x = "a and b" and y == 3', true), 'x = "a and b" und y == 3');
});

test('Zählschleife ohne Text ist eine Lücke, Symbolart hin und zurück behält Typ und Aufforderung', () => {
  assert.equal(P.toText([P.nFor('', [])]), 'for i in range(0):  # Lücke: Zählschleife eintragen\n    pass');
  const n = P.nIn('n', 'int', 'Zahl? ');
  P.umbau.umwandeln(n, 'op'); P.umbau.umwandeln(n, 'in');
  assert.equal(P.toText([n]), 'n = int(input("Zahl? "))');
});

test('Leere Verzweigung: die Zweige laufen erst unter der Raute zusammen', () => {
  const lay = P.layout(P.toPap([P.nIf('x > 0', [], [])]));
  const raute = lay.nodes.find((n) => n.t === 'if');
  const quer = lay.edges.filter((e) => e.from === raute.id).flatMap((e) => e.pts.slice(2).map((p) => p[1]));
  assert.ok(quer.length && quer.every((y) => y >= raute._y + raute._s.h), String(quer));
});

test('Alltagswörter als Teil von Namen oder als Name bleiben gültiges Python', () => {
  const kopf = (v) => P.toText([P.nFor(v, [])]).split('\n')[0];
  assert.equal(kopf('i von 1 bis max_schritte'), 'for i in range(1, max_schritte + 1):');
  assert.equal(kopf('i von 1 bis anzahlSchritte'), 'for i in range(1, anzahlSchritte + 1):');
  assert.equal(kopf('i von 1 bis 2 * schritte'), 'for i in range(1, 2 * schritte + 1):');
  assert.equal(kopf('i von 1 bis max_schritte, Schritt k'), 'for i in range(1, max_schritte + 1, k):');
  for (const v of ['i in range(von, bis + 1)', 'i in range(0, bis + 1, 2)', 't in ["1 bis 3", "4 bis 6"]', 'wort in "a bis z".split()']) assert.equal(kopf(v), `for ${v}:`);
  for (const code of ['solange = True\nwhile solange == True:\n    solange = False', 'if falls > 1:\n    x = 1', 'kw = dict(nicht=1)', 'oder = 3\nprint(oder)']) assert.equal(P.toText(P.parseCode(code, { erweitert: true }).nodes), code);
  assert.equal(P.toText([P.nOp('preis = 5  # „netto“')]), 'preis = 5  # „netto“');
});
