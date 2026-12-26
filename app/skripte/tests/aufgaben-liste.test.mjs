/* Selbsttest Testhilfe mit_liste (Termin 12 und 13, site/assets/js/aufgaben.js): ersetzt die Listenzeile des
   Studierendencodes, gibt (ausgabe, ns) zurück. Die Python-Teile laufen mit dem System-Python (ohne Python übersprungen). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { APP, SITE } from '../../src/lib/pfade.mjs';

const quelle = fs.readFileSync(path.join(SITE, 'assets', 'js', 'aufgaben.js'), 'utf8');
const PRELUDE = quelle.slice(quelle.indexOf('String.raw`') + 11, quelle.indexOf('`;\n  /*PY-END*/'));
const py = ['python', 'python3'].find((c) => spawnSync(c, ['--version']).status === 0);
const mitPython = { skip: py ? false : 'kein Python im PATH' };

function teste(src, tests, mode = 'programm') {
  const args = ['test', src, [], tests, mode].map((v) => JSON.stringify(v)).join(', ');
  const r = spawnSync(py, ['-I', '-X', 'utf8', '-c', PRELUDE + '\n_main(' + args + ')\n'], { encoding: 'utf8', timeout: 60000 });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.split('\n').filter((l) => l.startsWith('\x1e')).map((l) => JSON.parse(l.slice(1))).filter((z) => z.t);
}

const GUT = 'punkte = [3, 1, 2]\nsumme = 0\nfor p in punkte:\n    summe = summe + p\nprint("Summe: " + str(summe))\n';
const KOPIE = 'punkte = [3, 1, 2]\nprint("Summe: 6")\n';
const TESTS = [
  'def test_summe():', '    "Summe mit anderer Liste"',
  '    aus, ns = mit_liste("punkte", [10, 5])',
  '    assert zeilen(aus) == ["Summe: 15"], aus',
  '    assert ns["summe"] == 15',
  'def test_leer():', '    "Namensraum und zweite Liste"',
  '    aus, ns = mit_liste("punkte", [4])',
  '    assert ns["punkte"] == [4]',
].join('\n');

test('mit_liste: gute Lösung besteht, fest eingetragene Ausgabe fällt durch', mitPython, () => {
  const g = teste(GUT, TESTS);
  assert.equal(g.length, 2);
  g.forEach((z) => assert.ok(z.ok, JSON.stringify(z)));
  const k = teste(KOPIE, TESTS);
  assert.equal(k[0].ok, false);
});

test('mit_liste: nimmt die richtige von zwei Listenzeilen, auch mehrzeilig, und gibt Eingaben weiter', mitPython, () => {
  const src = 'durchmesser = [\n    30,\n    24,\n]\nteile = []\nfor d in durchmesser:\n    teile.append(d)\nname = input()\nprint(name, len(teile))\n';
  const tests = ['def test_a():', '    "zwei Listen"', '    aus, ns = mit_liste("durchmesser", [20], ["x"])', '    assert ns["teile"] == [20] and zeilen(aus) == ["x 1"], (aus, ns["teile"])'].join('\n');
  const r = teste(src, tests);
  assert.ok(r[0].ok, JSON.stringify(r));
});

test('mit_liste: fehlende Zeile gibt die Meldung, Abbruch zeigt die Liste, Name ohne Liste zählt als fehlend', mitPython, () => {
  const tests = ['def test_a():', '    "fehlt"', '    mit_liste("punkte", [1])', 'def test_b():', '    "Abbruch"', '    mit_liste("punkte", [])'].join('\n');
  const r = teste('zahlen = [1, 2]\nprint(zahlen)\n', tests);
  assert.equal(r[0].ok, false);
  assert.match(r[0].m, /Die Zeile punkte = \[\.\.\.\] fehlt, sie darf nicht gelöscht werden\./);
  const r2 = teste('punkte = (1, 2)\nprint(punkte)\n', tests);
  assert.match(r2[0].m, /fehlt/);
  const r3 = teste('punkte = [1]\nprint(punkte[0])\n', tests);
  assert.equal(r3[1].ok, false);
  assert.match(r3[1].m, /IndexError: list index out of range/);
  assert.match(r3[1].m, /punkte = \[\]/);
});

test('mit_liste: mit data-mode code (Funktion im Namensraum) und Endlosschleife', mitPython, () => {
  const src = 'werte = [1, 2]\ndef summe(x):\n    return sum(x)\n';
  const tests = ['def test_a():', '    "ns"', '    aus, ns = mit_liste("werte", [5, 6])', '    assert ns["summe"](ns["werte"]) == 11'].join('\n');
  assert.ok(teste(src, tests, 'code')[0].ok);
  const r = teste('liste = [1]\nwhile True:\n    pass\n', 'def test_a():\n    "endlos"\n    mit_liste("liste", [2])');
  assert.equal(r[0].ok, false);
});

test('Plan zeichnen: jede Seite mit einer solchen Aufgabe bindet den Plan-Editor ein', () => {
  /* ohne pap-editor.js fehlt der Zeichenbereich und die Tipps stehen offen da; Fehler gibt es dabei keinen */
  const INHALTE = path.join(APP, 'inhalte');
  let seiten = 0;
  for (const v of fs.readdirSync(INHALTE).filter((n) => /^v\d+$/.test(n))) for (const n of ['lerneinheit.mdx', 'labor.mdx']) {
    const f = path.join(INHALTE, v, n);
    const text = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
    if (!/<Aufgabe [^>]*art="pap-zeichnen"/.test(text)) continue;
    seiten++;
    for (const datei of ['js/pap-engine.js', 'js/pap-editor.js', 'css/pap-editor.css']) assert.ok(text.includes('../assets/' + datei), `${v}/${n} ohne ${datei}`);
  }
  assert.ok(seiten > 5);
});
