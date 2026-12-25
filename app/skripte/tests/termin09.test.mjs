/* Selbsttest Termin 09 (npm run selbsttest): Bauteile, Befehle, Sprung und Zufall.
   Prüft Reihenfolge und Zählung der Aufgaben, die Daten der Übungen gegen die Rechnung, die Quizantworten, die
   Schreibregeln und den Ablaufplan. Fehlerbilder und Varianten der Code-Aufgaben laufen in ausgabe-pruefung.test.mjs,
   die Bausteine prüft explorables-v09.test.mjs. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { WURZEL, APP, SITE } from '../../src/lib/pfade.mjs';
import { mdxZuHtml } from '../../src/lib/mdx/kompilieren.mjs';

const ordner = path.join(APP, 'inhalte', 'v09');
const lies = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const lerneinheit = lies(path.join(ordner, 'lerneinheit.mdx'));
const labor = lies(path.join(ordner, 'labor.mdx'));
const daten = (name) => JSON.parse(lies(path.join(ordner, 'lerneinheit', name)));

/* Spielzeug-Rechner: Befehle wie im Text, dazu der Sprung */
function spielzeug(prog, zellen) {
  const z = { ...zellen };
  let zeile = 1, platz = 0, befehle = 0;
  const spur = [];
  while (befehle < 100) {
    const [op, x] = prog[zeile - 1].split(' ');
    befehle += 1;
    const hier = zeile;
    if (op === 'LADE') { platz = z[x]; zeile += 1; } else if (op === 'ADDIERE') { platz += z[x]; zeile += 1; } else if (op === 'SPEICHERE') { z[x] = platz; zeile += 1; } else if (op === 'SPRING_NICHT_NULL') zeile = platz !== 0 ? Number(x) : zeile + 1;
    spur.push({ hier, platz, weiter: zeile, takte: befehle * 3, D: z.D });
    if (op === 'STOPP') break;
  }
  return { z, spur, takte: befehle * 3 };
}

