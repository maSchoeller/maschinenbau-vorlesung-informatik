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
const R = globalThis.KursRoboter, { programm, liesStand } = globalThis.KursRoboterwelt;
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
  const leer = { welt: null, eigenes: null, gast: null, istGast: false };
  for (const roh of [null, '', '{', 'null', '5', '"x"', '{"welt":7,"gast":"x","wahl":"gast"}', '{"gast":{"welt":null}}']) assert.deepEqual(liesStand(roh, gueltig), leer, String(roh));
  assert.deepEqual(liesStand(JSON.stringify({ welt: '>..', eigenes: '>.#' }), gueltig), { ...leer, welt: '>..', eigenes: '>.#' });
  assert.deepEqual(liesStand(JSON.stringify({ welt: '>..', gast: { art: 'mit', welt: '>.Z', code: 'vor()' }, wahl: 'gast' }), gueltig),
    { welt: '>..', eigenes: null, gast: { art: 'mit', welt: '>.Z', code: 'vor()' }, istGast: true });
  assert.equal(liesStand(JSON.stringify({ gast: { art: 'x', welt: '>.Z', code: 3 } }), gueltig).gast.code, null);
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
