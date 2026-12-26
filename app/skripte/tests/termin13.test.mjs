/* Selbsttest Termin 13 (npm run selbsttest): Lerneinheit V13 (Aus Beispielen lernen, Listen durchgehen, das nächste Wort).
   Prüft Zahlen und Programme der Lerneinheit gegen die Rechnung (mit Python 3.13 nachgerechnet), den Selbstcheck
   (20 Punkte), den Ablaufplan, die Aufgabenliste und die Schreibregeln (keine Pausen, kein Gedankenstrich, keine
   Antwort vor einer Vermutung). Die Bausteine prüft explorables-v13.test.mjs, das Labor prüft sich selbst. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { WURZEL } from '../../src/lib/pfade.mjs';

const ordner = path.join(WURZEL, 'app', 'inhalte', 'v13');
const lerneinheit = fs.readFileSync(path.join(ordner, 'lerneinheit.mdx'), 'utf8');
const ohneKopf = (s) => s.replace(/<Kopf[\s\S]*?<\/Kopf>/, '');

// ausgedachte Playlist (Tempo, Lautstärke, Klasse), das letzte Lied ist falsch eingeordnet
const BEISPIELE = [
  [3.2, 3.6, 'L'], [4.7, 1.9, 'L'], [2.0, 1.8, 'L'], [1.4, 3.7, 'L'], [1.1, 1.3, 'L'],
  [8.5, 6.4, 'S'], [7.0, 8.4, 'S'], [5.9, 9.4, 'S'], [6.9, 6.9, 'S'], [2.6, 5.9, 'S'],
];
const vorschlag = (t, l, k) => {
  const d = BEISPIELE.map((b, i) => ({ abstand: Math.hypot(b[0] - t, b[1] - l), nr: i + 1, klasse: b[2] })).sort((a, b) => a.abstand - b.abstand);
  const nah = d.slice(0, k);
  const s = nah.filter((x) => x.klasse === 'S').length;
  return { klasse: s * 2 > k ? 'S' : 'L', nah };
};
const rund2 = (x) => Math.round(x * 100) / 100;

test('Termin 13, nächster Nachbar: Abstand, Beamer-Beispiel und Vermutung sind nachgerechnet', () => {
  assert.equal(Math.hypot(3, 4), 5, '3-4-5-Dreieck');
  // Beamer-Beispiel (7, 6): nächstes Beispiel Nr 9, Abstand 0,91, Vorschlag Sport
  const b = vorschlag(7, 6, 1);
  assert.equal(b.nah[0].nr, 9);
  assert.equal(rund2(b.nah[0].abstand), 0.91);
  assert.equal(b.klasse, 'S');
  assert.match(lerneinheit, /nächstes Beispiel liegt 0,91 entfernt und ist ein Sportlied/);
  // Vermutung (3, 6): ein Nachbar Sport (das falsch eingeordnete Lied), drei Nachbarn Lernen
  const v1 = vorschlag(3, 6, 1);
  assert.equal(v1.nah[0].nr, 10);
  assert.equal(v1.klasse, 'S');
  const v3 = vorschlag(3, 6, 3);
  assert.deepEqual(v3.nah.map((x) => x.nr), [10, 1, 4]);
  assert.equal(v3.klasse, 'L');
  // Mit richtig eingeordnetem Lied Nr 10 wäre schon ein Nachbar Lernen
  assert.equal(BEISPIELE[9][2], 'S');
  // Regel von Hand: das Sportlied 5,9 / 9,4 und das neue Lied 7 / 6 fallen durch
  const regel = (t, l) => t > 6 && l > 6;
  assert.equal(regel(5.9, 9.4), false);
  assert.equal(regel(7, 6), false);
  assert.ok(lerneinheit.includes('Tempo 5,9 und Lautstärke 9,4') && lerneinheit.includes('if tempo > 6 and laut > 6:'));
  // alle 121 Einstellungen: kein Gleichstand an der Stelle, die zählt
  let kleinster = Infinity;
  for (let t = 0; t <= 10; t++) for (let l = 0; l <= 10; l++) {
    for (const k of [1, 3]) {
      const d = BEISPIELE.map((x) => Math.hypot(x[0] - t, x[1] - l)).sort((a, c) => a - c);
      kleinster = Math.min(kleinster, d[k] - d[k - 1]);
    }
  }
  assert.ok(kleinster > 0.03, 'kleinster Unterschied ' + kleinster);
  assert.match(lerneinheit, /zwei der drei nächsten Beispiele sind Lernlieder|Zwei der drei nächsten Beispiele sind Lernlieder/);
});

test('Termin 13, Programme der Lerneinheit: Summe, Durchschnitt, Sammeln und Merker sind nachgerechnet', () => {
  const punkte = [7, 3, 9, 4];
  let summe = 0; const lauf = [];
  for (const p of punkte) { summe += p; lauf.push(summe); }
  assert.deepEqual(lauf, [7, 10, 19, 23]);
  assert.equal(summe / punkte.length, 5.75);
  for (const z of ['`Summe: 23`', '`Durchschnitt: 5.75`', 'summe = summe + p', 'schnitt = summe / len(punkte)', 'for p in punkte:', 'Schleife: p in punkte?', 'print(f"Durchschnitt: {schnitt:.2f}")']) assert.ok(lerneinheit.includes(z), z);
  assert.match(lerneinheit, /die Summe wächst auf 7, 10, 19 und 23/);
  // Vorhersage "Wert oder Platz?"
  assert.deepEqual([2, 0, 3, 1].map((t) => t * 2), [4, 0, 6, 2]);
  assert.match(lerneinheit, /^- \[x\] `4`, `0`, `6`, `2` untereinander$/m);
  // Sammeln: Eingaben 4, 8, 1
  assert.ok(lerneinheit.includes('data-stdin="4\\n8\\n1"') && lerneinheit.includes('`[4, 8, 1]`'));
  assert.ok(lerneinheit.includes('zahlen = []') && lerneinheit.includes('zahlen.append(zahl)') && lerneinheit.includes('zahl = int(input("Zahl: "))'));
  // Merker
  const merker = (liste) => { let m = liste[0], n = 0; for (const w of liste) if (w < m) { m = w; n++; } return { m, n }; };
  assert.deepEqual(merker([5, 3, 8, 1, 9, 2]), { m: 1, n: 2 });
  assert.deepEqual(merker([1, 2, 3, 5, 8, 9]), { m: 1, n: 0 });
  assert.deepEqual(merker([9, 8, 5, 3, 2, 1]), { m: 1, n: 5 });
  assert.deepEqual(merker([5, 3, 8, 3, 9, 1]), { m: 1, n: 2 });
  assert.deepEqual(merker([6, 2, 8, 2, 5]), { m: 2, n: 1 }, 'Selbstcheck Merker');
  assert.ok(lerneinheit.includes('kleinste = werte[0]') && lerneinheit.includes('if w < kleinste:'));
  assert.match(lerneinheit, /Es erscheint `1`/);
  // Selbstcheck Mittelwert: 4 + 9 + 3 + 6 = 22, durch 4 ergibt 5.5
  assert.equal((4 + 9 + 3 + 6) / 4, 5.5);
  // nur eingeführte Konstrukte (kein sum, min, max, Slice, sort, in als Test, +=, //, break)
  for (const m of lerneinheit.matchAll(/```python[^\n]*\n([\s\S]*?)```/g)) {
    const code = m[1].replace(/f"[^"]*"/g, '').replace(/"[^"]*"/g, '');
    assert.ok(!/\bsum\(|\bmin\(|\bmax\(|\bsorted?\(|\.sort\(|\.pop\(|\.remove\(|\[[^\]]*:[^\]]*\]|\[\s*-\d|\/\/|\+=|\bbreak\b|while True|global|try:|\blambda\b/.test(code), 'nur eingeführte Konstrukte:\n' + m[1]);
    assert.ok(!/\bif \w+ in \w+|\bin \[/.test(code), 'in nur als Schleife:\n' + m[1]);
    assert.ok(!/\bimport\b/.test(code), 'kein Import im Text:\n' + m[1]);
  }
});

test('Termin 13, Mini-Sprachmodell: Zählung und Wahrscheinlichkeiten stehen so im Text, wie sie sich rechnen', () => {
  const saetze = [...lerneinheit.matchAll(/^\d\. ([A-Z][^\n]* \.)$/gm)].map((m) => m[1].split(' '));
  assert.equal(saetze.length, 6);
  const folge = {};
  for (const s of saetze) for (let i = 0; i < s.length - 1; i++) { (folge[s[i]] ||= {}); folge[s[i]][s[i + 1]] = (folge[s[i]][s[i + 1]] || 0) + 1; }
  assert.deepEqual(folge.ist, { die: 3, eine: 3 });
  assert.deepEqual(folge.von, { Frankreich: 1, Deutschland: 1, Italien: 1 });
  assert.deepEqual(folge.Rom, { ist: 2 });
  assert.deepEqual(folge.die, { Hauptstadt: 3 });
  assert.deepEqual(folge.eine, { 'große': 3 });
  const p = (w, n) => folge[w][n] / Object.values(folge[w]).reduce((x, y) => x + y, 0);
  assert.equal(p('ist', 'die'), 0.5);
  assert.match(lerneinheit, /Auf `ist` folgt dreimal `die` und dreimal `eine`\. Das sind 3 von 6, also 50 % für `die` und 50 % für `eine`/);
  // Sätze ab Rom: vier mögliche, Summe 1, zwei der drei Hauptstadt-Sätze falsch
  // Zählung der gezogenen Sätze mit Wahrscheinlichkeit
  const alle = []; const rek = (wort, wege, w) => { if (wort === '.') { alle.push({ weg: wege.join(' '), w }); return; } const f = folge[wort]; const n = Object.values(f).reduce((x, y) => x + y, 0); for (const [nx, c] of Object.entries(f)) rek(nx, [...wege, nx], w * c / n); };
  rek('Rom', ['Rom'], 1);
  assert.equal(alle.length, 4);
  assert.ok(Math.abs(alle.reduce((x, y) => x + y.w, 0) - 1) < 1e-12);
  const wahrscheinlichkeit = (weg) => alle.find((a) => a.weg === weg + ' .').w;
  assert.ok(Math.abs(wahrscheinlichkeit('Rom ist die Hauptstadt von Italien') - 1 / 6) < 1e-12);
  assert.ok(Math.abs(wahrscheinlichkeit('Rom ist die Hauptstadt von Deutschland') - 1 / 6) < 1e-12);
  assert.ok(Math.abs(wahrscheinlichkeit('Rom ist die Hauptstadt von Frankreich') - 1 / 6) < 1e-12);
  assert.ok(Math.abs(wahrscheinlichkeit('Rom ist eine große Stadt') - 1 / 2) < 1e-12);
  assert.match(lerneinheit, /Von den drei Hauptstadt-Sätzen sind zwei falsch/);
  assert.match(lerneinheit, /je 1 von 3/);
});

test('Termin 13, Vermutungen: die Antwort steht nicht im Text davor, der Ausgangszustand verrät nichts', () => {
  const kopf = /<Kopf[\s\S]*?<\/Kopf>/.exec(lerneinheit)[0];
  assert.ok(!/falsch eingeordnet|Tippfehler|zweimal|Halluzination|gleich wahrscheinlich|Wert, nicht/i.test(kopf), 'der Kopf verrät nichts');
  const vor = (marke) => ohneKopf(lerneinheit.slice(0, lerneinheit.indexOf(marke)).replace(/^---[\s\S]*?---/, ''));
  const vorNachbar = vor('<Explorable name="nachbar"');
  assert.ok(!/falsch eingeordnet|Tippfehler|zieht das neue Lied|drei Nachbarn gleichen|kippt/i.test(vorNachbar), 'vor dem Nachbar-Baustein steht nicht, dass ein Beispiel falsch ist');
  const vorWert = vor('Vorhersage: Wert oder Index?');
  assert.ok(!/nicht der Platz|nicht der Index|Wert, nicht|Plätze/i.test(vorWert), 'vor der Vorhersage steht nicht, dass p der Wert ist');
  const vorMerker = vor('<Explorable name="merker"');
  assert.ok(!/zweimal|fünfmal|neu gesetzt|nicht kleiner als der Merker|`<`/i.test(vorMerker), 'vor dem Merker-Baustein steht keine Zahl der Neusetzungen');
  assert.ok(!/kleinste = werte\[0\]/.test(vorMerker), 'das Merker-Muster steht erst nach dem Baustein');
  const vorWort = vor('<Explorable name="wort"');
  assert.ok(!/gleich wahrscheinlich|je 1 von 3|Halluzination|flüssig, aber falsch|zwei falsch/i.test(vorWort), 'vor dem Wort-Baustein steht nicht, wie es nach `von` weitergeht');
  assert.ok(!/Wahrscheinlich ist nicht wahr|prüft nicht/.test(vorWort), 'vor dem Wort-Baustein steht die Halluzination nicht');
  // Jede Vorhersage: genau eine richtige Antwort, und es ist eine
  for (const v of lerneinheit.matchAll(/<Vorhersage>([\s\S]*?)<\/Vorhersage>/g)) assert.equal([...v[1].matchAll(/^- \[x\]/gm)].length, 1);
  assert.equal([...lerneinheit.matchAll(/<Vorhersage>/g)].length, 1);
  const i = lerneinheit.indexOf('Vorhersage: Wert oder Index?');
  assert.match(lerneinheit.slice(i, lerneinheit.indexOf('<Vorhersage>', i)), /```python data-run="no"/, 'Code vor der Frage, nicht ausführbar');
  // Die Vermutungen der Bausteine stehen im Text vor dem Baustein, ohne Lösung
  for (const [n, frage] of [['nachbar', /Tempo 3 und Lautstärke 6\. Mit einem Nachbarn: Welche Playlist/], ['merker', /Wie oft wird er danach neu gesetzt\?/], ['wort', /Kann am Ende `Rom ist die Hauptstadt von Deutschland \.` herauskommen\?/]]) {
    const m = new RegExp(`<Explorable name="${n}"[^>]*>([\\s\\S]*?)</Explorable>`).exec(lerneinheit)[1];
    assert.match(m, frage, n);
    assert.match(m, /Vermute zuerst/, n);
  }
});

test('Termin 13, Selbstcheck: sechs Fragen mit zusammen 20 Punkten, jede mit Erklärung und richtiger Antwort', () => {
  const quiz = /<Quiz id="v13-ki">([\s\S]*?)<\/Quiz>/.exec(lerneinheit);
  assert.ok(quiz, 'Quiz v13-ki fehlt');
  const fragen = [...quiz[1].matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)];
  assert.equal(fragen.length, 6);
  const punkte = fragen.map((f) => Number(/punkte="(\d+)"/.exec(f[1])[1]));
  assert.deepEqual(punkte, [3, 3, 3, 3, 4, 4]);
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
  assert.equal(antwort('mittelwert-aus-einer-liste'), String((4 + 9 + 3 + 6) / 4));
  assert.equal(antwort('der-merker'), '1');
  assert.match(quiz[1], /^- \[x\] Aus den Beispielen, die schon eingeordnet sind$/m);
  assert.match(quiz[1], /^- \[x\] Neue Lieder in der Nähe dieses Lieds werden falsch eingeordnet$/m);
  assert.match(quiz[1], /^- \[x\] Es zählt in seinen Texten, welche Wörter auf ein Wort folgten$/m);
  assert.match(quiz[1], /^- \[x\] Es wählt ein wahrscheinliches nächstes Wort und prüft nicht, ob der Satz stimmt$/m);
  assert.match(quiz[1], /^- \[x\] /m);
});

test('Termin 13, Ablaufplan: vier Schritte mit Links auf die Aufgaben, „Wird es knapp“, keine Zeitangaben', () => {
  const dozent = /<Dozent[\s\S]*<\/Dozent>/.exec(lerneinheit)[0];
  assert.equal([...dozent.matchAll(/^\d\. \*\*/gm)].length, 4);
  assert.match(dozent, /\*\*Wird es knapp\*\*/);
  assert.doesNotMatch(dozent, /Minuten|Station \d|Karte \d|Zu Hause/);
  const labor = fs.readFileSync(path.join(ordner, 'labor.mdx'), 'utf8');
  const links = [...lerneinheit.matchAll(/v13-labor\.html#([\w-]+)/g)].map((m) => m[1]);
  assert.ok(links.length >= 5);
  for (const id of links) assert.ok(labor.includes(`<Station id="${id}"`), 'Sprungziel ' + id);
  const v12 = fs.readFileSync(path.join(ordner, '..', 'v12', 'labor.mdx'), 'utf8');
  const warmup = /v12-labor\.html#([\w-]+)/.exec(dozent)[1];
  const station = new RegExp(`<Station id="${warmup}"[\\s\\S]*?</Station>`).exec(v12);
  assert.ok(station && station[0].includes('id="l-tr-3"'), 'Warm-up zeigt auf „Liste verfolgen“ in Termin 12');
});

