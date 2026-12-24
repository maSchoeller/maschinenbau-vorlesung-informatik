/* Selbsttest Termin 05 (npm run selbsttest): Zweiersystem, Bilder, Zählschleife.
   Prüft die Reihenfolge und Zählung der Aufgaben, die Daten der Übungen gegen die Rechnung, die Quizantworten,
   die Schreibregeln und den Ablaufplan. Außerdem die Aufgaben, die das Lager oder bauteil3d brauchen: Die Dateien
   <id>.welt-falsch-N.py, <id>.welt-variante-N.py und <id>.3d-… laufen hier mit Lager und Modul, weil
   ausgabe-pruefung.test.mjs beides nicht bereitstellt. Die Bausteine prüft explorables-v05.test.mjs. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { WURZEL, APP, SITE } from '../../src/lib/pfade.mjs';
import { mdxZuHtml } from '../../src/lib/mdx/kompilieren.mjs';

const ordner = path.join(APP, 'inhalte', 'v05');
const lies = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const lerneinheit = lies(path.join(ordner, 'lerneinheit.mdx'));
const labor = lies(path.join(ordner, 'labor.mdx'));
const daten = (name) => JSON.parse(lies(path.join(ordner, 'lerneinheit', name)));

test('Termin 05: Stationen in der Reihenfolge des Feinentwurfs, neun gezählte Aufgaben, fünf Extra', () => {
  const stationen = [...labor.matchAll(/<(Station|Extra) id="([^"]+)"[^>]*?>/g)];
  assert.deepEqual(stationen.map((m) => m[2]), ['a-auftakt', 'a-for', 'a-roboter', 'a-treppe', 'a-summe', 'a-luecken', 'a-wenn', 'a-pakete', 'a-eigene', 'a-check', 't-2', 'h-falten', 't-5', 't-7', 'x-wand', 'kn-1', 'kn-2']);
  assert.deepEqual(stationen.filter((m) => m[1] === 'Extra').map((m) => m[2]), ['t-5', 't-7', 'x-wand', 'kn-1', 'kn-2']);
  const ids = (text) => [...text.matchAll(/<Aufgabe [^>]*id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids(lerneinheit), ['tr-1', 'bildzeilen']);
  assert.deepEqual(ids(labor), ['r-1', 'n-1', 'w-luecken', 'r-2', 'n-2', 'tr-2', 'n-3', 'tr-5', 'tr-7', 'r-3', 'k-1', 'k-2']);
  assert.match(lerneinheit, /<Uebung id="u-umrechnen"[^>]*teil="A"/);
  assert.match(lerneinheit, /<Uebung id="u-pixelzeilen"[^>]*teil="B"/);
});

test('Termin 05, Lernstationen: Beispiel mit Vorhersage, Baustein, Syntaxkarte', () => {
  for (const [id, baustein] of [['a-for', 'range'], ['a-summe', 'summe'], ['a-wenn', 'summe']]) {
    const s = new RegExp(`<Station id="${id}"[^>]*art="lernen"[\\s\\S]*?</Station>`).exec(labor)[0];
    const stellen = ['<Vorhersage>', `<Explorable name="${baustein}"`, '<Syntaxkarte'].map((t) => s.indexOf(t));
    assert.ok(stellen.every((x) => x > 0) && stellen[0] < stellen[1] && stellen[1] < stellen[2], id + ': ' + stellen);
    assert.match(s, /```python data-run="nach-antwort"/, id);
  }
  assert.match(labor, /<Explorable name="summe" titel="Mitzählen" data-zaehlen="1">/);
});

test('Termin 05, Übungen der Theorie: Zahlen stimmen mit der Rechnung überein', () => {
  const bin = (z) => z.toString(2).padStart(8, '0');
  const u = daten('tr-1.daten.json');
  u.code.forEach((zeile, i) => {
    const wert = zeile.replace('Zahl = ', ''), set = u.steps[i].set;
    if (wert.includes(' ')) assert.equal(set.dezimal, String(parseInt(wert.replace(' ', ''), 2)), zeile);
    else assert.equal(set['binär'].replace(' ', ''), bin(Number(wert)), zeile);
    assert.match(u.steps[i].frage, /ohne Anführungszeichen/);
  });
  const b = daten('bild.daten.json');
  const bitsVon = (z) => [...z].map((c) => (c === '#' ? 1 : 0)).join('');
  ['##....##', '#.####.#', '.#....#.'].forEach((z, i) => {
    assert.equal(b.code[i], `Muster = ${z}`);
    assert.deepEqual(b.steps[i].set, { Bits: bitsVon(z), Zahl: String(parseInt(bitsVon(z), 2)) });
  });
  assert.deepEqual(b.steps[3].set, { Byte: String((8 * 8 * 8) / 8) });
  for (const [zahl, muster] of [[60, '..####..'], [66, '.#....#.'], [165, '#.#..#.#'], [129, '#......#']]) {
    assert.equal(parseInt(bitsVon(muster), 2), zahl);
    assert.ok(lerneinheit.includes(muster), muster);
  }
});

test('Termin 05, Quiz: je vier, vier und drei Fragen, Antworten nachgerechnet', () => {
  const fragen = (text, id) => [...new RegExp(`<Quiz id="${id}">([\\s\\S]*?)</Quiz>`).exec(text)[1].matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)];
  const antwort = (liste, id) => /antwort="([^"]+)"/.exec(liste.find((f) => f[1].includes(`id="${id}"`))[1])[1];
  const theorie = fragen(lerneinheit, 'v05'), auftakt = fragen(labor, 'v05-auftakt'), p = fragen(labor, 'v05-p');
  assert.deepEqual([theorie.length, auftakt.length, p.length], [4, 4, 3]);
  for (const f of [...theorie, ...auftakt, ...p]) {
    assert.match(f[2], /<Erklaerung>/, f[1]);
    if (/typ="mc"/.test(f[1])) assert.equal((f[2].match(/^- \[x\]/gm) || []).length, 1, f[1]);
    assert.ok(!/\d/.test(/titel="([^"]+)"/.exec(f[1])[1]), 'keine Zahl im Titel: ' + f[1]);
  }
  assert.equal(antwort(theorie, 'binaer-dezimal'), String(parseInt('01100101', 2)));
  assert.equal(antwort(theorie, 'wie-viele-werte'), String(2 ** 10));
  assert.equal(antwort(theorie, 'bildspeicher'), String((10 * 10 * 2) / 8));
  assert.equal(parseInt('01001101', 2), 77);
  assert.equal(antwort(auftakt, 'wert-neu'), '10');
  assert.equal(antwort(p, 'durchlaeufe'), String(9 - 2));
  assert.equal(antwort(p, 'schleife'), '9');
});

test('Termin 05, Ablaufplan: vier Zeilen je höchstens 30 Wörter, höchstens zwei Streichungen', () => {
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

test('Termin 05, Schreibregeln: keine Pausen, alten Wörter, Gedankenstriche oder Zeitangaben', () => {
  for (const [name, text] of [['Theorie', lerneinheit], ['Programmieren', labor]]) {
    const sichtbar = text.replace(/<Dozent[\s\S]*<\/Dozent>/, '');
    assert.doesNotMatch(sichtbar, / — | – /, name);
    /* Attribute und Verweisziele sind nicht sichtbar */
    const worte = sichtbar.replace(/<\/?(Labor|Lerneinheit|Weiter)\b[^>]*>/g, '').replace(/\]\([^)]*\)/g, ']').replace(/\.\.\/assets\/[^\s]+/g, '');
    assert.doesNotMatch(worte, /Teil [AB]\b|Training|Knobelaufgabe|Vertiefung|Pause|\bLabor\b|\bLerneinheit\b/, name);
    assert.doesNotMatch(sichtbar, /\d+ Minuten lang|Bearbeitungszeit/, name);
  }
});

