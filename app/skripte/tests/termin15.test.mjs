/* Selbsttest Termin 15 (npm run selbsttest): Tabellen befragen, Messwerte aus Dateien.
   Prüft die Zahlen der Theorieseite gegen die Dateien, den Selbstcheck (20 Punkte), den Ablaufplan, die Schreibregeln,
   den Eintrag im Kurs und den Aufbau der Aufgaben. Die Bausteine prüft explorables-v15.test.mjs, Lösungen und
   falsche Fassungen prüfen ausgabe-pruefung.test.mjs und roboterauftraege.test.mjs. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { WURZEL } from '../../src/lib/pfade.mjs';

const ordner = path.join(WURZEL, 'app', 'inhalte', 'v15');
const lies = (...p) => fs.readFileSync(path.join(...p), 'utf8').replace(/\r\n/g, '\n');
const lerneinheit = lies(ordner, 'lerneinheit.mdx'), labor = lies(ordner, 'labor.mdx');
const werte = (name) => lies(WURZEL, 'site', 'assets', 'data', 'v15', name + '.txt').trim().split('\n').map(Number);
const summe = (l) => l.reduce((a, b) => a + b, 0), mittel = (l) => summe(l) / l.length;
const station = (id) => new RegExp(`<Station id="${id}"[\\s\\S]*?</Station>`).exec(labor)[0];

test('Termin 15, Kühlschrank: Mittelwert mit und ohne Ausreißer stimmt mit der Datei überein', () => {
  const alle = werte('kuehlschrank'), gute = alle.filter((w) => w <= 20);
  assert.ok(lerneinheit.includes(`\`[${alle.map((w) => w.toFixed(1)).join(', ')}]\``), 'Liste im Text');
  assert.ok(lerneinheit.includes(`werte = [${alle.map((w) => w.toFixed(1)).join(', ')}]`), 'Liste im Diagramm');
  assert.equal(mittel(alle).toFixed(3), '10.375');
  assert.match(lerneinheit, /Der Mittelwert der acht Werte ist 10\.375 Grad/);
  assert.deepEqual([mittel(gute).toFixed(1), Math.max(...gute), Math.min(...gute)], ['5.0', 5.3, 4.7]);
  assert.match(lerneinheit, /ist der Mittelwert 5\.0, der größte Wert 5\.3 und der kleinste 4\.7/);
});

test('Termin 15, Selbstcheck: sieben Fragen, 20 Punkte, Zahlen nachgerechnet', () => {
  const quiz = /<Quiz id="v15">([\s\S]*?)<\/Quiz>/.exec(lerneinheit)[1];
  const fragen = [...quiz.matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)];
  assert.equal(fragen.length, 7);
  assert.equal(summe(fragen.map((f) => Number(/punkte="(\d+)"/.exec(f[1])[1]))), 20);
  for (const f of fragen) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) assert.deepEqual([(f[2].match(/^- \[x\]/gm) || []).length, (f[2].match(/^- /gm) || []).length], [1, 4], f[1]);
    assert.doesNotMatch(f[2], /siehe oben|oben genannt|Frage \d/);
  }
  const antwort = (id) => Number(new RegExp(`id="${id}"[^>]*antwort="([^"]+)"`).exec(quiz)[1]);
  assert.equal(antwort('treffer-zaehlen'), [80, 15, 40, 100, 20, 5].filter((x) => x < 20).length);
  assert.equal(antwort('ein-ausreisser'), mittel([5, 7, 6]));
  assert.equal(antwort('programm-lesen'), summe([4, 12, 5, 30].filter((x) => x < 10)));
});

test('Termin 15, Bausteine: Vermutung, Text ohne JavaScript, keine Lösung vorab', () => {
  const bausteine = [...lerneinheit.matchAll(/<Explorable name="([a-z]+)"[^>]*>([\s\S]*?)<\/Explorable>/g)];
  assert.deepEqual(bausteine.map((b) => b[1]), ['tabelle', 'datei']);
  for (const b of bausteine) {
    assert.match(b[2], /<Ohne>[\s\S]+<\/Ohne>/, b[1]);
    assert.doesNotMatch(b[2], /102|104|106|\\n|Lena|Mia/, b[1] + ': die Auflösung steht erst nach dem Baustein');
  }
  assert.match(lerneinheit, /assets\/js\/explorables-v15\.js/);
  assert.match(lerneinheit, /assets\/css\/v15\.css/);
});

test('Termin 15, Theorie: vier Kerninhalte, keine Programmieraufgabe, kein Video', () => {
  assert.deepEqual([...lerneinheit.matchAll(/<Abschnitt id="([a-z]+)"/g)].map((m) => m[1]), ['tabellen', 'fragen', 'datei', 'auswerten', 'selbstcheck']);
  assert.doesNotMatch(lerneinheit, /<(Uebung|Aufgabe|Video)\b/);
  for (const w of ['Schlüssel', 'Datenbank', 'Abfrage', 'Zeilenumbruch', 'Ausreißer']) assert.match(lerneinheit, new RegExp(`<Begriff e="[^"]+">${w}</Begriff>`), w);
});

test('Termin 15, Ablaufplan: vier Punkte je höchstens 30 Wörter, Links zeigen auf Aufgaben', () => {
  const dozent = /<Dozent[^>]*>([\s\S]*?)<\/Dozent>/.exec(lerneinheit)[1];
  const [plan, knapp] = dozent.split('**Wird es knapp**');
  const punkte = plan.split('\n').filter((z) => /^\d\. /.test(z));
  assert.equal(punkte.length, 4);
  for (const z of punkte) assert.ok(z.replace(/^\d\. /, '').replace(/\]\([^)]*\)/g, '').split(/\s+/).filter(Boolean).length <= 30, z);
  assert.ok(knapp.split('\n').filter((z) => z.startsWith('- ')).length <= 2);
  for (const m of dozent.matchAll(/v15-labor\.html#([\w-]+)/g)) assert.ok(labor.includes(`<Station id="${m[1]}"`), m[1]);
});

test('Termin 15, Schreibregeln: kein Gedankenstrich, keine Zeiten, keine Pausen, nichts vor seiner Einführung', () => {
  for (const [name, text] of [['Theorie', lerneinheit], ['Programmieren', labor]]) {
    assert.doesNotMatch(text, /[–—]|\r|[\u{1F300}-\u{1FAFF}]/u, name);
    assert.doesNotMatch(text, /\bPausen?\b|Teil [AB]\b|Station \d|Knobelaufgabe|zu Hause/i, name);
  }
  assert.doesNotMatch(labor, /\bMinuten?\b/);
  const code = [...lerneinheit.matchAll(/```python[^\n]*\n([\s\S]*?)```/g), ...labor.matchAll(/```python[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1])
    .concat(fs.readdirSync(path.join(ordner, 'labor')).filter((f) => /\.(solution|vorlage)\.py$/.test(f)).map((f) => lies(ordner, 'labor', f)));
  for (const c of code) assert.doesNotMatch(c, /[+\-*/]=|\bbreak\b|\bclass\b|\btry\b|\.strip|\.split|\.sort|sorted|\bnp\.|pandas|\{\}|"w"/, c);
});

