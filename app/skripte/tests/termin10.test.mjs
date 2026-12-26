/* Selbsttest Termin 10 (npm run selbsttest): Speicher, Komprimieren, Zahlenraten fertig.
   Prüft die Aufgabenliste, Kurz-Karten, Zielbild, Übungen und Quizfragen gegen die Rechnung, die Lager, die Schreibregeln und
   den Ablaufplan. Fehlerbilder und Varianten der Aufgaben laufen in ausgabe-pruefung.test.mjs, die Bausteine in
   explorables-v10.test.mjs. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { APP, SITE } from '../../src/lib/pfade.mjs';

const ordner = path.join(APP, 'inhalte', 'v10');
const lies = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const theorie = lies(path.join(ordner, 'lerneinheit.mdx'));
const labor = lies(path.join(ordner, 'labor.mdx'));
const daten = (ort, name) => JSON.parse(lies(path.join(ordner, ort, name)));
const ohneDozent = theorie.replace(/<Dozent[\s\S]*<\/Dozent>/, '');

test('Termin 10: zehn Aufgaben in einer Liste, von leicht nach schwer', () => {
  const stationen = [...labor.matchAll(/<Station id="([^"]+)" titel="[^"]+" sterne="(\d)">([\s\S]*?)<\/Station>/g)];
  const ids = (text) => [...text.matchAll(/<Aufgabe [^>]*id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(stationen.map((m) => [m[1], ids(m[3]).join(), Number(m[2])]), [
    ['a-stufe2', 'w-stufe2', 1], ['a-stufe3', 'w-stufe3', 2], ['t-3', 'tr-3', 2], ['a-waermer', 'r-1', 2], ['a-palette', 'd-1', 3],
    ['a-stufe4', 'w-stufe4', 3], ['t-5', 'tr-5', 3], ['a-raet', 'w-raet', 3], ['roboter-1', 'rw-1', 3], ['roboter-2', 'rw-2', 4]]);
  assert.equal((labor.match(/<Station /g) || []).length, 10);
  assert.doesNotMatch(labor, /<(Extra|Knobel|Roboterauftrag|Quiz|Syntaxkarte)\b/);
  assert.deepEqual(ids(theorie), ['u-groessen', 'lauflaenge']);
  assert.match(theorie, /<Uebung id="u-speichergroessen"[^>]*teil="A"/);
  assert.match(theorie, /<Uebung id="u-lauflaenge"[^>]*teil="B"/);
});

test('Termin 10: Ladeketten, auch für Termin 12', () => {
  assert.match(labor, /id="w-stufe3" data-mode="programm" data-start-aus="w-stufe2"/);
  assert.match(labor, /id="w-stufe4" data-mode="programm" data-start-aus="w-stufe3"/);
});

test('Termin 10: der neue Stoff steht als „Kurz erklärt“ in der Aufgabe, die ihn braucht', () => {
  const titel = { 'a-stufe2': 'while mit Eingabe', 'a-stufe3': 'Mitzählen', 'a-palette': 'and in der while-Bedingung', 't-5': 'Noch einmal?', 'a-raet': 'Immer die Mitte' };
  for (const [id, t] of Object.entries(titel)) {
    const s = new RegExp(`<Station id="${id}"[\\s\\S]*?</Station>`).exec(labor)[0];
    assert.ok(s.includes(`<Kurz titel="${t}">`), id);
    assert.ok(s.indexOf('</Kurz>') < s.indexOf('<Aufgabe'), id + ': Erklärung vor der Aufgabe');
  }
  assert.equal((labor.match(/<Kurz /g) || []).length, 5);
  assert.match(labor, /<Kurz titel="Immer die Mitte">[\s\S]*?<Explorable name="halbieren"[\s\S]*?<\/Kurz>/);
  /* „Noch einmal?“ verlangt Dein Spiel nicht, es wird erst danach erklärt */
  assert.doesNotMatch(/<Aufgabe [^>]*id="w-stufe4"[\s\S]*?<\/Aufgabe>/.exec(labor)[0], /Noch einmal/);
});

test('Termin 10: die 3D-Aufgabe zeigt vorab das Ergebnis, die Rechnung stimmt', () => {
  assert.match(labor, /id="d-1"[^>]*data-files="\.\.\/assets\/py\/bauteil3d\.py"[^>]*>[\s\S]*?<Zielbild datei="v10-d-1"/);
  assert.ok(fs.existsSync(path.join(SITE, 'assets', 'img', '3d', 'v10-d-1.webp')));
  const stapel = (grenze) => { let d = 200, h = 0, l = 0; const m = () => (3.14 * d * d / 4 * 20 / 1000) * 7.85 / 1000; while (l + m() <= grenze && h < 300) { l += m(); h += 20; d *= 0.9; } return [h, l.toFixed(1)]; };
  assert.deepEqual(stapel(19), [120, '18.6']);
  assert.deepEqual(stapel(16.95), [100, '16.9']);
  assert.deepEqual([stapel(8.8)[0], stapel(9.1)[0], stapel(12)[0], stapel(12.3)[0]], [20, 40, 40, 60]);
  assert.deepEqual([stapel(4)[0], stapel(26)[0], stapel(100)[0]], [0, 300, 300]);
});

