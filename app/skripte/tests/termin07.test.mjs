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

test('Termin 07: zehn Aufgaben in einer Liste, von leicht nach schwer', () => {
  const stationen = [...labor.matchAll(/<Station id="([^"]+)" titel="[^"]+" sterne="(\d)">([\s\S]*?)<\/Station>/g)];
  const ids = (text) => [...text.matchAll(/<Aufgabe [^>]*id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(stationen.map((m) => [m[1], ids(m[3]).join(), Number(m[2])]), [
    ['a-dreh', 'r-1', 1], ['a-gehe', 'r-2', 2], ['a-luecken', 'w-luecken', 1], ['a-ablauf', 'w-trace', 2], ['a-tisch', 'd-1', 2],
    ['a-angebot', 'p-1', 2], ['a-hantel', 'd-2', 3], ['t-7', 'tr-8', 3], ['roboter-1', 'rw-1', 3], ['roboter-2', 'rw-2', 4]]);
  assert.equal((labor.match(/<Station /g) || []).length, 10);
  assert.doesNotMatch(labor, /<(Extra|Knobel|Roboterauftrag|Quiz|Vorhersage|Syntaxkarte)\b/);
  assert.deepEqual(ids(lerneinheit), ['tr-1', 'u-komma']);
});

test('Termin 07: der neue Stoff steht als „Kurz erklärt“ in der Aufgabe, die ihn braucht', () => {
  for (const [id, titel, baustein] of [['a-dreh', 'def', null], ['a-gehe', 'Parameter', 'begruessen'], ['a-luecken', 'return', 'quadrat,doppelt'], ['t-7', 'Funktionen im Plan', null]]) {
    const s = new RegExp(`<Station id="${id}"[\\s\\S]*?</Station>`).exec(labor)[0];
    const kurz = new RegExp(`<Kurz titel="${titel}">([\\s\\S]*?)</Kurz>`).exec(s);
    assert.ok(kurz, id);
    assert.ok(kurz.index < s.indexOf('<Aufgabe'), id + ': Erklärung vor der Aufgabe');
    assert.ok((kurz[1].match(/^- /gm) || []).length <= 4, id);
    if (baustein) assert.ok(kurz[1].includes(`data-funktionen="${baustein}"`), id);
  }
  assert.equal((labor.match(/<Kurz /g) || []).length, 4);
  assert.match(labor, /Unterprogramm: fahr = fahrenheit\(celsius\)/);
  assert.match(labor, /Funktion: fahrenheit\(c\)\ngrad = c \* 9 \/ 5 \+ 32\nRückgabe: grad/);
});

test('Termin 07: beide 3D-Aufgaben zeigen vorab das Ergebnis', () => {
  for (const id of ['d-1', 'd-2']) {
    assert.match(labor, new RegExp(`id="${id}"[^>]*data-files="\\.\\./assets/py/bauteil3d\\.py"[^>]*>[\\s\\S]*?<Zielbild datei="v07-${id}"`));
    assert.ok(fs.existsSync(path.join(SITE, 'assets', 'img', '3d', `v07-${id}.webp`)), id);
  }
});

test('Termin 07: die Zahlen in den Aufträgen stimmen mit der Rechnung', () => {
  const masse = (d, l) => 3.1416 * d * d / 4 * l / 1000 * 7.85 / 1000;
  const stahl = 100 * masse(20, 100);
  assert.ok(labor.includes(`Stahl: ${stahl.toFixed(2)} kg, Material: ${(stahl * 2.4).toFixed(2)} Euro`));
  assert.ok(labor.includes(`Die Hantel wiegt ${(2 * masse(60, 20) + masse(28, 120)).toFixed(2)} kg`));
  assert.doesNotMatch(labor, /Rabatt/);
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
  assert.equal(python('print(2**12-1)'), '4095');
  assert.equal(python('z=0.0\nfor i in range(36000):\n    z+=0.1\nprint(z)\nprint(z==3600)'), '3599.9999999978213\nFalse');
  assert.match(lerneinheit, /<Frage id="groesste-zahl"[^>]*antwort="4095"/);
});

test('Termin 07, Quiz der Theorie: vier Fragen, je genau eine richtige Antwort', () => {
  const fragen = [...new RegExp('<Quiz id="v07">([\\s\\S]*?)</Quiz>').exec(lerneinheit)[1].matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)];
  assert.equal(fragen.length, 4);
  for (const f of fragen) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) assert.equal((f[2].match(/^- \[x\]/gm) || []).length, 1, f[1]);
    assert.ok(!/\d/.test(/titel="([^"]+)"/.exec(f[1])[1]), 'keine Zahl im Titel: ' + f[1]);
  }
  for (const v of lerneinheit.matchAll(/<Vorhersage>([\s\S]*?)<\/Vorhersage>/g)) assert.equal((v[1].match(/^- \[x\]/gm) || []).length, 1);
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

test('Termin 07: neue Aufgaben haben drei falsche und zwei richtige Zweitfassungen', () => {
  const dateien = fs.readdirSync(path.join(ordner, 'labor'));
  for (const id of ['d-1', 'd-2', 'p-1', 'tr-8']) {
    assert.ok(dateien.filter((f) => f.startsWith(id + '.falsch-')).length >= 3, id);
    assert.ok(dateien.filter((f) => f.startsWith(id + '.variante-')).length >= 2, id);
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