test('Termin 15, kurs.yaml: Eintrag V15 ohne Freigabedatum', () => {
  const yaml = lies(WURZEL, 'app', 'kurs.yaml');
  assert.match(yaml, /nr: 15,[^\n]*lektion: V15 \}/);
  assert.match(yaml, /- nr: V15\n[\s\S]*?lerneinheit: v15-tabellen-und-dateien\.html\n +labor: v15-labor\.html\n +notebook: null\n +freigabe: null/);
});

test('Termin 15: zehn Aufgaben in einer Liste, von leicht nach schwer', () => {
  const stationen = [...labor.matchAll(/<Station id="([^"]+)" titel="[^"]+" sterne="(\d)">([\s\S]*?)<\/Station>/g)];
  assert.deepEqual(stationen.map((m) => [m[1], [...m[3].matchAll(/<Aufgabe [^>]*id="([^"]+)"/g)].map((a) => a[1]).join(), Number(m[2])]), [
    ['a-gaeste', 'w-gaeste', 1], ['a-runden', 'w-runden', 1], ['t-3', 'tr-3', 2], ['a-plan', 'w-plan', 2], ['a-achterbahn', 'w-achterbahn', 2],
    ['a-figur', 'd-1', 2], ['a-aquarium', 'w-aquarium', 3], ['a-maschinen', 'w-maschinen', 3], ['roboter-1', 'rw-1', 3], ['roboter-2', 'rw-2', 4]]);
  for (const m of stationen) {
    assert.equal((/<Tipps>([\s\S]*?)<\/Tipps>/.exec(m[3])[1].match(/^\d\. /gm) || []).length, 3, m[1] + ': drei Tipps');
    assert.ok((m[3].match(/<Kurz /g) || []).length <= 1, m[1]);
  }
});