test('Termin 10, Übungen der Theorie: Zahlen stimmen mit der Rechnung überein', () => {
  assert.deepEqual(daten('lerneinheit', 'u-groessen.daten.json').steps.map((s) => s.set.Antwort),
    [3 * 1000, 2 * 1000, (4 * 1000) / 5, 2 * 1000].map(String));
  const lauf = (z) => { const out = []; let cur = '0', n = 0; for (const c of z) { if (c === cur) n += 1; else { out.push(n); cur = c; n = 1; } } out.push(n); return out; };
  const herz = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000'].map(lauf);
  assert.equal(herz.flat().length, 21);
  assert.equal(lauf('10101010').length, 9);
  assert.equal(4 * lauf('10101010').length + 4 * lauf('01010101').length, 68);
  assert.deepEqual(lauf('00111100'), [2, 4, 2]);
  assert.deepEqual(daten('lerneinheit', 'lauflaenge.daten.json').steps.map((s) => s.set.Zahlen), ['9', '8', '68', '21']);
});

test('Termin 10, Quiz der Theorie: vier Fragen, Antworten nachgerechnet', () => {
  const t = [...new RegExp('<Quiz id="v10">([\\s\\S]*?)</Quiz>').exec(theorie)[1].matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)];
  assert.equal(t.length, 4);
  for (const f of t) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) assert.equal((f[2].match(/^- \[x\]/gm) || []).length, 1, f[1]);
    assert.ok(!/\d/.test(/titel="([^"]+)"/.exec(f[1])[1]), 'keine Zahl im Titel: ' + f[1]);
  }
  const antwort = (id) => /antwort="([^"]+)"/.exec(t.find((f) => f[1].includes(`id="${id}"`))[1])[1];
  assert.equal(antwort('fotos-auf-dem-stick'), String(2000 / 4));
  assert.equal(antwort('kuerzere-dateien'), String(2 ** 4 - 1));
  assert.equal(parseInt('00101100', 2), 0x2c);
});

test('Termin 10, Wärmer, kälter: drei Lager mit Schildern, die die Entfernung zum Paket nennen', () => {
  const lager = ['a', 'b', 'c'].map((n) => {
    const [raster, schilder] = lies(path.join(ordner, 'labor', `r-1.${n}.welt.txt`)).trim().split('\n\n');
    const reihe = raster.split('\n')[1];
    const paket = reihe.indexOf('P') + 1;
    for (const z of schilder.split('\n')) {
      const [, s, wert] = /^(\d+),2 = (\d+)$/.exec(z);
      assert.equal(Number(wert), Math.abs(Number(s) - paket), n + ' ' + z);
    }
    assert.equal(schilder.split('\n').length, reihe.length - 2, n + ': jedes freie Feld hat ein Schild');
    assert.ok(reihe.length <= 12, n);
    return paket - (reihe.indexOf('>') + 1);
  });
  assert.ok(lager[0] > 1 && lager[1] < -1 && Math.abs(lager[2]) === 1, 'vorn, hinten, direkt daneben: ' + lager);
  assert.match(labor, /<Roboter welt="labor\/r-1\.a\.welt\.txt labor\/r-1\.b\.welt\.txt labor\/r-1\.c\.welt\.txt" \/>/);
});

test('Termin 10, jede Programmieraufgabe: mindestens zwei falsche und eine andere richtige Fassung', () => {
  const dateien = fs.readdirSync(path.join(ordner, 'labor'));
  for (const id of ['w-stufe2', 'w-stufe3', 'r-1', 'd-1', 'w-stufe4', 'tr-5', 'w-raet', 'rw-1', 'rw-2']) {
    assert.ok(dateien.filter((d) => d.startsWith(id + '.falsch-')).length >= 2, id);
    assert.ok(dateien.includes(id + '.variante-1.py'), id);
  }
});

test('Termin 10, Ablaufplan: vier Zeilen je höchstens 30 Wörter, höchstens zwei Streichungen, keine toten Anker', () => {
  const dozent = /<Dozent[^>]*>([\s\S]*?)<\/Dozent>/.exec(theorie)[1];
  const zeilen = dozent.split('\n').filter((z) => /^\d\. /.test(z));
  assert.equal(zeilen.length, 4);
  for (const z of zeilen) {
    const text = z.replace(/^\d\. /, '').replace(/\]\([^)]*\)/g, ']').replace(/[*`[\]„“]/g, '');
    const n = text.split(/\s+/).filter(Boolean).length;
    assert.ok(n <= 30, n + ' Wörter: ' + text);
  }
  assert.ok((dozent.split('**Wird es knapp**')[1].match(/^- /gm) || []).length <= 2);
  assert.match(dozent, /Geheimbotschaften/);
  for (const [, datei, anker] of dozent.matchAll(/\]\((v10[^)#]+)#([^)]+)\)/g)) {
    const quelle = datei === 'v10-labor.html' ? labor : theorie;
    assert.ok(quelle.includes(`id="${anker}"`), datei + '#' + anker);
  }
});

test('Termin 10, Schreibregeln: keine Zeichen-Themen, keine alten Wörter, keine Zeitangaben, kein Gedankenstrich', () => {
  /* Kopfdaten, Attribute und Dateipfade sind nicht sichtbar */
  const sichtbar = (ohneDozent + labor).replace(/^---[\s\S]*?^---$/gm, '').replace(/<\/?(Lerneinheit|Labor)\b[^>]*>/g, '')
    .replace(/(lerneinheit|datei)="[^"]*"/g, '');
  assert.ok(!/\bord\(|\bchr\(|ASCII|Zeichen sind Zahlen/.test(sichtbar), 'kommt erst im nächsten Termin');
  assert.ok(!/Teil [AB]\b|Training|Knobelaufgabe|\bLabor\b|Lerneinheit|Vertiefung|Praxisphase/.test(sichtbar));
  assert.ok(!/\d+ Minuten lang|Pause/.test(sichtbar));
  assert.ok(!/ [—–] /.test(theorie + labor));
  assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(theorie + labor));
});
