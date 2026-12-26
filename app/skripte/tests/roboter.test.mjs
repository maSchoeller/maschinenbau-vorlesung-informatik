/* Selbsttest „Roboter im Lager“: das Modul assets/py/roboter.py, die Prüf-Helfer über die Testumgebung aus
   aufgaben.js (läuft hier mit dem System-Python), das Beispiel aus docs/ROBOTER.md, die Demoseite und der Baustein
   <Roboter>. Ohne Python im PATH werden die Python-Tests übersprungen. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { APP, SITE } from '../../src/lib/pfade.mjs';
import { mdxZuHtml } from '../../src/lib/mdx/kompilieren.mjs';

const lies = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const PY = path.join(SITE, 'assets', 'py');
const aufgaben = lies(path.join(SITE, 'assets', 'js', 'aufgaben.js'));
const PRELUDE = aufgaben.slice(aufgaben.indexOf('String.raw`') + 11, aufgaben.indexOf('`;\n  /*PY-END*/'));

const py = ['python', 'python3'].find((c) => spawnSync(c, ['--version']).status === 0);
const mitPython = { skip: py ? false : 'kein Python im PATH' };

function python(programm) {
  const r = spawnSync(py, ['-I', '-X', 'utf8', '-'], { input: `import sys\nsys.dont_write_bytecode = True\nsys.path.insert(0, ${JSON.stringify(PY)})\n${programm}`, encoding: 'utf8', timeout: 60000 });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.replace(/\r/g, '');
}
/* Programm in Lagern fahren lassen; gibt die letzte Ausgabezeile als JSON zurück */
function fahre(welt, programm) {
  return JSON.parse(python([
    'import json, roboter', `roboter._neu(${JSON.stringify(welt)})`, 'fehler = None', 'try:',
    `    exec(compile(${JSON.stringify('from roboter import *\n' + programm)}, "<dein Code>", "exec"), {})`,
    'except roboter.RoboterFehler as e:', '    fehler = str(e)',
    'd = roboter._fahrt("")', 'l = roboter._lage',
    'print(json.dumps({"fehler": fehler, "stand": [l.spalte, l.zeile, l.blick], "schritte": d["schritte"], "gesagt": l.gesagt}))',
  ].join('\n')).trim().split('\n').at(-1));
}
/* wie „Prüfen“ auf der Seite */
function pruefe(welten, src, tests) {
  const args = ['test', src, [], tests, 'programm'].map((v) => JSON.stringify(v)).join(', ');
  const aus = python(`${PRELUDE}\nimport roboter\n_WELTEN = ${JSON.stringify(welten)}\n_main(${args})\n`);
  const zeilen = aus.split('\n').filter((l) => l.startsWith('\x1e')).map((l) => JSON.parse(l.slice(1)));
  return { tests: zeilen.filter((z) => z.t), roboter: (zeilen.find((z) => z.roboter) || {}).roboter, fatal: (zeilen.find((z) => z.fatal) || {}).fatal };
}
/* Beispieldateien aus der Anleitung: `name` gefolgt von einem Codeblock */
const doku = lies(path.join(APP, '..', 'docs', 'ROBOTER.md'));
const datei = (name) => {
  const m = new RegExp('`' + name.replace(/\./g, '\\.') + '`\\n\\n```\\w+\\n([\\s\\S]*?)\\n```').exec(doku);
  assert.ok(m, `docs/ROBOTER.md: ${name} fehlt`);
  return m[1];
};
const WELTEN = [datei('labor/r-1.a.welt.txt'), datei('labor/r-1.b.welt.txt')];
const TESTS = datei('labor/r-1.tests.py');
const gruen = (r) => r.tests.length > 0 && r.tests.every((t) => t.ok);

test('__all__: Sternimport bringt nur die Befehle mit', mitPython, () => {
  const namen = JSON.parse(python('import json\nns = {}\nexec("from roboter import *", ns)\nprint(json.dumps(sorted(n for n in ns if n != "__builtins__")))'));
  assert.deepEqual(namen, ['ablegen', 'am_ziel', 'bodenfarbe', 'container_da', 'frei', 'frei_links', 'frei_rechts', 'halle', 'lies', 'links', 'male', 'messen', 'nimm', 'paket_da', 'rechts', 'sage', 'vor']);
});