test('Termin 15: „Kurz erklärt“ höchstens vier Punkte und 38 Zeichen je Codezeile, messen() ist als Kursbefehl gekennzeichnet', () => {
  for (const m of labor.matchAll(/<Kurz titel="([^"]+)">([\s\S]*?)<\/Kurz>/g)) {
    assert.ok((m[2].match(/^- /gm) || []).length <= 4, m[1]);
    for (const z of /```python[^\n]*\n([\s\S]*?)```/.exec(m[2])[1].split('\n')) assert.ok(z.length <= 38, m[1] + ': ' + z);
  }
  assert.match(station('roboter-1'), /`messen\(\)` ist ein Kursbefehl\. Es gibt ihn nur beim Roboter, nicht in Python selbst\./);
});

test('Termin 15, Dateien: jede gezeigte Datei liegt beim Ausführen bereit und gibt es', () => {
  let gezeigt = 0;
  for (const m of labor.matchAll(/<Aufgabe ([^>]*)>([\s\S]*?)<\/Aufgabe>/g)) {
    const bereit = ((/data-files="([^"]+)"/.exec(m[1]) || [])[1] || '').split(' ').filter((d) => d.endsWith('.txt'));
    const da = ((/<Datei pfad="([^"]+)"/.exec(m[2]) || [])[1] || '').split(' ').filter(Boolean);
    assert.deepEqual(da, bereit, m[1]);
    for (const d of da) { gezeigt++; assert.ok(fs.existsSync(path.join(WURZEL, 'site', d.slice(3))), d); }
  }
  assert.equal(gezeigt, 9);
});

test('Termin 15, Aufgaben: Zahlen in Auftrag und Testtiteln passen zu den Dateien', () => {
  const n = lies(WURZEL, 'site', 'assets', 'data', 'v15', 'gaeste.txt').trim().split('\n').length;
  assert.ok(station('a-gaeste').includes(`\`${n} Gäste\` und \`Getränke: ${4 * n} Euro\``));
  assert.equal(Math.min(...werte('runden')), 51.9);
  assert.deepEqual([summe(werte('regen')).toFixed(1), werte('regen').length], ['40.0', 10]);
  assert.equal(mittel(werte('achterbahn')).toFixed(2), '1.52');
  assert.equal(mittel(werte('wildwasser')).toFixed(2), '1.15');
  assert.equal(werte('aquarium')[2], 85);
  assert.equal(mittel(werte('aquarium').filter((w) => w >= 20 && w <= 30)).toFixed(2), '24.95');
  const a = werte('maschine_a'), b = werte('maschine_b'), spanne = (l) => (Math.max(...l) - Math.min(...l)).toFixed(2);
  assert.deepEqual([mittel(a).toFixed(2), spanne(a), mittel(b).toFixed(2), spanne(b)], ['20.00', '0.10', '20.04', '0.03']);
  assert.ok(fs.existsSync(path.join(WURZEL, 'site', 'assets', 'img', '3d', 'v15-d-1.webp')), 'Zielbild');
});
