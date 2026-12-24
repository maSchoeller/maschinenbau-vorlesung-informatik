/* Roboterwelt: Die fertigen Lager sind gültig und ihr Ziel ist erreichbar; jeder Fahrbefehl und jede Frage hat ihren Platz. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { SITE } from '../../src/lib/pfade.mjs';

const lade = createRequire(path.join(SITE, 'assets/js/x.js'));
lade('./roboter.js');
lade('./roboterwelt.js');
const R = globalThis.KursRoboter, { programm, liesStand, ablegen, verbinde } = globalThis.KursRoboterwelt;
const js = fs.readFileSync(path.join(SITE, 'assets/js/roboterwelt.js'), 'utf8');
const lager = Function(`return ${/var LAGER = (\[[\s\S]*?\n {2}\]);/.exec(js)[1]}`)();

test('Roboterwelt: fertige Lager sind gültig, Lesen und Schreiben ergibt dasselbe', () => {
  assert.ok(lager.length >= 6);
  for (const [name, text] of lager) assert.equal(R.schreibe(R.lies(text)), text, name);
});

test('Roboterwelt: Ziele und Pakete sind vom Start aus erreichbar', () => {
  for (const [name, text] of lager) {
    const w = R.lies(text), gesehen = new Set([`${w.start.s},${w.start.y}`]), offen = [[w.start.s, w.start.y]];
    while (offen.length) {
      const [s, y] = offen.pop();
      for (const [a, b] of [[s + 1, y], [s - 1, y], [s, y + 1], [s, y - 1]]) {
        const k = `${a},${b}`;
        if (a < 1 || b < 1 || a > w.spalten || b > w.zeilen || w.regale[k] || gesehen.has(k)) continue;
        gesehen.add(k); offen.push([a, b]);
      }
    }
    for (const k of [...Object.keys(w.ziele), ...Object.keys(w.pakete)]) assert.ok(gesehen.has(k), `${name}: ${k} ist nicht erreichbar`);
  }
});

test('Roboterwelt: alle Fragen der Kursbefehle werden beantwortet, alle Befehle lassen sich fahren', () => {
  const kurs = JSON.parse(fs.readFileSync(path.join(SITE, 'assets/data/kursbefehle.json'), 'utf8')).befehle.filter((b) => b.modul === 'roboter');
  for (const b of kurs.filter((x) => x.art === 'fragen')) assert.ok(js.includes(`'${b.name}'`), `${b.name} fehlt`);
  /* sage() und halle() brauchen Text oder Zahlen und bleiben dem Programm vorbehalten */
  for (const b of kurs.filter((x) => x.art === 'tun' && !['sage', 'halle'].includes(x.name))) assert.ok(js.includes(`['${b.name}'`), `${b.name} fehlt`);
});

test('Ins Programm: Befehle passen zu den Importen', () => {
  const b = ['vor()', 'links()'];
  assert.equal(programm('from roboter import *\n\nvor()\n', b, true), 'from roboter import *\n\nvor()\nvor()\nlinks()\n');
  assert.equal(programm('import roboter\n\nroboter.vor()\n', b, true), 'import roboter\n\nroboter.vor()\nroboter.vor()\nroboter.links()\n');
  assert.equal(programm('import math, roboter as r\n', b, true), 'import math, roboter as r\nr.vor()\nr.links()\n');
  assert.equal(programm('print(1)\n', b, true), 'from roboter import *\n\nprint(1)\nvor()\nlinks()\n');
  assert.equal(programm('from roboter import vor, links\n', b, true), 'from roboter import vor, links\nvor()\nlinks()\n');
  assert.equal(programm('from roboter import frei\n', b, true).split('\n')[0], 'from roboter import *', 'vor und links fehlen in der Liste');
  assert.equal(programm('', b, false), 'from roboter import *\n\nvor()\nlinks()\n');
  assert.equal(programm('import roboter as r\nr.vor(\n', b, false), 'import roboter as r\n\nr.vor()\nr.links()\n');
});