test('Fahren, drehen, nehmen, ablegen, malen, lesen, sagen; jede Aktion trägt ihre Zeile', mitPython, () => {
  const r = fahre('>P.Z\n....\n\n2,1 = Tor 3', 'vor()\nsage(lies())\nnimm()\ndef weiter():\n    vor()\n    vor()\nweiter()\nablegen()\nmale("grün")\nrechts()\nif frei():\n    vor()\n');
  assert.equal(r.fehler, null);
  assert.deepEqual(r.stand, [4, 2, 2]);
  assert.deepEqual(r.gesagt, ['Tor 3']);
  assert.deepEqual(r.schritte.map((s) => [s.a, s.z]), [['vor', 2], ['sage', 3], ['nimm', 4], ['vor', 6], ['vor', 7], ['ablegen', 9], ['male', 10], ['rechts', 11], ['vor', 13]]);
  assert.equal(r.schritte[6].f, 'gruen');
});

test('Rollcontainer, Blick zur Seite, gefärbte Felder', mitPython, () => {
  const r = fahre('>.C.\n#by.', 'sage(str(frei_links()) + str(frei_rechts()) + str(frei()))\nvor()\nsage(str(container_da()) + str(frei()))\nvor()\nrechts()\nvor()\nsage(bodenfarbe())\nlinks()\nvor()\nsage(bodenfarbe() + "-")');
  assert.equal(r.fehler, null);
  assert.deepEqual(r.gesagt, ['FalseFalseTrue', 'TrueFalse', 'gelb', '-']);
  assert.deepEqual(r.schritte.filter((s) => s.c).map((s) => s.c), [[4, 1]], 'nur der geschobene Container trägt seinen neuen Platz');
  assert.match(fahre('>C', 'vor()').fehler, /nicht weiterschieben, dahinter ist die Wand/);
  assert.match(fahre('>C#', 'vor()').fehler, /dahinter steht ein Regal/);
  assert.match(fahre('>CC.', 'vor()').fehler, /dahinter steht noch ein Container/);
  assert.match(fahre('>CP', 'vor()').fehler, /dahinter liegt ein Paket/);
});

/* Die Fernsteuerung im Browser rechnet selbst; sie darf nicht von roboter.py abweichen */
test('Fernsteuerung und Python fahren gleich', mitPython, () => {
  globalThis.KursRoboter || createRequire(import.meta.url)(path.join(SITE, 'assets', 'js', 'roboter.js'));
  const K = globalThis.KursRoboter;
  const welt = '>.C..\n.#P.Z\nrb.C.\n\n~1 = 21.5 30.0 - 19.8 20.0\n~3 = - -4.5 100.0 - -\n2,1 = Tor 3';
  const fragen = ['frei', 'frei_links', 'frei_rechts', 'container_da', 'paket_da', 'am_ziel', 'bodenfarbe', 'lies', 'messen'];
  const faelle = [
    ['vor', 'vor', 'rechts', 'vor', 'nimm', 'links', 'vor', 'vor', 'ablegen', 'nimm'],
    ['rechts', 'vor', 'vor', 'links', 'vor', 'vor', 'vor', 'vor'],
    ['links', 'vor'], ['nimm'], ['ablegen'], ['vor', 'rechts', 'vor'], ['vor', 'vor', 'vor', 'vor'],
  ];
  for (const befehle of faelle) {
    const l = K.lage(K.lies(welt)), antworten = [];
    const frag = () => fragen.forEach((f) => antworten.push(K.fahre(l, f)));
    frag();
    for (const b of befehle) { K.fahre(l, b); if (l.fehler) break; frag(); }
    const py = JSON.parse(python(['import json, roboter as r', `r._neu(${JSON.stringify(welt)})`, 'a, f = [], None',
      `def frag(): a.extend(getattr(r, n)() for n in ${JSON.stringify(fragen)})`, 'frag()', 'try:',
      ...befehle.map((b) => `    r.${b}(); frag()`), 'except r.RoboterFehler as e: f = str(e)',
      'print(json.dumps([a, f, r._fahrt("")["schritte"]]))'].join('\n')).trim());
    assert.deepEqual(antworten, py[0], befehle.join(' '));
    assert.equal(!!l.fehler, !!py[1], befehle.join(' ') + ': ' + py[1]);
    const wo = (s) => [s.a, s.s, s.y, s.r, s.c || null];
    assert.deepEqual(l.schritte.map(wo), py[2].map(wo), befehle.join(' '));
  }
  assert.equal(K.schreibe(K.lies(welt)), welt, 'Karte lesen und wieder schreiben ergibt dieselbe Karte');
});