/* ── Aufgaben mit Lager oder 3D-Modul ──────────────────────── */
const aufgabenJs = lies(path.join(SITE, 'assets', 'js', 'aufgaben.js'));
const PRELUDE = aufgabenJs.slice(aufgabenJs.indexOf('String.raw`') + 11, aufgabenJs.indexOf('`;\n  /*PY-END*/'));
const py = ['python', 'python3'].find((c) => spawnSync(c, ['--version']).status === 0);
const mitPython = { skip: py ? false : 'kein Python im PATH' };
const labordatei = (name) => path.join(ordner, 'labor', name);

function pruefe(src, tests, mode, welten) {
  const args = ['test', src, [], tests, mode].map((v) => JSON.stringify(v)).join(', ');
  const kopf = `import sys\nsys.dont_write_bytecode = True\nsys.path.insert(0, ${JSON.stringify(path.join(SITE, 'assets', 'py'))})\n`;
  const lager = welten.length ? `\nimport roboter\n_WELTEN = ${JSON.stringify(welten)}\n` : '';
  const r = spawnSync(py, ['-I', '-X', 'utf8', '-'], { input: `${kopf}${PRELUDE}${lager}\n_main(${args})\n`, encoding: 'utf8', timeout: 120000 });
  assert.equal(r.status, 0, r.stderr);
  const zeilen = r.stdout.split('\n').filter((l) => l.startsWith('\x1e')).map((l) => JSON.parse(l.slice(1)));
  const tests_ = zeilen.filter((z) => z.t !== undefined);
  const fatal = zeilen.find((z) => z.fatal);
  return { ok: !fatal && tests_.length > 0 && tests_.every((t) => t.ok), detail: fatal ? fatal.fatal : tests_.filter((t) => !t.ok).map((t) => `${t.t}: ${t.m}`).join('\n') };
}

