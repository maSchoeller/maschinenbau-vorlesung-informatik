/* Selbsttest Rechenlogik der Dozentenansicht (app/public/app/dozent-auswertung.js, docs/app/FORTSCHRITT.md):
   Stand je Aufgabe, Zusammenfassen für „Unterricht“ und „Kurs“, Median, CSV. */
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
  assert.equal(R.anzeigeName(p[1], false), 'Konto 02');
  assert.deepEqual(R.personen({ studierende: [{ id: 'x', nr: 12, name: '' }, { id: 'y', nr: 7, name: '' }] }).map((x) => R.anzeigeName(x, true)), ['Konto 07', 'Konto 12']);
  assert.equal(R.anzeigeName(p[1], true), 'Berta');
  assert.equal(R.anzeigeName(p[0], true), 'Anton (aaaa)');
});

test('Unterricht: Zahlen je Aufgabe am Tag; die Hilfeliste nennt alle, die hängen, neueste zuerst', () => {
  const z = R.standAmTag(daten, 'V03', stationen, '2026-12-08')[0];
  assert.deepEqual([z.geloest, z.arbeit, z.haengt, z.fehlerart], [1, 1, 1, 'Ergebnis']);
  const jetzt = Date.parse('2026-12-08T10:30:00Z');
  assert.deepEqual(R.haengt(daten, kurs, jetzt).map((x) => [x.person.id, x.f, x.e]), [['bbb', 5, 'Ergebnis']]);
  const viele = { studierende: [], akten: {}, geloest: {} };
  for (let i = 0; i < 8; i++) {
    viele.studierende.push({ id: 'p' + i, nr: i + 1, name: 'N' + i, kuerzel: 'p' + i });
    viele.akten['p' + i] = { V03: { 'w-eigene': akte({ h: '2026-12-08T09:0' + i + ':00Z' }) } };
  }
  /* niemand fällt hinten heraus, die frischeste Meldung steht oben */
  assert.deepEqual(R.haengt(viele, kurs, jetzt).map((x) => x.person.nr), [8, 7, 6, 5, 4, 3, 2, 1]);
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

test('Vorlesungstag und Folgetermin aus dem Plan', () => {
  assert.deepEqual(R.terminDaten(kurs, 'V03'), { vorlesung: '2026-12-08', folge: '2026-12-15' });
});

test('CSV: Formelzeichen mit Hochkomma, Trennzeichen und Anführungszeichen geschützt', () => {
  for (const a of ['=1+1', '+49', '-x', '@SUM', '\tx', '\rx']) assert.ok(R.csvZelle(a).replace(/^"/, '').startsWith("'"), JSON.stringify(a));
  assert.equal(R.csvZelle('a;b'), '"a;b"');
  assert.equal(R.csvZelle('a"b'), '"a""b"');
  assert.equal(R.csvZelle(0), '0');
  assert.equal(R.csvZelle(null), '');
  assert.equal(R.csv([['a', '=b'], [1, 2]]), "a;'=b\r\n1;2\r\n");
});

test('CSV-Zeilen: nur Aufgaben, an denen gearbeitet wurde', () => {
  const z = R.csvZeilen(daten, kurs);
  const kopf = z[0];
  const von = (name, kennung) => z.find((r) => r[kopf.indexOf('Kürzel')] === name && r[kopf.indexOf('Kennung')] === kennung);
  assert.equal(von('bbbb', 'a-eigene')[0], 'Konto 02');
  assert.equal(von('bbbb', 't-1'), undefined, 'offen: keine Zeile');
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

test('Weitere Aufgaben: Lerneinheit zählt immer, Freiwilliges nur mit Akte, beides in der Hilfeliste', () => {
  const lektion = { ...kurs.lektionen[0], weitere: [
    { id: 'tabelle', titel: 'Tabelle', teil: 'L' }, { id: 'kn-1', titel: 'Knobel', teil: 'K', anker: 'k-1' }, { id: 'kn-2', titel: 'Niemand', teil: 'K' }] };
  const d = { studierende: daten.studierende, geloest: {}, akten: { aaa: { V03: { 'kn-1': akte({ h: '2026-12-08T09:30:00Z' }) } } } };
  const alle = R.alleStationen(d, lektion);
  assert.deepEqual(alle.map((s) => s.id), ['tabelle', 'a-eigene', 't-1', 'kn-1']);
  assert.deepEqual(R.haengt(d, { lektionen: [lektion] }, Date.parse('2026-12-08T10:00:00Z')).map((x) => x.station.titel), ['Knobel']);
});

test('Selbstcheck mit Fragetext, „Fehler finden“ ohne Titel durchnummeriert, weitere Hänger, Musterlösung', () => {
  const lektion = { ...kurs.lektionen[0], fragen: { 'quiz.q.b': 'Erste Frage', 'quiz.q.a': 'Zweite Frage' }, weitere: [] };
  const h = (zeit) => akte({ h: zeit, s: zeit });
  const d = { studierende: daten.studierende, geloest: {}, akten: { aaa: { V03: {
    'quiz.q.a': h('2026-12-08T09:40:00Z'), 'quiz.q.b': h('2026-12-08T09:30:00Z'), 'fehler.x1': h('2026-12-08T09:50:00Z') } } } };
  const alle = R.alleStationen(d, lektion);
  assert.deepEqual(alle.slice(-3).map((s) => s.titel), ['Fehler finden 1', 'Erste Frage', 'Zweite Frage']);
  const liste = R.haengt(d, { lektionen: [lektion] }, Date.parse('2026-12-08T10:00:00Z'));
  assert.deepEqual(liste.map((x) => x.station.titel), ['Fehler finden 1', 'Zweite Frage', 'Erste Frage']);
  const z = R.csvZeilen(d, { ...kurs, lektionen: [lektion] });
  const zeile = z.find((r) => r[z[0].indexOf('Kennung')] === 'quiz.q.a');
  assert.equal(zeile[z[0].indexOf('Musterlösung geöffnet')], '2026-12-08 10:40');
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

/* ── Umbau auf 22 Termine: Konto × Termin, Kopfzahlen, wer hängt, Verschieben, Lösungsdaten ── */
const station = (id, teil, seite) => ({ id: 's-' + id, titel: id, teil, seite, pruefbar: [id] });
const gross = {
  termine: [
    { kennung: '04', lektion: 'V04', freigabe: '2026-12-15' },
    { kennung: '05', lektion: 'V05', freigabe: '2027-01-12' },
    { kennung: '06', lektion: 'V06', freigabe: '2027-01-19' },
    { kennung: '07', lektion: null, freigabe: '2027-01-26' },
    { kennung: '08', lektion: null, freigabe: null },
  ],
  lektionen: ['V04', 'V05', 'V06'].map((nr) => ({ nr, aufgaben: [station('u-1', 'A', 'theorie'), station('r-1', 'A', 'programmieren'), station('n-1', 'B'), station('x-1', 'K')] })),
};
const stand3 = {
  studierende: [{ id: 'a', nr: 1, name: 'Anton' }, { id: 'b', nr: 2, name: 'Berta' }, { id: 'c', nr: 3, name: 'Cora' }],
  akten: {
    a: {
      V05: {
        'u-1': akte({ n: 2, a: 60, l: '2027-01-12T09:00:00Z', z: '2027-01-12T09:00:00Z' }),
        'r-1': akte({ n: 1, a: 30, l: '2027-01-12T10:00:00Z', z: '2027-01-12T10:00:00Z' }),
        'n-1': akte({ n: 1, l: '2027-01-15T10:00:00Z', z: '2027-01-15T10:00:00Z' }),
      },
      V06: { 'r-1': akte({ n: 4, f: 4, a: 500, t: 2, z: '2027-01-19T09:00:00Z', h: '2027-01-19T09:00:00Z', s: '2027-01-19T08:00:00Z', e: 'NameError' }) },
    },
    b: {
      V04: { 'r-1': akte({ n: 1, l: '2026-12-15T09:00:00Z', z: '2026-12-15T09:00:00Z' }) },
      V06: { 'u-1': akte({ n: 1, z: '2027-01-19T09:30:00Z', h: '2027-01-19T09:30:00Z' }) },
    },
  },
  geloest: { c: { V05: ['u-1'] } },
};
const HEUTE = '2027-01-19';

test('Programmieraufgaben und Übungen der Theorie getrennt, ohne Extra; die eine Liste (P) zählt mit', () => {
  assert.deepEqual(R.programmierenVon(gross.lektionen[0]).map((s) => s.ids[0]), ['r-1', 'n-1']);
  assert.deepEqual(R.theorieVon(gross.lektionen[0]).map((s) => s.ids[0]), ['u-1']);
  const p = station('p-1', 'P', 'programmieren');
  assert.deepEqual(R.programmierenVon({ aufgaben: [p] }).map((s) => s.ids[0]), ['p-1']);
  assert.deepEqual([R.teilName(p), R.teilName({ teil: 'A', seite: 'theorie' }), R.teilName({ teil: 'K' })], ['Programmieren', 'Theorie', 'Extra']);
});

test('Konto × Termin: gelöste Aufgaben, letzte Aktivität, Zeit, Prüfläufe; wem am meisten fehlt, zuerst', () => {
  const t = R.kontoTabelle(stand3, gross, HEUTE);
  assert.deepEqual(t.spalten, ['V04', 'V05', 'V06']);
  assert.deepEqual(t.zeilen.map((z) => [z.person.nr, z.fehlt, z.still, z.x, z.y, z.tx, z.ty]),
    [[3, 6, false, 0, 6, 1, 3], [2, 5, true, 1, 6, 0, 3], [1, 4, false, 2, 6, 1, 3]]);
  const a = t.zeilen[2].termine;
  assert.deepEqual(a.V05, { x: 2, y: 2, tx: 1, ty: 1, ziel: 2, zuletzt: '2027-01-15T10:00:00Z', aktiv: 90, laeufe: 4 });
  assert.deepEqual([a.V06.x, a.V06.aktiv, a.V06.laeufe], [0, 500, 4]);
  assert.equal(t.zeilen[2].zuletzt, '2027-01-19T09:00:00Z');
});

test('Rückstand: höchstens bis sechs je Termin; mehr in einem Termin gleicht einen anderen nicht aus', () => {
  const ids = Array.from({ length: 10 }, (_, i) => 'p-' + i);
  const plan = { termine: gross.termine, lektionen: ['V05', 'V06'].map((nr) => ({ nr, aufgaben: ids.map((id) => station(id, 'P', 'programmieren')) })) };
  const d = { studierende: [{ id: 'a', nr: 1 }, { id: 'b', nr: 2 }], akten: {}, geloest: { a: { V05: ids, V06: ids.slice(0, 2) }, b: { V05: ids.slice(0, 6), V06: ids.slice(0, 5) } } };
  assert.deepEqual(R.kontoTabelle(d, plan, HEUTE).zeilen.map((z) => [z.person.nr, z.fehlt, z.x]), [[1, 4, 12], [2, 1, 11]]);
  assert.equal(R.kopfzahlen(d, plan, HEUTE, 25).geschafft, 2, 'geschafft ab sechs, nicht erst bei zehn');
});

test('Konto aufgeklappt: je Aufgabe, Musterlösung neutral benannt', () => {
  const z = R.kontoAufgaben(stand3, gross.lektionen[2], 'a').find((x) => x.station.ids[0] === 'r-1');
  assert.deepEqual([z.status, z.laeufe, z.aktiv, z.tipps, z.fehlerart], ['haengt', 4, 500, 2, 'NameError']);
  assert.equal(R.loesungText('2027-01-19T09:00:00Z'), 'Musterlösung geöffnet am 19.01.');
  assert.equal(R.loesungText(null), '');
});

test('Wer hängt: über alle Termine, neueste zuerst, mit Wartezeit', () => {
  const l = R.haengt(stand3, gross, Date.parse('2027-01-19T09:40:00Z'));
  assert.deepEqual(l.map((x) => [x.person.nr, x.nr, x.aufgaben, x.seit, x.wartet]),
    [[2, 'V06', ['u-1'], '2027-01-19T09:30:00Z', 600], [1, 'V06', ['r-1'], '2027-01-19T09:00:00Z', 2400]]);
});

test('Aufgaben-Kennzahlen, schwierigste und Stand des Tages', () => {
  const s = R.stationenVon(gross.lektionen[2]);
  const z = R.aufgaben(stand3, 'V06', s).find((x) => x.station.ids[0] === 'r-1');
  assert.deepEqual([z.begonnen, z.geloest, z.quote, z.medianZeit, z.medianVersuche, z.mitTipp, z.fehlerart], [1, 0, 0, 500, 4, 1, 'NameError']);
  assert.deepEqual(R.schwierigste(stand3, 'V06', s, 3).map((x) => x.station.ids[0]), ['r-1', 'u-1']);
  assert.deepEqual(R.standAmTag(stand3, 'V05', R.stationenVon(gross.lektionen[1]), '2027-01-15').map((x) => x.geloest), [0, 0, 1]);
});

test('Kopfzahlen: aktiv seit dem letzten Termin, geschafft, still, noch nicht dabei', () => {
  assert.deepEqual(R.kopfzahlen(stand3, gross, HEUTE, 25), { aktiv: 2, kursgroesse: 25, geschafft: 1, geschafftTermin: 'V05', still: 1, nichtDabei: 22 });
  assert.deepEqual(R.kopfzahlen(stand3, gross, '2026-12-01', null), { aktiv: 0, kursgroesse: null, geschafft: null, geschafftTermin: null, still: 0, nichtDabei: null });
});

test('Verschieben: allein oder mit allen folgenden, die ein Datum haben', () => {
  assert.deepEqual(R.verschieben(gross, gross, {}, 'V05', '2027-01-19', false), { V05: { ab: '2027-01-19' } });
  assert.deepEqual(R.verschieben(gross, gross, { V06: { loesungenAb: '2027-01-22' } }, 'V05', '2027-01-19', true),
    { V05: { ab: '2027-01-19' }, V06: { ab: '2027-01-26', loesungenAb: '2027-01-29' }, V07: { ab: '2027-02-02' } });
  /* zurück auf den Plan: die Einträge verschwinden */
  const woche = (d) => new Date(Date.parse(d) + 7 * 86400000).toISOString().slice(0, 10);
  const verschoben = { ...gross, termine: gross.termine.map((t) => ({ ...t, freigabe: t.freigabe && t.kennung > '04' ? woche(t.freigabe) : t.freigabe })) };
  assert.deepEqual(R.verschieben(verschoben, gross, {}, 'V05', '2027-01-12', true), { V05: null, V06: null, V07: null });
  assert.deepEqual(R.verschieben(gross, gross, {}, 'V08', '2027-02-02', true), { V08: { ab: '2027-02-02' } }, 'ohne altes Datum zieht nichts mit');
  assert.deepEqual(R.verschieben(gross, gross, {}, 'V05', '', true), { V05: null });
});

test('Lösungsdatum: nächster Termin, spätestens nach einer Woche, nie vor dem Folgetag; 01 bis 04 ab dem Folgetag', () => {
  const plan = (eigen, folge) => ({ termine: [{ lektion: 'V11', freigabe: eigen }, { lektion: 'V12', freigabe: folge }], lektionen: [] });
  assert.equal(R.loesungsDatum(gross, {}, 'V04'), '2026-12-16');
  assert.equal(R.loesungsDatum(gross, {}, 'V05'), '2027-01-19');
  assert.equal(R.loesungsDatum(gross, { V05: { loesungenAb: '2027-01-14' } }, 'V05'), '2027-01-14');
  assert.equal(R.loesungsDatum(plan('2027-03-02', null), {}, 'V11'), '2027-03-09', 'ohne Folgetermin');
  assert.equal(R.loesungsDatum(plan('2027-03-02', '2027-05-04'), {}, 'V11'), '2027-03-09', 'nach der Praxisphase');
  assert.equal(R.loesungsDatum(plan('2027-03-02', '2027-03-02'), {}, 'V11'), '2027-03-03', 'zwei Termine am selben Tag');
  assert.equal(R.loesungsDatum(plan(null, null), {}, 'V11'), null);
});
