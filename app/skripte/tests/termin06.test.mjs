/* Selbsttest Termin 06 (npm run selbsttest): Hexadezimal, XOR, Schleife in Schleife.
   Prüft die Reihenfolge und Zählung der Aufgaben, die Daten der Übungen gegen die Rechnung, die Quizantworten,
   die Schreibregeln und den Ablaufplan. Fehlerbilder und Varianten der Aufgaben laufen in ausgabe-pruefung.test.mjs. Die Bausteine prüft explorables-v06.test.mjs. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { WURZEL, APP, SITE } from '../../src/lib/pfade.mjs';
import { mdxZuHtml } from '../../src/lib/mdx/kompilieren.mjs';

const ordner = path.join(APP, 'inhalte', 'v06');
const lies = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const lerneinheit = lies(path.join(ordner, 'lerneinheit.mdx'));
const labor = lies(path.join(ordner, 'labor.mdx'));
const daten = (ort, name) => JSON.parse(lies(path.join(ordner, ort, name)));
const ids = (text) => [...text.matchAll(/<Aufgabe [^>]*id="([^"]+)"/g)].map((m) => m[1]);
const range = (start, stopp, schritt = 1) => { const r = []; for (let i = start; schritt > 0 ? i < stopp : i > stopp; i += schritt) r.push(i); return r; };
const HEX = '0123456789ABCDEF';
const zuHex = (n) => HEX[n >> 4] + HEX[n & 15];
const zuBinaer = (n) => n.toString(2).padStart(8, '0').replace(/^(.{4})/, '$1 ');
const byte = (t) => parseInt(t.replace(' ', ''), 2);

test('Termin 06: neun Aufgaben in einer Liste, von leicht nach schwer', () => {
  const stationen = [...labor.matchAll(/<Station id="([^"]+)" titel="[^"]+" sterne="(\d)">([\s\S]*?)<\/Station>/g)];
  assert.deepEqual(stationen.map((m) => [m[1], ids(m[3]).join(), Number(m[2])]), [
    ['t-3', 'tr-3', 1], ['a-doppel', 'w-sitze', 2], ['a-plan', 'w-plan', 2], ['a-leiter', 'd-1', 2], ['t-5', 'tr-5', 2],
    ['a-halle', 'd-2', 3], ['roboter-1', 'rw-1', 3], ['t-7', 'tr-7', 4], ['roboter-2', 'rw-2', 4]]);
  assert.equal((labor.match(/<Station /g) || []).length, 9);
  assert.doesNotMatch(labor, /<(Extra|Knobel|Roboterauftrag|Quiz)\b|data-count/);
  assert.deepEqual(ids(lerneinheit), ['hexzahlen', 'w-bits', 'feld-fehler']);
  assert.match(lerneinheit, /<Uebung id="u-hex"[^>]*teil="A"/);
  assert.match(lerneinheit, /<Uebung id="u-bits"[^>]*teil="A"/);
  assert.match(lerneinheit, /<Uebung id="u-paritaet"[^>]*teil="B"/);
});

test('Termin 06: der neue Stoff steht als „Kurz erklärt“ in der Aufgabe, die ihn braucht', () => {
  for (const [id, titel, baustein] of [['t-3', 'range mit Schrittweite', 'sprung'], ['a-doppel', 'Schleife in Schleife', 'doppelschleife']]) {
    const s = new RegExp(`<Station id="${id}"[\\s\\S]*?</Station>`).exec(labor)[0];
    const kurz = new RegExp(`<Kurz titel="${titel}">([\\s\\S]*?)</Kurz>`).exec(s);
    assert.ok(kurz, id);
    assert.ok(kurz.index < s.indexOf('<Aufgabe'), id + ': Erklärung vor der Aufgabe');
    assert.ok(kurz[1].indexOf('```python') < kurz[1].indexOf(`<Explorable name="${baustein}"`), id);
    assert.ok((kurz[1].match(/^- /gm) || []).length <= 4, id);
  }
  assert.equal((labor.match(/<Kurz /g) || []).length, 2);
  /* das Beispiel zur Schrittweite ist nicht schon der reparierte Countdown */
  assert.doesNotMatch(labor, /range\(\w+, 0, -1\)/);
});

test('Termin 06: beide 3D-Aufgaben zeigen vorab das Ergebnis', () => {
  for (const id of ['d-1', 'd-2']) {
    assert.match(labor, new RegExp(`id="${id}"[^>]*data-files="\\.\\./assets/py/bauteil3d\\.py"[^>]*>[\\s\\S]*?<Zielbild datei="v06-${id}"`));
    assert.ok(fs.existsSync(path.join(SITE, 'assets', 'img', '3d', `v06-${id}.webp`)), id);
  }
});

