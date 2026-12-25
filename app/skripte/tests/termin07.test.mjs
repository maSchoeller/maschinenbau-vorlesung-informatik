/* Selbsttest Termin 07 (npm run selbsttest): Ganze Zahlen, Kommazahlen, Funktionen.
   Prüft die Reihenfolge und Zählung der Aufgaben, die Daten der Übungen und die Quizantworten gegen die Rechnung,
   die Schreibregeln, die Lager und den Ablaufplan. Fehlerbilder und Varianten der Code-Aufgaben laufen in
   ausgabe-pruefung.test.mjs. Die Bausteine prüft explorables-v07.test.mjs. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { WURZEL, APP, SITE } from '../../src/lib/pfade.mjs';
import { mdxZuHtml } from '../../src/lib/mdx/kompilieren.mjs';

const ordner = path.join(APP, 'inhalte', 'v07');
const lies = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const lerneinheit = lies(path.join(ordner, 'lerneinheit.mdx'));
const labor = lies(path.join(ordner, 'labor.mdx'));
const daten = (name) => JSON.parse(lies(path.join(ordner, 'lerneinheit', name)));
const py = ['python', 'python3'].find((c) => spawnSync(c, ['--version']).status === 0);
const python = (code) => spawnSync(py, ['-I', '-X', 'utf8', '-'], { input: code, encoding: 'utf8' }).stdout.trim().replace(/\r/g, '');

test('Termin 07: Stationen in der Reihenfolge des Feinentwurfs, neun gezählte Aufgaben, fünf Extra', () => {
  const stationen = [...labor.matchAll(/<(Station|Extra) id="([^"]+)"[^>]*?>/g)];
  assert.deepEqual(stationen.map((m) => m[2]), ['a-auftakt', 'a-def', 'a-dreh', 'a-param', 'a-gehe', 'a-return', 'a-luecken', 'a-eigene', 'a-check', 'a-ablauf', 'h-zeit', 't-3', 'a-hin-zurueck', 't-6', 't-7', 'kn-1', 'kn-2']);
  assert.deepEqual(stationen.filter((m) => m[1] === 'Extra').map((m) => m[2]), ['a-hin-zurueck', 't-6', 't-7', 'kn-1', 'kn-2']);
  const ids = (text) => [...text.matchAll(/<Aufgabe [^>]*id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids(lerneinheit), ['tr-1', 'u-komma']);
  assert.deepEqual(ids(labor).filter((x) => !/^rw-/.test(x)), ['r-1', 'r-2', 'w-luecken', 'n-1', 'w-trace', 'zeit', 'tr-3', 'w-hin-zurueck', 'tr-6', 'tr-7', 'k-1', 'k-2']);
  const teil = (id) => /teil="([AB])"/.exec(new RegExp(`<Station id="${id}"[^>]*>`).exec(labor)[0])[1];
  assert.deepEqual(['a-check', 'a-ablauf', 'h-zeit', 't-3'].map(teil), ['A', 'B', 'B', 'B']);
});

test('Termin 07, Lernstationen: Vorhersage mit Programm, Syntaxkarte; der Baustein steht dazwischen', () => {
  assert.doesNotMatch((lerneinheit + labor).split('<Quiz')[0], /nach-antwort/);
  for (const [id, baustein] of [['a-def', null], ['a-param', 'maschine'], ['a-return', 'maschine']]) {
    const s = new RegExp(`<Station id="${id}"[^>]*art="lernen"[\\s\\S]*?</Station>`).exec(labor)[0];
    const stellen = ['<Vorhersage>', baustein ? `<Explorable name="${baustein}"` : '```python\n', '<Syntaxkarte'].map((t) => s.indexOf(t));
    assert.ok(stellen.every((x) => x > 0) && stellen[0] < stellen[1] && stellen[1] < stellen[2], id + ': ' + stellen);
  }
  assert.match(labor, /data-funktionen="begruessen"/);
  assert.match(labor, /data-funktionen="quadrat,doppelt"/);
  assert.match(labor, /Unterprogramm: fahr = fahrenheit\(celsius\)/);
  assert.match(labor, /Funktion: fahrenheit\(c\)\ngrad = c \* 9 \/ 5 \+ 32\nRückgabe: grad/);
});

test('Termin 07, Übungen der Theorie: stimmen mit Python überein', { skip: py ? false : 'kein Python' }, () => {
  const komma = daten('u-komma.daten.json');
  komma.code.forEach((zeile, i) => {
    const [art, ausdruck] = [zeile.split(' = ')[0], zeile.slice(zeile.indexOf(' = ') + 3)];
    const soll = art === 'Zahl'
      ? python(`from fractions import Fraction as F\nprint("ja" if F(${ausdruck}) == F("${ausdruck}") else "nein")`)
      : python(`print(${ausdruck})`);
    assert.equal(komma.steps[i].set.Antwort, soll, zeile);
    assert.match(komma.steps[i].frage, /ohne Anführungszeichen/);
  });
  const t = daten('tr-1.daten.json').steps.map((s) => s.set.Antwort);
  assert.deepEqual(t, [String(2 ** 6), String(2 ** 6 - 1), String(2 ** 7 - 1), String((250 + 10) % 256), String((14 + 3) % 16), String(127 + 1 - 256)]);
});

test('Termin 07, Code der Seiten: Vorhersagen und Quizantworten sind nachgerechnet', { skip: py ? false : 'kein Python' }, () => {
  assert.equal(python('n=0\nfor i in range(3):\n    for j in range(4):\n        n+=1\nprint(n)'), '12');
  assert.equal(python('print(list(range(5,1,-1)))'), '[5, 4, 3, 2]');
  assert.equal(python('z=20\nm=0\nwhile z>5:\n    z-=6\n    m+=1\nprint(m)'), '3');
  assert.equal(python('print(format(0b1100 ^ 0b1010, "04b"))'), '0110');
  assert.equal(python('def a(x):\n    return x*2\ndef b(x):\n    print(x*2)\np=a(4)\nq=b(5)\nprint(p,q)'), '10\n8 None');
  assert.equal(python('def halbe(x):\n    return x / 2\nprint(halbe(6))'), '3.0');
  assert.equal(python('print(2**12-1)'), '4095');
  assert.equal(python('z=0.0\nfor i in range(36000):\n    z+=0.1\nprint(z)\nprint(z==3600)'), '3599.9999999978213\nFalse');
  for (const [quiz, id, soll] of [['v07-auftakt', 'schleife-in-schleife', '12'], ['v07-auftakt', 'while-zaehler', '3'], ['v07-p', 'datentyp-bestimmen', '3.0'], ['v07-p', 'hin-und-zurueck', 'True']]) {
    assert.match(new RegExp(`<Quiz id="${quiz}">[\\s\\S]*?</Quiz>`).exec(labor)[0], new RegExp(`<Frage id="${id}"[^>]*antwort="${soll.replace('.', '\\.')}"`), id);
  }
  assert.match(lerneinheit, /<Frage id="groesste-zahl"[^>]*antwort="4095"/);
});

test('Termin 07, Quiz: vier, drei und vier Fragen, je genau eine richtige Antwort', () => {
  const fragen = (text, id) => [...new RegExp(`<Quiz id="${id}">([\\s\\S]*?)</Quiz>`).exec(text)[1].matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)];
  const alle = [fragen(labor, 'v07-auftakt'), fragen(labor, 'v07-p'), fragen(lerneinheit, 'v07')];
  assert.deepEqual(alle.map((f) => f.length), [4, 3, 4]);
  for (const f of alle.flat()) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) assert.equal((f[2].match(/^- \[x\]/gm) || []).length, 1, f[1]);
    assert.ok(!/\d/.test(/titel="([^"]+)"/.exec(f[1])[1]), 'keine Zahl im Titel: ' + f[1]);
  }
  for (const v of (lerneinheit + labor).matchAll(/<Vorhersage>([\s\S]*?)<\/Vorhersage>/g)) assert.equal((v[1].match(/^- \[x\]/gm) || []).length, 1);
});

test('Termin 07, Ablaufplan: vier Zeilen je höchstens 30 Wörter, höchstens zwei Streichungen', () => {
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

test('Termin 07, Schreibregeln: keine Pausen, alten Wörter, Gedankenstriche; Codezeilen höchstens 60 Zeichen', () => {
  for (const [name, text] of [['Theorie', lerneinheit], ['Programmieren', labor]]) {
    const sichtbar = text.replace(/<Dozent[\s\S]*<\/Dozent>/, '');
    assert.doesNotMatch(sichtbar, / — | – /, name);
    const worte = sichtbar.replace(/<\/?(Labor|Lerneinheit|Weiter)\b[^>]*>/g, '').replace(/\]\([^)]*\)/g, ']').replace(/\.\.\/assets\/[^\s]+/g, '').replace(/href="[^"]*"/g, '');
    assert.doesNotMatch(worte, /Teil [AB]\b|Training|Knobelaufgabe|Vertiefung|Pause|\bLabor\b|\bLerneinheit\b/, name);
    for (const m of text.matchAll(/```(?:python|text class="a-gap__src")[^\n]*\n([\s\S]*?)```/g)) {
      for (const z of m[1].split('\n')) assert.ok(z.replace(/@@/g, '').length <= 60, name + ': ' + z);
    }
  }
  const dateien = fs.readdirSync(path.join(ordner, 'labor')).filter((f) => f.endsWith('.vorlage.py'));
  for (const f of dateien) for (const z of lies(path.join(ordner, 'labor', f)).split('\n')) assert.ok(z.length <= 60 || f.startsWith('w-'), f + ': ' + z);
});

test('Termin 07: jede Code-Aufgabe hat zwei falsche und eine richtige Zweitfassung', () => {
  const dateien = fs.readdirSync(path.join(ordner, 'labor'));
  for (const id of ['r-1', 'r-2', 'n-1', 'zeit', 'tr-3', 'w-hin-zurueck', 'tr-6', 'tr-7', 'k-1', 'k-2']) {
    assert.ok(dateien.filter((f) => f.startsWith(id + '.falsch-')).length >= 2, id);
    assert.ok(dateien.includes(id + '.variante-1.py'), id);
  }
});

test('Termin 07: die Lager lassen sich bauen und sind klein genug', () => {
  for (const welt of ['r-1.a.welt.txt r-1.b.welt.txt', 'r-2.a.welt.txt r-2.b.welt.txt']) {
    assert.match(mdxZuHtml(`<Roboter welt="${welt}" />\n`, { ordner: path.join(ordner, 'labor') }), /k-roboter/);
    for (const w of welt.split(' ')) {
      const z = lies(path.join(ordner, 'labor', w)).trim().split('\n');
      assert.ok(z.length <= 5 && z.every((r) => r.length <= 12), w);
    }
  }
});

test('Termin 07: Adresse im Kurs, Videos vorhanden', () => {
  const yaml = lies(path.join(WURZEL, 'app', 'kurs.yaml'));
  assert.match(yaml, /lektion: V07/);
  assert.match(yaml, /lerneinheit: v07-datentypen-und-funktionen\.html/);
  assert.match(yaml, /labor: v07-labor\.html/);
  const videos = [...(lerneinheit + labor).matchAll(/<Video name="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(videos.sort(), ['v07-beispiel', 'v07-python', 'v07-theorie']);
  for (const v of videos) assert.ok(fs.existsSync(path.join(SITE, 'assets', 'video', v + '.mp4')), v);
});
