/* Selbsttest Umbau auf 22 Termine (briefing/umbau-22-termine.md, Abschnitte 1 und 3):
   - Bausteine <Station> und <Kurz> (die eine Liste), <Uebung>, <Dozent> (nicht auf der Seite)
   - index-bauen: Übungen der Theorieseite, Quizze beider Seiten, Ablaufplan für den Dozenten
   - Ein Lernstand aus der Zeit vor dem Umbau (V01 bis V04) ergibt dieselben Zahlen wie vorher */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { parse } from 'node-html-parser';
import { mdxZuHtml } from '../../src/lib/mdx/kompilieren.mjs';
import { ladeMdx } from '../../src/lib/mdx/inhalte.mjs';
import { ladeKurs } from '../../src/lib/kurs.mjs';
import { seitenHtml } from '../../src/lib/quelle.mjs';
import { stationDaten, quizListe, ablaufHtml, fehlersuchen } from '../index-bauen.mjs';
import { APP } from '../../src/lib/pfade.mjs';

const aufgabe = (id) => `<Aufgabe art="code" id="${id}">\n\n</Aufgabe>`;
const seite = (...teile) => parse(mdxZuHtml('<Labor nr="V99" name="Termin 99" lerneinheit="x.html">\n\n' + teile.join('') + '</Labor>\n'));

const eine = (n, mehr = '', kopf = ' sterne="2"', id = 'w-' + n) => `<Station id="p-${n}" titel="Aufgabe ${n}"${kopf}>\n\n${mehr}${aufgabe(id)}\n\n</Station>\n\n`;

test('Eine Liste: jede Aufgabe zählt, auch rw-1 und k-1; höchstens zehn; keine Gruppen', () => {
  const dom = seite(eine(1), eine(2, '', ' sterne="4"', 'rw-1'), eine(3, '', ' sterne="3"', 'k-1'));
  assert.deepEqual(['p-1', 'p-2', 'p-3'].map((id) => stationDaten(dom.querySelector('#' + id))), [
    { id: 'p-1', titel: 'Aufgabe 1', seite: 'programmieren', teil: 'P', sterne: 2, pruefbar: ['w-1'] },
    { id: 'p-2', titel: 'Aufgabe 2', seite: 'programmieren', teil: 'P', sterne: 4, pruefbar: ['rw-1'] },
    { id: 'p-3', titel: 'Aufgabe 3', seite: 'programmieren', teil: 'P', sterne: 3, pruefbar: ['k-1'] }]);
  const viele = (n) => Array.from({ length: n }, (_, i) => eine(i + 1));
  assert.doesNotThrow(() => seite(...viele(10)));
  assert.throws(() => seite(...viele(11)), /höchstens 10 Aufgaben/);
  assert.throws(() => seite(eine(1)), /mindestens zwei/);
  assert.throws(() => seite(eine(1), eine(1)), /doppelt/);
  for (const alt of ['teil="A"', 'art="lernen"', 'min="8"', 'extra="x"']) assert.throws(() => seite(eine(1), eine(2, '', ` sterne="2" ${alt}`)), /gibt es nicht mehr/, alt);
  assert.throws(() => seite(eine(1), eine(2, '', '')), /sterne ist 1 bis 4/);
  assert.throws(() => seite(eine(1), eine(2, aufgabe('w-9') + '\n\n')), /genau eine <Aufgabe>/);
  for (const weg of ['Extra', 'Knobel', 'Roboterauftrag', 'Werkzeugkasten']) assert.throws(() => seite(eine(1), eine(2), `<${weg} id="x-1" titel="X">\n\nText.\n\n</${weg}>\n\n`), undefined, weg);
});