test('Termin 13, Warm-up: Auflösung „Liste verfolgen“ ist nachgerechnet', () => {
  const punkte = [4, 9, 2, 6];
  punkte[0] = punkte[1] + 1;
  punkte[3] = punkte[2] * 4;
  assert.deepEqual(punkte, [10, 9, 2, 8]);
  assert.equal(punkte.length, 4);
  assert.equal(punkte[punkte.length - 1], 8);
  const dozent = /<Dozent[\s\S]*<\/Dozent>/.exec(lerneinheit)[0];
  assert.match(dozent, /<code>punkte\[0\]<\/code> ist 10, <code>punkte\[1\]<\/code> ist 9, <code>punkte\[2\]<\/code> ist 2, <code>len\(punkte\)<\/code> ist 4, die letzte Zeile gibt 8 aus, die Summe ist 29; <code>print\(punkte\)<\/code> zeigt <code>\[10, 9, 2, 8\]<\/code>/);
});

test('Termin 13, Schreibregeln: kein Gedankenstrich, keine Emojis, LF-Zeilenenden, keine Pause', () => {
  assert.ok(!/ — | – /.test(lerneinheit), 'Gedankenstrich als Satzzeichen');
  assert.ok(!/—/.test(lerneinheit), 'kein langer Gedankenstrich');
  assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(lerneinheit), 'keine Emojis');
  assert.ok(!/\r/.test(lerneinheit.replace(/\r\n/g, '\n')), 'saubere Zeilenenden');
  assert.ok(!/Pause|Pausen/.test(lerneinheit), 'keine Pause in App-Texten');
  assert.ok(!/maschinelles Lernen|maschinelle Lernen/i.test(lerneinheit), 'das Wort maschinelles Lernen steht nicht im Text');
  assert.ok(!/\bdenkt\b|\bversteht\b/.test(lerneinheit.replace(/<Dozent[\s\S]*<\/Dozent>/, '')), 'KI denkt oder versteht nicht');
  assert.ok(!/ChatGPT|Gemini|Copilot|Siri|Alexa|OpenAI/i.test(lerneinheit), 'keine Produktnamen');
});

