/* Selbsttest Termin 08 (npm run selbsttest): Datentypen, Prüfziffer, Zahl oder Text.
   Prüft Reihenfolge und Zählung der Aufgaben, die Daten der Übungen gegen die Rechnung, die Quizantworten,
   den Baustein „lesarten“, die Schreibregeln und den Ablaufplan. Fehlerbilder und Varianten der Aufgaben laufen
   in ausgabe-pruefung.test.mjs, die übrigen Bausteine in explorables-v08.test.mjs. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { APP, SITE } from '../../src/lib/pfade.mjs';

const require = createRequire(import.meta.url);
const ordner = path.join(APP, 'inhalte', 'v08');
const lies = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const lerneinheit = lies(path.join(ordner, 'lerneinheit.mdx'));
const labor = lies(path.join(ordner, 'labor.mdx'));
const daten = (name) => JSON.parse(lies(path.join(ordner, 'lerneinheit', name)));
const sichtbar = (t) => t.replace(/^---[\s\S]*?---/, '').replace(/<Dozent[\s\S]*<\/Dozent>/, '');
const fragen = (text, id) => [...new RegExp(`<Quiz id="${id}">([\\s\\S]*?)</Quiz>`).exec(text)[1].matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)];

test('Termin 08: zehn Aufgaben in einer Liste, von leicht nach schwer', () => {
  const stationen = [...labor.matchAll(/<Station id="([^"]+)" titel="[^"]+" sterne="(\d)">([\s\S]*?)<\/Station>/g)];
  const ids = (text) => [...text.matchAll(/<Aufgabe [^>]*id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(stationen.map((m) => [m[1], ids(m[3]).join(), Number(m[2])]), [
    ['t-3', 'tr-3', 1], ['a-ablauf', 'w-trace', 2], ['t-2', 'tr-2', 2], ['a-schilder', 'r-1', 2], ['a-schraube', 'd-1', 2],
    ['a-pruefziffer', 'p-1', 2], ['a-mauer', 'd-2', 3], ['roboter-1', 'rw-1', 3], ['t-7', 'tr-7', 4], ['roboter-2', 'rw-2', 4]]);
  assert.equal((labor.match(/<Station /g) || []).length, 10);
  assert.doesNotMatch(labor, /<(Extra|Knobel|Roboterauftrag|Quiz)\b/);
  assert.deepEqual(ids(lerneinheit), ['u-lesarten', 'pruefziffer-dreher']);
  assert.match(lerneinheit, /<Uebung id="u-zuordnen"[^>]*teil="A"/);
  assert.match(lerneinheit, /<Uebung id="u-dreher"[^>]*teil="B"/);
});

test('Termin 08: der neue Stoff steht als „Kurz erklärt“ in der Aufgabe, die ihn braucht', () => {
  for (const [id, titel, baustein] of [['t-3', 'int und str', 'umwandler'], ['a-ablauf', 'Namen in Funktionen', 'raeume'], ['t-2', 'Der Rest mit %', null]]) {
    const s = new RegExp(`<Station id="${id}"[\\s\\S]*?</Station>`).exec(labor)[0];
    const kurz = new RegExp(`<Kurz titel="${titel}">([\\s\\S]*?)</Kurz>`).exec(s);
    assert.ok(kurz, id);
    assert.ok(kurz.index < s.indexOf('<Aufgabe'), id + ': Erklärung vor der Aufgabe');
    assert.ok(kurz[1].includes('```python'), id);
    assert.ok((kurz[1].match(/^- /gm) || []).length <= 4, id);
    if (baustein) assert.match(kurz[1], new RegExp(`<Explorable name="${baustein}"`), id);
  }
  assert.equal((labor.match(/<Kurz /g) || []).length, 3);
});

test('Termin 08: ist_gerade schreibt man nur einmal', () => {
  const l = (f) => lies(path.join(ordner, 'labor', f));
  assert.match(l('r-1.vorlage.py'), /def ist_gerade\(zahl\):\n {4}return/);
  assert.match(l('tr-2.solution.py'), /def ist_gerade\(zahl\):/);
  assert.doesNotMatch(l('p-1.solution.py'), /ist_gerade/);
});

test('Termin 08: beide 3D-Aufgaben zeigen vorab das Ergebnis', () => {
  for (const id of ['d-1', 'd-2']) {
    assert.match(labor, new RegExp(`id="${id}"[^>]*data-files="\\.\\./assets/py/bauteil3d\\.py"[^>]*>[\\s\\S]*?<Zielbild datei="v08-${id}"`));
    assert.ok(fs.existsSync(path.join(SITE, 'assets', 'img', '3d', `v08-${id}.webp`)), id);
  }
});

test('Termin 08, Baustein lesarten: vier Lesarten eines Bytes', () => {
  const V = require(path.join(SITE, 'assets', 'js', 'explorables-v08.js'));
  assert.deepEqual(V.lesarten(65), { bits: '01000001', ohne: 65, mit: 65, grau: 65, zeichen: 'A' });
  assert.equal(V.lesarten(255).mit, -1);
  assert.equal(V.lesarten(128).mit, -128);
  assert.equal(V.lesarten(127).mit, 127);
  assert.equal(V.lesarten(32).zeichen, 'Leerzeichen');
  assert.equal(V.lesarten(0).zeichen, 'keins');
  assert.equal(V.lesarten(200).zeichen, 'keins');
});

test('Termin 08, Übungen der Theorie: Zahlen stimmen mit der Rechnung überein', () => {
  const u = daten('lesarten.daten.json');
  u.code.forEach((zeile, i) => {
    const n = parseInt(zeile.replace('Byte = ', '').replace(' ', ''), 2), set = u.steps[i].set;
    assert.equal(set['ohne Vorzeichen'], String(n), zeile);
    if (set['mit Vorzeichen']) assert.equal(set['mit Vorzeichen'], String(n >= 128 ? n - 256 : n), zeile);
    if (set['als Zeichen']) assert.equal(set['als Zeichen'], String.fromCharCode(n), zeile);
  });
  const summe = (z) => [...z].reduce((s, c, i) => s + Number(c) * (i % 2 ? 1 : 3), 0);
  const d = daten('pruefziffer.daten.json');
  assert.equal(d.steps[0].set.Summe, String(summe('5042916')));
  assert.equal(d.steps[0].set['Prüfziffer'], String((10 - (summe('5042916') % 10)) % 10));
  ['50429165', '50249165', '50421965', '50429615'].forEach((c, i) => {
    assert.equal(d.steps[i + 1].set.Summe, String(summe(c)), c);
    assert.equal(d.steps[i + 1].set.Rest, String(summe(c) % 10), c);
  });
  /* Beispiel und Vorhersage der Theorie */
  assert.equal(summe('2381746'), 77);
  assert.equal(summe('23817463') % 10, 0);
  assert.deepEqual(['32817463', '28317463', '23187463', '23817643'].map(summe), [82, 70, 66, 76]);
});