test('Eine Liste: „Kurz erklärt“ ist zugeklappt, höchstens einmal je Aufgabe; Videos klappen zu', () => {
  const kurz = '<Kurz titel="for">\n\nZählt von selbst.\n\n</Kurz>\n\n';
  const dom = seite(eine(1, kurz), eine(2));
  const d = dom.querySelector('#p-1 details.k-kurz');
  assert.equal(d.querySelector('summary').text, 'Kurz erklärt: for');
  assert.ok(!d.hasAttribute('open'));
  assert.match(d.querySelector('.k-deep__body').text, /Zählt von selbst/);
  const film = seite(eine(1, '<Video name="v05-python" titel="for">\n\nText.\n\n</Video>\n\n'), eine(2)).querySelector('#p-1 details.k-deep');
  assert.equal(film.querySelector('summary').text, 'Video: for');
  assert.ok(film.querySelector('figure.k-video') && !film.querySelector('h3'));
  assert.throws(() => seite(eine(1, kurz + kurz), eine(2)), /höchstens eine Erklärung/);
  assert.throws(() => seite(eine(1, '<Kurz>\n\nX\n\n</Kurz>\n\n'), eine(2)), /titel fehlt/);
});

test('<Uebung> auf der Theorieseite: gezählt, genau eine Aufgabe, Kennung u-…', () => {
  const uebung = (kopf, inhalt) => `<Lerneinheit nr="V99" name="Termin 99" labor="y.html">\n\n<Abschnitt id="a" nr="1" titel="A">\n\n<Uebung ${kopf}>\n\n${inhalt}\n\n</Uebung>\n\n</Abschnitt>\n\n</Lerneinheit>\n`;
  const dom = parse(mdxZuHtml(uebung('id="u-1" titel="Rechnen" teil="B" sterne="2"', aufgabe('u-rechnen'))));
  assert.deepEqual(stationDaten(dom.querySelector('section.k-uebung'), 'theorie'), { id: 'u-1', titel: 'Rechnen', seite: 'theorie', teil: 'B', sterne: 2, pruefbar: ['u-rechnen'] });
  assert.throws(() => mdxZuHtml(uebung('id="x" titel="T" teil="A"', aufgabe('u-a'))), /beginnt mit u-/);
  assert.throws(() => mdxZuHtml(uebung('id="u-1" titel="T" teil="K"', aufgabe('u-a'))), /teil ist A oder B/);
  assert.throws(() => mdxZuHtml(uebung('id="u-1" titel="T" teil="A"', 'Nur Text.')), /genau eine <Aufgabe>/);
});

test('Quizze beider Seiten mit Seite und Titel', () => {
  const dom = (html) => parse(html);
  assert.deepEqual(quizListe(dom('<div class="k-quiz" data-quiz="v05"></div>'), dom('<div class="k-quiz" data-quiz="v05-auftakt"></div><div class="k-quiz" data-quiz="v05-p" data-titel="Kurz geprüft"></div>')), [
    { id: 'v05', seite: 'theorie', titel: 'Prüf dich: Theorie' },
    { id: 'v05-auftakt', seite: 'programmieren', titel: 'Auftakt' },
    { id: 'v05-p', seite: 'programmieren', titel: 'Kurz geprüft' },
  ]);
});

test('<Dozent> steht nicht auf der Seite, sondern wandert in den Ablaufplan; Verweise gelten an der Wurzel', () => {
  const dozent = [];
  const html = mdxZuHtml('<Dozent titel="Ablauf">\n\nErst [üben](v05-labor.html#a-1), dann <Icon n="head" />.\n\n</Dozent>\n', { dozent });
  assert.equal(html.trim(), '');
  assert.equal(dozent.length, 1);
  const plan = ablaufHtml(dozent);
  assert.equal(plan.titel, 'Ablauf');
  assert.match(plan.html, /href="lektionen\/v05-labor\.html#a-1"/);
  assert.match(plan.html, /href="assets\/img\/icons\.svg#i-head"/);
  assert.equal(ablaufHtml([]), null);
  /* jede Lektion mit Ablauf: keiner davon im ausgelieferten HTML */
  for (const l of ladeKurs().lektionen) {
    for (const d of [l.lerneinheit, l.labor].filter(Boolean)) {
      const q = ladeMdx('lektionen/' + d);
      assert.doesNotMatch(q.inhalt, /k-dozent|Für Dozierende/, d);
    }
  }
});

/* ── Lernstand aus der Zeit vor den Umbauten ──
   Abschnitte, Kennungen und Quiz von V01 bis V04 tragen die Namen des ersten Standes (0d49ec3), damit Gelöstes gelöst bleibt.
   `weg`: dort gestrichene Aufgaben. Ihr Stand bleibt gespeichert, zählt aber nicht mehr. */
