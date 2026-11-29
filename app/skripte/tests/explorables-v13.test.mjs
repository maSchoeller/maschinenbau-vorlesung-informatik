/* Selbsttest Termin 13: Rechenkern der Bausteine daten, zaehlliste und listefunktion (site/assets/js/explorables-v13.js).
   Die Erwartungswerte sind mit Python 3.13 erzeugt: nächster Nachbar mit math.hypot für drei Datensätze und acht Testlieder (Treffer 8, 5, 7),
   Zählliste mit haeufigkeit[w - 1] und die Funktionen verdopple und erhoehe. Das Verhalten im Browser (Ausgangszustand ohne Lösung, Tastatur,
   Ansagen) prüft pruefe-v13.mjs an der gebauten Seite. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { SITE } from '../../src/lib/pfade.mjs';

const lade = createRequire(path.join(SITE, 'assets', 'js', 'x.js'));
const V = lade('./explorables-v13.js');
const keinStrich = (s) => assert.ok(!/[–—]/.test(s), 'kein Gedankenstrich: ' + s);

const D = Object.fromEntries(V.DATENSAETZE.map((d) => [d.id, d.beispiele]));
const klassen = (liste) => liste.map((z) => z.vorschlag[0]).join('');

test('daten: Beschriftungen und Größen der drei Datensätze', () => {
  assert.deepEqual(V.DATENSAETZE.map((d) => d.name), ['Datensatz 1: 10 Lieder', 'Datensatz 2: 18 Lieder', 'Datensatz 3: 10 Lieder']);
  assert.deepEqual(V.DATENSAETZE.map((d) => d.beispiele.length), [10, 18, 10]);
  const zaehl = (id, k) => D[id].filter((b) => b.klasse === k).length;
  assert.deepEqual([zaehl('d1', 'Lernen'), zaehl('d1', 'Sport')], [6, 4]);
  assert.deepEqual([zaehl('d2', 'Lernen'), zaehl('d2', 'Sport')], [16, 2]);
  assert.deepEqual([zaehl('d3', 'Lernen'), zaehl('d3', 'Sport')], [5, 5]);
  for (const d of V.DATENSAETZE) for (const b of d.beispiele) assert.ok(b.tempo >= 0 && b.tempo <= 10 && b.laut >= 0 && b.laut <= 10);
});

test('daten: Datensatz 1 und 3 unterscheiden sich nur in Nr 10, die Testlieder kommen in keinem Datensatz vor', () => {
  assert.deepEqual(D.d1.slice(0, 9), D.d3.slice(0, 9));
  assert.deepEqual([D.d1[9].tempo, D.d1[9].laut, D.d1[9].klasse], [2.6, 5.9, 'Lernen']);
  assert.deepEqual([D.d3[9].tempo, D.d3[9].laut, D.d3[9].klasse], [2.6, 5.9, 'Sport']);
  for (const d of V.DATENSAETZE) for (const t of V.TESTLIEDER) {
    assert.ok(!d.beispiele.some((b) => b.tempo === t.tempo && b.laut === t.laut), 'Testlied ' + t.name + ' ist kein Beispiel in ' + d.name);
  }
});

test('daten: die acht Testlieder und ihre richtige Klasse folgen der verborgenen Regel (Tempo plus Lautstärke mindestens 11)', () => {
  assert.deepEqual(V.TESTLIEDER.map((t) => t.name).join(''), 'abcdefgh');
  assert.deepEqual(V.TESTLIEDER.map((t) => t.richtig[0]).join(''), 'SLLSSSLL');
  for (const t of V.TESTLIEDER) assert.equal(t.richtig, t.tempo + t.laut >= 11 - 1e-9 ? 'Sport' : 'Lernen', t.name);
  assert.equal(V.komma(3.2), '3,2');
});

test('daten: Treffer 8, 5 und 7 von 8 und die Vorschläge je Testlied (Python)', () => {
  const e1 = V.treffer(D.d1, V.TESTLIEDER), e2 = V.treffer(D.d2, V.TESTLIEDER), e3 = V.treffer(D.d3, V.TESTLIEDER);
  assert.deepEqual([e1.n, e2.n, e3.n], [8, 5, 7]);
  assert.equal(e1.gesamt, 8);
  assert.equal(klassen(e1.zeilen), 'SLLSSSLL');
  assert.equal(klassen(e2.zeilen), 'LLLSLLLL');
  assert.equal(klassen(e3.zeilen), 'SLLSSSLS');
  /* die Fehler: Datensatz 2 ordnet drei Sport-Lieder (a, e, f) als Lernen ein, Datensatz 3 das Lernen-Lied h als Sport */
  assert.deepEqual(e2.zeilen.filter((z) => !z.ok).map((z) => z.name + z.vorschlag[0]), ['aL', 'eL', 'fL']);
  assert.deepEqual(e3.zeilen.filter((z) => !z.ok).map((z) => z.name + z.vorschlag[0]), ['hS']);
  assert.ok(e1.zeilen.every((z) => z.ok));
});

