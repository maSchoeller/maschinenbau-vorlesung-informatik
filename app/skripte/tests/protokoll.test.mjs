/* Selbsttest app/public/app/protokoll.js ohne Browser (node:vm mit nachgebildetem window/document):
   Vertrag docs/app/FORTSCHRITT.md, Abschnitt 3: nur mit Anmeldung und Zustimmung, Werte der Akte, Fehlerarten,
   aktive Zeit (nur kurze Abstände, sichtbarer Tab, gebündelt geschrieben), Pfad je Gerät, Einbindung der Aufrufe. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { APP, SITE } from '../../src/lib/pfade.mjs';
import { appDateien } from '../../src/lib/huelle.mjs';

const QUELLE = fs.readFileSync(path.join(APP, 'public', 'app', 'protokoll.js'), 'utf8');
const ZUGESTIMMT = { angemeldet: true, benutzerId: 'b1', kursname: 'Ada', zustimmung: { version: 1, am: '2026-12-01T00:00:00.000Z' } };

function ablage(d = {}) {
  return { d, getItem: (k) => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); }, removeItem: (k) => { delete d[k]; } };
}

function seite({ konto = ZUGESTIMMT, lektion = 'V04', lokal = ablage() } = {}) {
  const speicher = {}, hoerer = {}, uhren = [];
  let jetzt = Date.parse('2026-12-15T08:00:00.000Z'), geschrieben = 0, stand = konto;
  const an = (typ, fn) => { (hoerer[typ] ||= []).push(fn); };
  const body = { getAttribute: (n) => (n === 'data-lesson' ? lektion : null), classList: { add() {}, remove() {} } };
  const document = { body, readyState: 'loading', visibilityState: 'visible', addEventListener: an, querySelector: () => null, querySelectorAll: () => [] };
  class Uhr extends Date { static now() { return jetzt; } }
  const ctx = {
    document, localStorage: lokal, sessionStorage: ablage(), addEventListener: an, Date: Uhr, console,
    setTimeout: (fn, ms) => { uhren.push({ fn, ms }); return uhren.length; }, clearTimeout: (n) => { if (uhren[n - 1]) uhren[n - 1].fn = null; },
    KursApp: { konto: { stand: () => stand } },
    KursSpeicher: {
      pfad: (l, k) => 'inf-mb/' + String(l).toLowerCase() + '/' + k,
      sofort: {
        lesen: (p) => (p in speicher ? JSON.parse(speicher[p]) : undefined),
        schreiben: (p, w) => { geschrieben++; speicher[p] = JSON.stringify(w); },
      },
    },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(QUELLE, ctx);
  const P = ctx.KursProtokoll;
  return {
    P, speicher, lokal, uhren, document,
    vor: (sek) => { jetzt += sek * 1000; },
    kontoSetzen: (s) => { stand = s; },
    ausloesen: (typ, target = null) => (hoerer[typ] || []).forEach((fn) => fn({ type: typ, target })),
    geschrieben: () => geschrieben,
    pfade: () => Object.keys(speicher),
    akte: (id, l = 'v04') => {
      const p = Object.keys(speicher).find((x) => x.startsWith(`inf-mb/${l}/akte:${id}:`));
      return p ? JSON.parse(speicher[p]) : null;
    },
  };
}

test('ohne Anmeldung, ohne Zustimmung oder ohne Lektion wird nichts aufgezeichnet', () => {
  for (const [name, opt] of [
    ['unbekannt', { konto: null }],
    ['Gast', { konto: { angemeldet: false, zustimmung: null } }],
    ['ohne Zustimmung', { konto: { angemeldet: true, benutzerId: 'b1', zustimmung: null } }],
    ['Seite ohne data-lesson', { lektion: null }],
  ]) {
    const s = seite(opt);
    s.P.versuch('V04', 't-1', { ok: true, bestanden: 2, gesamt: 2, code: 'x' });
    s.P.tipp('V04', 't-1', 1); s.P.loesungGesehen('V04', 't-1'); s.P.haengt('V04', 't-1', true);
    s.P.eingabe('V04', 't-1'); s.vor(10); s.P.eingabe('V04', 't-1'); s.P.sichern();
    assert.deepEqual(s.pfade(), [], name);
  }
});

test('Pfad je Gerät: 8 Zeichen, einmal erzeugt; fremde Zeichen in der Kennung werden ersetzt', () => {
  const lokal = ablage();
  const s = seite({ lokal });
  s.P.versuch('V04', 'quiz.grund lagen.frage/1', { ok: true });
  const geraet = lokal.d['inf-mb-app:geraet'];
  assert.match(geraet, /^[a-z0-9]{8}$/);
  assert.deepEqual(s.pfade(), [`inf-mb/v04/akte:quiz.grund-lagen.frage-1:${geraet}`]);
  const zweite = seite({ lokal });
  zweite.P.tipp('V04', 'x'.repeat(300), 1);
  const letzter = zweite.pfade()[0].split('/')[2];
  assert.ok(letzter.length <= 120 && letzter.endsWith(':' + geraet), letzter);
});

test('Prüfversuche: Zähler, erstes Lösen, Code und Protokoll der letzten 20', () => {
  const s = seite();
  s.P.versuch('V04', 't-1', { ok: false, bestanden: 1, gesamt: 3, fehler: 'Abbruch: Zeile 2: print(y)\nFehler: NameError: name \'y\' is not defined' });
  let a = s.akte('t-1');
  assert.deepEqual([a.v, a.n, a.f, a.l, a.nl, a.e, a.r, a.c], [1, 1, 1, null, null, 'NameError', [1, 3], null]);
  s.vor(60);
  s.P.haengt('V04', 't-1', true);
  s.P.versuch('V04', 't-1', { ok: true, bestanden: 3, gesamt: 3, code: 'y'.repeat(5000) });
  a = s.akte('t-1');
  assert.deepEqual([a.n, a.f, a.nl, a.e, a.h], [2, 1, 2, 'NameError', null], 'Lösen nimmt „Ich hänge“ zurück');
  assert.equal(a.l, '2026-12-15T08:01:00.000Z');
  assert.equal(a.hz, a.l, 'wann zuletzt Hilfe gewünscht war, bleibt');
  assert.equal(a.c.length, 4000);
  s.vor(60);
  s.P.versuch('V04', 't-1', { ok: true, bestanden: 3, gesamt: 3, code: 'später' });
  a = s.akte('t-1');
  assert.deepEqual([a.l, a.nl, a.c.length], ['2026-12-15T08:01:00.000Z', 2, 4000], 'nur das erste Lösen zählt');
  for (let i = 0; i < 30; i++) s.P.versuch('V04', 't-1', { ok: false, fehler: 'Ergebnis' });
  a = s.akte('t-1');
  assert.equal(a.n, 33);
  assert.equal(a.log.length, 20);
  assert.deepEqual(a.log[19].slice(1), [0, null, null, 'Ergebnis']);
});

test('Fehlerart aus Traceback, Testmeldung und Zeitlimit', () => {
  const { fehlerArt } = seite().P;
  const faelle = [
    ['Traceback (most recent call last):\n  File "<dein Code>", line 1, in <module>\n    1/0\nZeroDivisionError: division by zero', 'ZeroDivisionError'],
    ['  File "<dein Code>", line 1\n    if x\nSyntaxError: expected \':\'', 'SyntaxError'],
    ['TabError: inconsistent use of tabs', 'IndentationError'],
    ['UnboundLocalError: cannot access local variable', 'NameError'],
    ['KeyError: \'a\'', 'Andere'],
    ['ValueError: invalid literal\nHinweis: Komma statt Punkt', 'ValueError'],
    ['Fehler: IndexError: list index out of range', 'IndexError'],
    ['Dein Programm läuft nicht zu Ende. Ändert sich in der Schleife etwas an der Bedingung?', 'Zeitlimit'],
    ['Zeitlimit', 'Zeitlimit'],
    ['Deine Ausgabe: Error 5\nFehler: 1.25 statt 1.28', 'Ergebnis'],
    ['', 'Ergebnis'],
  ];
  for (const [text, art] of faelle) assert.equal(fehlerArt(text), art, text);
});

test('Tipp, Musterlösung, gelöst ohne Prüflauf, „Ich hänge“ und Einschätzung', () => {
  const s = seite();
  s.P.tipp('V04', 't-2', 2); s.P.tipp('V04', 't-2', 1);
  assert.equal(s.akte('t-2').t, 2, 'nach dem Neuladen zählt derselbe Tipp nicht doppelt');
  s.P.loesungGesehen('V04', 't-2'); s.vor(5); s.P.loesungGesehen('V04', 't-2');
  assert.equal(s.akte('t-2').s, '2026-12-15T08:00:00.000Z');
  s.P.haengt('V04', 't-2', true); s.P.haengt('V04', 't-2', false);
  assert.equal(s.akte('t-2').h, null);
  assert.ok(s.akte('t-2').hz);
  s.P.einschaetzung('V04', 't-2', 'schwer');
  assert.equal(s.akte('t-2').m, 'schwer');
  s.P.einschaetzung('V04', 't-2', 'quatsch');
  assert.equal(s.akte('t-2').m, null);
  assert.equal(s.P.geloest, undefined, 'gelöst wird nur durch einen bestandenen Prüflauf');
});

test('Antippen allein legt keine Akte an; die Zeit davor zählt, sobald etwas geändert wird', () => {
  const s = seite();
  const ziel = { closest: (sel) => (sel.startsWith('button') ? {} : sel.includes('data-a') ? { closest: () => null, getAttribute: (n) => (n === 'data-id' ? 't-1' : null) } : null) };
  s.ausloesen('pointerup', ziel); s.vor(8); s.ausloesen('keydown', ziel);
  s.uhren[0].fn(); s.ausloesen('pagehide');
  assert.deepEqual(s.pfade(), [], 'nur angetippt');
  s.vor(4); s.ausloesen('input', ziel); s.ausloesen('pagehide');
  assert.equal(s.akte('t-1').a, 12);
});

test('gelöst zählt in der Klausuraufgabe nur mit bestandenen Tests; „begonnen“ nicht durch Tipp oder Musterlösung', () => {
  const a = fs.readFileSync(path.join(SITE, 'assets', 'js', 'aufgaben.js'), 'utf8');
  const klausur = a.slice(a.indexOf('function initKlausur'), a.indexOf('/* ── Typ: gap'));
  assert.equal((klausur.match(/markSolved\(/g) || []).length, 1, 'nur nach dem Prüflauf');
  assert.match(klausur, /if \(all\) \{ markSolved\(root\)/);
  assert.equal((a.match(/'data-ansicht': ''/g) || []).length, 2, 'Tipp und Musterlösung');
});

test('Aktive Zeit: nur Abstände bis 120 s in derselben Aufgabe bei sichtbarem Tab, gebündelt geschrieben', () => {
  const s = seite();
  s.P.eingabe('V04', 't-1');
  for (let i = 0; i < 10; i++) { s.vor(1.5); s.P.eingabe('V04', 't-1'); }
  assert.equal(s.geschrieben(), 0, 'nicht bei jedem Tastendruck');
  assert.equal(s.uhren.filter((u) => u.fn).length, 1);
  assert.equal(s.uhren[0].ms, 20000);
  s.uhren[0].fn();
  assert.equal(s.geschrieben(), 1);
  assert.equal(s.akte('t-1').a, 15);
  assert.equal(s.akte('t-1').g, '2026-12-15T08:00:00.000Z');
  assert.equal(s.akte('t-1').z, '2026-12-15T08:00:15.000Z');
  s.vor(121); s.P.eingabe('V04', 't-1');          /* Pause zu lang */
  s.vor(10); s.P.eingabe('V04', 't-2');           /* andere Aufgabe dazwischen */
  s.vor(10); s.P.eingabe('V04', 't-1');
  s.document.visibilityState = 'hidden';
  s.ausloesen('visibilitychange');                /* Tab verlassen: sofort schreiben */
  s.vor(10); s.P.eingabe('V04', 't-1');           /* unsichtbar zählt nicht */
  s.document.visibilityState = 'visible';
  s.vor(10); s.P.eingabe('V04', 't-1');
  s.vor(4); s.P.eingabe('V04', 't-1');
  s.P.versuch('V04', 't-1', { ok: false });       /* Prüfversuch schreibt sofort, mit der offenen Zeit */
  assert.equal(s.akte('t-1').a, 19);
});

