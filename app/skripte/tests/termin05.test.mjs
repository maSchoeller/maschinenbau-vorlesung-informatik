/* Selbsttest Termin 05 (npm run selbsttest): Lerneinheit V05 (Zweiersystem und Zählschleifen).
   Prüft die Daten der Übung „Stellenwerttabelle: 200“ gegen die Rechnung, den Selbstcheck (27 Punkte),
   die Zeitangaben im Ablaufplan und die Schreibregeln (keine Pausen, kein Gedankenstrich in Meldungen,
   kein % und kein // im Code). Die Bausteine prüft explorables-v05.test.mjs, das Labor prüft termin02-03.test.mjs. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { WURZEL } from '../../src/lib/pfade.mjs';

const ordner = path.join(WURZEL, 'app', 'inhalte', 'v05');
const lerneinheit = fs.readFileSync(path.join(ordner, 'lerneinheit.mdx'), 'utf8');

test('Termin 05, Übung „Stellenwerttabelle: 200“: Bit und Rest in jeder Zeile stimmen mit der Rechnung überein', () => {
  const d = JSON.parse(fs.readFileSync(path.join(ordner, 'lerneinheit', 'stellenwert.daten.json'), 'utf8'));
  assert.equal(d.sprache, 'tabelle');
  assert.equal(d.ausgabe, false);
  assert.deepEqual(d.vars, ['Bit', 'Rest']);
  assert.equal(d.steps.length, 8);
  let rest = 200;
  let bits = '';
  [128, 64, 32, 16, 8, 4, 2, 1].forEach((w, i) => {
    const bit = w <= rest ? 1 : 0;
    if (bit) rest -= w;
    bits += bit;
    assert.equal(d.code[i], `Stellenwert = ${w}`);
    assert.deepEqual(d.steps[i].set, { Bit: String(bit), Rest: String(rest) }, `Zeile ${i + 1}`);
    assert.equal(d.steps[i].line, i + 1);
    assert.ok(/ohne Anführungszeichen/.test(d.steps[i].frage + d.steps[i].hint), `Zeile ${i + 1}: Hinweis auf Anführungszeichen`);
  });
  assert.equal(bits, '11001000');
  assert.equal(rest, 0);
});

test('Termin 05, Selbstcheck: acht Fragen mit zusammen 27 Punkten, jede mit Erklärung und richtiger Antwort', () => {
  const quiz = /<Quiz id="v05">([\s\S]*?)<\/Quiz>/.exec(lerneinheit);
  assert.ok(quiz, 'Quiz v05 fehlt');
  const fragen = [...quiz[1].matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)];
  assert.equal(fragen.length, 8);
  const punkte = fragen.map((f) => Number(/punkte="(\d+)"/.exec(f[1])[1]));
  assert.equal(punkte.reduce((a, b) => a + b, 0), 27);
  for (const f of fragen) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) assert.match(f[2], /^- \[x\]/m, 'richtige Antwort markiert: ' + f[1]);
    if (/typ="num"/.test(f[1])) assert.match(f[1], /antwort="\d+"/);
    const titel = /titel="([^"]+)"/.exec(f[1])[1];
    assert.ok(!/\d/.test(titel), 'keine Nummer im Titel: ' + titel);
    assert.ok(!/alle oben|oben genannt|erste Antwort|zweite Antwort|keine der/i.test(f[2]), 'kein Verweis auf die Reihenfolge: ' + titel);
  }
  const ids = fragen.map((f) => /id="([^"]+)"/.exec(f[1])[1]);
  assert.equal(new Set(ids).size, 8, 'Fragenkennungen verschieden');
  const antworten = Object.fromEntries(fragen.map((f) => [/id="([^"]+)"/.exec(f[1])[1], (/antwort="([^"]+)"/.exec(f[1]) || [])[1]]));
  assert.equal(antworten['binaer-dezimal'], String(parseInt('01100101', 2)));
  assert.equal(antworten['wie-viele-werte'], String(2 ** 10));
  assert.equal(antworten['durchlaeufe'], String(9 - 2));
  assert.equal(antworten['schleife'], '9');
  // Vertiefung Theorie: 10 x 10 Pixel, vier Stufen = 2 Bit, 200 Bit = 25 Byte
  assert.equal(antworten['bildspeicher'], String((10 * 10 * Math.log2(4)) / 8));
  // Vertiefung Praxis: t = t - 0.5 * (t - 20), drei Runden ab 100
  let t = 100;
  for (let i = 1; i < 4; i++) t = t - 0.5 * (t - 20);
  assert.equal(antworten['abkuehlen-schritte'], t.toFixed(1));
  assert.match(fragen.find((f) => /abkuehlen-schritte/.test(f[1]))[2], /```python/, 'Code lesen: Codeblock');
  assert.equal(parseInt('01001101', 2), 77);
});

test('Termin 05, Ablaufplan: vier Blöcke mit höchstens 28 verplanten Minuten, 50 Minuten zu Hause, Vertiefungen fest in der Tabelle, keine Pause in der App', () => {
  const dozent = /<Dozent[\s\S]*<\/Dozent>/.exec(lerneinheit)[0];
  assert.match(dozent, /Ablauf des Termins \(125 Minuten\)/);
  for (const z of ['0–10', '10–40', '40–70', '70–100', '100–125']) assert.ok(dozent.includes(`<td>${z}</td>`), z);
  const verplant = [...dozent.matchAll(/Verplant: (\d+)/g)].map((m) => Number(m[1]));
  assert.equal(verplant.length, 4);
  assert.ok(verplant.every((v) => v <= 28), 'verplant: ' + verplant);
  assert.deepEqual(verplant, [28, 28, 28, 24]);
  // Die Einzelminuten je Block ergeben die verplante Zeit
  const zeilen = [...dozent.matchAll(/<tr><td>(\d+–\d+)<\/td>[\s\S]*?<\/tr>/g)];
  const summen = zeilen.map((z) => [...z[0].replace(/<[^>]+>/g, '').split('Auftrag für zu Hause')[0].matchAll(/\((\d+)\)/g)].map((m) => Number(m[1])));
  assert.equal(summen[1].reduce((x, y) => x + y, 0), 28);
  assert.equal(summen[2].reduce((x, y) => x + y, 0), 28);
  assert.equal(summen[3].reduce((x, y) => x + y, 0), 28);
  assert.equal(summen[4].reduce((x, y) => x + y, 0) + 2, 24, 'letzter Block: Einzelminuten plus 2 für den Auftrag');
  assert.match(dozent, /zusammen 50 Minuten: Stationen 3 und 5 \(9\), Selbstcheck \(9\), Training \(32\)/);
  assert.equal(9 + 9 + 32, 50);
  assert.match(dozent, /Vertiefung „Bilder sind Bits“/);
  assert.match(dozent, /Vertiefung „Abkühlender Kaffee in Schritten“/);
  assert.ok(!/wenn die Gruppe zügig|nicht klausurrelevant|zählt nicht/i.test(dozent), 'Vertiefungen sind fester Teil des Plans');
  assert.ok(!/Pause/i.test(lerneinheit), 'Pausen stehen nicht in der App');
});

test('Termin 05, Schreibregeln: Binärzahlen in Vierergruppen, Gedankenstrich nur nicht als Satzzeichen, kein % und kein // im Code', () => {
  assert.ok(!/ — | – /.test(lerneinheit.replace(/<td>\d+–\d+<\/td>/g, '')), 'Gedankenstrich als Satzzeichen');
  for (const m of lerneinheit.matchAll(/```python[^\n]*\n([\s\S]*?)```/g)) {
    assert.ok(!/%|\/\//.test(m[1].replace(/f"[^"]*"/g, '')), 'kein % und kein // im Code:\n' + m[1]);
  }
  assert.ok(!/\b0b[01]/.test(lerneinheit), 'kein 0b in Termin 05');
  for (const b of lerneinheit.matchAll(/`([01]{4} [01]{4})`/g)) assert.match(b[1], /^[01]{4} [01]{4}$/);
  assert.ok(/<div class="v05-planpaar">/.test(lerneinheit), 'beide Pläne in Abschnitt 2 nebeneinander');
});

test('Termin 05, Einbindung: alle drei Bausteine, Pläne und Codeblöcke mit Eingaben, Adresse im Kurs', () => {
  for (const n of ['byte', 'range', 'summe']) assert.match(lerneinheit, new RegExp(`<Explorable name="${n}"`), n);
  assert.match(lerneinheit, /Schleife: i von 1 bis 5\?/);
  assert.match(lerneinheit, /Schleife: i von 1 bis 4\?/);
  assert.equal([...lerneinheit.matchAll(/data-stdin="8\\n10\\n4\\n8"/g)].length, 4);
  const yaml = fs.readFileSync(path.join(WURZEL, 'app', 'kurs.yaml'), 'utf8');
  assert.match(yaml, /lektion: V05/);
  assert.match(yaml, /lerneinheit: v05-zweiersystem-und-zaehlschleifen\.html/);
  assert.match(yaml, /labor: v05-labor\.html/);
  assert.doesNotMatch(yaml.split("nr: V05")[1].split("  - nr:")[0], /aktiv: false/, "V05 ist freigeschaltet");
});

test('Termin 05, Labor: die Minuten von Teil B (48) stehen in labor.mdx, sobald es da ist', (t) => {
  const f = path.join(ordner, 'labor.mdx');
  if (!fs.existsSync(f)) return t.skip('labor.mdx fehlt noch');
  const mdx = fs.readFileSync(f, 'utf8');
  assert.match(mdx, /<Labor [^>]*zuhause="50"/);
  const intro = /Das Training gehört zum Termin:[^<]*/.exec(mdx);
  assert.ok(intro && !/\d+ Minuten/.test(intro[0]), 'Einleitungssatz des Trainings nennt Minuten');
});

