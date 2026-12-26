/* Selbsttest Termin 08: Rechenkern der Bausteine umwandler und raeume (site/assets/js/explorables-v08.js).
   Die Erwartungswerte sind mit Python 3.13 erzeugt, nicht im Kopf: print(f(w)), type(f(w)).__name__ und repr(f(w)) für die neun Umwandlungen,
   die vier Summen mit ihren Meldungen, die Zeilenfolgen der Programme mit sys.settrace (nur die Zeilen des Programms, ohne die wiederholte Rückkehrzeile),
   die Ausgaben der Programme. Das Verhalten im Browser (Tastatur, Ansagen, keine Lösung im Ausgangszustand) prüft pruefe-v08.mjs an der gebauten Seite. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { SITE } from '../../src/lib/pfade.mjs';

const lade = createRequire(path.join(SITE, 'assets', 'js', 'x.js'));
const V8 = lade('./explorables-v08.js');
const keinStrich = (s) => assert.ok(!/[–—]/.test(s), 'kein Gedankenstrich: ' + s);
const keineEmojis = (s) => assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s), 'kein Emoji: ' + s);

/* Python 3.13: [wert, funktion, str(f(wert)), Typname, repr(f(wert))] */
const PYTHON_UMW = [
  ['5', 'int', '5', 'int', '5'], ['5', 'float', '5.0', 'float', '5.0'], ['5', 'str', '5', 'str', "'5'"],
  ['"5"', 'int', '5', 'int', '5'], ['"5"', 'float', '5.0', 'float', '5.0'], ['"5"', 'str', '5', 'str', "'5'"],
  ['3.7', 'int', '3', 'int', '3'], ['3.7', 'float', '3.7', 'float', '3.7'], ['3.7', 'str', '3.7', 'str', "'3.7'"]
];
/* Python 3.13: [a, b, Ausgabe oder '', Meldung oder ''] für print(a + b) */
const PYTHON_SUMMEN = [
  ['5', '3', '8', ''],
  ['"5"', '"3"', '53', ''],
  ['5', '"3"', '', "TypeError: unsupported operand type(s) for +: 'int' and 'str'"],
  ['"5"', '3', '', 'TypeError: can only concatenate str (not "int") to str']
];
/* Python 3.13, sys.settrace: Zeilen des Programms, in der Reihenfolge der Zeilenereignisse; Ausgabe (stdout, ohne die Fehlermeldung) */
const PYTHON_LAUF = {
  A: { zeilen: [1, 5, 2, 3, 6, 7], ausgabe: ['16'], meldung: "NameError: name 'ergebnis' is not defined" },
  B: { zeilen: [1, 5, 6, 2, 3, 7, 8], ausgabe: ['5', '10'], meldung: '' }
};
/* Die Zeile des Aufrufs (5 bei A, 6 bei B) kommt nach der Rückkehr der Funktion noch einmal vor; alle anderen Zeilen nicht doppelt hintereinander */
const ohneRueckkehr = (zeilen) => zeilen.filter((z, i) => !(i > 0 && z === zeilen[i - 1]));

/* ── umwandler ────────────────────────────────────────────── */
test('umwandler: alle neun Umwandlungen stimmen mit Python überein, mit Typ und Schreibweise', () => {
  assert.equal(PYTHON_UMW.length, 9);
  assert.equal(Object.keys(V8.UMW).length, 9);
  for (const [w, f, aus, typ, wert] of PYTHON_UMW) {
    const r = V8.umwandle(w, f);
    assert.equal(r.zeile, `print(${f}(${w}))`);
    assert.equal(r.ausgabe, aus, `${f}(${w}) Ausgabe`);
    assert.equal(r.typ, typ, `${f}(${w}) Typ`);
    assert.equal(r.wert, wert, `${f}(${w}) Wert`);
    keinStrich(V8.satzUmwandle(r));
  }
  assert.equal(V8.umwandle('3.7', 'int').ausgabe, '3', 'int schneidet ab, es rundet nicht');
  assert.equal(V8.umwandle('5', 'float').ausgabe, '5.0', 'JavaScript würde 5 schreiben, Python schreibt 5.0');
  assert.equal(V8.umwandle('5', 'str').wert, "'5'", 'der Text steht mit Anführungszeichen daneben');
  assert.equal(V8.umwandle('7', 'int'), null);
  assert.deepEqual(V8.UMW_WERTE, ['5', '"5"', '3.7']);
  assert.deepEqual(V8.UMW_FUNKTIONEN, ['int', 'float', 'str']);
  /* jede Auswahl hat ein Ergebnis */
  for (const w of V8.UMW_WERTE) for (const f of V8.UMW_FUNKTIONEN) assert.ok(V8.umwandle(w, f), `${f}(${w})`);
});

