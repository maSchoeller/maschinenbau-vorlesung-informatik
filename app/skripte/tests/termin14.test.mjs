/* Selbsttest Termin 14 (npm run selbsttest): Lerneinheit V14 (KI verantwortlich nutzen, Index-Schleife und Zählliste,
   Listen in Funktionen, gestufte Welle).
   Prüft Zahlen und Programme der Lerneinheit gegen die Rechnung (mit Python 3.13 nachgerechnet), den Selbstcheck
   (20 Punkte), die Zeitangaben im Ablaufplan und die Schreibregeln (keine Pausen, kein Gedankenstrich, keine
   Antwort vor einer Vermutung). Die Bausteine prüft explorables-v14.test.mjs, das Labor prüft sich selbst. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { WURZEL } from '../../src/lib/pfade.mjs';

const ordner = path.join(WURZEL, 'app', 'inhalte', 'v14');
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

test('Termin 14, Daten und Ergebnis: Treffer, Abstände und Beobachtung sind nachgerechnet', () => {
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

test('Termin 14, Vorhersage „Stimmt die Antwort?“: punkte[3] ist 4', () => {
  const punkte = [7, 3, 9, 4];
  assert.equal(punkte[3], 4);
  assert.ok(punkte.length === 4 && punkte[2] === 9, 'die KI nannte das dritte Element');
  assert.match(lerneinheit, /^- \[x\] Nein, `punkte\[3\]` ist 4, das vierte Element$/m);
  assert.match(lerneinheit, /Die Antwort ist ausgedacht\./);
  assert.ok(lerneinheit.includes('Die Antwort lautet: „`punkte[3]` ist das dritte Element, also 9.“'));
});

test('Termin 14, Programme der Lerneinheit: Index-Schleife, Zählliste, Funktionen und Abkürzungen sind nachgerechnet', () => {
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
  // Welle aus zwei Listen: Unterseiten und Höhe
  const laengen = [30, 10, 50];
  assert.deepEqual([laengen[0], laengen[0] + laengen[1], laengen.reduce((x, y) => x + y, 0)], [30, 40, 90]);
  for (const z of ['durchmesser = [20, 40, 30]', 'laengen = [30, 10, 50]', 'in 40 mm Höhe', '90 mm hoch und 40 mm dick']) assert.ok(lerneinheit.includes(z), z);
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

test('Termin 14, Vermutungen: die Antwort steht nicht im Text davor, der Ausgangszustand verrät nichts', () => {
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

test('Termin 14, Selbstcheck: sechs Fragen mit zusammen 20 Punkten, jede mit Erklärung und richtiger Antwort', () => {
  const quiz = /<Quiz id="v14">([\s\S]*?)<\/Quiz>/.exec(lerneinheit);
  assert.ok(quiz, 'Quiz v14 fehlt');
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

test('Termin 14, Ablaufplan: vier Zeilen je höchstens 30 Wörter, höchstens zwei Streichungen', () => {
  const dozent = /<Dozent[^>]*>([\s\S]*?)<\/Dozent>/.exec(lerneinheit)[1];
  const [plan, knapp] = dozent.split('**Wird es knapp**');
  const zeilen = plan.split('\n').filter((z) => /^\d\. /.test(z));
  assert.equal(zeilen.length, 4);
  for (const z of zeilen) {
    const woerter = z.replace(/^\d\. /, '').replace(/\]\([^)]*\)/g, '').replace(/[*`[\]]/g, '').split(/\s+/).filter(Boolean);
    assert.ok(woerter.length <= 30, woerter.length + ' Wörter: ' + z);
  }
  assert.ok(knapp.split('\n').filter((z) => z.startsWith('- ')).length <= 2);
  assert.ok(!/Pause|Pausen|Minuten|Station \d|Verplant/.test(dozent), 'keine Zeiten, Nummern oder Pausen');
});

test('Termin 14, Tutor: der Text beschreibt ihn so, wie die Kontoseite es tut', () => {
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

test('Termin 14, Schreibregeln: kein Gedankenstrich, keine Emojis, LF-Zeilenenden, keine Pause', () => {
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

test('Termin 14, Einbindung: drei Bausteine mit Text ohne JavaScript, Video, Adresse und Eintrag im Kurs', () => {
  for (const n of ['daten', 'zaehlliste', 'listefunktion']) {
    const m = new RegExp(`<Explorable name="${n}"[^>]*>([\\s\\S]*?)</Explorable>`).exec(lerneinheit);
    assert.ok(m, n);
    assert.match(m[1], /<Ohne>[\s\S]+<\/Ohne>/, n + ': Text ohne JavaScript');
    assert.match(m[1], /Vermute zuerst/, n + ': Vermutung');
  }
  assert.equal([...lerneinheit.matchAll(/<Explorable /g)].length, 3, 'genau drei Bausteine');
  assert.match(lerneinheit, /\.\.\/assets\/js\/explorables-v14\.js/);
  assert.match(lerneinheit, /\.\.\/assets\/css\/v14\.css/);
  assert.match(lerneinheit, /\.\.\/assets\/css\/v05\.css/);
  assert.match(lerneinheit, /<Video name="v13-theorie"[^>]*fehlt="Video folgt\./);
  assert.equal([...lerneinheit.matchAll(/<Video /g)].length, 1, 'nur das Theorievideo steht in der Lerneinheit');
  assert.match(lerneinheit, /<Weiter ziel="v14-labor\.html">/);
  assert.match(lerneinheit, /<Lerneinheit nr="V14" name="Termin 14" labor="v14-labor\.html">/);
  assert.match(lerneinheit, /data-lesson: V14/);
  // Die Abschnitte folgen dem Zuschnitt: KI, Index-Schleife, Funktionen, Welle, Selbstcheck
  assert.deepEqual([...lerneinheit.matchAll(/<Abschnitt id="([a-z]+)" nr="(\d)"/g)].map((m) => `${m[2]}:${m[1]}`), ['1:pruefen', '2:index', '3:funktionen', '4:welle', '5:selbstcheck']);
  // Wörter der Theorie und der Listen stehen als Begriffe da
  for (const w of ['Testdaten', 'Trainingsdaten', 'Index', 'Zählliste']) assert.match(lerneinheit, new RegExp(`<Begriff e="[^"]+">[^<]*${w}[^<]*</Begriff>`), w);
  // Die Pläne und Beispiele zeigen die festen Namen
  for (const z of ['Plan titel="Noten mit Index ausgeben"', 'Plan titel="Hauptprogramm der Noten"', 'Plan titel="Funktion mittelwert"']) assert.ok(lerneinheit.includes(z), z);
});

test('Termin 14, kurs.yaml: Eintrag V14, sobald der Integrations-Schritt ihn gesetzt hat', (t) => {
  const yaml = fs.readFileSync(path.join(WURZEL, 'app', 'kurs.yaml'), 'utf8');
  if (!/nr: 14,[^\n]*lektion: V14/.test(yaml)) return t.skip('kurs.yaml noch ohne V14');
  assert.match(yaml, /lerneinheit: v14-ki-pruefen-und-listen\.html/);
  assert.match(yaml, /labor: v14-labor\.html/);
  const v14 = yaml.split('nr: V14')[1];
  assert.match(v14, /hook: "Eine Welle aus zwei Listen"/);
  assert.match(v14, /kurz: "KI prüfen, Listen, Welle"/);
});

const labor = fs.readFileSync(path.join(ordner, 'labor.mdx'), 'utf8').replace(/\r\n/g, '\n');
const laborDaten = (n) => JSON.parse(fs.readFileSync(path.join(ordner, 'labor', n), 'utf8'));
const station = (id) => new RegExp(`<Station id="${id}"[\\s\\S]*?</Station>`).exec(labor)[0];

test('Termin 14: neun Aufgaben in einer Liste, von leicht nach schwer', () => {
  const stationen = [...labor.matchAll(/<Station id="([^"]+)" titel="[^"]+" sterne="(\d)">([\s\S]*?)<\/Station>/g)];
  assert.deepEqual(stationen.map((m) => [m[1], [...m[3].matchAll(/<Aufgabe [^>]*id="([^"]+)"/g)].map((a) => a[1]).join(), Number(m[2])]), [
    ['t-3', 'tr-3', 1], ['a-schwankung', 'w-schwankung', 1], ['t-2', 'tr-2', 2], ['a-trace', 'w-trace', 2], ['a-wuerfel', 'w-wuerfeln', 2],
    ['a-welle', 'd-1', 3], ['a-glaetten', 'w-glaetten', 3], ['roboter-1', 'rw-1', 3], ['roboter-2', 'rw-2', 4]]);
  assert.equal((labor.match(/<Station /g) || []).length, 9);
  assert.doesNotMatch(labor, /<(Extra|Knobel|Roboterauftrag|Quiz|Werkzeugkasten)\b|zuhause=|data-minutes/);
});

test('Termin 14: drei Karten „Kurz erklärt“ in den Aufgaben, die sie brauchen, Codezeilen höchstens 38 Zeichen', () => {
  for (const [id, titel] of [['t-3', 'Zählliste'], ['a-schwankung', 'Funktion mit einer Liste'], ['a-trace', 'Schleife über den Index']]) {
    const s = station(id), kurz = new RegExp(`<Kurz titel="${titel}">([\\s\\S]*?)</Kurz>`).exec(s);
    assert.ok(kurz && kurz.index < s.indexOf('<Aufgabe'), id);
    assert.ok((kurz[1].match(/^- /gm) || []).length <= 4, id);
    for (const z of /```python[^\n]*\n([\s\S]*?)```/.exec(kurz[1])[1].split('\n')) assert.ok(z.length <= 38, id + ': ' + z);
  }
  assert.equal((labor.match(/<Kurz /g) || []).length, 3);
});

test('Termin 14, Ablauf verfolgen: die Daten stimmen mit der Rechnung überein', () => {
  const z = [0, 0, 0];
  [3, 1, 3, 3].forEach((w, i) => {
    z[w - 1] += 1;
    assert.deepEqual(Object.values(laborDaten('tr-3.daten.json').steps[i].set), z.map(String));
  });
  const p = [2, 5, 3];
  laborDaten('w-trace.daten.json').steps.forEach((s, i) => { p[i] *= 2; assert.deepEqual(Object.values(s.set), p.map(String)); });
});

test('Termin 14, 3D-Aufgabe: Zielbild, Kursbefehle und die Masse der Welle', () => {
  assert.match(labor, /id="d-1"[^>]*data-files="\.\.\/assets\/py\/bauteil3d\.py"[^>]*>[\s\S]*?<Zielbild datei="v14-d-1"/);
  assert.ok(fs.existsSync(path.join(WURZEL, 'site', 'assets', 'img', '3d', 'v14-d-1.webp')));
  const d = [30, 45, 60, 40, 25], l = [40, 25, 60, 50, 30];
  const kg = d.reduce((s, x, i) => s + 3.1416 * x * x / 4 * l[i], 0) / 1000 * 7.85 / 1000;
  assert.equal(kg.toFixed(2), '2.47');
  assert.ok(station('a-welle').includes('Die Welle wiegt 2.47 kg'));
});

test('Termin 14, Glätten: das Beispiel im Auftrag stimmt', () => {
  assert.equal(((10 + 14 + 10) / 3).toFixed(2), '11.33');
  assert.ok(station('a-glaetten').includes('`10.00, 11.33, 10.00`'));
});

test('Termin 14, Programmieren: keine alten Wörter, Gedankenstriche oder Nummern', () => {
  assert.doesNotMatch(labor, / — | – |Teil [AB]\b|Training|Knobelaufgabe|zu Hause|Station \d|Karte \d/);
  assert.doesNotMatch(lerneinheit, /Station \d|Karte \d|Zu Hause/);
});