test('Termin 08, Quiz der Theorie: vier Fragen, Antworten nachgerechnet', () => {
  const theorie = fragen(lerneinheit, 'v08');
  assert.equal(theorie.length, 4);
  const antwort = (id) => /antwort="([^"]+)"/.exec(theorie.find((f) => f[1].includes(`id="${id}"`))[1])[1];
  for (const f of theorie) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) assert.equal((f[2].match(/^- \[x\]/gm) || []).length, 1, f[1]);
    assert.ok(!/\d/.test(/titel="([^"]+)"/.exec(f[1])[1]), 'keine Zahl im Titel: ' + f[1]);
  }
  assert.equal(antwort('rest-kekse'), String(23 % 4));
  assert.equal(antwort('pruefziffer-rechnen'), '9');
});

test('Termin 08, Ablaufplan: vier Zeilen je höchstens 30 Wörter, höchstens zwei Streichungen', () => {
  const dozent = /<Dozent[^>]*>([\s\S]*?)<\/Dozent>/.exec(lerneinheit)[1];
  const zeilen = dozent.split('\n').filter((z) => /^\d\. /.test(z));
  assert.equal(zeilen.length, 4);
  for (const z of zeilen) {
    const worte = z.replace(/^\d\. /, '').replace(/\]\([^)]*\)/g, ']').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
    assert.ok(worte.length <= 30, `${worte.length} Wörter: ${z}`);
  }
  assert.match(dozent, /\*\*Wird es knapp\*\*/);
  assert.ok((dozent.match(/^- /gm) || []).length <= 2);
});

test('Termin 08, Schreibregeln: keine alten Wörter, keine Zeitangaben, kein Gedankenstrich, Codezeilen kurz', () => {
  for (const t of [lerneinheit, labor]) {
    const s = sichtbar(t).replace(/<\/?(Labor|Lerneinheit)\b[^>]*>/g, '').replace(/<(Station|Uebung|Frage|Aufgabe)\b[^>]*?id="[^"]*"/g, '');
    assert.doesNotMatch(s, /Teil [AB]\b|Training\b|Knobelaufgabe|\bLabor\b|Lerneinheit [^n]|Vertiefung|Minuten? dauert|Pause| – /);
  }
  const dateien = fs.readdirSync(path.join(ordner, 'labor')).filter((f) => f.endsWith('.vorlage.py'));
  for (const f of dateien) for (const z of lies(path.join(ordner, 'labor', f)).split('\n')) assert.ok(z.length <= 60, f + ': ' + z);
});

test('Termin 08: Videos vorhanden', () => {
  const namen = [...labor.matchAll(/<Video name="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(namen, ['v08-theorie', 'v08-beispiel', 'v08-python']);
  for (const n of namen) assert.ok(fs.existsSync(path.join(SITE, 'assets', 'video', n + '.mp4')), n);
});