const VORHER = {
  V01: { quiz: 'v01', abschnitte: 'ablauf pap variablen eingabe selbstcheck', aufgaben: 'w-trace w-plan w-luecken w-eigene tr-5 tr-4 tr-6 rw-1 rw-2', weg: 'w-parsons tr-1 tr-2 tr-3' },
  V02: { quiz: 'v02', abschnitte: 'wahr-falsch raute if-else f-string selbstcheck', aufgaben: 'w-trace w-plan w-luecken w-eigene tr-4 tr-3 tr-5 rw-1 rw-2', weg: 'w-parsons tr-1 tr-2' },
  V03: { quiz: 'v03', abschnitte: 'und-oder elif and-or tabelle verschachtelt selbstcheck', aufgaben: 'w-trace w-plan w-eigene w-luecken tr-1 tr-3 w-grenzen tr-5 rw-1 rw-2', weg: 'w-parsons tr-2 tr-4 tr-6 tr-7 tr-8' },
  V04: { quiz: 'v04', abschnitte: 'text-formel gleichwertig tabelle-formel while eingabe selbstcheck', aufgaben: 'w-trace w-plan w-eigene w-luecken tr-2 tr-3 w-ende tr-7 rw-1 rw-2', weg: 'w-parsons tr-1 tr-4 tr-5 tr-6' },
};
const liste = (s) => s.split(' ');

/* Eintrag wie in kurs.json, aus den heutigen Seiten */
function lektion(nr) {
  const l = ladeKurs().lektionen.find((x) => x.nr === nr);
  const le = parse(seitenHtml('lektionen/' + l.lerneinheit), { blockTextElements: { script: true, style: true, pre: true, textarea: true } });
  const lab = parse(seitenHtml('lektionen/' + l.labor), { blockTextElements: { script: true, style: true, pre: true, textarea: true } });
  return {
    nr, lerneinheit: 'lektionen/' + l.lerneinheit, labor: 'lektionen/' + l.labor,
    abschnitte: le.querySelectorAll('.k-section[data-section]').map((s) => ({ id: s.getAttribute('data-section'), titel: s.querySelector('h2').textContent })),
    aufgaben: [...le.querySelectorAll('section.k-uebung').map((s) => stationDaten(s, 'theorie')), ...lab.querySelectorAll('section.l-task').map((s) => stationDaten(s))],
    quizze: quizListe(le, lab), fehler: fehlersuchen(lab, 'labor'),
  };
}

