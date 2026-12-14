/* Selbsttest Rechenlogik der Dozentenansicht (app/public/app/dozent-auswertung.js, docs/app/FORTSCHRITT.md):
   Stand je Aufgabe, Zusammenfassen für „Jetzt“ und „Aufgaben“, Median, Einordnung der Hausaufgaben, CSV. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { PUBLIC_APP } from '../../src/lib/pfade.mjs';

await import(pathToFileURL(path.join(PUBLIC_APP, 'dozent-auswertung.js')).href);
const R = globalThis.KursDozentRechnen;

const akte = (w) => ({ v: 1, g: '2026-12-08T09:00:00Z', z: '2026-12-08T09:10:00Z', n: 0, f: 0, l: null, nl: null, a: 0, t: 0, s: null, e: null, h: null, hz: null, m: null, log: [], ...w });
const fehlschlag = (zeit, art) => [zeit, 0, 1, 3, art];

const kurs = {
  termine: [
    { nr: 3, lektion: 'V03', freigabe: '2026-12-08' },
    { nr: 4, lektion: 'V04', freigabe: '2026-12-15' },
    { nr: 5, lektion: 'V05', freigabe: null },
  ],
  lektionen: [{
    nr: 'V03', terminLang: 'Termin 03', kurz: 'Schleifen', aufgaben: [
      { id: 'a-video', titel: 'Video', teil: 'A', pruefbar: [] },
      { id: 'a-eigene', titel: 'Erste Aufgabe', teil: 'A', pruefbar: ['w-eigene'] },
      { id: 't-1', titel: '=Summe', teil: 'B', pruefbar: ['tr-1a', 'tr-1b'] },
      { id: 'k-1', titel: 'Knobel', teil: 'B', pruefbar: [], knobel: ['kn-1'] },
    ],
  }],
};
const daten = {
  studierende: [
    { id: 'bbb', kuerzel: 'bbbb', name: 'Berta', seit: '2026-12-02T00:00:00Z' },
    { id: 'aaa', kuerzel: 'aaaa', name: 'Anton', seit: '2026-12-01T00:00:00Z' },
    { id: 'ccc', kuerzel: 'cccc', name: 'Anton', seit: '2026-12-03T00:00:00Z' },
  ],
  akten: {
    aaa: { V03: { 'w-eigene': akte({ n: 3, f: 2, l: '2026-12-08T10:00:00Z', nl: 3, a: 200, m: 'schwer', log: [fehlschlag('2026-12-08T09:01:00Z', 'SyntaxError'), fehlschlag('2026-12-08T09:02:00Z', 'Ergebnis')] }) } },
    bbb: { V03: { 'w-eigene': akte({ n: 5, f: 5, a: 400, h: '2026-12-08T09:30:00Z', e: 'Ergebnis', log: [fehlschlag('2026-12-08T09:03:00Z', 'Ergebnis')] }) } },
    ccc: { V03: { 'w-eigene': akte({ n: 1, f: 1, a: 60, e: 'NameError' }), 'quiz.quiz-v03.f10': akte({ n: 1 }), 'quiz.quiz-v03.f2': akte({ n: 1 }) } },
  },
  geloest: { aaa: { V03: ['w-eigene', 'tr-1a', 'tr-1b'] }, ccc: { V03: ['tr-1a'] } },
};
const stationen = R.stationenVon(kurs.lektionen[0]);

test('Stationen: nur mit prüfbaren Teilen, ohne Knobelaufgaben; Quizfragen aus den Akten in Zahlenfolge', () => {
  assert.deepEqual(stationen.map((s) => s.id), ['a-eigene', 't-1']);
  assert.deepEqual(R.quizStationen(daten, 'V03').map((s) => s.titel), ['Selbstcheck · Frage f2', 'Selbstcheck · Frage f10']);
});

test('Stand je Aufgabe: gelöst, hängt, in Arbeit, offen; ohne Akte gelöst bleibt ohne Zeit', () => {
  assert.equal(R.standVon(daten, 'aaa', 'V03', stationen[0]).status, 'geloest');
  assert.equal(R.standVon(daten, 'bbb', 'V03', stationen[0]).status, 'haengt');
  assert.equal(R.standVon(daten, 'ccc', 'V03', stationen[0]).status, 'arbeit');
  assert.equal(R.standVon(daten, 'bbb', 'V03', stationen[1]).status, 'offen');
  assert.equal(R.standVon(daten, 'ccc', 'V03', stationen[1]).status, 'arbeit');   /* ein Teil von zwei */
  const frueher = R.standVon(daten, 'aaa', 'V03', stationen[1]);
  assert.equal(frueher.status, 'geloest');
  assert.equal(frueher.l, null);
});