test('Termin 06, Übungen: Zahlen stimmen mit der Rechnung überein', () => {
  const h = daten('lerneinheit', 'hex-uebung.daten.json');
  assert.deepEqual(h.steps.map((s) => s.set.Ergebnis), [zuHex(byte('0110 1110')), zuBinaer(0xd4), String(0xb3), zuHex(100)]);
  const b = daten('lerneinheit', 'w-bits.daten.json');
  const a = byte('0110 1001'), s = byte('1010 1100');
  assert.deepEqual(b.steps.map((x) => x.set.Ergebnis), [a & s, a | s, a ^ s, byte('1100 0101') ^ s].map(zuBinaer));
  assert.ok(!h.steps.some((s) => s.set.Ergebnis.length > 4 && lerneinheit.includes(s.set.Ergebnis)), 'Ergebnis steht schon im Text darüber');
  assert.ok(!b.code.join(' ').includes(b.steps[2].set.Ergebnis), 'Zeile 4 verrät das Ergebnis von Zeile 3 nicht');
  const f = daten('lerneinheit', 'feld.daten.json');
  const par = (xs) => xs.reduce((x, y) => x ^ y, 0);
  f.code.forEach((z, i) => {
    const w = Object.fromEntries([...z.matchAll(/(\w+) = ([01 ]+?)(?:,|$)/g)].map((m) => [m[1], [...m[2].replace(/\s/g, '')].map(Number)]));
    const F = [w.Z1, w.Z2, w.Z3, w.Z4, w.P];
    const zeile = F.map(par).indexOf(1) + 1, spalte = [0, 1, 2, 3, 4].map((c) => par(F.map((r) => r[c]))).indexOf(1) + 1;
    assert.deepEqual(f.steps[i].set, { Zeile: String(zeile), Spalte: String(spalte), Wert: String(1 - F[zeile - 1][spalte - 1]) });
  });
  const t = daten('labor', 'a-doppel.daten.json');
  const soll = [];
  for (const r of range(1, 3)) { soll.push({ r: String(r) }); for (const p of range(1, 3)) soll.push({ p: String(p) }, String(r * 10 + p)); }
  assert.deepEqual(t.steps.map((x) => x.set || x.out), soll);
});

test('Termin 06, Tabellen und Schaubild der Theorie sind nachgerechnet', () => {
  for (let n = 0; n < 16; n++) assert.ok(lerneinheit.includes(`<td>${n.toString(2).padStart(4, '0')}</td>`), 'Vierergruppe ' + n);
  assert.equal(zuHex(byte('1110 0010')), 'E2');
  assert.equal(0xe2, 14 * 16 + 2);
  assert.equal(zuBinaer(200), '1100 1000');
  assert.equal(zuHex(200), 'C8');
  assert.equal(2 ** 5, 32);
  const par = (xs) => xs.reduce((a, b) => a ^ b, 0);
  const A = [[1, 0, 1, 1], [0, 1, 1, 0], [1, 1, 0, 0], [0, 0, 1, 0]];
  assert.deepEqual(A.map(par), [1, 0, 0, 1]);
  assert.deepEqual([0, 1, 2, 3].map((c) => par(A.map((r) => r[c]))), [0, 0, 1, 1]);
  for (const f of ['v06-paritaet-feld.svg', 'v06-paritaet-fehler.svg']) {
    assert.ok(lerneinheit.includes(f));
    assert.match(lies(path.join(SITE, 'assets', 'img', f)), /<title id="t">[^<]+<\/title>/);
  }
});

test('Termin 06, Quiz der Theorie: fünf Fragen, genau eine Antwort richtig, Antworten nachgerechnet', () => {
  const theorie = [...new RegExp('<Quiz id="v06">([\\s\\S]*?)</Quiz>').exec(lerneinheit)[1].matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)];
  assert.deepEqual(theorie.map((f) => /id="([^"]+)"/.exec(f[1])[1]), ['binaer-hex', 'hex-dezimal', 'farbe', 'fehler-im-feld', 'xor-verstehen']);
  for (const f of theorie) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) assert.equal((f[2].match(/^- \[x\]/gm) || []).length, 1, f[1]);
    assert.ok(!/\d/.test(/titel="([^"]+)"/.exec(f[1])[1]), 'keine Zahl im Titel: ' + f[1]);
  }
  assert.equal(/antwort="([^"]+)"/.exec(theorie[1][1])[1], String(0x5d));
  assert.equal(zuHex(byte('1001 1110')), '9E');
});