const KERN = fs.readFileSync(path.join(APP, 'public', 'app', 'kern.js'), 'utf8');
function fortschritt(speicher) {
  const ablage = () => ({ getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 });
  const ctx = {
    addEventListener() {},
    KursSpeicher: { pfad: (l, k) => 'inf-mb/' + l.toLowerCase() + '/' + k, sofort: { lesen: (p) => speicher[p] || null } },
    document: { body: { getAttribute: () => 'lernpfad', classList: { add() {}, remove() {} } }, currentScript: { src: 'http://localhost/app/kern.js?v=1' }, referrer: '', querySelector: () => null },
    location: { origin: 'http://localhost', pathname: '/lernpfad.html', search: '', hash: '', href: 'http://localhost/lernpfad.html' },
    sessionStorage: ablage(), localStorage: ablage(), URL, Date, setTimeout, console,
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(KERN, ctx);
  return ctx.KursApp.fortschritt;
}
const eimer = (ids) => Object.fromEntries(ids.map((i) => [i, 1]));
const j = (x) => JSON.parse(JSON.stringify(x));   /* andere vm-Welt */

for (const [nr, alt] of Object.entries(VORHER)) {
  test(`Alter Lernstand ${nr}: Gelöstes bleibt gelöst, Gestrichenes zählt nicht`, () => {
    const t = lektion(nr);
    const abschnitte = liste(alt.abschnitte), alle = liste(alt.aufgaben), weg = liste(alt.weg);
    assert.deepEqual(t.abschnitte.map((x) => x.id), abschnitte);
    assert.deepEqual(t.aufgaben.flatMap((x) => x.pruefbar), alle);
    for (const x of t.aufgaben) assert.equal(x.teil, 'P', x.id);
    assert.equal(t.quizze[0].id, alt.quiz, 'der Quizstand quiz-<id> bleibt lesbar');

    const k = nr.toLowerCase();
    const halb = {
      [`inf-mb/${k}/done`]: eimer(abschnitte.slice(0, 2)),
      [`inf-mb/${k}/aufg`]: eimer([alle[0], alle[1], alle[4], ...weg, 'k-1']),
      [`inf-mb/${k}/begonnen`]: eimer([alle[2]]),
      [`inf-mb/${k}/quiz-${alt.quiz}`]: { got: 3, total: 5 },
    };
    const s = fortschritt(halb).termin(t);
    assert.deepEqual(j(s.abschnitte), { fertig: 2, gesamt: abschnitte.length });
    assert.deepEqual(j(s.aufgaben), { geloest: 3, gesamt: alle.length });
    assert.equal(s.status, 'begonnen');

    const ganz = { [`inf-mb/${k}/done`]: eimer(abschnitte), [`inf-mb/${k}/aufg`]: eimer(alle) };
    const f = fortschritt(ganz).termin(t);
    assert.deepEqual(j(f.aufgaben), { geloest: alle.length, gesamt: alle.length });
    assert.equal(f.status, 'fertig');
    assert.equal(fortschritt({}).termin(t).status, 'offen');
  });
}

test('Fortschritt: geschafft ab sechs Aufgaben, egal welche; die Zahl läuft weiter', () => {
  const t = { nr: 'V99', labor: 'y', abschnitte: [{ id: 'a', titel: 'A' }], aufgaben: Array.from({ length: 10 }, (_, i) => ({ id: 'p-' + i, seite: 'programmieren', teil: 'P', pruefbar: ['w-' + i] })) };
  const mit = (ids, done = { a: 1 }) => fortschritt({ 'inf-mb/v99/done': done, 'inf-mb/v99/aufg': eimer(ids.map((i) => 'w-' + i)) }).termin(t);
  assert.equal(mit([0, 1, 2, 3, 4]).status, 'begonnen');
  const s = mit([1, 3, 5, 7, 8, 9]);
  assert.deepEqual([s.status, s.labor.ganz, s.labor.geloest, s.labor.gesamt, s.labor.offenAnker], ['fertig', true, 6, 10, 'p-0']);
  assert.equal(mit([1, 3, 5, 7, 8, 9], {}).status, 'begonnen', 'die Theorie gehört dazu');
});

test('Fortschritt zählt beide Seiten; „Theorie“ und „Programmieren“ getrennt', () => {
  const t = { nr: 'V99', labor: 'y', abschnitte: [{ id: 'a', titel: 'A' }], aufgaben: [
    { id: 'u-1', seite: 'theorie', teil: 'A', pruefbar: ['u-a'] },
    { id: 'p-1', seite: 'programmieren', teil: 'P', pruefbar: ['w-1'] },
  ] };
  const s = fortschritt({ 'inf-mb/v99/done': { a: 1 }, 'inf-mb/v99/aufg': { 'w-1': 1, 'n-1': 1 } }).termin(t);
  assert.deepEqual(j(s.aufgaben), { geloest: 1, gesamt: 2 });
  assert.equal(s.verstehen.ganz, false, 'die Übung der Theorie ist offen');
  assert.equal(s.verstehen.offenAnker, 'u-1');
  assert.equal(s.labor.ganz, true);
  assert.equal(s.status, 'begonnen');
});

test('Fortschritt: ungezählte Übungen und gestrichene Aufgaben zählen nicht bei „gelöst“', () => {
  const t = { nr: 'V99', labor: 'y', abschnitte: [], aufgaben: [{ id: 'p-1', seite: 'programmieren', teil: 'P', pruefbar: ['w-1'] }] };
  const f = fortschritt({ 'inf-mb/v99/aufg': { 'k-1': 1 } });
  assert.deepEqual(j(f.termin(t).aufgaben), { geloest: 0, gesamt: 1 });
  assert.deepEqual(j(f.offeneAufgaben(t).map((a) => a.id)), ['p-1']);
  assert.deepEqual(j(f.nurPruefbare(t, { tabelle: 1, 'k-1': 1, 'w-1': 1 })), { 'w-1': 1 });
  assert.deepEqual(j(f.nurPruefbare(t, undefined)), {});
});
