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

test('Termin 06: Stationen in der Reihenfolge des Feinentwurfs, neun gezählte Aufgaben, fünf Extra', () => {
  const stationen = [...labor.matchAll(/<(Station|Extra) id="([^"]+)"[^>]*?>/g)];
  assert.deepEqual(stationen.map((m) => m[2]), ['a-auftakt', 'a-schritt', 't-3', 'a-doppel', 'a-fegen', 'a-saeulen', 'a-flagge', 'a-check', 'a-plan', 't-5', 'a-aufwand', 't-7', 'x-schach', 'kn-1', 'kn-2']);
  assert.deepEqual(stationen.filter((m) => m[1] === 'Extra').map((m) => m[2]), ['a-aufwand', 't-7', 'x-schach', 'kn-1', 'kn-2']);
  assert.deepEqual(ids(lerneinheit), ['hexzahlen', 'w-bits', 'feld-fehler']);
  assert.deepEqual(ids(labor).filter((x) => !/^rw-/.test(x)), ['tr-3', 'w-sitze', 'r-1', 'w-3d', 'r-2', 'w-plan', 'tr-5', 'w-aufwand', 'tr-7', 'r-3', 'k-1', 'k-2']);
  assert.match(labor, /<Aufgabe art="trace" id="w-sitze" data-count="0">/, 'Verfolgen in der Lernstation zählt nicht');
  assert.match(lerneinheit, /<Uebung id="u-hex"[^>]*teil="A"/);
  assert.match(lerneinheit, /<Uebung id="u-bits"[^>]*teil="A"/);
  assert.match(lerneinheit, /<Uebung id="u-paritaet"[^>]*teil="B"/);
  const teilB = stationen.filter((m) => /teil="B"/.test(m[0])).map((m) => m[2]);
  assert.deepEqual(teilB, ['a-plan', 't-5']);
});

test('Termin 06, Lernstationen: Beispiel mit Vorhersage, Baustein, Syntaxkarte; die innere Schleife erst verfolgen', () => {
  for (const [id, baustein] of [['a-schritt', 'sprung'], ['a-doppel', 'doppelschleife']]) {
    const s = new RegExp(`<Station id="${id}"[^>]*art="lernen"[\\s\\S]*?</Station>`).exec(labor)[0];
    const stellen = ['<Vorhersage>', `<Explorable name="${baustein}"`, '<Syntaxkarte'].map((t) => s.indexOf(t));
    assert.ok(stellen.every((x) => x > 0) && stellen[0] < stellen[1] && stellen[1] < stellen[2], id + ': ' + stellen);
    assert.match(s, /```python data-run="nach-antwort"/, id);
    assert.match(s, /<Ohne>[\s\S]+<\/Ohne>/, id);
  }
  assert.ok(labor.indexOf('id="w-sitze"') < labor.indexOf('id="r-1"'), 'erst verfolgen, dann schreiben');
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

test('Termin 06, Quiz: fünf, vier und drei Fragen, genau eine Antwort richtig, Antworten nachgerechnet', () => {
  const fragen = (text, id) => [...new RegExp(`<Quiz id="${id}">([\\s\\S]*?)</Quiz>`).exec(text)[1].matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)];
  const theorie = fragen(lerneinheit, 'v06'), auftakt = fragen(labor, 'v06-auftakt'), p = fragen(labor, 'v06-p');
  assert.deepEqual(theorie.map((f) => /id="([^"]+)"/.exec(f[1])[1]), ['binaer-hex', 'hex-dezimal', 'farbe', 'fehler-im-feld', 'xor-verstehen']);
  assert.deepEqual(p.map((f) => /id="([^"]+)"/.exec(f[1])[1]), ['durchlaeufe', 'doppelschleife', 'abhaengige-schleife']);
  assert.equal(auftakt.length, 4);
  for (const f of [...theorie, ...auftakt, ...p]) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) assert.equal((f[2].match(/^- \[x\]/gm) || []).length, 1, f[1]);
    assert.ok(!/\d/.test(/titel="([^"]+)"/.exec(f[1])[1]), 'keine Zahl im Titel: ' + f[1]);
  }
  const antwort = (liste, id) => /antwort="([^"]+)"/.exec(liste.find((f) => f[1].includes(`id="${id}"`))[1])[1];
  assert.equal(antwort(theorie, 'hex-dezimal'), String(0x5d));
  assert.equal(antwort(auftakt, 'summe-lesen'), String(range(1, 4).reduce((s, i) => s + i * 2, 0)));
  assert.equal(antwort(auftakt, 'range-zaehlen'), String(range(2, 5).length));
  assert.equal(antwort(auftakt, 'byte-lesen'), String(byte('0000 1101')));
  assert.equal(antwort(p, 'durchlaeufe'), String(range(1, 20, 4).length));
  assert.equal(antwort(p, 'doppelschleife'), String(range(1, 4).flatMap((i) => range(1, 5).filter((j) => i * j >= 6)).length));
  assert.equal(antwort(p, 'abhaengige-schleife'), String(range(0, 4).flatMap((a) => range(a, 4)).length));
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

test('Termin 06: Roboteraufgaben haben zwei Lager, die sich bauen lassen, höchstens 5 Zeilen hoch', () => {
  for (const id of ['r-1', 'r-2', 'r-3']) {
    const welten = [`${id}.a.welt.txt`, `${id}.b.welt.txt`];
    assert.ok(labor.includes(`<Roboter welt="labor/${welten[0]} labor/${welten[1]}" />`), id);
    assert.match(mdxZuHtml(`<Roboter welt="${welten.join(' ')}" />\n`, { ordner: path.join(ordner, 'labor') }), /k-roboter/);
    for (const w of welten) {
      const z = lies(path.join(ordner, 'labor', w)).trim().split('\n');
      assert.ok(z.length <= 5 && z[0].length <= 12, w);
    }
  }
});

test('Termin 06: jede Code-Aufgabe hat mindestens zwei falsche Fassungen und eine zweite richtige', () => {
  const dateien = fs.readdirSync(path.join(ordner, 'labor'));
  for (const id of ['tr-3', 'r-1', 'w-3d', 'r-2', 'tr-5', 'w-aufwand', 'tr-7', 'r-3', 'k-1', 'k-2']) {
    assert.ok(dateien.filter((f) => f.startsWith(id + '.falsch-')).length >= 2, id);
    assert.ok(dateien.includes(id + '.variante-1.py'), id);
  }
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