test('Termin 05, Vertiefung Theorie „Bilder sind Bits“: direkt nach Abschnitt 1, Bildzeilen und Speicherbedarf stimmen', () => {
  const ids = [...lerneinheit.matchAll(/<Abschnitt id="([^"]+)" nr="(\d+)"/g)].map((m) => `${m[2]}:${m[1]}`);
  assert.deepEqual(ids, ['1:zweiersystem', '2:bilder', '3:for-range', '4:aufsummieren', '5:auswaehlen', '6:selbstcheck']);
  assert.match(lerneinheit, /<Abschnitt id="bilder" nr="2" titel="Bilder sind Bits" zusatz="Vertiefung">/);
  assert.ok(!/vertiefung-theorie/.test(lerneinheit));
  const sec = /<Abschnitt id="bilder"[\s\S]*?<\/Abschnitt>/.exec(lerneinheit)[0];
  assert.ok(!/nicht klausurrelevant|zählt nicht|freiwillig|Klausur/i.test(sec), 'kein Satz über die Klausur in der Vertiefung');
  assert.ok(!/data-count/.test(sec), 'zählt im Fortschritt');
  assert.match(sec, /<Explorable name="byte"/);
  assert.match(sec, /<Aufgabe art="trace" id="bildzeilen"/);
  const d = JSON.parse(fs.readFileSync(path.join(ordner, 'lerneinheit', 'bild.daten.json'), 'utf8'));
  assert.equal(d.steps.length, 4);
  const bitsVon = (z) => [...z].map((c) => (c === '#' ? 1 : 0)).join('');
  ['##....##', '#.####.#', '.#....#.'].forEach((z, i) => {
    assert.equal(d.code[i], `Muster = ${z}`);
    assert.deepEqual(d.steps[i].set, { Bits: bitsVon(z), Zahl: String(parseInt(bitsVon(z), 2)) });
    assert.ok(/ohne Anführungszeichen/.test(d.steps[i].frage));
  });
  assert.deepEqual(d.steps[3].set, { Byte: String((8 * 8 * 8) / 8) });
  const bild = ['..####..', '.#....#.', '#.#..#.#', '#......#', '##....##', '#.####.#', '.#....#.', '..####..'];
  assert.deepEqual(bild.map((z) => parseInt(bitsVon(z), 2)), [60, 66, 165, 129, 195, 189, 66, 60]);
  for (const z of ['60  = 0011 1100 = ..####..', '66  = 0100 0010 = .#....#.', '165 = 1010 0101 = #.#..#.#', '129 = 1000 0001 = #......#']) assert.ok(sec.includes(z), z);
  assert.ok(sec.includes('60, 66, 165, 129, 195, 189, 66, 60'));
  assert.equal((8 * 8 * 1) / 8, 8);
  assert.equal((8 * 8 * 8) / 8, 64);
  assert.equal((16 * 16 * 8) / 8, 256);
  assert.equal((16 * 16 * 1) / 8, 32);
  assert.equal(parseInt('01000001', 2), 65);
  assert.equal([...'01000001'].map((c) => (c === '1' ? '#' : '.')).join(''), '.#.....#');
});