test('Termin 06, Ablaufplan: vier Zeilen je höchstens 30 Wörter, höchstens zwei Streichungen', () => {
  const dozent = /<Dozent[^>]*>([\s\S]*?)<\/Dozent>/.exec(lerneinheit)[1];
  const [plan, knapp] = dozent.split('**Wird es knapp**');
  const zeilen = plan.split('\n').filter((z) => /^\d\. /.test(z));
  assert.equal(zeilen.length, 4);
  for (const z of zeilen) {
    const woerter = z.replace(/^\d\. /, '').replace(/\]\([^)]*\)/g, '').replace(/[*`[\]]/g, '').split(/\s+/).filter(Boolean);
    assert.ok(woerter.length <= 30, woerter.length + ' Wörter: ' + z);
  }
  assert.ok(knapp.split('\n').filter((z) => z.startsWith('- ')).length <= 2);
});

test('Termin 06, Schreibregeln: keine Pausen, alten Wörter, Gedankenstriche, Zeitangaben oder späteren Befehle', () => {
  for (const [name, text] of [['Theorie', lerneinheit], ['Programmieren', labor]]) {
    const sichtbar = text.replace(/<Dozent[\s\S]*<\/Dozent>/, '');
    assert.doesNotMatch(sichtbar, / — | – /, name);
    const worte = sichtbar.replace(/<\/?(Labor|Lerneinheit|Weiter)\b[^>]*>/g, '').replace(/\]\([^)]*\)/g, ']').replace(/\.\.\/assets\/[^\s]+/g, '');
    assert.doesNotMatch(worte, /Teil [AB]\b|Training|Knobelaufgabe|Vertiefung|Pause|\bLabor\b|\bLerneinheit\b/, name);
    assert.doesNotMatch(sichtbar, /\d+ Minuten lang|Bearbeitungszeit/, name);
  }
  for (const f of fs.readdirSync(path.join(ordner, 'labor')).filter((n) => n.endsWith('.py') && !n.includes('.tests.'))) {
    const code = lies(path.join(ordner, 'labor', f)).replace(/f?"[^"]*"/g, '""').replace(/#.*$/gm, '');
    assert.ok(!/%|\/\/|\bdef\b|\bnot\b|\bbreak\b|\bTrue\b|\bsage\(|\blies\(/.test(code), f);
  }
});

test('Termin 06: die Lager lassen sich bauen, höchstens 12 Felder breit', () => {
  for (const id of ['rw-1', 'rw-2']) {
    const welten = new RegExp(`<Roboter welt="(labor/${id}\\.[^"]+)"`).exec(labor)[1].split(' ');
    assert.ok(welten.length >= 2, id);
    assert.match(mdxZuHtml(`<Roboter welt="${welten.join(' ')}" />\n`, { ordner }), /k-roboter/);
    for (const w of welten) assert.ok(lies(path.join(ordner, w)).trim().split('\n')[0].length <= 12, w);
  }
});

test('Termin 06: jede Code-Aufgabe hat falsche Fassungen und zweite richtige, keine Datei bleibt ungenutzt', () => {
  const dateien = fs.readdirSync(path.join(ordner, 'labor'));
  for (const id of ['tr-3', 'd-1', 'tr-5', 'd-2', 'rw-1', 'tr-7', 'rw-2']) {
    const neu = /^d-/.test(id);
    assert.ok(dateien.filter((f) => f.startsWith(id + '.falsch-')).length >= (neu ? 3 : 2), id);
    assert.ok(dateien.filter((f) => f.startsWith(id + '.variante-')).length >= (neu ? 2 : 1), id);
  }
  const erlaubt = new Set(['tr-3', 'd-1', 'd-2', 'tr-5', 'rw-1', 'rw-2', 'tr-7', 'w-plan', 'a-doppel']);
  assert.deepEqual(dateien.filter((f) => !erlaubt.has(f.split('.')[0])), []);
});

test('Termin 06: Adresse im Kurs, Videos vorhanden', () => {
  const yaml = lies(path.join(WURZEL, 'app', 'kurs.yaml'));
  assert.match(yaml, /nr: 6,[^\n]*lektion: V06/);
  assert.match(yaml, /lerneinheit: v06-hexadezimal-xor-und-schleifen\.html/);
  assert.match(yaml, /labor: v06-labor\.html/);
  assert.match(yaml.split('nr: V06')[1], /python: \["range\(start, stopp, schritt\)", "Schleife in Schleife"\]/);
  const videos = [...(lerneinheit + labor).matchAll(/<Video name="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(videos, ['v06-theorie', 'v06-python', 'v06-beispiel']);
  for (const v of videos) assert.ok(fs.existsSync(path.join(SITE, 'assets', 'video', v + '.mp4')), v);
});

test('aufgaben.js: „keine Ausgabe“ erscheint nicht, wenn der Lauf 3D, Bild oder Tabelle erzeugt hat', () => {
  const src = fs.readFileSync(path.join(WURZEL, 'site', 'assets', 'js', 'aufgaben.js'), 'utf8');
  const m = src.match(/function reicheAusgabe\(out\) \{[\s\S]*?\n    \}\n/);
  assert.ok(m, 'Funktion reicheAusgabe fehlt');
  const reich = new Function(m[0] + '; return reicheAusgabe;')();
  const knoten = (treffer) => ({ querySelector: (sel) => (treffer.some((t) => sel.includes(t)) ? {} : null) });
  assert.equal(reich(null), false);
  assert.equal(reich(knoten([])), false, 'ohne alles: Hinweis zeigen');
  assert.equal(reich(knoten(['canvas'])), true, 'Bild in der Textausgabe');
  const aussen = knoten([]); aussen._kRich = knoten(['k-rich__3d']);
  assert.equal(reich(aussen), true, '3D-Vorschau im eigenen Bereich hinter der Textausgabe');
  assert.equal((src.match(/reicheAusgabe\(ui\.out\)/g) || []).length, 2, 'beide Läufe (Terminal und normal) prüfen die reiche Ausgabe');
});