for (const [id, welten, mode] of [['r-1', ['r-1.welt.txt'], 'programm'], ['r-2', ['r-2.a.welt.txt', 'r-2.b.welt.txt'], 'programm'], ['r-3', ['r-3.a.welt.txt', 'r-3.b.welt.txt'], 'programm'], ['n-1', [], 'code']]) {
  test(`Termin 05, ${id}: Lösung und Variante bestehen, Vorlage und Fehlerbilder nicht`, mitPython, () => {
    const w = welten.map((n) => lies(labordatei(n)).replace(/^\n+|\s+$/g, ''));
    const tests = lies(labordatei(id + '.tests.py'));
    const zusatz = fs.readdirSync(path.join(ordner, 'labor')).filter((f) => f.startsWith(id + '.') && /\.(welt|3d)-(falsch|variante)-\d+\.py$/.test(f));
    assert.ok(zusatz.filter((f) => f.includes('falsch')).length >= 2, 'zwei Fehlerbilder');
    assert.ok(zusatz.some((f) => f.includes('variante')), 'eine Variante');
    for (const f of [id + '.solution.py', id + '.vorlage.py', ...zusatz]) {
      const soll = f.includes('solution') || f.includes('variante');
      const r = pruefe(lies(labordatei(f)), tests, mode, w);
      assert.equal(r.ok, soll, `${f} soll ${soll ? 'bestehen' : 'scheitern'}\n${r.detail}`);
    }
  });
}

test('Termin 05: die Lager lassen sich bauen', () => {
  for (const welt of ['r-1.welt.txt', 'r-2.a.welt.txt r-2.b.welt.txt', 'r-3.a.welt.txt r-3.b.welt.txt']) {
    assert.match(mdxZuHtml(`<Roboter welt="${welt}" />\n`, { ordner: path.join(ordner, 'labor') }), /k-roboter/);
  }
});

test('Termin 05: Adresse im Kurs, Videos vorhanden', () => {
  const yaml = lies(path.join(WURZEL, 'app', 'kurs.yaml'));
  assert.match(yaml, /lektion: V05/);
  assert.match(yaml, /lerneinheit: v05-zweiersystem-und-zaehlschleifen\.html/);
  assert.match(yaml, /labor: v05-labor\.html/);
  for (const m of (lerneinheit + labor).matchAll(/<Video name="([^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(SITE, 'assets', 'video', m[1] + '.mp4')), m[1]);
  }
});