test('daten: kein Gleichstand an der zählenden Stelle (kleinster Unterschied größer als 0,05)', () => {
  for (const d of V.DATENSAETZE) for (const t of V.TESTLIEDER) {
    const ab = d.beispiele.map((b) => Math.hypot(b.tempo - t.tempo, b.laut - t.laut)).sort((a, b) => a - b);
    assert.ok(ab[1] - ab[0] > 0.05, d.name + ' Testlied ' + t.name + ': ' + (ab[1] - ab[0]));
  }
});

test('daten: das Verfahren antwortet auch weit weg von jedem Beispiel (Tempo 10, Lautstärke 0)', () => {
  const ecke = { tempo: 10, laut: 0 };
  const n1 = V.naechster(D.d1, ecke), n2 = V.naechster(D.d2, ecke);
  assert.equal(n1.klasse, 'Lernen'); assert.equal(n2.klasse, 'Lernen');
  assert.ok(Math.abs(n1.abstand - 5.63) < 0.005, 'Datensatz 1: ' + n1.abstand);
  assert.ok(Math.abs(n2.abstand - 5.69) < 0.005, 'Datensatz 2: ' + n2.abstand);
  const weitestes = (d) => Math.max(...V.TESTLIEDER.map((t) => V.naechster(d, t).abstand));
  assert.ok(Math.abs(weitestes(D.d1) - 3.42) < 0.005 && Math.abs(weitestes(D.d2) - 3.58) < 0.005);
  assert.ok(n1.abstand > weitestes(D.d1) && n2.abstand > weitestes(D.d2), 'die Ecke liegt weiter weg als jedes Testlied');
});

test('daten: Sätze ohne Gedankenstrich, der Ausgangssatz verrät keine Zahl', () => {
  const e2 = V.treffer(D.d2, V.TESTLIEDER);
  assert.equal(V.satzTreffer(5, 8), 'Treffer: 5 von 8');
  assert.equal(V.satzDaten(V.DATENSAETZE[1], e2), 'Datensatz 2: 18 Lieder. Treffer: 5 von 8. Falsch eingeordnet: a, e, f.');
  assert.equal(V.satzDaten(V.DATENSAETZE[0], V.treffer(D.d1, V.TESTLIEDER)), 'Datensatz 1: 10 Lieder. Treffer: 8 von 8. Alle richtig.');
  assert.ok(!/\d/.test(V.DATEN_START.replace('acht', '')), 'keine Ziffer im Ausgangssatz');
  assert.ok(!/Treffer/.test(V.DATEN_START));
  assert.ok(!/Treffer/.test(V.satzGewaehlt(V.DATENSAETZE[1])));
  for (const s of [V.DATEN_START, V.MELDUNG_DATENSATZ, V.satzGewaehlt(V.DATENSAETZE[2]), V.satzDaten(V.DATENSAETZE[1], e2)]) keinStrich(s);
});