test('Wischen und ein Tipp auf Text zählen nicht einmal als Zeit; Loslassen auf einem Knopf zählt, die Akte kommt mit dem Prüfen', () => {
  const s = seite();
  const ziel = (bedienbar) => ({ closest: (sel) => (sel.startsWith('[data-akte]') ? { closest: () => null, getAttribute: (n) => (n === 'data-akte' ? 'fehler.x' : null) } : sel.startsWith('button') ? bedienbar : null) });
  const zeige = (typ, t) => { s.ausloesen(typ, t); s.vor(5); s.ausloesen(typ, t); s.P.sichern(); };
  zeige('pointerdown', ziel(true));    /* so beginnt auch jedes Wischen zum Rollen */
  zeige('pointerup', ziel(false));     /* Tipp auf Text */
  assert.deepEqual(s.pfade(), []);
  zeige('pointerup', ziel(true));
  assert.deepEqual(s.pfade(), [], 'markieren allein ist noch nicht „in Arbeit“');
  s.P.versuch('V04', 'fehler.x', { ok: false });
  assert.equal(s.akte('fehler.x').a, 5, 'nur die Zeit zwischen den beiden Knopfdrücken');
});

test('eine Akte von einer früheren Zustimmung wird verworfen, samt offener Zeit', () => {
  const s = seite();
  s.P.versuch('V04', 't-1', { ok: true, code: 'alt' });
  assert.equal(s.akte('t-1').za, ZUGESTIMMT.zustimmung.am);
  s.P.eingabe('V04', 't-1'); s.vor(30); s.P.eingabe('V04', 't-1');
  s.kontoSetzen({ ...ZUGESTIMMT, zustimmung: { version: 1, am: '2026-12-15T07:59:00.000Z' } });
  s.P.versuch('V04', 't-1', { ok: false });
  const a = s.akte('t-1');
  assert.deepEqual([a.za, a.n, a.l, a.c, a.a], ['2026-12-15T07:59:00.000Z', 1, null, null, 0]);
});

