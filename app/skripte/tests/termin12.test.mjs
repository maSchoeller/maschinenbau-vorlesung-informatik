/* Selbsttest Termin 12 (npm run selbsttest): Lerneinheit V12 (Auffrischer, Zahlenraten mit Bestwert, erste Liste).
   Prüft Zahlen und Programme der Lerneinheit gegen die Rechnung (mit Python 3.13 nachgerechnet), die zwei
   Quiz (Auffrischer 20 Punkte, Selbstcheck 20 Punkte), die Zeitangaben im Ablaufplan und die Schreibregeln
   (keine Pausen, kein Gedankenstrich, keine Antwort vor einer Vermutung). Die Bausteine prüft
   explorables-v12.test.mjs, das Labor prüft sich selbst. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { WURZEL } from '../../src/lib/pfade.mjs';

const ordner = path.join(WURZEL, 'app', 'inhalte', 'v12');
const lerneinheit = fs.readFileSync(path.join(ordner, 'lerneinheit.mdx'), 'utf8');
const app = lerneinheit.replace(/<Dozent[\s\S]*<\/Dozent>/, '');
const ohneKopf = (s) => s.replace(/<Kopf[\s\S]*?<\/Kopf>/, '');
const vor = (marke) => {
  const i = lerneinheit.indexOf(marke);
  assert.ok(i > 0, 'Marke fehlt: ' + marke);
  return ohneKopf(lerneinheit.slice(0, i).replace(/^---[\s\S]*?---/, ''));
};
const quizDaten = (id) => {
  const quiz = new RegExp(`<Quiz id="${id}">([\\s\\S]*?)</Quiz>`).exec(lerneinheit);
  assert.ok(quiz, `Quiz ${id} fehlt`);
  return { text: quiz[1], fragen: [...quiz[1].matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)] };
};

test('Termin 12, Auffrischer: Zahlen des Quiz sind nachgerechnet', () => {
  // Frage "Zeilen der Tabelle": NICHT (A ODER B) ist nur bei A = B = 0 gleich 1
  let zeilen = 0;
  for (const a of [0, 1]) for (const b of [0, 1]) if (1 - (a | b) === 1) zeilen += 1;
  assert.equal(zeilen, 1);
  assert.equal(parseInt('11010110', 2), 214);
  assert.equal(128 + 64 + 16 + 4 + 2, 214);
  assert.equal((201).toString(16).toUpperCase(), 'C9');
  assert.equal(parseInt('9C', 16), 156);
  const bin = (n) => n.toString(2).padStart(8, '0').replace(/(\d{4})(\d{4})/, '$1 $2');
  const x = parseInt('11100101', 2), y = parseInt('01010011', 2);
  assert.equal(bin(x ^ y), '1011 0110');
  assert.equal(bin(x & y), '0100 0001');
  assert.equal(bin(x | y), '1111 0111');
  assert.notEqual(bin(x ^ y), '0100 1001');
  assert.equal((255 + 1) % 256, 0, 'Zähler mit 8 Bit');
  assert.equal(2 ** 8, 256);
  // 0.1 + 0.2 in Python wie in JavaScript (IEEE 754)
  assert.equal(0.1 + 0.2 === 0.3, false);
  assert.equal(String(0.1 + 0.2), '0.30000000000000004');
  assert.equal(Math.round((0.1 + 0.2) * 100) / 100 === 0.3, true);
  for (const z of ['`0.30000000000000004`', '`print(round(0.1 + 0.2, 2) == 0.3)`']) assert.ok(lerneinheit.includes(z), z);
});

test('Termin 12, Auffrischer-Quiz: sechs Fragen mit zusammen 20 Punkten, mischbar, jede mit Erklärung', () => {
  const { text, fragen } = quizDaten('v12-auffrischer');
  assert.equal(fragen.length, 6);
  const punkte = fragen.map((f) => Number(/punkte="(\d+)"/.exec(f[1])[1]));
  assert.deepEqual(punkte, [3, 3, 3, 3, 4, 4]);
  assert.equal(punkte.reduce((a, b) => a + b, 0), 20);
  for (const f of fragen) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) assert.equal([...f[2].matchAll(/^- \[x\]/gm)].length, 1, 'genau eine richtige Antwort: ' + f[1]);
    if (/typ="num"/.test(f[1])) assert.match(f[1], /antwort="\d+"/);
    const titel = /titel="([^"]+)"/.exec(f[1])[1];
    assert.ok(!/\d/.test(titel), 'keine Nummer im Titel: ' + titel);
    assert.ok(!/alle oben|oben genannt|Reihenfolge|Frage \d|Antwort [A-D]\b|Aufgabe davor/i.test(f[2]), 'kein Verweis auf die Reihenfolge: ' + titel);
  }
  assert.equal(new Set(fragen.map((f) => /id="([^"]+)"/.exec(f[1])[1])).size, 6);
  const antwort = (id) => (/antwort="([^"]+)"/.exec(fragen.find((f) => new RegExp(`id="${id}"`).test(f[1]))[1]) || [])[1];
  assert.equal(antwort('zeilen-der-tabelle'), '1');
  assert.equal(antwort('binaer-in-dezimal'), '214');
  for (const m of ['^- \\[x\\] `C9`$', '^- \\[x\\] `1011 0110`$', '^- \\[x\\] 0$', '^- \\[x\\] `print\\(round\\(0\\.1 \\+ 0\\.2, 2\\) == 0\\.3\\)`$']) assert.match(text, new RegExp(m, 'm'), m);
  // die vier Falschen der letzten Frage ergeben alle False
  assert.equal(0.1 + 0.2 === 0.30, false);
  assert.equal(0.2 + 0.1 === 0.3, false);
});

test('Termin 12, Byte-Werkstatt: Ergebnisse von UND, ODER, XOR sind nachgerechnet', () => {
  const a = 0b01011100, b = 0b00110110;
  const bin = (n) => n.toString(2).padStart(8, '0').replace(/(\d{4})(\d{4})/, '$1 $2');
  assert.equal(a, 92);
  assert.equal(b, 54);
  assert.equal(bin(a & b), '0001 0100');
  assert.equal(a & b, 20);
  assert.equal((a & b).toString(16).toUpperCase(), '14');
  assert.equal(bin(a | b), '0111 1110');
  assert.equal(a | b, 126);
  assert.equal((a | b).toString(16).toUpperCase(), '7E');
  assert.equal(bin(a ^ b), '0110 1010');
  assert.equal(a ^ b, 106);
  assert.equal((a ^ b).toString(16).toUpperCase(), '6A');
  assert.equal(b.toString(16).toUpperCase(), '36', 'vierte Antwort der Vermutung ist B selbst');
  assert.equal(a ^ a, 0);
  assert.equal(((a ^ b) ^ b), a, 'zweimal XOR mit demselben Byte');
  for (const z of ['`0001 0100`, das sind 20 oder `14`', '126 oder `7E`', '106 oder `6A`', '`0000 0000`', 'Geheimschrift aus Termin 06']) assert.ok(lerneinheit.includes(z), z);
  for (const z of ['<td>UND</td>', '<td>ODER</td>', '<td>NICHT</td>', '<td>XOR</td>', '128, 64, 32, 16, 8, 4, 2, 1', '256 Werte von 0 bis 255']) assert.ok(lerneinheit.includes(z), z);
});

test('Termin 12, Zahlenraten: Schleife mit and, Rekord, Drei Runden sind nachgerechnet', () => {
  // Schluss nach drei: geheim 57, Eingaben 10, 20, 30 und 10, 57
  const lauf = (geheim, eingaben, grenze) => { let g = 0, v = 0, i = 0; while (g !== geheim && v < grenze) { g = eingaben[i++]; v += 1; } return v; };
  assert.equal(lauf(57, [10, 20, 30], 3), 3);
  assert.equal(lauf(57, [10, 57], 3), 2);
  assert.match(lerneinheit, /^- \[x\] `3`$/m);
  assert.ok(lerneinheit.includes('Mit den Eingaben 10 und 57 erscheint `2`'));
  // Rekord: 40, 75, 60, 0 und 0
  const rekord = (eingaben) => { let r = 0, z = -1, i = 0; while (z !== 0) { z = eingaben[i++]; if (z > r) r = z; } return r; };
  assert.equal(rekord([40, 75, 60, 0]), 75);
  assert.equal(rekord([0]), 0);
  for (const z of ['`Rekord: 75`', '`Rekord: 0`']) assert.ok(lerneinheit.includes(z), z);
  assert.match(lerneinheit, /```python data-stdin="40\\n75\\n60\\n0"/);
  // Drei Runden: range(1, 4)
  assert.deepEqual([1, 2, 3], Array.from({ length: 3 }, (_, i) => i + 1));
  assert.match(lerneinheit, /^- \[x\] Dreimal$/m);
  // Ausbau: nur Beschreibung, mit den festen Meldungen
  assert.ok(lerneinheit.includes('`Gewonnen! Versuche: 4`') && lerneinheit.includes('`Verloren, die Zahl war 57`'));
  assert.ok(lerneinheit.includes('`Noch einmal? (ja/nein)`'));
  assert.ok(lerneinheit.includes('while geraten != geheim and versuche < 3'));
  // Selbstcheck: höchstens 5 Tipps
  assert.equal(lauf(1000, [1, 2, 3, 4, 5, 6, 7], 5), 5);
});

test('Termin 12, Bestwert: Verlauf mit Startwert 1000 und 0 ist nachgerechnet, Lösungen stehen nicht in der Lerneinheit', () => {
  const verlauf = (start, runden) => { let best = start; return runden.map((anzahl) => { if (anzahl < best) best = anzahl; return best; }); };
  assert.deepEqual(verlauf(1000, [6, 4, 7]), [6, 4, 4]);
  assert.deepEqual(verlauf(0, [6, 4, 7]), [0, 0, 0]);
  assert.ok(lerneinheit.includes('nacheinander 6, 4 und 4 im Bestwert'));
  assert.ok(lerneinheit.includes('Mit dem Startwert 0 steht immer 0 da'));
  assert.match(lerneinheit, /^- \[x\] Jede Versuchszahl ist kleiner und kann den Startwert ersetzen$/m);
  assert.ok(!/def spiel|def hinweis|return versuche|Funktion: spiel\(\)/.test(lerneinheit), 'die Lösungen der Stationen stehen nicht in der Lerneinheit');
  assert.ok(!/weiter = "ja"|bestwert = anzahl/.test(lerneinheit), 'das Hauptprogramm steht erst im Baustein und im Labor');
});

test('Termin 12, Liste: Beispiele sind nachgerechnet, nur ganze Zahlen, nur eingeführte Konstrukte', () => {
  const punkte = [7, 3, 9];
  assert.equal(punkte.length, 3);
  assert.equal(punkte[punkte.length - 1], 9);
  assert.equal(punkte[3], undefined, 'Index 3 gibt es nicht (Python: IndexError)');
  const p2 = [7, 3, 9]; p2[1] = 5; assert.deepEqual(p2, [7, 5, 9]);
  const p3 = [7, 3, 9]; p3[1] = p3[1] + 3; assert.equal(p3[1], 6);
  const p4 = [7, 3, 9]; p4[1] = p4[0] + p4[2]; assert.deepEqual(p4, [7, 16, 9]);
  assert.match(lerneinheit, /^- \[x\] `\[7, 16, 9\]`$/m);
  const w = [4, 8, 15, 16]; assert.equal(w[2], 15);
  const w2 = [4, 8, 15, 16]; w2[0] = w2[1] + 1; assert.deepEqual(w2, [9, 8, 15, 16]);
  assert.equal([7, 3, 9, 4][1], 3);
  for (const z of ['`IndexError: list index out of range`', 'punkte = [7, 3, 9]', 'print(punkte[len(punkte) - 1])', 'punkte[1] = punkte[1] + 3', '`len(punkte) - 1`']) assert.ok(lerneinheit.includes(z), z);
  for (const m of lerneinheit.matchAll(/```python[^\n]*\n([\s\S]*?)```/g)) {
    const code = m[1].replace(/f"[^"]*"/g, '').replace(/"[^"]*"/g, '');
    assert.ok(!/\/\/|\+=|\bbreak\b|\bcontinue\b|while True|global|try:|\bin\s+\w+\s*:|\.append|\.remove|\.pop|\.sort|\bsorted\b|\bsum\(|\bmin\(|\bmax\(|\[\s*\]|\[-\d|\bimport\b/.test(code), 'nur eingeführte Konstrukte:\n' + m[1]);
    assert.ok(!/def \w+\([^)]*,[^)]*,[^)]*\)/.test(code), 'höchstens zwei Parameter:\n' + m[1]);
    assert.ok(!/\[[^\]]*\.\d[^\]]*\]/.test(code) && !/\[[^\]]*['"][^\]]*\]/.test(m[1].replace(/print\([^)]*\)/g, '')), 'nur ganze Zahlen in Listen:\n' + m[1]);
  }
  assert.ok(!/\bFach\b/.test(app.replace(/<Explorable[\s\S]*?<\/Explorable>/g, '').replace(/\*\*Was der Baustein zeigt\.\*\*[^\n]*/g, '')), '„Fach“ steht nur im Baustein');
});