test('Gemerkter Stand: alter Stand bleibt lesbar, kaputter fällt einzeln weg', () => {
  const gueltig = (t) => { try { return typeof t === 'string' ? R.schreibe(R.lies(t)) : null; } catch { return null; } };
  const leer = { welt: null, eigenes: null, gast: null, istGast: false, vorige: [] };
  for (const roh of [null, '', '{', 'null', '5', '"x"', '{"welt":7,"gast":"x","wahl":"gast"}', '{"gast":{"welt":null}}']) assert.deepEqual(liesStand(roh, gueltig), leer, String(roh));
  assert.deepEqual(liesStand(JSON.stringify({ welt: '>..', eigenes: '>.#' }), gueltig), { ...leer, welt: '>..', eigenes: '>.#' });
  assert.deepEqual(liesStand(JSON.stringify({ welt: '>..', gast: { art: 'mit', welt: '>.Z', code: 'vor()' }, wahl: 'gast' }), gueltig),
    { welt: '>..', eigenes: null, gast: { art: 'mit', welt: '>.Z', code: 'vor()', nr: 0 }, istGast: true, vorige: [] });
  assert.equal(liesStand(JSON.stringify({ gast: { art: 'x', welt: '>.Z', code: 3 } }), gueltig).gast.code, null);
  assert.deepEqual(liesStand(JSON.stringify({ vorige: [7, { art: 'eigen', welt: '>.#', nr: 2 }, { welt: null }] }), gueltig).vorige, [{ art: 'eigen', welt: '>.#', code: null, nr: 2 }]);
});

const stand = (o = {}) => ({ welt: '>..', eigenes: null, gast: null, istGast: false, vorige: [], ...o });
const gast = (nr, welt = '>.Z', code = null, art = 'link') => ({ art, welt, code, nr });
const eigen = (welt) => ({ art: 'eigen', welt, code: null, nr: 0 });

test('Zwei Tabs: Jeder schreibt nur, was er selbst geändert hat', () => {
  const basis = stand();
  const frisch = stand({ gast: gast(1, '>.Z', 'vor()'), istGast: true });   // der andere Tab hat einen Link geöffnet
  const neu = verbinde(basis, stand({ welt: '>.#', eigenes: '>.#' }), frisch);
  assert.deepEqual(neu, stand({ welt: '>.#', eigenes: '>.#', gast: gast(1, '>.Z', 'vor()'), istGast: true }));
  /* und der Gast-Tab, der das eigene Lager noch von früher kennt, lässt es stehen */
  const b2 = stand({ gast: gast(1), istGast: true });
  assert.equal(verbinde(b2, stand({ gast: gast(1, '>.Z', 'links()'), istGast: true }), stand({ eigenes: '>.#', gast: gast(1) })).eigenes, '>.#');
  /* am selben Gast: Umbau hier, Programm dort, beides bleibt */
  assert.deepEqual(verbinde(b2, stand({ gast: gast(1, '>.#Z'), istGast: true }), stand({ gast: gast(1, '>.Z', 'vor()') })).gast, gast(1, '>.#Z', 'vor()'));
});

test('Zwei Tabs: Was der andere ersetzt hat, bleibt als voriges erhalten', () => {
  const basis = stand({ eigenes: '>..#' });
  const e = verbinde(basis, stand({ eigenes: '>.##' }), stand({ eigenes: '>#.#' }));
  assert.equal(e.eigenes, '>.##');
  assert.deepEqual(e.vorige, [eigen('>#.#')]);
  /* Weiterarbeit am alten Gast verdrängt den neuen nicht */
  const g = verbinde(stand({ gast: gast(1) }), stand({ gast: gast(1, '>.Z', 'vor()') }), stand({ gast: gast(2, '>..Z') }));
  assert.equal(g.gast.nr, 2);
  assert.deepEqual(g.vorige, [gast(1, '>.Z', 'vor()')]);
});

test('Voriges Lager: je 3 eigene und mitgebrachte, ohne Doppelte', () => {
  let v = [];
  for (const w of ['>.', '>..', '>...', '>....', '>...']) v = ablegen(v, eigen(w));
  for (let n = 1; n <= 4; n++) v = ablegen(v, gast(n));
  assert.deepEqual(v.filter((x) => x.art === 'eigen').map((x) => x.welt), ['>...', '>....', '>..']);
  assert.deepEqual(v.filter((x) => x.art === 'link').map((x) => x.nr), [4, 3, 2]);
});

test('Rollcontainer blockiert: die Seite nennt denselben Grund wie roboter.py', () => {
  const py = fs.readFileSync(path.join(SITE, 'assets/py/roboter.py'), 'utf8');
  for (const [welt, grund] of [['>C', 'dahinter ist die Wand'], ['>C#', 'dahinter steht ein Regal'], ['>CC.', 'dahinter steht noch ein Container'], ['>CP.', 'dahinter liegt ein Paket']]) {
    const l = R.lage(R.lies(welt));
    R.fahre(l, 'vor');
    assert.equal(l.fehler, `Der Container lässt sich nicht weiterschieben, ${grund} (Spalte 2, Reihe 1).`);
    assert.ok(py.includes(`"${grund}"`), grund);
  }
});