test('messen: Kommazahl des eigenen Felds, 20.0 ohne Angabe; Temperaturen werden gelesen und geschrieben', mitPython, () => {
  const welt = '>..\n...\n\n~1 = 21.5 - 48.0';
  assert.deepEqual(fahre(welt, 'sage(messen())\nvor()\nsage(messen())\nvor()\nsage(messen() + 1)').gesagt, ['21.5', '20.0', '49.0']);
  assert.equal(python(`import roboter\nprint(roboter._welt_text(roboter._lies_welt(${JSON.stringify(welt)})))`).trim(), welt);
});

test('Fehler nennen Stelle und Ursache', mitPython, () => {
  assert.equal(fahre('>..#', 'vor()\nvor()\nvor()').fehler, 'Vor dem Roboter steht ein Regal (Spalte 4, Reihe 1).');
  assert.equal(fahre('>.', 'vor()\nvor()').fehler, 'Vor dem Roboter ist die Wand. Er steht in Spalte 2, Reihe 1.');
  assert.match(fahre('>.', 'nimm()').fehler, /kein Paket/);
  assert.match(fahre('>.', 'ablegen()').fehler, /trägt kein Paket/);
  assert.match(fahre('>PP', 'vor()\nnimm()\nvor()\nnimm()').fehler, /trägt schon ein Paket/);
  assert.match(fahre('>.', 'male("pink")').fehler, /kennt der Roboter nicht/);
  assert.match(fahre('>.', 'halle(3, 3)').fehler, /steht das Lager schon/);
  const r = fahre('>.', 'vor()\ntry:\n    vor()\nexcept Exception:\n    pass\nlinks()');
  assert.match(r.fehler, /Wand/, 'nach einem Fehler geht nichts mehr, auch wenn er abgefangen wurde');
});

test('Endlosschleifen enden mit einem verständlichen Satz', mitPython, () => {
  assert.match(fahre('>.', 'while True:\n    links()').fehler, /Nach 1000 Schritten/);
  assert.match(fahre('>.', 'while frei():\n    pass').fehler, /kommt nicht weiter/);
});

test('Befehle ohne Klammern werden gefunden', mitPython, () => {
  const f = (q) => JSON.parse(python(`import json, roboter\nprint(json.dumps(roboter._ohne_klammern(${JSON.stringify(q)})))`));
  assert.deepEqual(f('vor\nif frei:\n    links()\nwhile not am_ziel:\n    pass'), [[1, 'vor'], [2, 'frei'], [4, 'am_ziel']]);
  assert.deepEqual(f('vor()\nfrei = True\nif frei:\n    links()'), []);
  assert.deepEqual(f('vor('), []);
});

test('Welt: Text und zurück, und Python und Browser lesen gleich', mitPython, () => {
  const welt = '#.Z*\n^P..\n\n3,2 = Halle A';
  assert.equal(python(`import roboter\nprint(roboter._welt_text(roboter._lies_welt(${JSON.stringify(welt)})))`).trim(), welt);
  for (const falsch of ['>..\n..', '...', '><', '>x', '>.............', '>.\n\n5,5 = x', '>.\n\n~1 = 20.0', '>.\n\n~2 = 20.0 21.0', '>.\n\n~1 = 20.0 warm']) {
    assert.equal(python(`import roboter\ntry:\n    roboter._lies_welt(${JSON.stringify(falsch)})\n    print("ok")\nexcept ValueError:\n    print("abgelehnt")`).trim(), 'abgelehnt', JSON.stringify(falsch));
    assert.throws(() => mdxZuHtmlMitWelt(falsch), /Welt:/, JSON.stringify(falsch));
  }
});

function mdxZuHtmlMitWelt(...welten) {
  const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'welt-'));
  try {
    welten.forEach((w, i) => fs.writeFileSync(path.join(ordner, `${i}.welt.txt`), w + '\n'));
    return mdxZuHtml(`<Roboter welt="${welten.map((_, i) => i + '.welt.txt').join(' ')}" />\n`, { ordner });
  } finally { fs.rmSync(ordner, { recursive: true, force: true }); }
}

test('Baustein <Roboter>: Lager als Text, gemeinsame Größe, Stylesheet und Skript', () => {
  const html = mdxZuHtmlMitWelt('>.....', '>..\n...\n...\n...');
  assert.match(html, /<link rel="stylesheet" href="\.\.\/assets\/css\/roboter\.css">/);
  assert.match(html, /<script src="\.\.\/assets\/js\/roboter\.js"><\/script>/);
  assert.match(html, /class="k-roboter" data-roboter(="")? style="--kr-sp:6;--kr-ze:4"/);
  assert.equal(html.match(/<script type="text\/plain" data-role="welt">/g).length, 2);
  assert.ok(html.includes('>.....'), 'die Welt steht unmaskiert im Skript');
  assert.throws(() => mdxZuHtml('<Roboter />\n'), /mindestens eine Weltdatei/);
});