test('umwandler: die vier Summen, bei Text plus Zahl steht die Meldung von Python wörtlich', () => {
  assert.equal(PYTHON_SUMMEN.length, 4);
  for (const [a, b, aus, fehler] of PYTHON_SUMMEN) {
    const r = V8.summe(a, b);
    assert.equal(r.zeile, `print(${a} + ${b})`);
    assert.equal(r.ausgabe, aus, `${a} + ${b} Ausgabe`);
    assert.equal(r.fehler, fehler, `${a} + ${b} Meldung`);
    assert.equal(r.abbruch, fehler ? 'Das Programm bricht in dieser Zeile ab.' : '');
    keinStrich(V8.satzSumme(r));
    keineEmojis(V8.satzSumme(r));
  }
  assert.equal(V8.summe('"5"', '"3"').ausgabe, '53', 'Text plus Text hängt aneinander');
  assert.equal(V8.summe('5', '3').ausgabe, '8');
  assert.equal(V8.summe('5', '7'), null);
  assert.deepEqual(V8.SUM_ERSTE, ['5', '"5"']);
  assert.deepEqual(V8.SUM_ZWEITE, ['3', '"3"']);
  assert.equal(Object.keys(V8.UMW).length + Object.keys(V8.SUM).length, 13, 'zusammen 13 Ergebnisse');
  assert.equal(V8.satzSumme(V8.summe('"5"', '3')), 'print("5" + 3) meldet TypeError: can only concatenate str (not "int") to str. Das Programm bricht in dieser Zeile ab.');
});

test('umwandler: der Ausgangszustand nennt nur den Satz, keine Lösung', () => {
  assert.equal(V8.NICHTS, 'Noch nichts ausgeführt. Vermute, wähle und drück auf Ausführen.');
  keinStrich(V8.NICHTS);
});

/* ── raeume ───────────────────────────────────────────────── */
test('raeume: Programm A, sieben Schritte, Zeilenfolge wie in Python, Meldung erst im letzten Schritt', () => {
  const s = V8.raeumeSchritte('A');
  assert.equal(s.length, 7);
  assert.deepEqual(PYTHON_LAUF.A.zeilen, [1, 5, 2, 3, 6, 7], 'Python meldet die Zeile 5 nach der Rückkehr nicht noch einmal, die Schrittliste zeigt sie');
  assert.deepEqual(s.map((x) => x.zeile), [1, 5, 2, 3, 5, 6, 7]);
  assert.deepEqual(V8.raeumeProgramm('A').map((z) => z.text), ['def quadrat(x):', 'ergebnis = x * x', 'return ergebnis', '', 'zahl = quadrat(4)', 'print(zahl)', 'print(ergebnis)']);
  assert.deepEqual(V8.raeumeProgramm('A').map((z) => z.ein), [0, 1, 1, 0, 0, 0, 0]);
  /* Ausgangszustand: nichts, keine Kästen, keine Ausgabe, keine Meldung */
  const a0 = V8.raeumeStand('A', 0);
  assert.deepEqual(a0.stapel, []);
  assert.deepEqual(a0.ausgabe, []);
  assert.equal(a0.meldung, '');
  assert.equal(a0.aktiv, 0);
  assert.equal(a0.pfeil, null);
  assert.equal(a0.fertig, false);
  /* Kästen */
  assert.deepEqual(V8.raeumeStand('A', 2).stapel.map((k) => k.titel), ['Hauptprogramm', 'quadrat']);
  assert.deepEqual(V8.raeumeStand('A', 2).stapel[1].vars, [['x', '4']]);
  assert.deepEqual(V8.raeumeStand('A', 3).stapel[1].vars, [['x', '4'], ['ergebnis', '16']]);
  const a4 = V8.raeumeStand('A', 4);
  assert.deepEqual(a4.stapel.map((k) => k.titel), ['Hauptprogramm'], 'nach return ist der Kasten der Funktion weg');
  assert.equal(a4.pfeil, '16');
  assert.deepEqual(a4.stapel[0].vars, [], 'noch ist nichts gespeichert');
  assert.deepEqual(V8.raeumeStand('A', 5).stapel[0].vars, [['zahl', '16']]);
  assert.equal(V8.raeumeStand('A', 5).pfeil, null);
  /* Meldung nur im letzten Schritt, Ausgabe nur 16 */
  for (let p = 0; p < 7; p++) assert.equal(V8.raeumeStand('A', p).meldung, '', `Schritt ${p} ohne Meldung`);
  const a7 = V8.raeumeStand('A', 7);
  assert.equal(a7.meldung, PYTHON_LAUF.A.meldung);
  assert.equal(a7.meldung, V8.MELDUNG_NAMEERROR);
  assert.deepEqual(a7.ausgabe, PYTHON_LAUF.A.ausgabe);
  assert.equal(a7.fertig, true);
  assert.ok(!a7.stapel.some((k) => k.vars.some((v) => v[0] === 'ergebnis')), 'draußen steht kein ergebnis');
  /* Die Wörter NameError und „Fehler“ stehen vor dem letzten Schritt nirgends */
  for (let i = 0; i < 6; i++) assert.ok(!/NameError|Fehler|bricht/.test(s[i].satz), `Satz ${i + 1}`);
  /* der Satz zu x: die Funktion hat ihr eigenes x, das Hauptprogramm bekommt keins */
  assert.ok(!V8.raeumeStand('A', 7).stapel.some((k) => k.vars.some((v) => v[0] === 'x')));
});

