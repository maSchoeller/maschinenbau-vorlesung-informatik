/* Selbsttest Termin 11 (npm run selbsttest): Geheimbotschaften, Kennung V11.
   Prüft Reihenfolge und Zählung, die Kennungen mit g-, dass Klartext und Schlüssel der Rätselnachricht nirgends ausgeliefert
   werden, Quizantworten und Übungsdaten gegen die Rechnung, den Rechenkern der Bausteine, Lücken und Klausuraufgabe mit
   Python, die Schreibregeln und den Ablaufplan. Fehlerbilder und Varianten der Code-Aufgaben: ausgabe-pruefung.test.mjs. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { WURZEL, APP, SITE } from '../../src/lib/pfade.mjs';

const ordner = path.join(APP, 'inhalte', 'v11');
const lies = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const lerneinheit = lies(path.join(ordner, 'lerneinheit.mdx'));
const labor = lies(path.join(ordner, 'labor.mdx'));
const V11 = createRequire(path.join(SITE, 'assets', 'js', 'x.js'))('./explorables-v11.js');
const py = ['python', 'python3'].find((c) => spawnSync(c, ['--version']).status === 0);
const mitPython = { skip: py ? false : 'kein Python im PATH' };
const RAETSEL = 'HPC OLD WTPDE VLYY ACZRCLXXTPCPY';
const ids = (text) => [...text.matchAll(/<Aufgabe [^>]*id="([^"]+)"/g)].map((m) => m[1]);

test('Termin 11: neun Aufgaben in einer Liste, von leicht nach schwer', () => {
  const stationen = [...labor.matchAll(/<Station id="([^"]+)" titel="[^"]+" sterne="(\d)">([\s\S]*?)<\/Station>/g)];
  assert.deepEqual(stationen.map((m) => [m[1], ids(m[3]).join(), Number(m[2])]), [
    ['g-botschaft', 'g-r1', 1], ['g-zaehlen', 'g-5', 2], ['g-weiter', 'g-1', 2], ['g-skyline', 'd-1', 2], ['g-verschluesseln', 'g-11', 3],
    ['g-geknackt', 'g-10', 3], ['roboter-1', 'rw-1', 3], ['g-x-finden', 'g-8', 4], ['roboter-2', 'rw-2', 4]]);
  assert.equal((labor.match(/<Station /g) || []).length, 9);
  assert.doesNotMatch(labor, /<(Extra|Knobel|Roboterauftrag|Quiz)\b/);
  assert.deepEqual(ids(lerneinheit), ['g-codes', 'g-scheibe']);
});

test('Termin 11: der neue Stoff steht als „Kurz erklärt“ in der Aufgabe, die ihn braucht', () => {
  for (const [id, titel] of [['g-zaehlen', 'for zeichen in text'], ['g-weiter', 'ord und chr'], ['g-verschluesseln', 'Rest mit Minus']]) {
    const s = new RegExp(`<Station id="${id}"[\\s\\S]*?</Station>`).exec(labor)[0];
    const kurz = s.indexOf(`<Kurz titel="${titel}">`);
    assert.ok(kurz >= 0 && kurz < s.indexOf('<Aufgabe'), id + ': Erklärung vor der Aufgabe');
  }
  assert.equal((labor.match(/<Kurz /g) || []).length, 3);
});

test('Termin 11: verschiebe wird erst selbst geschrieben und liegt danach bei', () => {
  const d = path.join(ordner, 'labor');
  const vor = labor.slice(0, labor.indexOf('id="g-verschluesseln"'));
  /* davor steht verschiebe nur als Lückentext in „Ein Buchstabe weiter“ */
  assert.doesNotMatch(vor.replace(/```text class="a-gap__src"[\s\S]*?```/g, ''), /def verschiebe/);
  assert.match(lies(path.join(d, 'g-11.vorlage.py')), /^def verschiebe\(zeichen, schluessel\):\n( {4}#.*\n){3} {4}return zeichen /);
  for (const id of ['g-10', 'g-8', 'rw-2']) assert.match(lies(path.join(d, id + '.vorlage.py')), /def verschiebe[\s\S]*return chr\(neu \+ 65\)/, id);
});

test('Termin 11: die 3D-Aufgabe zeigt vorab das Ergebnis', () => {
  assert.match(labor, /id="d-1"[^>]*data-files="\.\.\/assets\/py\/bauteil3d\.py"[^>]*>[\s\S]*?<Zielbild datei="v11-d-1"/);
  assert.ok(fs.existsSync(path.join(SITE, 'assets', 'img', '3d', 'v11-d-1.webp')));
});

test('Termin 11: alle Kennungen beginnen mit g- (früheres V11 hatte anderen Inhalt)', () => {
  const alle = lerneinheit + labor;
  for (const m of alle.matchAll(/<(?:Abschnitt|Station|Extra|Aufgabe|Frage|Syntaxkarte)\b[^>]*?\sid="([^"]+)"/g)) assert.match(m[1], /^((sk-)?g-|rw-\d$|d-\d$|roboter-\d$)/, m[1]);
  for (const m of alle.matchAll(/<Uebung id="([^"]+)"/g)) assert.match(m[1], /^u-g-/);
  for (const m of alle.matchAll(/<Quiz id="([^"]+)"/g)) assert.match(m[1], /^v11-g-/);
});

