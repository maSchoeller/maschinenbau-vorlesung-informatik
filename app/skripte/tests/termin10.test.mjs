/* Selbsttest Termin 10 (npm run selbsttest): Speicher, Komprimieren, Zahlenraten fertig.
   Prüft Reihenfolge und Zählung der Aufgaben, Übungen und Quizfragen gegen die Rechnung, die Lager, die Schreibregeln und
   den Ablaufplan. Fehlerbilder und Varianten der Aufgaben laufen in ausgabe-pruefung.test.mjs, die Bausteine in
   explorables-v10.test.mjs. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { APP } from '../../src/lib/pfade.mjs';

const ordner = path.join(APP, 'inhalte', 'v10');
const lies = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const theorie = lies(path.join(ordner, 'lerneinheit.mdx'));
const labor = lies(path.join(ordner, 'labor.mdx'));
const daten = (ort, name) => JSON.parse(lies(path.join(ordner, ort, name)));
const ohneDozent = theorie.replace(/<Dozent[\s\S]*<\/Dozent>/, '');

test('Termin 10: Stationen in der Reihenfolge des Feinentwurfs, acht gezählte Aufgaben, fünf Extra', () => {
  const stationen = [...labor.matchAll(/<(Station|Extra) id="([^"]+)"[^>]*?>/g)];
  assert.deepEqual(stationen.map((m) => m[2]), ['a-auftakt', 'a-raten', 'a-stufe2', 'a-zaehlen', 'a-stufe3', 'a-waermer', 'a-gruende', 'a-stufe4', 'a-check', 't-3', 't-5', 'a-raet', 'a-ausbau-a', 'a-ausbau-b', 't-6', 't-7']);
  assert.deepEqual(stationen.filter((m) => m[1] === 'Extra').map((m) => m[2]), ['a-raet', 'a-ausbau-a', 'a-ausbau-b', 't-6', 't-7']);
  const ids = (text) => [...text.matchAll(/<Aufgabe [^>]*id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids(theorie), ['u-groessen', 'lauflaenge']);
  assert.deepEqual(ids(labor).filter((x) => !/^rw-/.test(x)), ['w-stufe2', 'w-stufe3', 'r-1', 'w-stufe4', 'tr-3', 'tr-5', 'w-raet', 'w-ausbau-a', 'w-ausbau-b', 'tr-6', 'tr-7']);
  assert.match(theorie, /<Uebung id="u-speichergroessen"[^>]*teil="A"/);
  assert.match(theorie, /<Uebung id="u-lauflaenge"[^>]*teil="B"/);
  assert.deepEqual([...labor.matchAll(/<Station id="([^"]+)"[^>]*teil="B"/g)].map((m) => m[1]), ['t-3', 't-5']);
});

test('Termin 10, Lernstationen: ausführbares Beispiel, Vorhersage, Syntaxkarte', () => {
  for (const id of ['a-raten', 'a-zaehlen', 'a-gruende']) {
    const s = new RegExp(`<Station id="${id}"[^>]*art="lernen"[\\s\\S]*?</Station>`).exec(labor)[0];
    assert.match(s, /<Vorhersage>/, id);
    assert.match(s, /```python data-run="nach-antwort"/, id);
    assert.match(s, /<Syntaxkarte/, id);
    assert.ok(s.indexOf('<Vorhersage>') < s.indexOf('<Syntaxkarte'), id);
  }
  const zaehlen = /<Station id="a-zaehlen"[\s\S]*?<\/Station>/.exec(labor)[0];
  assert.match(zaehlen, /<Explorable name="halbieren"/);
  assert.ok(!/höchstens 7|7 Versuche|7 Tipps/.test(zaehlen), 'die Höchstzahl wird erst im Quiz gefragt');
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

test('Termin 10, Quiz: je vier, vier und drei Fragen, Antworten nachgerechnet', () => {
  const fragen = (text, id) => [...new RegExp(`<Quiz id="${id}">([\\s\\S]*?)</Quiz>`).exec(text)[1].matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)];
  const t = fragen(theorie, 'v10'), auftakt = fragen(labor, 'v10-auftakt'), p = fragen(labor, 'v10-p');
  assert.deepEqual([t.length, auftakt.length, p.length], [4, 4, 3]);
  for (const f of [...t, ...auftakt, ...p]) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) assert.equal((f[2].match(/^- \[x\]/gm) || []).length, 1, f[1]);
    assert.ok(!/\d/.test(/titel="([^"]+)"/.exec(f[1])[1]), 'keine Zahl im Titel: ' + f[1]);
  }
  const antwort = (liste, id) => /antwort="([^"]+)"/.exec(liste.find((f) => f[1].includes(`id="${id}"`))[1])[1];
  assert.equal(antwort(t, 'fotos-auf-dem-stick'), String(2000 / 4));
  assert.equal(antwort(t, 'kuerzere-dateien'), String(2 ** 4 - 1));
  assert.equal(parseInt('00101100', 2), 0x2c);
  assert.equal(antwort(auftakt, 'rueckgabe'), String(17 % 5 + 1));
  let zahl = 20; while (zahl > 5) zahl -= 6;
  assert.equal(antwort(auftakt, 'abbruch'), String(zahl));
  assert.equal(/^- \[x\] (.+)$/m.exec(auftakt.find((f) => f[1].includes('id="rest"'))[2])[1], String(23 % 4));
  assert.equal(antwort(p, 'halbieren'), '7');
  assert.equal(antwort(p, 'zweiter-tipp'), String(Math.trunc((1 + (Math.trunc(101 / 2) - 1)) / 2)));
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
  for (const id of ['w-stufe2', 'w-stufe3', 'r-1', 'w-stufe4', 'tr-5', 'w-raet', 'w-ausbau-a', 'w-ausbau-b', 'tr-6', 'tr-7']) {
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