test('Termin 09: Stationen in der Reihenfolge des Feinentwurfs, neun gezählte Aufgaben, fünf Extra', () => {
  const stationen = [...labor.matchAll(/<(Station|Extra) id="([^"]+)"[^>]*?>/g)];
  assert.deepEqual(stationen.map((m) => m[2]), ['a-auftakt', 'a-zufall', 'a-saugroboter', 'a-zerlegen', 't-4', 'a-raten', 'a-luecken', 'a-eigene', 'a-check', 'a-hauptplan', 't-5', 'a-wuerfel', 'a-fair', 't-6', 't-7', 'kn-1']);
  assert.deepEqual(stationen.filter((m) => m[1] === 'Extra').map((m) => m[2]), ['a-wuerfel', 'a-fair', 't-6', 't-7', 'kn-1']);
  const ids = (text) => [...text.matchAll(/<Aufgabe [^>]*id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids(lerneinheit), ['w-bauteile', 'w-spielzeug', 'sprung']);
  assert.deepEqual(ids(labor).filter((x) => !/^rw-/.test(x)), ['r-1', 'tr-4', 'w-luecken', 'n-1', 'w-hauptplan', 'tr-5', 'w-wuerfel', 'w-fair', 'tr-6', 'tr-7', 'k-1']);
  assert.match(lerneinheit, /<Uebung id="u-bauteile"[^>]*teil="A"/);
  assert.match(lerneinheit, /<Uebung id="u-spielzeug"[^>]*teil="A"/);
  assert.match(lerneinheit, /<Uebung id="u-sprung"[^>]*teil="B"/);
  const zuHause = stationen.filter((m) => /teil="B"/.test(m[0])).map((m) => m[2]);
  assert.deepEqual(zuHause, ['a-hauptplan', 't-5']);
});

test('Termin 09, Lernstationen: Beispiel mit Vorhersage, Baustein, Syntaxkarte', () => {
  for (const [id, baustein] of [['a-zufall', 'zufall'], ['a-zerlegen', 'zerlegen'], ['a-raten', 'tipp']]) {
    const s = new RegExp(`<Station id="${id}"[^>]*art="lernen"[\\s\\S]*?</Station>`).exec(labor)[0];
    const stellen = ['<Vorhersage>', `<Explorable name="${baustein}"`, '<Syntaxkarte'].map((t) => s.indexOf(t));
    assert.ok(stellen.every((x) => x > 0) && stellen[0] < stellen[1] && stellen[1] < stellen[2], id + ': ' + stellen);
    assert.match(s, /```python [^\n]*data-run="nach-antwort"/, id);
  }
});

test('Termin 09, Übungen der Theorie: Zahlen stimmen mit der Rechnung überein', () => {
  const w = daten('w-spielzeug.daten.json');
  const lauf = spielzeug(w.code, { A: 2, B: 7, C: 5, D: 0 });
  w.steps.forEach((s, i) => {
    const ist = lauf.spur[i];
    if ('Rechenplatz' in s.set) assert.equal(s.set.Rechenplatz, String(ist.platz));
    if ('D' in s.set) assert.equal(s.set.D, String(ist.D));
    assert.equal(s.set.Takte, String(ist.takte));
  });
  assert.equal(w.steps.length, lauf.spur.length);
  const sprung = daten('sprung.daten.json');
  const s = spielzeug(sprung.code, { A: 3, D: -1 });
  assert.deepEqual(sprung.steps.map((x) => x.line), s.spur.map((x) => x.hier));
  sprung.steps.forEach((x, i) => {
    if ('Rechenplatz' in x.set) assert.equal(x.set.Rechenplatz, String(s.spur[i].platz));
    if ('Befehlszähler' in x.set) assert.equal(x.set['Befehlszähler'], String(s.spur[i].weiter));
    if ('Takte' in x.set) assert.equal(x.set.Takte, String(s.takte));
  });
  assert.ok(lerneinheit.includes(sprung.code.map((z, i) => `${i + 1}  ${z}`).join('\n')), 'Countdown steht im Text');
  const teile = daten('w-bauteile.daten.json');
  assert.deepEqual(teile.steps.map((x) => x.set.Antwort), ['1', '2', '3', '4', '4', '5']);
});

test('Termin 09, Quiz: fünf, vier und drei Fragen, Antworten nachgerechnet, genau eine richtig', () => {
  const fragen = (text, id) => [...new RegExp(`<Quiz id="${id}">([\\s\\S]*?)</Quiz>`).exec(text)[1].matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)];
  const theorie = fragen(lerneinheit, 'v09'), auftakt = fragen(labor, 'v09-auftakt'), p = fragen(labor, 'v09-p');
  assert.deepEqual(theorie.map((f) => /id="([^"]+)"/.exec(f[1])[1]), ['wo-laeuft', 'strom-aus', 'befehl-schritte', 'spielzeug-rechnen', 'sprung-wozu']);
  assert.deepEqual(p.map((f) => /id="([^"]+)"/.exec(f[1])[1]), ['zerlegen-preis', 'tipp-bewerten', 'anteil-sechsen']);
  assert.equal(auftakt.length, 4);
  for (const f of [...theorie, ...auftakt, ...p]) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) assert.equal((f[2].match(/^- \[x\]/gm) || []).length, 1, f[1]);
    assert.ok(!/\d/.test(/titel="([^"]+)"/.exec(f[1])[1]), 'keine Zahl im Titel: ' + f[1]);
  }
  const antwort = (liste, id) => /antwort="([^"]+)"/.exec(liste.find((f) => f[1].includes(`id="${id}"`))[1])[1];
  assert.equal(antwort(theorie, 'spielzeug-rechnen'), String(spielzeug(['LADE A', 'ADDIERE A', 'SPEICHERE B', 'STOPP'], { A: 6, B: 0 }).z.B));
  assert.equal(antwort(auftakt, 'lokaler-name'), '3');
  assert.equal(antwort(auftakt, 'rueckgabe'), String(3 * 2 + 1));
  assert.match(auftakt[3][2], /^- \[x\] 44 8$/m);
  assert.equal(antwort(p, 'tipp-bewerten'), 40 > 25 ? 'Zu groß' : 'Zu klein');
  assert.equal(spielzeug(['LADE A', 'ADDIERE A', 'SPEICHERE B', 'ADDIERE B', 'SPEICHERE D', 'STOPP'], { A: 4, B: 0, D: 0 }).z.D, 16);
});

test('Termin 09, Ablaufplan: vier Zeilen je höchstens 30 Wörter, höchstens zwei Streichungen', () => {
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

test('Termin 09, Schreibregeln: keine Pausen, alten Wörter, Gedankenstriche, Emojis', () => {
  for (const [name, text] of [['Theorie', lerneinheit], ['Programmieren', labor]]) {
    const sichtbar = text.replace(/<Dozent[\s\S]*<\/Dozent>/, '');
    assert.doesNotMatch(sichtbar, / — | – /, name);
    assert.doesNotMatch(text, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, name);
    const worte = sichtbar.replace(/<\/?(Labor|Lerneinheit|Weiter)\b[^>]*>/g, '').replace(/\]\([^)]*\)/g, ']').replace(/\.\.\/assets\/[^\s]+/g, '');
    assert.doesNotMatch(worte, /Teil [AB]\b|Training|Knobelaufgabe|Vertiefung|Pause|\bLabor\b|\bLerneinheit\b|Werkzeugkasten/, name);
  }
});

test('Termin 09, Code: nur eingeführte Befehle, Vorlagen höchstens 60 Zeichen breit', () => {
  const dateien = fs.readdirSync(path.join(ordner, 'labor')).filter((f) => f.endsWith('.py') && !f.includes('.tests.'));
  for (const f of dateien) {
    const code = lies(path.join(ordner, 'labor', f));
    const ohneText = code.replace(/#.*$/gm, '').replace(/"[^"\n]*"/g, '""');
    assert.doesNotMatch(ohneText, /\blambda\b|\btry:|\bclass\b|\{|\[|\bbreak\b|random\.(random|choice|seed|randrange)/, f);
    if (/\.(vorlage|solution)\.py$/.test(f)) for (const z of code.split('\n')) assert.ok(z.length <= 60, f + ': ' + z);
  }
});

test('Termin 09: die Lager lassen sich bauen, 6 mal 4 ohne Regale', () => {
  assert.match(mdxZuHtml('<Roboter welt="r-1.a.welt.txt r-1.b.welt.txt" />\n', { ordner: path.join(ordner, 'labor') }), /k-roboter/);
  for (const n of ['a', 'b']) {
    const z = lies(path.join(ordner, 'labor', `r-1.${n}.welt.txt`)).trim().split('\n');
    assert.deepEqual([z.length, z[0].length], [4, 6]);
    assert.ok(!z.join('').includes('#'));
  }
});

test('Termin 09: Adresse im Kurs, Videos vorhanden', () => {
  const yaml = lies(path.join(WURZEL, 'app', 'kurs.yaml'));
  assert.match(yaml, /lektion: V09/);
  assert.match(yaml, /lerneinheit: v09-rechneraufbau-und-zufall\.html/);
  assert.match(yaml, /labor: v09-labor\.html/);
  for (const m of (lerneinheit + labor).matchAll(/<Video name="([^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(SITE, 'assets', 'video', m[1] + '.mp4')), m[1]);
  }
});