test('Termin 05, Vertiefung Praxis „Abkühlender Kaffee in Schritten“: Zahlen im Text stimmen, Station nach „Wochenschritte“', () => {
  const sim = (t, n, s) => { for (let i = 0; i < n; i++) t = t - 0.1 * s * (t - 20); return t; };
  assert.equal(sim(90, 10, 1).toFixed(1), '44.4');
  assert.equal(sim(90, 20, 0.5).toFixed(1), '45.1');
  assert.equal(sim(90, 40, 0.25).toFixed(1), '45.4');
  assert.equal((20 + 70 * Math.exp(-1)).toFixed(1), '45.8');
  const mdx = fs.readFileSync(path.join(ordner, 'labor.mdx'), 'utf8');
  const ids = [...mdx.matchAll(/<Station id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.indexOf('a-kaffee'), ids.indexOf('a-luecken') + 1, 'Kaffee direkt nach Wochenschritte');
  assert.match(mdx, /<Station id="a-kaffee"[^>]*extra="Vertiefung"/);
  const st = /<Station id="a-kaffee"[\s\S]*?<\/Station>/.exec(mdx)[0];
  assert.ok(!/freiwillig|data-count/.test(st), 'zählt im Fortschritt');
  assert.ok(!/a-vertiefung|Sparen mit Zinsen|nicht klausurrelevant|zählt nicht/.test(mdx));
  assert.match(st, /44\.4, 45\.1 und 45\.4 Grad/);
  for (const d of ['solution', 'tests', 'vorlage']) assert.ok(fs.existsSync(path.join(ordner, 'labor', `w-kaffee.${d}.py`)));
});