test('Personen: Nummern nach Beitritt, Namen verborgen, gleiche Namen mit Kürzel', () => {
  const p = R.personen(daten);
  assert.deepEqual(p.map((x) => x.id), ['aaa', 'bbb', 'ccc']);
  assert.equal(R.anzeigeName(p[1], false), 'Person 2');
  assert.equal(R.anzeigeName(p[1], true), 'Berta');
  assert.equal(R.anzeigeName(p[0], true), 'Anton (aaaa)');
});

test('Jetzt: Zahlen je Aufgabe und Hilfeliste, „Ich hänge“ zuerst, höchstens fünf', () => {
  const j = R.jetzt(daten, 'V03', stationen);
  const z = j.aufgaben[0];
  assert.deepEqual([z.geloest, z.arbeit, z.haengt, z.fehlerart], [1, 1, 1, 'Ergebnis']);
  assert.deepEqual(j.personen.map((p) => [p.person.id, p.art, p.f]), [['bbb', 'haengt', 5], ['ccc', 'versuche', 1]]);
  const viele = { studierende: [], akten: {}, geloest: {} };
  for (let i = 0; i < 8; i++) {
    viele.studierende.push({ id: 'p' + i, name: 'N' + i, kuerzel: 'p' + i, seit: '2026-12-0' + (i + 1) });
    viele.akten['p' + i] = { V03: { 'w-eigene': akte({ n: i + 1, f: i + 1 }) } };
  }
  const v = R.jetzt(viele, 'V03', stationen).personen;
  assert.equal(v.length, 5);
  assert.deepEqual(v.map((p) => p.f), [8, 7, 6, 5, 4]);
});

test('Median und häufigster Wert', () => {
  assert.equal(R.median([]), null);
  assert.equal(R.median([5]), 5);
  assert.equal(R.median([9, 1, 5]), 5);
  assert.equal(R.median([1, 2, 3, 10]), 2.5);
  assert.equal(R.haeufigste([]), null);
  assert.equal(R.haeufigste(['b', 'a', 'b']), 'b');
  assert.equal(R.haeufigste(['b', 'a']), 'a');
});

test('Aufgaben: Quote, Mediane, „wo hakt es“ zuerst, Unbegonnenes zuletzt', () => {
  const leer = { id: 'x', titel: 'Niemand', teil: 'B', ids: ['nie'] };
  const z = R.aufgaben(daten, 'V03', [leer, stationen[1], stationen[0]]);
  assert.deepEqual(z.map((x) => x.station.id), ['a-eigene', 't-1', 'x']);
  assert.deepEqual([z[0].begonnen, z[0].geloest, z[0].medianVersuche, z[0].medianZeit, z[0].schwer], [3, 1, 3, 200, 1]);
  assert.equal(z[2].quote, null);
});

test('Hausaufgaben: Einordnung zum Vorlesungstag und Folgetermin (Europe/Berlin)', () => {
  const t = R.terminDaten(kurs, 'V03');
  assert.deepEqual(t, { vorlesung: '2026-12-08', folge: '2026-12-15' });
  const art = (l) => R.einordnung({ status: 'geloest', l }, t).art;
  assert.equal(art('2026-12-08T10:00:00Z'), 'vorlesung');
  assert.equal(art('2026-12-07T23:30:00Z'), 'vorlesung');      /* in Berlin schon der 8. */
  assert.equal(art('2026-12-07T10:00:00Z'), 'vorher');
  assert.equal(art('2026-12-08T23:30:00Z'), 'zwischen');       /* in Berlin schon der 9. */
  assert.equal(art('2026-12-15T12:00:00Z'), 'zwischen');
  assert.equal(art('2026-12-16T12:00:00Z'), 'nach');
  assert.equal(art(null), 'ohne-zeit');
  assert.equal(R.einordnung({ status: 'arbeit' }, t).art, 'offen');
  assert.equal(R.einordnung({ status: 'geloest', l: '2026-12-20T10:00:00Z' }, R.terminDaten(kurs, 'V05')).art, 'ohne-datum');
  assert.equal(R.einordnungText(R.einordnung({ status: 'geloest', l: '2026-12-10T10:00:00Z' }, t)), 'zwischen den Terminen (10.12.)');
});