test('Termin 13, Einbindung: drei Bausteine mit Text ohne JavaScript, Video, Adresse und Eintrag im Kurs', () => {
  for (const n of ['nachbar', 'merker', 'wort']) {
    const m = new RegExp(`<Explorable name="${n}"[^>]*>([\\s\\S]*?)</Explorable>`).exec(lerneinheit);
    assert.ok(m, n);
    assert.match(m[1], /<Ohne>[\s\S]+<\/Ohne>/, n + ': Text ohne JavaScript');
    assert.match(m[1], /Vermute zuerst/, n + ': Vermutung');
  }
  assert.equal([...lerneinheit.matchAll(/<Explorable /g)].length, 3, 'genau drei Bausteine');
  assert.match(lerneinheit, /\.\.\/assets\/js\/explorables-v13\.js/);
  assert.match(lerneinheit, /\.\.\/assets\/css\/v13\.css/);
  assert.match(lerneinheit, /\.\.\/assets\/css\/v05\.css/);
  assert.match(lerneinheit, /<Video name="v12-theorie"[^>]*fehlt="Video folgt\./);
  assert.equal([...lerneinheit.matchAll(/<Video /g)].length, 1, 'nur das Theorievideo steht in der Lerneinheit');
  assert.match(lerneinheit, /<Weiter ziel="v13-labor\.html">/);
  assert.match(lerneinheit, /<Lerneinheit nr="V13" name="Termin 13" labor="v13-labor\.html">/);
  assert.match(lerneinheit, /data-lesson: V13/);
  assert.doesNotMatch(lerneinheit, /Pflicht zu Hause|Zu Hause weiter|in Station \d/);
  // Wörter der Theorie stehen als Begriffe da
  for (const w of ['Trainingsdaten', 'Merkmale', 'Klasse', 'Abstand', 'Sprachmodell', 'Wahrscheinlichkeit', 'Halluzination']) assert.match(lerneinheit, new RegExp(`<Begriff e="[^"]+">[^<]*${w}[^<]*</Begriff>`), w);
});

test('Termin 13, kurs.yaml: Eintrag V13, sobald der Integrations-Schritt ihn gesetzt hat', (t) => {
  const yaml = fs.readFileSync(path.join(WURZEL, 'app', 'kurs.yaml'), 'utf8');
  if (!/nr: 13,[^\n]*lektion: V13/.test(yaml)) return t.skip('kurs.yaml noch ohne V13');
  assert.match(yaml, /lerneinheit: v13-ki-und-listen\.html/);
  assert.match(yaml, /labor: v13-labor\.html/);
  const v13 = yaml.split('nr: V13')[1];
  assert.match(v13, /hook: "Der Rechner rät das nächste Wort"/);
  assert.match(v13, /kurz: "KI, Listen durchgehen"/);
});

const labor = fs.readFileSync(path.join(ordner, 'labor.mdx'), 'utf8').replace(/\r\n/g, '\n');

test('Termin 13, Labor: zehn Aufgaben in einer Liste, von leicht nach schwer', () => {
  const stationen = [...labor.matchAll(/<Station id="([^"]+)" titel="[^"]+" sterne="(\d)">([\s\S]*?)<\/Station>/g)];
  const ids = (text) => [...text.matchAll(/<Aufgabe [^>]*id="([^"]+)"/g)].map((m) => m[1]).join();
  assert.deepEqual(stationen.map((m) => [m[1], ids(m[3]), Number(m[2])]), [
    ['t-1', 'l-tr-1', 1], ['a-wuerfe', 'w-wuerfe', 1], ['a-plan', 'l-messplan', 2], ['a-fehler', 'w-fehler', 2], ['a-code', 'l-messcode', 2],
    ['a-bolzen', 'd-1', 3], ['a-temperatur', 'w-temperatur', 3], ['kn-1', 'l-serie', 3], ['roboter-1', 'rw-1', 3], ['roboter-2', 'rw-2', 4]]);
  assert.equal((labor.match(/<Station /g) || []).length, 10);
  assert.doesNotMatch(labor, /<(Extra|Knobel|Roboterauftrag|Quiz|Werkzeugkasten)\b|zuhause=|teil=|min="/);
});

test('Termin 13, Labor: Kurz-Karten, Zielbild und kurze Codezeilen', () => {
  const mit = [...labor.matchAll(/<Station id="([^"]+)"[^>]*>\s*<Kurz titel=/g)].map((m) => m[1]);
  assert.deepEqual(mit, ['t-1', 'a-wuerfe', 'a-fehler', 'roboter-2']);
  for (const m of labor.matchAll(/<Kurz[\s\S]*?```python[^\n]*\n([\s\S]*?)```/g))
    for (const z of m[1].split('\n')) assert.ok(z.length <= 38, z);
  assert.match(labor, /<Zielbild datei="v13-d-1"/);
  assert.ok(fs.existsSync(path.join(WURZEL, 'site', 'assets', 'img', '3d', 'v13-d-1.webp')));
});

test('Termin 13, Plan zum mittleren Durchmesser: die Musterlösung besteht, Startplan und Ausgabe im Rumpf nicht', (t) => {
  const py = ['python', 'python3'].find((c) => spawnSync(c, ['--version']).status === 0);
  if (!py) return t.skip('kein Python');
  const P = createRequire(import.meta.url)(path.join(WURZEL, 'site', 'assets', 'js', 'pap-engine.js'));
  const lies = (n) => fs.readFileSync(path.join(ordner, 'labor', n), 'utf8').replace(/\r\n/g, '\n');
  const aufgaben = fs.readFileSync(path.join(WURZEL, 'site', 'assets', 'js', 'aufgaben.js'), 'utf8').replace(/\r\n/g, '\n');
  const prelude = aufgaben.slice(aufgaben.indexOf('String.raw`') + 11, aufgaben.indexOf('`;\n  /*PY-END*/'));
  const laeuft = (baum) => {
    const code = P.toText(P.fromJson(baum));
    const args = ['test', code, [], lies('l-messplan.tests.py'), 'programm'].map((v) => JSON.stringify(v)).join(', ');
    const r = spawnSync(py, ['-I', '-X', 'utf8', '-'], { input: prelude + '\n_main(' + args + ')\n', encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const e = r.stdout.split('\n').filter((l) => l.startsWith('\x1e')).map((l) => JSON.parse(l.slice(1))).filter((z) => z.t !== undefined);
    return e.length > 0 && e.every((z) => z.ok);
  };
  const loesung = JSON.parse(lies('l-messplan.solution.json')).baum;
  assert.equal(laeuft(loesung), true);
  assert.equal(laeuft(JSON.parse(lies('l-messplan.start.json')).baum), false);
  const imRumpf = structuredClone(loesung);
  imRumpf[4].body.push(...imRumpf.splice(5)); // Teilen und Ausgeben in der zweiten Schleife
  assert.equal(laeuft(imRumpf), false);
  const ohneListe = [loesung[0], { k: 'op', v: 'summe = 0' },
    { k: 'for', v: 'i in range(anzahl)', body: [{ k: 'in', v: 'd' }, { k: 'op', v: 'summe = summe + d' }] }, { k: 'out', v: 'summe / anzahl' }];
  assert.equal(laeuft(ohneListe), true);
  const teilLesen = structuredClone(ohneListe);
  teilLesen[2].body.push(teilLesen.pop());
  assert.equal(laeuft(teilLesen), false);
});