test('Termin 12, Vermutungen: die Antwort steht nicht im Text davor', () => {
  const kopf = /<Kopf[\s\S]*?<\/Kopf>/.exec(lerneinheit)[0];
  assert.ok(!/\b14\b|7E|6A|1000|bei 0 (be|an)|Index (beginnt|ab) 0|ab 0\b/i.test(kopf), 'der Kopf verrät nichts');
  const vorByte = vor('<Explorable name="bytewerk"').replace(/<Quiz[\s\S]*?<\/Quiz>/, '');
  assert.ok(!/0001 0100|\b14\b|\b7E\b|\b6A\b|ergibt 0000|mit sich selbst/.test(vorByte), 'vor der Byte-Werkstatt steht kein Ergebnis');
  const vorSchluss = vor('Vorhersage: Zwei Gründe aufzuhören');
  assert.ok(!/endet, und `versuche` ist 3|Es reicht, wenn einer nicht stimmt/.test(vorSchluss), 'vor der Vorhersage „Zwei Gründe aufzuhören“ steht nicht die Auflösung');
  const vorBestwert = vor('<Explorable name="bestwert"');
  assert.ok(!/größer sein als alles|beim Kleinsten startet|Beim Kleinsten|immer 0|nie etwas|kleiner als 0/i.test(vorBestwert), 'vor dem Bestwert-Baustein steht die Regel nicht');
  assert.ok(!/nacheinander 6, 4 und 4/.test(vorBestwert), 'vor dem Baustein steht der Verlauf nicht');
  const vorDrei = vor('Vorhersage: for oder while');
  assert.ok(!/genau drei Runden|zählt 1, 2, 3/.test(vorDrei));
  const vorFach = vor('<Explorable name="fach"');
  assert.ok(!/punkte\[0\]|punkte\[1\]|punkte\[2\]|beginnt bei 0|beginnen bei 0|len\(punkte\)|IndexError|ab 0\b/.test(vorFach.replace(/<Quiz[\s\S]*?<\/Quiz>/g, '')), 'vor dem Baustein „Liste mit Fächern“ steht weder Index noch len noch Fehler');
  const vorAendern = vor('Vorhersage: Liste ändern');
  assert.ok(!/rechte Seite wird zuerst|\[7, 16, 9\]/.test(vorAendern));
  // Jede Vorhersage: genau eine richtige Antwort und vier Antworten
  const vorh = [...lerneinheit.matchAll(/<Vorhersage>([\s\S]*?)<\/Vorhersage>/g)];
  assert.equal(vorh.length, 3);
  for (const v of vorh) {
    assert.equal([...v[1].matchAll(/^- \[x\]/gm)].length, 1);
    assert.equal([...v[1].matchAll(/^- /gm)].length, 4);
  }
  // Der Code steht vor der Frage und läuft nicht ohne Antwort
  for (const t of ['Zwei Gründe aufzuhören', 'for oder while', 'Liste ändern']) {
    const i = lerneinheit.indexOf('Vorhersage: ' + t);
    const j = lerneinheit.indexOf('<Vorhersage>', i);
    assert.match(lerneinheit.slice(i, j), /```python data-run="no"/, t + ': Code vor der Frage, nicht ausführbar');
  }
  // Vermutungen der Bausteine: Frage steht im Text, Antwortmöglichkeiten sind genannt
  for (const [n, frage] of [['bytewerk', /Welche Hexzahl ergibt A UND B\? `14`, `7E`, `6A` oder `36`\?/], ['bestwert', /Was steht danach in `bestwert`\? 0, 4, 6 oder 7\?/], ['fach', /Welche Zahl liefert `punkte\[1\]`\? 7, 3, 9 oder 4\?/]]) {
    const m = new RegExp(`<Explorable name="${n}"[^>]*>([\\s\\S]*?)</Explorable>`).exec(lerneinheit);
    assert.ok(m, n);
    assert.match(m[1], /Vermute zuerst/, n);
    assert.match(m[1], frage, n);
  }
});

test('Termin 12, Selbstcheck: sechs Fragen mit zusammen 20 Punkten, jede mit Erklärung und richtiger Antwort', () => {
  const { text, fragen } = quizDaten('v12-liste');
  assert.equal(fragen.length, 6);
  const punkte = fragen.map((f) => Number(/punkte="(\d+)"/.exec(f[1])[1]));
  assert.deepEqual(punkte, [3, 3, 4, 3, 4, 3]);
  assert.equal(punkte.reduce((a, b) => a + b, 0), 20);
  for (const f of fragen) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) {
      assert.equal([...f[2].matchAll(/^- \[x\]/gm)].length, 1, 'genau eine richtige Antwort: ' + f[1]);
      assert.equal([...f[2].matchAll(/^- /gm)].length, 4, 'vier Antworten: ' + f[1]);
    }
    if (/typ="num"/.test(f[1])) assert.match(f[1], /antwort="\d+"/);
    const titel = /titel="([^"]+)"/.exec(f[1])[1];
    assert.ok(!/\d/.test(titel), 'keine Nummer im Titel: ' + titel);
    assert.ok(!/alle oben|oben genannt|Reihenfolge|Frage \d|Antwort [A-D]\b|Aufgabe davor/i.test(f[2]), 'kein Verweis auf die Reihenfolge: ' + titel);
    assert.ok(!/Fach/.test(f[2]), 'im Selbstcheck steht „Element“, nicht „Fach“: ' + titel);
  }
  assert.equal(new Set(fragen.map((f) => /id="([^"]+)"/.exec(f[1])[1])).size, 6);
  const antwort = (id) => (/antwort="([^"]+)"/.exec(fragen.find((f) => new RegExp(`id="${id}"`).test(f[1]))[1]) || [])[1];
  assert.equal(antwort('element-lesen'), '15');
  assert.equal(antwort('zwei-gruende-zum-aufhoeren'), '5');
  assert.equal(antwort('element-aendern'), '[9, 8, 15, 16]|[9,8,15,16]', 'beide Schreibweisen, weil Leerzeichen zählen');
  assert.match(text, /^- \[x\] `werte\[len\(werte\) - 1\]`$/m);
  assert.match(text, /^- \[x\] `IndexError`$/m);
  assert.match(text, /^- \[x\] Jede Versuchszahl ist kleiner und kann den Startwert ersetzen$/m);
  // Länge der Antworten bei der Frage zum Startwert: richtige nicht auffällig länger
  const start = fragen.find((f) => /startwert-des-bestwerts/.test(f[1]))[2];
  const laengen = [...start.matchAll(/^- (?:\[x\] )?(.+)$/gm)].map((m) => m[1].length);
  assert.ok(Math.max(...laengen) - Math.min(...laengen) <= 20, 'Antworten etwa gleich lang: ' + laengen);
});

test('Termin 12, Ablaufplan: vier Blöcke mit höchstens 28 verplanten Minuten, 45 Minuten Pflicht zu Hause, keine Pause in der App', () => {
  const dozent = /<Dozent[\s\S]*<\/Dozent>/.exec(lerneinheit)[0];
  assert.match(dozent, /Ablauf des Termins \(125 Minuten\)/);
  for (const z of ['0–10', '10–40', '40–70', '70–100', '100–125']) assert.ok(dozent.includes(`<td>${z}</td>`), z);
  assert.ok(!dozent.includes('<td>80–110</td>') && !dozent.includes('<td>110–135</td>'), 'in der App laufen die Minuten ohne Unterbrechung durch');
  const verplant = [...dozent.matchAll(/Verplant: (\d+)/g)].map((m) => Number(m[1]));
  assert.deepEqual(verplant, [27, 27, 27, 24]);
  assert.ok(verplant.slice(0, 3).every((v) => v <= 28) && verplant[3] <= 24, 'verplant: ' + verplant);
  const zeilen = [...dozent.matchAll(/<tr><td>(\d+–\d+)<\/td>[\s\S]*?<\/tr>/g)];
  assert.equal(zeilen.length, 5);
  const summen = zeilen.map((z) => [...z[0].replace(/<[^>]+>/g, '').matchAll(/\((\d+)\)/g)].map((m) => Number(m[1])).reduce((a, b) => a + b, 0));
  assert.deepEqual(summen, [10, 27, 27, 27, 24], 'Minuten je Zeile stimmen mit „Verplant“ überein');
  assert.equal(5 + 2 + 3, 10, 'Warm-up');
  assert.equal(5 + 7 + 33, 45, 'Pflicht zu Hause: Werkzeugkasten, Selbstcheck, Training');
  assert.match(lerneinheit, /Pflicht zu Hause: Werkzeugkasten, Selbstcheck und die Aufgaben unter „Zu Hause weiter“\./);
  assert.match(dozent, /45 Minuten Pflicht, und Ausblick auf Termin 13 \(2\)/);
  assert.equal(45 + 10, 55, 'Pflicht wächst auf 55 Minuten, wenn Station 7 nach Hause geht');
  assert.match(dozent, /Pflicht zu Hause wächst dann auf 55 Minuten/);
  assert.match(dozent, /Ausblick/);
  assert.match(dozent, /„Liste verfolgen“/);
  assert.match(dozent, /Bestwert und verlorene Runde/);
});

test('Termin 12, Warm-up: Auflösung „wertung und for“ ist nachgerechnet', () => {
  const wertung = (z) => (z === 6 ? 10 : z % 2 === 0 ? 2 : 0);
  assert.equal(wertung(4), 2);
  assert.equal(wertung(5), 0);
  assert.equal(wertung(6), 10);
  let summe = 0, n = 0;
  for (let wurf = 1; wurf < 7; wurf++) { summe += wertung(wurf); n += 1; }
  assert.equal(n, 6);
  assert.equal(summe, 14);
  assert.match(lerneinheit, /das Programm gibt 14 aus, nämlich 0 \+ 2 \+ 0 \+ 2 \+ 0 \+ 10/);
  assert.match(lerneinheit, /<code>wertung\(4\)<\/code> ergibt 2, <code>wertung\(5\)<\/code> ergibt 0, <code>wertung\(6\)<\/code> ergibt 10/);
});

test('Termin 12, Schreibregeln: kein Gedankenstrich, keine Emojis, LF-Zeilenenden, keine Pause', () => {
  assert.ok(!/ — | – /.test(lerneinheit.replace(/<td>\d+–\d+<\/td>/g, '').replace(/Block 10–40|Block 40–70|Block 70–100/g, '').replace(/Im Block \d+–\d+/g, '')), 'Gedankenstrich als Satzzeichen');
  assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(lerneinheit), 'keine Emojis');
  assert.ok(!/\r/.test(lerneinheit), 'LF-Zeilenenden');
  assert.ok(!/Pause|Pausen|Mittag/.test(lerneinheit), 'keine Pause in App-Texten');
  assert.ok(!/\bsiehe oben\b|\bFrage \d\b/.test(lerneinheit), 'kein Verweis auf die Reihenfolge der Quizfragen');
  assert.ok(!/ord\(|chr\(/.test(lerneinheit));
});

test('Termin 12, Einbindung: drei Bausteine mit Text ohne JavaScript, Adressen und Kennung', () => {
  for (const n of ['bytewerk', 'bestwert', 'fach']) {
    const m = new RegExp(`<Explorable name="${n}"[^>]*>([\\s\\S]*?)</Explorable>`).exec(lerneinheit);
    assert.ok(m, n);
    assert.match(m[1], /<Ohne>[\s\S]+<\/Ohne>/, n + ': Text ohne JavaScript');
    assert.match(m[1], /Vermute zuerst/, n + ': Vermutung');
  }
  assert.equal([...lerneinheit.matchAll(/<Explorable /g)].length, 3, 'genau drei Bausteine');
  assert.equal([...lerneinheit.matchAll(/<Quiz /g)].length, 2, 'zwei Quiz auf einer Seite');
  assert.match(lerneinheit, /<Quiz id="v12-auffrischer">/);
  assert.match(lerneinheit, /<Quiz id="v12-liste">/);
  assert.match(lerneinheit, /\.\.\/assets\/js\/explorables-v12\.js/);
  assert.match(lerneinheit, /\.\.\/assets\/css\/v12\.css/);
  assert.match(lerneinheit, /\.\.\/assets\/css\/v05\.css/);
  assert.equal([...lerneinheit.matchAll(/<Video /g)].length, 0, 'Videos stehen im Labor, nicht in der Lerneinheit');
  assert.match(lerneinheit, /<Weiter ziel="v12-labor\.html">/);
  assert.match(lerneinheit, /<Lerneinheit nr="V12" name="Termin 12" labor="v12-labor\.html">/);
  assert.match(lerneinheit, /data-lesson: V12/);
  assert.equal([...lerneinheit.matchAll(/<Abschnitt /g)].length, 5, 'fünf Abschnitte');
});

test('Termin 12, kurs.yaml: Eintrag V12, sobald der Integrations-Schritt ihn gesetzt hat', (t) => {
  const yaml = fs.readFileSync(path.join(WURZEL, 'app', 'kurs.yaml'), 'utf8');
  if (!/nr: 12,[^\n]*lektion: V12/.test(yaml)) return t.skip('kurs.yaml noch ohne V12');
  assert.match(yaml, /lerneinheit: v12-auffrischer-und-listen\.html/);
  assert.match(yaml, /labor: v12-labor\.html/);
  const v12 = yaml.split('nr: V12')[1];
  assert.match(v12, /hook: "Vier Punktestände, eine Variable"/);
  assert.match(v12, /kurz: "Auffrischer, Listen"/);
});

test('Termin 12, Labor: die Pflichtminuten von Teil B (45) stehen in labor.mdx, sobald es da ist', (t) => {
  const f = path.join(ordner, 'labor.mdx');
  if (!fs.existsSync(f)) return t.skip('labor.mdx fehlt noch');
  const mdx = fs.readFileSync(f, 'utf8');
  assert.match(mdx, /<Labor [^>]*zuhause="45"/);
});