test('zaehlliste: Ausgangszustand sind sechs Nullen, Wurf w erhöht Platz w - 1 (Python: [1, 0, 0, 2, 0, 0])', () => {
  let z = V.neueZaehlliste();
  assert.deepEqual(z.liste, [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(z.wuerfe, []); assert.equal(z.letzter, null);
  for (const w of [4, 4, 1]) z = V.wirf(z, w).zustand;
  assert.deepEqual(z.liste, [1, 0, 0, 2, 0, 0]);
  assert.deepEqual(z.wuerfe, [4, 4, 1]);
  assert.deepEqual(z.letzter, { w: 1, platz: 0, vorher: 0, nachher: 1 });
  assert.equal(z.liste[3], 2, 'Platz 3 nach 4, 4, 1');
  assert.equal(V.listeText(z.liste), '[1, 0, 0, 2, 0, 0]');
});

test('zaehlliste: die Würfe 3, 6, 3, 1, 3, 6 ergeben [1, 0, 3, 0, 0, 2] wie im Programm der Lerneinheit', () => {
  let z = V.neueZaehlliste();
  for (const w of [3, 6, 3, 1, 3, 6]) z = V.wirf(z, w).zustand;
  assert.deepEqual(z.liste, [1, 0, 3, 0, 0, 2]);
  assert.equal(z.wuerfe.length, 6);
});

test('zaehlliste: ungültige Würfe ändern nichts, nach 12 Würfen ist Schluss, der alte Zustand bleibt unverändert', () => {
  const z0 = V.neueZaehlliste();
  for (const w of [0, 7, -1, 2.5, NaN, undefined]) {
    const r = V.wirf(z0, w);
    assert.equal(r.geaendert, false, String(w)); assert.equal(r.zustand, z0);
  }
  const z1 = V.wirf(z0, 5).zustand;
  assert.deepEqual(z0.liste, [0, 0, 0, 0, 0, 0], 'wirf verändert den alten Zustand nicht');
  assert.deepEqual(z1.liste, [0, 0, 0, 0, 1, 0]);
  let z = z0;
  for (let i = 0; i < V.MAX_WUERFE; i++) z = V.wirf(z, (i % 6) + 1).zustand;
  assert.equal(z.wuerfe.length, 12);
  assert.deepEqual(z.liste, [2, 2, 2, 2, 2, 2]);
  const r = V.wirf(z, 3);
  assert.equal(r.geaendert, false); assert.equal(r.zustand, z);
  assert.equal(z.liste.reduce((a, b) => a + b, 0), z.wuerfe.length, 'die Summe der Zähler ist die Zahl der Würfe');
});

test('zaehlliste: die drei Zeilen und die Sätze', () => {
  assert.equal(V.ZEILE_ALLGEMEIN, 'haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1');
  let z = V.neueZaehlliste();
  z = V.wirf(z, 4).zustand; z = V.wirf(z, 4).zustand;
  assert.equal(V.zeileEingesetzt(z.letzter), 'haeufigkeit[4 - 1] = haeufigkeit[4 - 1] + 1');
  assert.equal(V.zeileGerechnet(z.letzter), 'haeufigkeit[3] = 1 + 1');
  assert.equal(V.satzZaehl(z), 'Wurf 4: Platz 3 wird von 1 auf 2 erhöht. Die Liste ist [0, 0, 0, 2, 0, 0].');
  assert.equal(V.satzZaehl(V.neueZaehlliste()), V.ZAEHL_START);
  assert.ok(!/w - 1|Platz 3|Platz 0/.test(V.ZAEHL_START), 'der Ausgangssatz verrät nichts über w - 1');
  for (const s of [V.ZAEHL_START, V.MELDUNG_VOLL, V.satzZaehl(z)]) keinStrich(s);
});

test('listefunktion: Zahl bleibt draußen 5, Liste wird [10, 2, 8] (Python)', () => {
  assert.equal(V.ergebnisLauf('zahl'), '5');
  assert.equal(V.ergebnisLauf('liste'), '[10, 2, 8]');
  const fz = V.lauf('zahl');
  assert.ok(fz.every((f) => f.draussen === '5'), 'draußen ist die Zahl immer 5');
  assert.deepEqual(fz.map((f) => f.drinnen), [null, '5', '6', null]);
  const fl = V.lauf('liste');
  assert.deepEqual(fl.map((f) => f.draussen), ['[5, 1, 4]', '[5, 1, 4]', '[5, 1, 4]', '[10, 1, 4]', '[10, 1, 4]', '[10, 2, 4]', '[10, 2, 4]', '[10, 2, 8]', '[10, 2, 8]']);
  assert.deepEqual(fl.slice(1, -1).map((f) => f.drinnen), fl.slice(1, -1).map((f) => f.draussen), 'drinnen und draußen sind dieselbe Liste');
  assert.equal(fl[fl.length - 1].ausgabe, '[10, 2, 8]');
  assert.ok(fl.slice(0, -1).every((f) => f.ausgabe === null) && fz.slice(0, -1).every((f) => f.ausgabe === null), 'die Ausgabe steht erst im letzten Schritt');
});

test('listefunktion: Zeilen der Frames liegen im Programm, Namen und Programme stimmen', () => {
  assert.deepEqual(V.VARIANTEN.map((v) => v.id), ['zahl', 'liste']);
  assert.deepEqual(V.VARIANTEN.map((v) => v.name), ['Funktion mit einer Zahl', 'Funktion mit einer Liste']);
  assert.deepEqual(V.variante('zahl').haupt, ['zahl = 5', 'erhoehe(zahl)', 'print(zahl)']);
  assert.deepEqual(V.variante('zahl').funktion, ['def erhoehe(x):', '    x = x + 1']);
  assert.deepEqual(V.variante('liste').haupt, ['punkte = [5, 1, 4]', 'verdopple(punkte)', 'print(punkte)']);
  assert.deepEqual(V.variante('liste').funktion, ['def verdopple(werte):', '    for i in range(len(werte)):', '        werte[i] = werte[i] * 2']);
  for (const v of V.VARIANTEN) for (const f of V.lauf(v.id)) {
    const zeilen = f.ort === 'haupt' ? v.haupt : v.funktion;
    assert.ok(f.zeile >= 0 && f.zeile < zeilen.length, v.id + ' Zeile ' + f.zeile);
    keinStrich(f.satz);
  }
});

test('listefunktion: Sätze ohne Gedankenstrich, der Ausgangssatz verrät kein Ergebnis', () => {
  assert.ok(!/\d|\[/.test(V.LAUF_START));
  assert.equal(V.satzEnde('liste'), 'print zeigt [10, 2, 8]. Die Funktion hat dieselbe Liste geändert, keine Kopie.');
  assert.equal(V.satzEnde('zahl'), 'print zeigt 5. Die Zahl draußen ist gleich geblieben: x war nur ein Wert für die Funktion.');
  keinStrich(V.LAUF_START); keinStrich(V.satzEnde('zahl')); keinStrich(V.satzEnde('liste'));
});
