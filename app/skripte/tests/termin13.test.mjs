/* Selbsttest Termin 13 (npm run selbsttest): Lerneinheit V13 (KI verantwortlich nutzen, Index-Schleife und Zählliste,
   Listen in Funktionen, gestufte Welle).
   Prüft Zahlen und Programme der Lerneinheit gegen die Rechnung (mit Python 3.13 nachgerechnet), den Selbstcheck
   (20 Punkte), die Zeitangaben im Ablaufplan und die Schreibregeln (keine Pausen, kein Gedankenstrich, keine
   Antwort vor einer Vermutung). Die Bausteine prüft explorables-v13.test.mjs, das Labor prüft sich selbst. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { WURZEL } from '../../src/lib/pfade.mjs';

const ordner = path.join(WURZEL, 'app', 'inhalte', 'v13');
const lerneinheit = fs.readFileSync(path.join(ordner, 'lerneinheit.mdx'), 'utf8');
const ohneKopf = (s) => s.replace(/<Kopf[\s\S]*?<\/Kopf>/, '');
const ohneFront = (s) => s.replace(/^---[\s\S]*?---/, '');
// Text zwischen zwei Marken (ohne Kopf und Frontmatter)
const zwischen = (von, bis) => ohneKopf(ohneFront(lerneinheit.slice(lerneinheit.indexOf(von), lerneinheit.indexOf(bis))));
const vor = (marke) => ohneKopf(ohneFront(lerneinheit.slice(0, lerneinheit.indexOf(marke))));

// Datensätze und Testlieder der Lerneinheit (ausgedacht), Klasse 'L' = Lernen, 'S' = Sport
const BASIS = [
  [3.2, 3.6, 'L'], [4.7, 1.9, 'L'], [2.0, 1.8, 'L'], [1.4, 3.7, 'L'], [1.1, 1.3, 'L'],
  [8.5, 6.4, 'S'], [7.0, 8.4, 'S'], [5.9, 9.4, 'S'], [6.9, 6.9, 'S'],
];
const D1 = [...BASIS, [2.6, 5.9, 'L']];
const D3 = [...BASIS, [2.6, 5.9, 'S']];
const D2 = [[3.8, 4.3], [2.3, 2.8], [1.1, 5.4], [4.8, 2.3], [1.6, 5.2], [1.5, 1.9], [0.8, 0.9], [2.0, 0.8], [3.7, 1.0], [1.4, 3.5], [2.6, 1.7], [0.8, 4.8], [2.8, 4.5], [4.4, 1.3], [0.7, 1.2], [6.1, 4.5]]
  .map(([t, l]) => [t, l, 'L']).concat([[8.2, 9.2, 'S'], [8.4, 9.0, 'S']]);
const TESTS = { a: [8.9, 5.1], b: [3.2, 3.0], c: [3.9, 2.2], d: [7.1, 8.3], e: [8.1, 4.4], f: [9.4, 3.1], g: [4.9, 0.8], h: [1.0, 6.3] };
const richtig = ([t, l]) => (t + l >= 11 ? 'S' : 'L'); // die verborgene Regel
const naechster = (daten, p) => daten.map((b) => ({ d: Math.hypot(b[0] - p[0], b[1] - p[1]), k: b[2] })).sort((x, y) => x.d - y.d);
const treffer = (daten) => Object.values(TESTS).filter((p) => naechster(daten, p)[0].k === richtig(p)).length;
const rund2 = (x) => Math.round(x * 100) / 100;

test('Termin 13, Daten und Ergebnis: Treffer, Abstände und Beobachtung sind nachgerechnet', () => {
  assert.equal(D1.length, 10);
  assert.equal(D2.length, 18);
  assert.equal(D3.length, 10);
  assert.equal(D2.filter((b) => b[2] === 'L').length, 16);
  assert.deepEqual([treffer(D1), treffer(D2), treffer(D3)], [8, 5, 7]);
  assert.match(lerneinheit, /Datensatz 1 trifft 8 von 8\. Datensatz 2 trifft nur 5 von 8: Von seinen 18 Beispielen sind 16 „Lernen“/);
  assert.match(lerneinheit, /Datensatz 3 trifft 7 von 8/);
  // alle drei Fehler von Datensatz 2 sind Sportlieder, die als Lernen eingeordnet wurden
  const fehler2 = Object.entries(TESTS).filter(([, p]) => naechster(D2, p)[0].k !== richtig(p));
  assert.deepEqual(fehler2.map(([n]) => n), ['a', 'e', 'f']);
  assert.ok(fehler2.every(([, p]) => richtig(p) === 'S' && naechster(D2, p)[0].k === 'L'));
  // der eine Fehler von Datensatz 3 liegt in der Nähe des falsch eingeordneten Lieds
  const fehler3 = Object.entries(TESTS).filter(([, p]) => naechster(D3, p)[0].k !== richtig(p));
  assert.deepEqual(fehler3.map(([n]) => n), ['h']);
  assert.ok(Math.hypot(TESTS.h[0] - 2.6, TESTS.h[1] - 5.9) < 2);
  // kein Gleichstand bei den zwei nächsten Beispielen
  for (const D of [D1, D2, D3]) for (const p of Object.values(TESTS)) { const n = naechster(D, p); assert.ok(n[1].d - n[0].d >= 0.05); }
  // das Lied weit weg von allen Beispielen
  const fern = [10, 0];
  assert.equal(rund2(naechster(D1, fern)[0].d), 5.63);
  assert.equal(rund2(Math.max(...Object.values(TESTS).map((p) => naechster(D1, p)[0].d))), 3.42);
  assert.equal(rund2(naechster(D2, fern)[0].d), 5.69);
  assert.equal(rund2(Math.max(...Object.values(TESTS).map((p) => naechster(D2, p)[0].d))), 3.58);
  assert.equal(naechster(D1, fern)[0].k, 'L');
  assert.equal(richtig(fern), 'L', 'die Antwort Lernen stimmt, es geht nur um die fehlende Sicherheit');
  assert.match(lerneinheit, /Mit Datensatz 1 liegt das nächste Beispiel 5,63 entfernt\. Bei den Testliedern waren es höchstens 3,42\./);
  // die Lerneinheit zeigt die verborgene Regel nicht
  assert.ok(!/Tempo plus Lautstärke|mindestens 11|unter 11/.test(lerneinheit), 'die verborgene Regel steht nicht im Text');
});

test('Termin 13, Vorhersage „Stimmt die Antwort?“: punkte[3] ist 4', () => {
  const punkte = [7, 3, 9, 4];
  assert.equal(punkte[3], 4);
  assert.ok(punkte.length === 4 && punkte[2] === 9, 'die KI nannte das dritte Element');
  assert.match(lerneinheit, /^- \[x\] Nein, `punkte\[3\]` ist 4, das vierte Element$/m);
  assert.match(lerneinheit, /Die Antwort ist ausgedacht\./);
  assert.ok(lerneinheit.includes('Die Antwort lautet: „`punkte[3]` ist das dritte Element, also 9.“'));
});

test('Termin 13, Programme der Lerneinheit: Index-Schleife, Zählliste, Funktionen und Abkürzungen sind nachgerechnet', () => {
  // Index-Schleife, nur lesen
  const noten = [2, 4, 1, 3];
  assert.deepEqual(noten.map((n, i) => `${i} ${n}`), ['0 2', '1 4', '2 1', '3 3']);
  for (const z of ['`0 2`', '`1 4`', '`2 1`', '`3 3`', 'for i in range(len(noten)):', 'print(i, noten[i])', 'Schleife: i in range(len(noten))?']) assert.ok(lerneinheit.includes(z), z);
  // Vorhersage "Die Liste nach der Schleife"
  const p = [7, 3, 9, 4];
  p.forEach((x) => { x = x + 1; });
  assert.deepEqual(p, [7, 3, 9, 4]);
  assert.deepEqual([7, 3, 9, 4].map((x) => x + 1), [8, 4, 10, 5]);
  assert.match(lerneinheit, /^- \[x\] `\[7, 3, 9, 4\]`$/m);
  assert.ok(lerneinheit.includes('`punkte[i] = punkte[i] + 1`') && lerneinheit.includes('`[8, 4, 10, 5]`'));
  // Zählliste im Baustein: 4, 4, 1
  const zaehle = (wuerfe, n = 6) => { const h = new Array(n).fill(0); for (const w of wuerfe) h[w - 1] += 1; return h; };
  assert.deepEqual(zaehle([4, 4, 1]), [1, 0, 0, 2, 0, 0]);
  assert.equal(zaehle([4, 4, 1])[3], 2);
  assert.match(lerneinheit, /Nach den Würfen 4, 4 und 1 ist die Liste `\[1, 0, 0, 2, 0, 0\]`, an Platz 3 steht also eine 2\./);
  // Würfelstatistik, sechs Zeilen
  const h = zaehle([3, 6, 3, 1, 3, 6]);
  assert.deepEqual(h.map((n, i) => `${i + 1}: ${n} mal`), ['1: 1 mal', '2: 0 mal', '3: 3 mal', '4: 0 mal', '5: 0 mal', '6: 2 mal']);
  for (const z of ['`1: 1 mal`', '`2: 0 mal`', '`3: 3 mal`', '`4: 0 mal`', '`5: 0 mal`', '`6: 2 mal`', 'haeufigkeit = [0, 0, 0, 0, 0, 0]',
    'haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1', 'print(f"{i + 1}: {haeufigkeit[i]} mal")', 'wuerfe = [3, 6, 3, 1, 3, 6]']) assert.ok(lerneinheit.includes(z), z);
  // die Falle: Platz 6 gibt es nicht
  assert.equal(new Array(6).fill(0)[6], undefined);
  assert.ok(lerneinheit.includes('IndexError: list index out of range'));
  // mittelwert
  const mittelwert = (werte) => werte.reduce((s, w) => s + w, 0) / werte.length;
  assert.equal(mittelwert([2, 1, 3, 2, 4]).toFixed(2), '2.40');
  for (const z of ['`Durchschnitt: 2.40`', 'def mittelwert(werte):', 'return summe / len(werte)', 'schnitt = mittelwert(noten)', 'Funktion: mittelwert(werte)', 'Unterprogramm: schnitt = mittelwert(noten)']) assert.ok(lerneinheit.includes(z), z);
  // dieselbe Liste: verdopple
  const verdopple = (werte) => { for (let i = 0; i < werte.length; i++) werte[i] = werte[i] * 2; };
  const punkte = [5, 1, 4]; verdopple(punkte);
  assert.deepEqual(punkte, [10, 2, 8]);
  assert.ok(lerneinheit.includes('`[10, 2, 8]`'));
  assert.match(lerneinheit, /Bei der Zahl bleibt `zahl` 5/);
  // Abkürzung: sum, min, max, Mittelwert
  const q = [7, 3, 9, 4];
  assert.deepEqual([q.reduce((s, x) => s + x, 0), Math.min(...q), Math.max(...q), q.reduce((s, x) => s + x, 0) / q.length], [23, 3, 9, 5.75]);
  for (const z of ['print(sum(punkte))', 'print(min(punkte))', 'print(max(punkte))', 'print(sum(punkte) / len(punkte))', '23, 3, 9 und 5.75']) assert.ok(lerneinheit.includes(z), z);
  // Welle: vier Stufen von je 20 mm, gerundet das Volumen der Zylinder (facettiert in bauteil3d: 30 449,2 mm³)
  const hoehe = 4 * 20;
  assert.equal(hoehe, 80);
  const kreis = [30, 24, 18, 12].reduce((s, d) => s + Math.PI * (d / 2) ** 2 * 20, 0);
  assert.ok(Math.abs(kreis - 30449) / 30449 < 0.01, 'Volumen ' + kreis);
  assert.match(lerneinheit, /misst 30 mal 30 mal 80 mm/);
  for (const z of ['durchmesser = [30, 24, 18, 12]', 'teile = []', 'laenge = 20', 'i * laenge', 'vereinige(teile)', '`meine_welle`']) assert.ok(lerneinheit.includes(z), z);
  // nur eingeführte Konstrukte
  for (const m of lerneinheit.matchAll(/```python[^\n]*\n([\s\S]*?)```/g)) {
    const code = m[1].replace(/f"[^"]*"/g, '').replace(/"[^"]*"/g, '');
    assert.ok(!/\bsorted?\(|\.sort\(|\.pop\(|\.remove\(|\[[^\]]*:[^\]]*\]|\[\s*-\d|\/\/|\+=|\bbreak\b|while True|global|try:|\blambda\b|\[0\]\s*\*|\bfor \w+, \w+ in\b|\w\s*\(\s*\w+\s*,\s*\w+\s*\)\s*=|\bnot in\b|\bdict\(|\{\s*\w+\s*:/.test(code), 'nur eingeführte Konstrukte:\n' + m[1]);
    assert.ok(!/\bif \w+ in \w+|\bin \[/.test(code), 'in nur als Schleife:\n' + m[1]);
    assert.ok(!/\bimport\b/.test(code), 'kein Import im Text:\n' + m[1]);
    assert.ok(!/def \w+\([^)]*,[^)]*,[^)]*\)/.test(code), 'höchstens zwei Parameter:\n' + m[1]);
    if (/\b(sum|min|max)\(/.test(code)) assert.ok(m[1].includes('print(sum(punkte))'), 'sum, min und max stehen nur im Abkürzungs-Beispiel');
  }
  // Funktionen geben zurück, sie schreiben nichts aus
  for (const m of lerneinheit.matchAll(/```python[^\n]*\n(def [\s\S]*?)\n\n/g)) assert.ok(!/print\(/.test(m[1].split('\n\n')[0]) || /return/.test(m[1]), m[1]);
  // die Leere Liste: nur das Wort Fehler, keine Meldung zitiert
  assert.ok(!/ValueError|min\(\) iterable|max\(\) arg|ZeroDivisionError/.test(lerneinheit), 'Meldungen der leeren Liste werden nicht zitiert');
  assert.match(lerneinheit, /Bei einer leeren Liste melden `min` und `max` einen Fehler/);
});

test('Termin 13, Vermutungen: die Antwort steht nicht im Text davor, der Ausgangszustand verrät nichts', () => {
  const kopf = /<Kopf[\s\S]*?<\/Kopf>/.exec(lerneinheit)[0];
  assert.ok(!/5 von 8|8 von 8|einseitig|vierte Element|dieselbe Liste|keine Kopie|Platz 3|\[10, 2, 8\]/i.test(kopf), 'der Kopf verrät nichts');
  // Baustein 1: vor der Vermutung steht nicht, wie die Datensätze abschneiden und warum
  const vorDaten = vor('<Explorable name="daten"');
  assert.ok(!/5 von 8|8 von 8|7 von 8|einseitig|nur zwei Sport|Sport-Beispiele|kein Sport|Datensatz 2 trifft|doppelt/i.test(vorDaten), 'vor dem Baustein „Daten und Ergebnis“ steht kein Ergebnis');
  assert.ok(!/weit weg|antwortet immer|Warnhinweis|5,63/.test(vorDaten), 'vor dem Baustein steht nicht, dass das Verfahren immer antwortet');
  // Vorhersage Stimmt die Antwort?
  const vorStimmt = vor('Vorhersage: Stimmt die Antwort?');
  assert.ok(!/vierte Element|beginnt bei 0|also 4\b|Index beginnt/.test(vorStimmt), 'vor der Vorhersage steht nicht, dass der Index bei 0 beginnt');
  // Vorhersage Ändern ohne Index (Abschnitt 2 bis dahin)
  const vorAendern = zwischen('<Abschnitt id="index"', 'Vorhersage: Die Liste nach der Schleife');
  assert.ok(!/änder|nur eine Kopie|ändert nur|`punkte\[i\]|Platz/i.test(vorAendern), 'vor der Vorhersage steht nichts zum Ändern');
  // Baustein 2: vor der Vermutung steht nur „ein Platz je Augenzahl“
  const vorZaehl = zwischen('<Abschnitt id="index"', '<Explorable name="zaehlliste"');
  const nachVorhersage = vorZaehl.slice(vorZaehl.indexOf('</Vorhersage>'));
  assert.ok(!/w - 1|Platz 0 zählt|Platz 5 die Sechsen|\[1, 0, 0, 2, 0, 0\]|IndexError|beginnt bei 0/.test(nachVorhersage), 'vor dem Baustein „Die Zählliste“ steht nicht, an welchem Platz eine Augenzahl zählt');
  assert.ok(nachVorhersage.includes('ein Platz je Augenzahl') || nachVorhersage.includes('Ein Platz je Augenzahl'));
  assert.ok(!/haeufigkeit\[/.test(nachVorhersage), 'das Muster steht erst nach dem Baustein');
  // Baustein 3: vor der Vermutung steht nicht, dass die Funktion dieselbe Liste bekommt
  const vorListe = zwischen('<Abschnitt id="funktionen"', '<Explorable name="listefunktion"');
  assert.ok(!/dieselbe Liste|keine Kopie|\[10, 2, 8\]|draußen geändert|ändert (sie|die Liste)/i.test(vorListe), 'vor dem Baustein „Dieselbe Liste“ steht nicht, dass die Liste draußen geändert wird');
  // Jede Vorhersage: genau eine richtige Antwort, und es ist eine
  for (const v of lerneinheit.matchAll(/<Vorhersage>([\s\S]*?)<\/Vorhersage>/g)) {
    assert.equal([...v[1].matchAll(/^- \[x\]/gm)].length, 1);
    assert.equal([...v[1].matchAll(/^- /gm)].length, 4);
  }
  assert.equal([...lerneinheit.matchAll(/<Vorhersage>/g)].length, 2);
  for (const titel of ['Vorhersage: Stimmt die Antwort?', 'Vorhersage: Die Liste nach der Schleife']) {
    const i = lerneinheit.indexOf(titel);
    assert.ok(i > 0, titel);
    assert.match(lerneinheit.slice(i, lerneinheit.indexOf('<Vorhersage>', i)), /```python data-run="no"/, 'Code vor der Frage, nicht ausführbar: ' + titel);
  }
  // Die Vermutungen der Bausteine stehen im Text des Bausteins, ohne Lösung
  for (const [n, frage] of [
    ['daten', /Wie viele der 8 Testlieder ordnet er im Vergleich richtig ein\? Mehr, gleich viele oder weniger\?/],
    ['zaehlliste', /Du gibst die Würfe 4, 4 und 1 ein\. Was steht danach an Platz 3\? 0, 1, 2 oder 3\?/],
    ['listefunktion', /Nach `verdopple\(punkte\)` mit `punkte = \[5, 1, 4\]`: Was zeigt `print\(punkte\)`\? `\[5, 1, 4\]`, `\[10, 2, 8\]`, `\[10, 1, 4\]` oder eine Fehlermeldung\?/],
  ]) {
    const m = new RegExp(`<Explorable name="${n}"[^>]*>([\\s\\S]*?)</Explorable>`).exec(lerneinheit)[1];
    assert.match(m, frage, n);
    assert.match(m, /Vermute zuerst/, n);
  }
  // die Beobachtung steht erst nach dem Baustein
  for (const n of ['daten', 'zaehlliste', 'listefunktion']) {
    const m = new RegExp(`<Explorable name="${n}"[^>]*>([\\s\\S]*?)</Explorable>`).exec(lerneinheit)[1];
    assert.ok(!/5 von 8|8 von 8|Platz 0 zählt|\[1, 0, 0, 2, 0, 0\]|dieselbe Liste|keine Kopie|weil die Liste bei 0 beginnt/.test(m), 'im Baustein-Text steht keine Lösung: ' + n);
  }
});

test('Termin 13, Selbstcheck: sechs Fragen mit zusammen 20 Punkten, jede mit Erklärung und richtiger Antwort', () => {
  const quiz = /<Quiz id="v13">([\s\S]*?)<\/Quiz>/.exec(lerneinheit);
  assert.ok(quiz, 'Quiz v13 fehlt');
  const fragen = [...quiz[1].matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)];
  assert.equal(fragen.length, 6);
  const punkte = fragen.map((f) => Number(/punkte="(\d+)"/.exec(f[1])[1]));
  assert.deepEqual(punkte, [3, 3, 3, 4, 4, 3]);
  assert.equal(punkte.reduce((x, y) => x + y, 0), 20);
  for (const f of fragen) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) {
      assert.equal([...f[2].matchAll(/^- \[x\]/gm)].length, 1, 'genau eine richtige Antwort: ' + f[1]);
      assert.equal([...f[2].matchAll(/^- /gm)].length, 4, 'vier Antworten: ' + f[1]);
    }
    if (/typ="(num|output)"/.test(f[1])) assert.match(f[1], /antwort="[\d.]+"/);
    const titel = /titel="([^"]+)"/.exec(f[1])[1];
    assert.ok(!/\d/.test(titel), 'keine Nummer im Titel: ' + titel);
    assert.ok(!/alle oben|oben genannt|Reihenfolge|Frage \d|Antwort [A-D]\b|Aufgabe davor|siehe oben/i.test(f[2]), 'kein Verweis auf die Reihenfolge: ' + titel);
  }
  const ids = fragen.map((f) => /id="([^"]+)"/.exec(f[1])[1]);
  assert.equal(new Set(ids).size, 6, 'Fragenkennungen verschieden');
  const antwort = (id) => (/antwort="([^"]+)"/.exec(fragen.find((f) => new RegExp(`id="${id}"`).test(f[1]))[1]) || [])[1];
  // Frage 4: Elemente ändern
  const werte = [3, 1, 4]; for (let i = 0; i < werte.length; i++) werte[i] = werte[i] * 2;
  assert.deepEqual(werte, [6, 2, 8]);
  assert.equal(String(werte[0] + werte[2]), antwort('elemente-aendern'));
  assert.equal(antwort('elemente-aendern'), '14');
  // Frage 5: Zählliste mit drei Plätzen
  const zaehler = [0, 0, 0]; for (const w of [2, 3, 3, 1, 3]) zaehler[w - 1] += 1;
  assert.deepEqual(zaehler, [1, 1, 3]);
  assert.equal(String(zaehler[2]), antwort('zaehlliste'));
  assert.equal(antwort('zaehlliste'), '3');
  // Frage 6: Funktion ändert die Liste des Aufrufers
  const pk = [1, 2, 3]; const erhoehe = (w) => { for (let i = 0; i < w.length; i++) w[i] = w[i] + 10; }; erhoehe(pk);
  assert.deepEqual(pk, [11, 12, 13]);
  assert.match(quiz[1], /^- \[x\] `\[11, 12, 13\]`$/m);
  assert.match(quiz[1], /^- \[x\] Es schlägt für neue Lieder oft die häufige Klasse vor, auch wenn sie falsch ist$/m);
  assert.match(quiz[1], /^- \[x\] Ich führe das Programm mit einem eigenen Beispiel aus und vergleiche$/m);
  assert.match(quiz[1], /^- \[x\] Passwörter und persönliche Daten$/m);
});

test('Termin 13, Ablaufplan: vier Blöcke mit höchstens 28 verplanten Minuten, 47 Minuten Pflicht zu Hause, keine Pause in der App', () => {
  const dozent = /<Dozent[\s\S]*<\/Dozent>/.exec(lerneinheit)[0];
  assert.match(dozent, /Ablauf des Termins \(125 Minuten\)/);
  for (const z of ['0–10', '10–40', '40–70', '70–100', '100–125']) assert.ok(dozent.includes(`<td>${z}</td>`), z);
  assert.ok(!dozent.includes('<td>80–110</td>') && !dozent.includes('<td>110–135</td>'), 'in der App laufen die Minuten ohne Pause durch');
  const verplant = [...dozent.matchAll(/Verplant: (\d+)/g)].map((m) => Number(m[1]));
  assert.deepEqual(verplant, [26, 27, 27, 24]);
  assert.ok(verplant.slice(0, 3).every((v) => v <= 28) && verplant[3] <= 24, 'verplant: ' + verplant);
  const zeilen = [...dozent.matchAll(/<tr><td>(\d+–\d+)<\/td>[\s\S]*?<\/tr>/g)];
  assert.equal(zeilen.length, 5);
  const text = (z) => z[0].replace(/<[^>]+>/g, '');
  const summe = (s) => [...s.replace(/Verplant: \d+/, '').matchAll(/\((\d+)\)/g)].map((m) => Number(m[1])).reduce((x, y) => x + y, 0);
  assert.equal(summe(text(zeilen[0])), 10, 'Warm-up: 5 + 2 + 3');
  assert.equal(summe(text(zeilen[1])), 26, 'Block 1: 2 + 10 + 3 + 6 + 5');
  assert.equal(summe(text(zeilen[2])), 27, 'Block 2: 3 + 3 + 6 + 7 + 8');
  assert.equal(summe(text(zeilen[3])), 27, 'Block 3: 4 + 7 + 3 + 9 + 4');
  // letzter Block: Einzelminuten (4 + 3 + 12 + 2 + 1), Auftrag (2); die Pflichtteile stehen in einer Klammerreihe des Auftrags
  const letzter = text(zeilen[4]);
  const [vorAuftrag, auftrag] = letzter.split('Auftrag für zu Hause');
  assert.equal(summe(vorAuftrag), 22);
  assert.match(auftrag, /Pflicht, zusammen 47 Minuten: Ablauf verfolgen \(5\), Abkürzung \(5\), Selbstcheck \(7\), Training \(30\) \(2\)\. Termin 14 beginnt mit Training 1 „Funktion mit einer Liste von Hand“ auf Papier\./);
  assert.equal(5 + 5 + 7 + 30, 47);
  assert.equal(22 + 2, 24);
  assert.equal(47 + 12, 59, 'Pflicht wächst auf 59 Minuten, wenn Station 7 nach Hause geht');
  assert.equal(59 - 5, 54, 'ohne Station 6 als Pflicht bleiben rund 54 Minuten');
  assert.match(dozent, /Die Pflicht wächst dann von 47 auf 59 Minuten/);
  assert.match(dozent, /es bleiben rund 54 Minuten/);
  assert.ok(!/Pause|Pausen/.test(lerneinheit), 'Pausen stehen nicht in der App');
});

test('Termin 13, Warm-up: Auflösung „Liste durchgehen von Hand“ ist nachgerechnet', () => {
  const werte = [5, 8, 2, 6];
  let summe = 0; const lauf = [];
  for (const w of werte) { summe += w; lauf.push(summe); }
  assert.equal(werte[2], 2, '3. Durchlauf');
  assert.equal(lauf[1], 13, 'nach dem 2. Durchlauf');
  assert.equal(summe, 21);
  assert.equal(werte.length, 4);
  assert.equal(summe / werte.length, 5.25);
  assert.equal(werte[3], 6);
  const dozent = /<Dozent[\s\S]*<\/Dozent>/.exec(lerneinheit)[0];
  assert.match(dozent, /Der Wert von <code>w<\/code> im 3\. Durchlauf ist 2, die Summe nach dem 2\. Durchlauf ist 13, am Ende 21, der Rumpf läuft 4-mal, der Mittelwert ist 5\.25, und <code>werte\[3\]<\/code> ist 6/);
});

test('Termin 13, Tutor: der Text beschreibt ihn so, wie die Kontoseite es tut', () => {
  const konto = fs.readFileSync(path.join(WURZEL, 'app', 'src', 'pages', 'konto.astro'), 'utf8');
  assert.match(konto, /Du stellst Fragen und bekommst Hinweise, aber keine fertigen Lösungen/);
  assert.match(konto, /Fragen an den Tutor gehen samt bisherigem Gespräch und, wenn du es zulässt, deinem Code, der letzten Ausgabe und der Aufgabe an \w+ in den USA/);
  assert.match(lerneinheit, /Du stellst Fragen und bekommst Hinweise, aber keine fertigen Lösungen\./);
  assert.match(lerneinheit, /Deine Fragen gehen an einen Anbieter in den USA, zusammen mit dem bisherigen Gespräch\./);
  assert.match(lerneinheit, /Den Tutor nutzt du mit einem Konto\./);
  assert.match(lerneinheit, /Passwörter und persönliche Daten/);
  assert.match(lerneinheit, /Code, den du nur kopierst, fehlt dir in der Klausur im Kopf\./);
  assert.ok(!/Anthropic|Claude/.test(lerneinheit), 'kein Name des Anbieters');
});

test('Termin 13, Schreibregeln: kein Gedankenstrich, keine Emojis, LF-Zeilenenden, keine Pause', () => {
  assert.ok(!/ — | – /.test(lerneinheit.replace(/<td>\d+–\d+<\/td>/g, '').replace(/Block 10–40|Block 40–70|Block 70–100/g, '')), 'Gedankenstrich als Satzzeichen');
  assert.ok(!/—/.test(lerneinheit), 'kein langer Gedankenstrich');
  assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(lerneinheit), 'keine Emojis');
  assert.ok(!/\r/.test(lerneinheit), 'LF-Zeilenenden');
  assert.ok(!/Pause|Pausen/.test(lerneinheit), 'keine Pause in App-Texten');
  assert.ok(!/maschinelles Lernen|maschinelle Lernen/i.test(lerneinheit), 'das Wort maschinelles Lernen steht nicht im Text');
  assert.ok(!/\bdenkt\b|\bversteht\b/.test(lerneinheit.replace(/<Dozent[\s\S]*<\/Dozent>/, '')), 'KI denkt oder versteht nicht');
  assert.ok(!/ChatGPT|Gemini|Copilot|Siri|Alexa|OpenAI|Anthropic/i.test(lerneinheit), 'keine Produktnamen');
  assert.ok(!/Fehlerquote|Trefferquote|Prozent der|Genauigkeit|Verzerrung|Bias/.test(lerneinheit), 'keine Fachwörter und Zahlen, die der Termin nicht einführt');
  // Meldungen und Texte: keine Warnung vor „der KI“ als Ganzem
  assert.ok(!/gefährlich|Vorsicht vor der KI|man darf der KI nicht/i.test(lerneinheit));
});

test('Termin 13, Einbindung: drei Bausteine mit Text ohne JavaScript, Video, Adresse und Eintrag im Kurs', () => {
  for (const n of ['daten', 'zaehlliste', 'listefunktion']) {
    const m = new RegExp(`<Explorable name="${n}"[^>]*>([\\s\\S]*?)</Explorable>`).exec(lerneinheit);
    assert.ok(m, n);
    assert.match(m[1], /<Ohne>[\s\S]+<\/Ohne>/, n + ': Text ohne JavaScript');
    assert.match(m[1], /Vermute zuerst/, n + ': Vermutung');
  }
  assert.equal([...lerneinheit.matchAll(/<Explorable /g)].length, 3, 'genau drei Bausteine');
  assert.match(lerneinheit, /\.\.\/assets\/js\/explorables-v13\.js/);
  assert.match(lerneinheit, /\.\.\/assets\/css\/v13\.css/);
  assert.match(lerneinheit, /\.\.\/assets\/css\/v05\.css/);
  assert.match(lerneinheit, /<Video name="v13-theorie"[^>]*fehlt="Video folgt\./);
  assert.equal([...lerneinheit.matchAll(/<Video /g)].length, 1, 'nur das Theorievideo steht in der Lerneinheit');
  assert.match(lerneinheit, /<Weiter ziel="v13-labor\.html">/);
  assert.match(lerneinheit, /<Lerneinheit nr="V13" name="Termin 13" labor="v13-labor\.html">/);
  assert.match(lerneinheit, /data-lesson: V13/);
  assert.match(lerneinheit, /Zu Hause sind 47 Minuten Pflicht: Ablauf verfolgen \(5\), Abkürzung \(5\), Selbstcheck \(7\) und Training \(30\)/);
  // Die Abschnitte folgen dem Zuschnitt: KI, Index-Schleife, Funktionen, Welle, Selbstcheck
  assert.deepEqual([...lerneinheit.matchAll(/<Abschnitt id="([a-z]+)" nr="(\d)"/g)].map((m) => `${m[2]}:${m[1]}`), ['1:pruefen', '2:index', '3:funktionen', '4:welle', '5:selbstcheck']);
  // Wörter der Theorie und der Listen stehen als Begriffe da
  for (const w of ['Testdaten', 'Trainingsdaten', 'Index', 'Zählliste']) assert.match(lerneinheit, new RegExp(`<Begriff e="[^"]+">[^<]*${w}[^<]*</Begriff>`), w);
  // Die Pläne und Beispiele zeigen die festen Namen
  for (const z of ['Plan titel="Noten mit Index ausgeben"', 'Plan titel="Hauptprogramm der Noten"', 'Plan titel="Funktion mittelwert"']) assert.ok(lerneinheit.includes(z), z);
});

test('Termin 13, kurs.yaml: Eintrag V13, sobald der Integrations-Schritt ihn gesetzt hat', (t) => {
  const yaml = fs.readFileSync(path.join(WURZEL, 'app', 'kurs.yaml'), 'utf8');
  if (!/nr: 13,[^\n]*lektion: V13/.test(yaml)) return t.skip('kurs.yaml noch ohne V13');
  assert.match(yaml, /lerneinheit: v13-ki-pruefen-und-listen\.html/);
  assert.match(yaml, /labor: v13-labor\.html/);
  const v13 = yaml.split('nr: V13')[1];
  assert.match(v13, /hook: "Eine Welle aus einer Liste"/);
  assert.match(v13, /kurz: "KI prüfen, Listen, Welle"/);
});

test('Termin 13, Labor: die Pflichtminuten von Teil B (47) stehen in labor.mdx, sobald es da ist', (t) => {
  const f = path.join(ordner, 'labor.mdx');
  if (!fs.existsSync(f)) return t.skip('labor.mdx fehlt noch');
  const mdx = fs.readFileSync(f, 'utf8');
  assert.match(mdx, /<Labor [^>]*zuhause="47"/);
});