test('nach dem Zurückziehen der Zustimmung wird nichts nachgeschrieben', () => {
  const s = seite();
  s.P.eingabe('V04', 't-1'); s.vor(5); s.P.eingabe('V04', 't-1');
  s.kontoSetzen({ angemeldet: true, zustimmung: null });
  s.P.sichern();
  s.ausloesen('pagehide');
  assert.deepEqual(s.pfade(), []);
});

test('Skript ist auf jeder Seite früh eingebunden, samt Stylesheet', () => {
  const d = appDateien({ art: 'lektion', neu: false });
  assert.ok(d.frueh.includes('protokoll.js'));
  assert.ok(d.css.includes('protokoll.css'));
});

test('die Laufzeit-Skripte melden an allen Prüfwegen und laufen auch ohne KursProtokoll', () => {
  const lies = (n) => fs.readFileSync(path.join(SITE, 'assets', 'js', n), 'utf8');
  const a = lies('aufgaben.js'), k = lies('kurs.js'), p = lies('pap-editor.js');
  assert.equal((a.match(/protokollLauf\(root, r, all, geprueft\)/g) || []).length, 2, 'Code/Klausur und Lücken');
  assert.equal((a.match(/protokoll\('versuch'/g) || []).length, 4, 'Prüflauf, Ablauf richtig/falsch, Zeilen ordnen');
  assert.equal((k.match(/protokoll\('versuch'/g) || []).length, 2, 'Quizfrage und Fehlersuche');
  assert.equal((p.match(/protokoll\('versuch'/g) || []).length, 1, 'PAP');
  for (const q of [a, k, p]) assert.match(q, /if \(!P \|\| !P\[was\]/);
});
