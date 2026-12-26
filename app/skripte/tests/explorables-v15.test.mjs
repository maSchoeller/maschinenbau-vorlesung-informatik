/* Selbsttest Termin 15: Rechenkern der Bausteine tabelle und datei (site/assets/js/explorables-v15.js).
   Das Verhalten im Browser (Ausgangszustand ohne Lösung, Tastatur, Ansagen) prüft pruefe-v15.mjs an der gebauten Seite. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { SITE } from '../../src/lib/pfade.mjs';

const V = createRequire(path.join(SITE, 'assets', 'js', 'x.js'))('./explorables-v15.js');
const keinStrich = (s) => assert.ok(!/[–—]/.test(s), 'kein Gedankenstrich: ' + s);
const fahrten = (spalte, vergleich, wert) => V.frage({ spalte, vergleich, wert }).map((z) => z.fahrt);

test('tabelle: Kundennummern sind eindeutig, jede Fahrt gehört zu einem Kunden, Tom ist nie gefahren', () => {
  const nummern = V.KUNDEN.map((k) => k.kunde);
  assert.equal(new Set(nummern).size, nummern.length);
  assert.ok(V.FAHRTEN.every((f) => nummern.includes(f.kunde)));
  assert.deepEqual(V.namen(V.FAHRTEN), ['Ben', 'Lena', 'Mia']);
});

test('tabelle: Bedingungen liefern die richtigen Zeilen, auch keine', () => {
  assert.deepEqual(fahrten('minuten', '>', 20), [102, 104, 106]);
  assert.deepEqual(fahrten('minuten', '<', 12), [103]);
  assert.deepEqual(fahrten('kunde', '==', 2), [101, 103, 106]);
  assert.deepEqual(fahrten('preis', '==', 3.4), [101]);
  assert.deepEqual(fahrten('preis', '>', 100), []);
});

test('tabelle: Eingaben mit Punkt oder Komma sind Zahlen, anderes nicht', () => {
  assert.deepEqual(['20', ' 3,40 ', '-1.5', '', 'zwanzig', '3.', '1e3'].map(V.zahl), [20, 3.4, -1.5, null, null, null, null]);
});

test('tabelle: Sätze nennen Bedingung, Treffer und Namen, der Ausgangssatz verrät nichts', () => {
  const f = { spalte: 'minuten', vergleich: '>', wert: 20 };
  assert.equal(V.satzFrage(f, V.frage(f), true), 'minuten > 20: 3 Treffer, Fahrten 102, 104, 106. Namen: Lena, Mia, Ben.');
  const g = { spalte: 'minuten', vergleich: '<', wert: 10 };
  assert.equal(V.satzFrage(g, V.frage(g), false), 'minuten < 10: 1 Treffer, Fahrt 103.');
  const k = { spalte: 'preis', vergleich: '>', wert: 50 };
  assert.match(V.satzFrage(k, V.frage(k), true), /kein Treffer/);
  assert.ok(!/\d/.test(V.FRAGE_START));
  [V.FRAGE_START, V.MELDUNG_ZAHL, V.satzFrage(f, V.frage(f), true)].forEach(keinStrich);
});

test('datei: die Zeilen sind der Anfang von kuehlschrank.txt', () => {
  const datei = fs.readFileSync(path.join(SITE, 'assets', 'data', 'v15', 'kuehlschrank.txt'), 'utf8').trim().split(/\r?\n/);
  assert.deepEqual(V.DATEI, datei.slice(0, V.DATEI.length));
});

test('datei: Liste mit float und ohne, Schritt für Schritt', () => {
  assert.equal(V.liste(0, true), '[]');
  assert.equal(V.liste(2, true), '[5.1, 4.8]');
  assert.equal(V.liste(5, true), '[5.1, 4.8, 5.3, 4.9, 48.0]');
  assert.equal(V.liste(2, false), "['5.1\\n', '4.8\\n']");
  assert.equal(V.programm(true)[3].trim(), 'werte.append(float(zeile))');
  assert.equal(V.programm(false)[3].trim(), 'werte.append(zeile)');
});

test('datei: Sätze erklären die Zeile, das Ende wird genannt', () => {
  assert.equal(V.satzZeile(1, true), "Zeile 1 ist der Text '5.1\\n'. float macht daraus die Zahl 5.1.");
  assert.match(V.satzZeile(1, false), /als Text\.$/);
  assert.match(V.satzZeile(5, true), /letzte Zeile, die Schleife endet\.$/);
  assert.equal(V.satzZeile(0, true), V.DATEI_START);
  for (let n = 0; n <= 5; n++) { keinStrich(V.satzZeile(n, true)); keinStrich(V.satzZeile(n, false)); }
});