test('Termin 11: Klartext und Schlüssel der Rätselnachricht werden nicht ausgeliefert', () => {
  const klar = V11.verschluessle(RAETSEL, -11);
  assert.ok(lerneinheit.includes(RAETSEL) && labor.includes(RAETSEL));
  const dateien = [path.join(ordner, 'lerneinheit.mdx'), path.join(ordner, 'labor.mdx'), path.join(SITE, 'assets', 'js', 'explorables-v11.js')];
  for (const u of ['labor', 'lerneinheit']) {
    for (const f of fs.readdirSync(path.join(ordner, u))) {
      if (!/\.(variante|falsch)-\d+\./.test(f)) dateien.push(path.join(ordner, u, f)); /* diese landen nicht auf der Seite */
    }
  }
  for (const f of dateien) {
    const t = lies(f);
    assert.ok(!t.includes(klar), f);
    for (const wort of klar.split(' ').slice(1, 3)) assert.ok(!new RegExp('\\b' + wort + '\\b').test(t), f + ': ' + wort);
    assert.ok(!/gefunden\s*=\s*11\b|[Ss]chl(ü|ue)ssel\w*\s*(=|ist|:)?\s*11\b|verschiebe\([^)]*,\s*-?11\)/.test(t), f);
  }
});

test('Termin 11: Quizantworten, Vorhersagen und Erklärungen nachgerechnet', () => {
  const frage = (id) => new RegExp(`<Frage id="${id}"([^>]*)>([\\s\\S]*?)</Frage>`).exec(lerneinheit + labor);
  const antwort = (id) => /antwort="([^"]+)"/.exec(frage(id)[1])[1];
  const richtig = (id) => /^- \[x\] (.+)$/m.exec(frage(id)[2])[1];
  assert.equal(antwort('g-code'), String('D'.charCodeAt(0)));
  assert.equal(richtig('g-anzahl'), String(2 ** 7));
  assert.equal(richtig('g-verschieben'), '`' + V11.verschluessle('ROT', 3) + '`');
  assert.equal(V11.schiebe('E', Number(richtig('g-haeufig'))), 'H');
  assert.equal(V11.schiebe('W', 4), 'A');
  assert.equal(V11.rest(-3), 23);
  assert.match(labor, /print\(\(0 - 3\) % 26\) {2}# 23/);
  for (const m of (lerneinheit + labor).matchAll(/<Frage ([^>]*)>([\s\S]*?)<\/Frage>/g)) {
    assert.match(m[2], /<Erklaerung>/, m[1]);
    if (/typ="mc"/.test(m[1])) assert.equal((m[2].match(/^- \[x\]/gm) || []).length, 1, m[1]);
  }
});

test('Termin 11: Übung „Von Hand“ stimmt mit der Rechnung überein', () => {
  const d = JSON.parse(lies(path.join(ordner, 'lerneinheit', 'g-scheibe.daten.json')));
  d.code.forEach((zeile, i) => {
    const m = /^([A-Z]+) (ver|ent)schlüsseln, Schlüssel (\d+)$/.exec(zeile);
    assert.ok(m, zeile);
    assert.equal(d.steps[i].set.Ergebnis, V11.verschluessle(m[1], m[2] === 'ver' ? Number(m[3]) : -Number(m[3])), zeile);
    assert.match(d.steps[i].frage, /ohne Anführungszeichen/);
  });
});

test('Termin 11, Bausteine: Rechenkern', () => {
  assert.equal(V11.verschluessle('GUT GEMACHT', 7), 'NBA NLTHJOA');
  assert.equal(V11.verschluessle('NBA NLTHJOA', -7), 'GUT GEMACHT');
  assert.equal(V11.saeubere('Hallo, Wält 12!', 12), 'HALLO WLT ');
  assert.deepEqual(V11.karten('A5').map((k) => [k.code, k.bits, k.hex]), [[65, '0100 0001', '41'], [53, '0011 0101', '35']]);
  assert.equal(V11.karten('Ä')[0].code, null);
  assert.equal(V11.schritteAusWinkel(360 / 26 * 3), 3);
});

/* Lücken füllen bzw. Lösung nehmen und die Tests wie im Browser laufen lassen */
const aufgaben = lies(path.join(SITE, 'assets', 'js', 'aufgaben.js'));
const PRELUDE = aufgaben.slice(aufgaben.indexOf('String.raw`') + 11, aufgaben.indexOf('`;\n  /*PY-END*/'.replace(/\n/g, aufgaben.includes('\r\n') ? '\r\n' : '\n')));
function besteht(src, tests, modus) {
  const args = ['test', src, [], tests, modus].map((v) => JSON.stringify(v)).join(', ');
  const r = spawnSync(py, ['-I', '-X', 'utf8', '-'], { input: PRELUDE + '\n_main(' + args + ')\n', encoding: 'utf8', timeout: 60000 });
  assert.equal(r.status, 0, String(r.stderr));
  const z = r.stdout.split('\n').filter((l) => l.startsWith('\x1e')).map((l) => JSON.parse(l.slice(1)));
  const e = z.filter((x) => x.t !== undefined);
  return !z.some((x) => x.fatal) && e.length > 0 && e.every((x) => x.ok);
}
const luecken = (text, id) => new RegExp(`id="${id}"[\\s\\S]*?\`\`\`text class="a-gap__src"[^\\n]*\\n([\\s\\S]*?)\`\`\``).exec(text)[1];