test('raeume: Programm B, acht Schritte, x an zwei Plätzen, draußen bleibt 5', () => {
  const s = V8.raeumeSchritte('B');
  assert.equal(s.length, 8);
  assert.deepEqual(s.map((x) => x.zeile), [1, 5, 6, 2, 3, 6, 7, 8]);
  assert.deepEqual(ohneRueckkehr(s.map((x) => x.zeile)), [1, 5, 6, 2, 3, 6, 7, 8]);
  assert.deepEqual(PYTHON_LAUF.B.zeilen, [1, 5, 6, 2, 3, 7, 8], 'Python meldet die Zeile 6 nach der Rückkehr nicht noch einmal, die Schrittliste zeigt sie');
  assert.deepEqual(V8.raeumeProgramm('B').map((z) => z.text), ['def verdoppeln(x):', 'x = x * 2', 'return x', '', 'x = 5', 'y = verdoppeln(x)', 'print(x)', 'print(y)']);
  const b0 = V8.raeumeStand('B', 0);
  assert.deepEqual(b0.stapel, []);
  assert.deepEqual(b0.ausgabe, []);
  assert.equal(b0.meldung, '');
  const b3 = V8.raeumeStand('B', 3);
  assert.deepEqual(b3.stapel.map((k) => k.titel + ':' + k.vars.map((v) => v.join('=')).join(',')), ['Hauptprogramm:x=5', 'verdoppeln:x=5']);
  const b4 = V8.raeumeStand('B', 4);
  assert.deepEqual(b4.stapel.map((k) => k.titel + ':' + k.vars.map((v) => v.join('=')).join(',')), ['Hauptprogramm:x=5', 'verdoppeln:x=10'], 'zwei Plätze, zwei Werte');
  const b5 = V8.raeumeStand('B', 5);
  assert.deepEqual(b5.stapel.map((k) => k.titel), ['Hauptprogramm']);
  assert.equal(b5.pfeil, '10');
  assert.deepEqual(V8.raeumeStand('B', 6).stapel[0].vars, [['x', '5'], ['y', '10']]);
  assert.deepEqual(V8.raeumeStand('B', 6).ausgabe, [], 'bis print kommt nichts in die Ausgabe');
  assert.deepEqual(V8.raeumeStand('B', 7).ausgabe, ['5']);
  const b8 = V8.raeumeStand('B', 8);
  assert.deepEqual(b8.ausgabe, PYTHON_LAUF.B.ausgabe);
  assert.equal(b8.meldung, '');
  assert.equal(b8.fertig, true);
  /* Die Antwort der Vermutung (5) steht in keinem Satz vor Zeile 7 außer als Wert, den man schon sieht: kein Satz sagt „zeigt 5“ vor dem Schritt */
  for (let i = 0; i < 6; i++) assert.ok(!/zeigt/.test(s[i].satz), `Satz ${i + 1} sagt noch nicht, was print zeigt`);
});

test('raeume: alle Sätze ohne Gedankenstrich und Emoji, jede Zeilennummer gibt es im Programm', () => {
  for (const id of V8.RAEUME_NAMEN) {
    const prog = V8.raeumeProgramm(id);
    for (const st of V8.raeumeSchritte(id)) {
      keinStrich(st.satz); keineEmojis(st.satz); keinStrich(st.meldung);
      assert.ok(st.zeile >= 1 && st.zeile <= prog.length, 'Zeile liegt im Programm');
      assert.ok(prog[st.zeile - 1].ausf, 'die Zeile ist ausführbar');
      assert.ok(!/Pause/.test(st.satz));
    }
    prog.forEach((z) => keinStrich(z.text));
  }
});