test('CSV: Formelzeichen mit Hochkomma, Trennzeichen und Anführungszeichen geschützt', () => {
  for (const a of ['=1+1', '+49', '-x', '@SUM', '\tx', '\rx']) assert.ok(R.csvZelle(a).replace(/^"/, '').startsWith("'"), JSON.stringify(a));
  assert.equal(R.csvZelle('a;b'), '"a;b"');
  assert.equal(R.csvZelle('a"b'), '"a""b"');
  assert.equal(R.csvZelle(0), '0');
  assert.equal(R.csvZelle(null), '');
  assert.equal(R.csv([['a', '=b'], [1, 2]]), "a;'=b\r\n1;2\r\n");
});

test('CSV-Zeilen: bearbeitete Aufgaben und das ganze Training, mit Einordnung', () => {
  const z = R.csvZeilen(daten, kurs);
  const kopf = z[0];
  const von = (name, kennung) => z.find((r) => r[1] === name && r[5] === kennung);
  assert.equal(von('bbbb', 't-1')[kopf.indexOf('Stand')], 'offen');
  assert.equal(von('bbbb', 't-1')[kopf.indexOf('Hausaufgabe')], 'offen');
  assert.equal(von('aaaa', 'a-eigene')[kopf.indexOf('Erstmals gelöst')], '2026-12-08 11:00');
  assert.ok(z.every((r) => r.length === kopf.length));
  assert.ok(R.csv(z).includes(";'=Summe;"));
});

test('Startcheck-Fragen: 1 bis 5, Text und Antwort nötig, Längen', () => {
  const f = { id: 'f1', text: 'Was?', code: '', antwort: '3' };
  assert.equal(R.pruefeFragen([f]), null);
  assert.ok(R.pruefeFragen([]));
  assert.ok(R.pruefeFragen(Array(6).fill(f)));
  assert.ok(R.pruefeFragen([{ ...f, text: ' ' }]));
  assert.ok(R.pruefeFragen([{ ...f, antwort: '' }]));
  assert.ok(R.pruefeFragen([{ ...f, antwort: 'x'.repeat(201) }]));
  assert.ok(R.pruefeFragen([{ ...f, code: 'x'.repeat(2001) }]));
});

test('Weitere Aufgaben: Lerneinheit zählt immer, Freiwilliges nur mit Akte, beides in „Jetzt“', () => {
  const lektion = { ...kurs.lektionen[0], weitere: [
    { id: 'tabelle', titel: 'Tabelle', teil: 'L' }, { id: 'kn-1', titel: 'Knobel', teil: 'K', anker: 'k-1' }, { id: 'kn-2', titel: 'Niemand', teil: 'K' }] };
  const d = { studierende: daten.studierende, geloest: {}, akten: { aaa: { V03: { 'kn-1': akte({ h: '2026-12-08T09:30:00Z' }) } } } };
  const alle = R.alleStationen(d, lektion);
  assert.deepEqual(alle.map((s) => s.id), ['tabelle', 'a-eigene', 't-1', 'kn-1']);
  const j = R.jetzt(d, 'V03', alle);
  assert.deepEqual(j.personen.map((p) => [p.station.titel, p.art]), [['Knobel', 'haengt']]);
});

test('Selbstcheck mit Fragetext, „Fehler finden“ ohne Titel durchnummeriert, weitere Hänger, Musterlösung', () => {
  const lektion = { ...kurs.lektionen[0], fragen: { 'quiz.q.b': 'Erste Frage', 'quiz.q.a': 'Zweite Frage' }, weitere: [] };
  const h = (zeit) => akte({ h: zeit, s: zeit });
  const d = { studierende: daten.studierende, geloest: {}, akten: { aaa: { V03: {
    'quiz.q.a': h('2026-12-08T09:40:00Z'), 'quiz.q.b': h('2026-12-08T09:30:00Z'), 'fehler.x1': h('2026-12-08T09:50:00Z') } } } };
  const alle = R.alleStationen(d, lektion);
  assert.deepEqual(alle.slice(-3).map((s) => s.titel), ['Fehler finden 1', 'Erste Frage', 'Zweite Frage']);
  const p = R.jetzt(d, 'V03', alle).personen[0];
  assert.equal(p.station.titel, 'Erste Frage');
  assert.deepEqual(p.weitere.map((s) => s.titel), ['Zweite Frage', 'Fehler finden 1']);
  const z = R.csvZeilen(d, { ...kurs, lektionen: [lektion] });
  const zeile = z.find((r) => r[5] === 'quiz.q.a');
  assert.equal(zeile[z[0].indexOf('Musterlösung')], '2026-12-08 10:40');
});

test('Startcheck: Zeilen des Codefelds und wann ein neuer Durchgang beginnt', () => {
  assert.deepEqual(['', 'a\nb', 'x\n'.repeat(6), 'x\n'.repeat(30)].map(R.codeZeilen), [4, 4, 7, 14]);
  const fragen = [{ id: 'f1', text: 'Was?', code: '', antwort: '1' }];
  const doc = { offen: true, termin: 'V03', fragen };
  assert.equal(R.neuerDurchgang(doc, true, 'V03', [{ ...fragen[0], antwort: '2' }]), false);
  assert.equal(R.neuerDurchgang(doc, true, 'V03', [{ ...fragen[0], text: 'Wie?' }]), true);
  assert.equal(R.neuerDurchgang({ ...doc, offen: false }, true, 'V03', fragen), true);
  assert.equal(R.neuerDurchgang(doc, false, 'V03', []), false);
});