test('Beispiel: Die Musterlösung besteht in beiden Lagern', mitPython, () => {
  const r = pruefe(WELTEN, datei('labor/r-1.solution.py'), TESTS);
  assert.ok(gruen(r), JSON.stringify(r.tests));
  assert.equal(r.roboter.gescheitert, null);
  assert.equal(r.roboter.fahrten.length, 2);
});

test('Beispiel: Vorlage und falsche Fassungen scheitern, mit Lager und Zeile', mitPython, () => {
  for (const n of ['vorlage', 'falsch-1', 'falsch-2']) assert.ok(!gruen(pruefe(WELTEN, datei(`labor/r-1.${n}.py`), TESTS)), n);
  const abgezaehlt = pruefe(WELTEN, datei('labor/r-1.falsch-1.py'), TESTS);
  assert.equal(abgezaehlt.roboter.gescheitert, 1);
  assert.match(abgezaehlt.tests[0].m, /Lager 2: Zeile 7: Hier liegt kein Paket/);
  const ohne = pruefe(WELTEN, datei('labor/r-1.falsch-2.py'), TESTS);
  assert.match(ohne.tests[0].m, /Lager 1: 0 von 1 Paketen stehen auf einem Ziel/);
  assert.match(ohne.tests[0].m, /Fehlt ein ablegen/);
});

test('Prüfen: ohne Klammern, ohne Befehl, Endlosschleife, Tippfehler', mitPython, () => {
  const m = (src) => pruefe(WELTEN, 'from roboter import *\n' + src, TESTS).tests[0].m;
  assert.match(m('vor\n'), /Fehlen die Klammern\? In Zeile 2 steht vor/);
  assert.match(m(''), /Der Roboter hat nichts getan/);
  assert.match(m('while True:\n    pass\n'), /läuft nicht zu Ende/);
  assert.match(m('vr()\n'), /Zeile 2: NameError/);
});

test('Helfer: Position, Farben, Besuch, Gesagtes, Zeilen, eigene Prüfung', mitPython, () => {
  const welten = ['>P.\n...', '>PPP\n....'];
  const tests = [
    'def test_position():', '    pruefe_position(spalte=lambda w: w.spalten, zeile=1, blick="Osten")',
    'def test_farben():', '    pruefe_farben(lambda w: {(s, 1): "gelb" for s in range(1, w.spalten + 1)})',
    'def test_besucht():', '    pruefe_besucht(lambda w: [(w.spalten, 1)])',
    'def test_gesagt():', '    pruefe_gesagt(lambda w: len(w.pakete))',
    'def test_zeilen():', '    pruefe_zeilen(7)',
    'def test_eigen():', '    for l in fahrten():', '        if len(l.spur) > 6:', '            l.fehler("Zu viele Schritte.")',
  ].join('\n');
  const src = 'from roboter import *\n\n# zählen\nn = 0\nmale("gelb")\nwhile frei():\n    vor()\n    male("gelb")\n    if paket_da():\n        n = n + 1\nsage(n)\n';
  const r = pruefe(welten, src, tests);
  assert.deepEqual(r.tests.map((t) => t.ok), [true, true, true, true, false, false]);
  assert.match(r.tests[4].m, /8 Befehlszeilen, erlaubt sind höchstens 7/);
  assert.match(r.tests[5].m, /Lager 2: Zu viele Schritte/);
  assert.equal(r.roboter.gescheitert, 1);
  assert.match(pruefe(welten, src.replace('sage(n)', 'sage(2)'), tests).tests[3].m, /Lager 1: Der Roboter sagt „2“/);
  assert.match(pruefe(welten, 'from roboter import *\nvor(); vor(); vor()\n', 'def test_z():\n    pruefe_zeilen(2)\n').tests[0].m, /3 Befehlszeilen/);
});

test('Demoseite und Anleitung zeigen dasselbe Beispiel', () => {
  const demo = lies(path.join(SITE, 'werkzeuge', 'roboter.html'));
  for (const name of ['r-1.a.welt.txt', 'r-1.b.welt.txt', 'r-1.vorlage.py', 'r-1.tests.py']) assert.ok(demo.includes(datei('labor/' + name)), name);
});