test('Termin 11: Lückenaufgaben, richtig gefüllt besteht, typische Fehler nicht', mitPython, () => {
  for (const [text, id, unter, falsch] of [
    [lerneinheit, 'g-codes', 'lerneinheit', [['@@67@@', '66'], ['@@D@@', 'E']]],
    [labor, 'g-1', 'labor', [['@@%@@', '-'], ['@@26@@', '25'], ['@@65@@', '64']]]
  ]) {
    const vorlage = luecken(text, id), tests = lies(path.join(ordner, unter, id + '.tests.py'));
    const fuelle = (ersatz) => vorlage.replace(/@@(.*?)@@/g, (ganz, l) => (ganz in ersatz ? ersatz[ganz] : l));
    assert.ok(besteht(fuelle({}), tests, 'code'), id);
    for (const [stelle, wert] of falsch) assert.ok(!besteht(fuelle({ [stelle]: wert }), tests, 'code'), id + ' ' + stelle + ' ' + wert);
  }
});

test('Termin 11, Plan in Code: Lösung und Variante bestehen, Fehlerbilder nicht', mitPython, () => {
  const d = path.join(ordner, 'labor'), tests = lies(path.join(d, 'g-5.tests.py'));
  for (const f of ['g-5.solution.py', 'g-5.variante-1.py']) assert.ok(besteht(lies(path.join(d, f)), tests, 'programm'), f);
  for (const f of ['g-5.falsch-1.py', 'g-5.falsch-2.py', 'g-5.falsch-3.py']) assert.ok(!besteht(lies(path.join(d, f)), tests, 'programm'), f);
});

test('Termin 11: Ablaufplan mit vier Zeilen je höchstens 30 Wörter, höchstens zwei Streichungen', () => {
  const [plan, knapp] = /<Dozent[^>]*>([\s\S]*?)<\/Dozent>/.exec(lerneinheit)[1].split('**Wird es knapp**');
  const zeilen = plan.split('\n').filter((z) => /^\d\. /.test(z));
  assert.equal(zeilen.length, 4);
  for (const z of zeilen) {
    const woerter = z.replace(/^\d\. /, '').replace(/\]\([^)]*\)/g, '').replace(/[*`[\]]/g, '').split(/\s+/).filter(Boolean);
    assert.ok(woerter.length <= 30, woerter.length + ' Wörter: ' + z);
  }
  assert.ok(knapp.split('\n').filter((z) => z.startsWith('- ')).length <= 2);
});

test('Termin 11: Schreibregeln und Codezeilen', () => {
  for (const [name, text] of [['Theorie', lerneinheit], ['Programmieren', labor]]) {
    const sichtbar = text.replace(/<Dozent[\s\S]*<\/Dozent>/, '');
    assert.doesNotMatch(sichtbar, / — | – /, name);
    const worte = sichtbar.replace(/<\/?(Labor|Lerneinheit|Weiter)\b[^>]*>/g, '').replace(/\]\([^)]*\)/g, ']').replace(/\.\.\/assets\/[^\s]+/g, '');
    assert.doesNotMatch(worte, /Teil [AB]\b|Training|Knobelaufgabe|Vertiefung|Pause|\bLabor\b|\bLerneinheit\b/, name);
  }
  for (const f of fs.readdirSync(path.join(ordner, 'labor')).filter((x) => /\.(vorlage|solution)\.py$/.test(x))) {
    for (const z of lies(path.join(ordner, 'labor', f)).split('\n')) assert.ok(z.length <= 60, `${f}: ${z}`);
  }
});

test('Termin 11: Adresse im Kurs, Videos in der richtigen Reihenfolge', () => {
  const yaml = lies(path.join(WURZEL, 'app', 'kurs.yaml'));
  assert.match(yaml, /nr: 11, .*lektion: V11 \}/);
  assert.match(yaml, /lerneinheit: v11-geheimbotschaften\.html/);
  assert.match(yaml, /labor: v11-labor\.html/);
  assert.match(lerneinheit, /<Video name="v11-geheim-theorie"/);
  assert.ok(labor.indexOf('<Video name="v11-geheim-python"') > labor.indexOf('id="g-10"'), 'das Video zeigt die Lösung von g-11, deshalb steht es erst bei Geknackt');
  assert.equal((labor.match(/<Video /g) || []).length, 1);
  for (const n of ['v11-geheim-theorie', 'v11-geheim-python']) assert.ok(fs.existsSync(path.join(SITE, 'assets', 'video', n + '.mp4')), n);
});
