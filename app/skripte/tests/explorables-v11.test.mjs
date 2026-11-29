/* Selbsttest Termin 11: Rechenkern der Bausteine bytewerk, bestwert und fach (site/assets/js/explorables-v11.js).
   Die Erwartungswerte sind mit Python 3.13 erzeugt: a & b, a | b, a ^ b, format(x, '08b'), '%02X' für 16 Paare (darunter 92 und 54),
   der Verlauf von bestwert für alle 343 Versuchsfolgen (je 1 bis 7) mit Startwert 1000 und 0, und die Meldungen von list[...] und list[...] = ...
   Das Verhalten im Browser (Ausgangszustand ohne Lösung, Tastatur, Ansagen) prüft pruefe-v11.mjs an der gebauten Seite. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { SITE } from '../../src/lib/pfade.mjs';

const lade = createRequire(path.join(SITE, 'assets', 'js', 'x.js'));
const V = lade('./explorables-v11.js');
const keinStrich = (s) => assert.ok(!/[–—]/.test(s), 'kein Gedankenstrich: ' + s);

/* Python 3.13: [a, b, a & b, a | b, a ^ b, Bits UND, Bits ODER, Bits XOR, Hex UND, Hex ODER, Hex XOR] */
const PAARE = [[0, 0, 0, 0, 0, '00000000', '00000000', '00000000', '00', '00', '00'], [255, 255, 255, 255, 0, '11111111', '11111111', '00000000', 'FF', 'FF', '00'], [255, 0, 0, 255, 255, '00000000', '11111111', '11111111', '00', 'FF', 'FF'], [92, 54, 20, 126, 106, '00010100', '01111110', '01101010', '14', '7E', '6A'], [1, 128, 0, 129, 129, '00000000', '10000001', '10000001', '00', '81', '81'], [170, 85, 0, 255, 255, '00000000', '11111111', '11111111', '00', 'FF', 'FF'], [231, 238, 230, 239, 9, '11100110', '11101111', '00001001', 'E6', 'EF', '09'], [231, 97, 97, 231, 134, '01100001', '11100111', '10000110', '61', 'E7', '86'], [94, 243, 82, 255, 173, '01010010', '11111111', '10101101', '52', 'FF', 'AD'], [95, 48, 16, 127, 111, '00010000', '01111111', '01101111', '10', '7F', '6F'], [228, 155, 128, 255, 127, '10000000', '11111111', '01111111', '80', 'FF', '7F'], [72, 46, 8, 110, 102, '00001000', '01101110', '01100110', '08', '6E', '66'], [21, 202, 0, 223, 223, '00000000', '11011111', '11011111', '00', 'DF', 'DF'], [231, 80, 64, 247, 183, '01000000', '11110111', '10110111', '40', 'F7', 'B7'], [7, 32, 0, 39, 39, '00000000', '00100111', '00100111', '00', '27', '27'], [30, 18, 18, 30, 12, '00010010', '00011110', '00001100', '12', '1E', '0C']];
const ohneLuecke = (t) => t.replace(' ', '');

test('bytewerk: Startbytes sind 0101 1100 und 0011 0110 (92 und 54, hex 5C und 36)', () => {
  assert.deepEqual(V.STELLEN, [128, 64, 32, 16, 8, 4, 2, 1]);
  assert.equal(V.bitsText(V.START_A), '0101 1100');
  assert.equal(V.bitsText(V.START_B), '0011 0110');
  assert.equal(V.hex(V.START_A), '5C');
  assert.equal(V.hex(V.START_B), '36');
  assert.deepEqual(V.bits(V.START_A), [0, 1, 0, 1, 1, 1, 0, 0]);
});

test('bytewerk: UND, ODER und XOR stimmen mit Python für 16 Paare (Bits, Dezimal, Hex)', () => {
  for (const [a, b, u, o, x, bu, bo, bx, hu, ho, hx] of PAARE) {
    assert.equal(V.verknuepfe('UND', a, b), u);
    assert.equal(V.verknuepfe('ODER', a, b), o);
    assert.equal(V.verknuepfe('XOR', a, b), x);
    const eu = V.ergebnis('UND', a, b), eo = V.ergebnis('ODER', a, b), ex = V.ergebnis('XOR', a, b);
    assert.equal(ohneLuecke(eu.text), bu); assert.equal(ohneLuecke(eo.text), bo); assert.equal(ohneLuecke(ex.text), bx);
    assert.equal(eu.hex, hu); assert.equal(eo.hex, ho); assert.equal(ex.hex, hx);
    assert.equal(eu.dez, String(u)); assert.equal(eo.dez, String(o)); assert.equal(ex.dez, String(x));
  }
});

test('bytewerk: das Beispiel der Vorhersage (UND 0001 0100, 20, 14; ODER 0111 1110, 126, 7E; XOR 0110 1010, 106, 6A)', () => {
  const a = V.START_A, b = V.START_B;
  const u = V.ergebnis('UND', a, b), o = V.ergebnis('ODER', a, b), x = V.ergebnis('XOR', a, b);
  assert.deepEqual([u.text, u.dez, u.hex], ['0001 0100', '20', '14']);
  assert.deepEqual([o.text, o.dez, o.hex], ['0111 1110', '126', '7E']);
  assert.deepEqual([x.text, x.dez, x.hex], ['0110 1010', '106', '6A']);
  assert.equal(u.satz, 'A UND B ergibt 0001 0100, dezimal 20, hexadezimal 14.');
});

test('bytewerk: XOR mit sich selbst ist 0000 0000, zweimal XOR bringt das Ausgangsbyte zurück', () => {
  for (let a = 0; a < 256; a++) assert.equal(V.verknuepfe('XOR', a, a), 0);
  assert.equal(V.ergebnis('XOR', 92, 92).text, '0000 0000');
  for (const [a, b] of PAARE.map((p) => [p[0], p[1]])) assert.equal(V.verknuepfe('XOR', V.verknuepfe('XOR', a, b), b), a);
});

test('bytewerk: ohne Verknüpfung steht nur „?“ da, kein Ergebnis', () => {
  for (const art of [null, undefined, '', 'NICHT']) {
    const e = V.ergebnis(art, V.START_A, V.START_B);
    assert.equal(e.gewaehlt, false);
    assert.equal(e.bits, null);
    assert.deepEqual([e.text, e.dez, e.hex], ['?', '?', '?']);
    assert.ok(!/\d/.test(e.satz.replace('„?“', '')), 'der Ausgangssatz verrät keine Zahl: ' + e.satz);
    keinStrich(e.satz);
  }
});

test('bytewerk: Bits kippen bleibt im Byte, zweimal kippen bringt das Byte zurück', () => {
  assert.equal(V.kippe(0, 128), 128);
  assert.equal(V.kippe(255, 1), 254);
  for (let n = 0; n < 256; n++) for (const s of V.STELLEN) {
    const k = V.kippe(n, s);
    assert.ok(V.istByte(k));
    assert.equal(V.kippe(k, s), n);
    assert.equal(V.bit(k, s), 1 - V.bit(n, s));
  }
  assert.equal(V.istByte(256), false); assert.equal(V.istByte(-1), false); assert.equal(V.istByte(1.5), false);
  assert.equal(V.hex(0), '00'); assert.equal(V.hex(255), 'FF'); assert.equal(V.hex(10), '0A');
});

/* Python 3.13: Summen über alle 343 Folgen (je 1 bis 7) des Verlaufs von bestwert */
test('bestwert: Beispiel 6, 4, 7 (Start 1000: 6, 4, 4; Start 0: 0, 0, 0)', () => {
  assert.deepEqual(V.START_VERSUCHE, [6, 4, 7]);
  assert.deepEqual(V.verlauf(1000, [6, 4, 7]), [6, 4, 4]);
  assert.deepEqual(V.verlauf(0, [6, 4, 7]), [0, 0, 0]);
});

test('bestwert: alle 343 Versuchsfolgen stimmen mit Python (Summe 3136 mit 581 neuen Bestwerten, Endsumme 784; Start 0: nichts)', () => {
  for (const [start, summe, ersetzt, endsumme] of [[1000, 3136, 581, 784], [0, 0, 0, 0]]) {
    let s = 0, e = 0, f = 0;
    for (let a = 1; a <= 7; a++) for (let b = 1; b <= 7; b++) for (let c = 1; c <= 7; c++) {
      let l = V.neuerLauf(start);
      while (!V.fertigLauf(l)) l = V.spieleRunde(l, [a, b, c]).lauf;
      l.runden.forEach((r) => { s += r.bestwert; if (r.ersetzt) e++; });
      f += l.bestwert;
      assert.equal(l.bestwert, start === 0 ? 0 : Math.min(a, b, c));
    }
    assert.deepEqual([s, e, f], [summe, ersetzt, endsumme], 'Start ' + start);
  }
});

test('bestwert: Runde für Runde, drei Runden, danach bleibt alles stehen', () => {
  let l = V.neuerLauf(1000);
  assert.equal(l.runden.length, 0);
  const r1 = V.spieleRunde(l, [6, 4, 7]);
  assert.equal(r1.ignoriert, false);
  assert.deepEqual([r1.lauf.runden[0].anzahl, r1.lauf.runden[0].bestwert, r1.lauf.runden[0].ersetzt, r1.lauf.runden[0].ausgabe], [6, 6, true, 'Bestwert: 6']);
  assert.equal(l.runden.length, 0, 'der alte Lauf bleibt unverändert');
  l = r1.lauf;
  l = V.spieleRunde(l, [6, 4, 7]).lauf;
  l = V.spieleRunde(l, [6, 4, 7]).lauf;
  assert.deepEqual(l.runden.map((r) => r.ersetzt), [true, true, false]);
  assert.deepEqual(l.runden.map((r) => r.ausgabe), ['Bestwert: 6', 'Bestwert: 4', 'Bestwert: 4']);
  assert.equal(V.fertigLauf(l), true);
  const nochmal = V.spieleRunde(l, [1, 1, 1]);
  assert.equal(nochmal.ignoriert, true);
  assert.equal(nochmal.lauf.runden.length, 3);
  /* gleich gute Runde ersetzt nichts (kleiner, nicht kleiner oder gleich) */
  const g = V.spieleRunde(V.spieleRunde(V.neuerLauf(1000), [5, 5, 5]).lauf, [5, 5, 5]).lauf;
  assert.equal(g.runden[1].ersetzt, false);
});

test('bestwert: das Programm ist das Hauptprogramm aus Station 6 und 7, Zeile 1 hängt vom Startwert ab', () => {
  const p = V.programm(1000);
  assert.deepEqual(p.map((z) => z.text), [
    'bestwert = 1000', 'weiter = "ja"', 'while weiter == "ja":', 'anzahl = spiel()', 'if anzahl < bestwert:',
    'bestwert = anzahl', 'print("Bestwert:", bestwert)'
  ]);
  assert.deepEqual(p.map((z) => z.ein), [0, 0, 0, 1, 1, 2, 1]);
  assert.equal(V.programm(0)[0].text, 'bestwert = 0');
  assert.equal(V.programm(0)[V.Z_ERSETZEN].text, 'bestwert = anzahl');
});

test('bestwert: welche Zeilen in einer Runde liefen', () => {
  const l = V.spieleRunde(V.neuerLauf(1000), [6, 4, 7]).lauf;
  assert.deepEqual(V.zeilenLauf(l.runden[0]), [0, 1, 2, 3, 4, 5, 6, 7]);
  const m = V.spieleRunde(V.spieleRunde(V.spieleRunde(V.neuerLauf(1000), [6, 4, 7]).lauf, [6, 4, 7]).lauf, [6, 4, 7]).lauf;
  assert.deepEqual(V.zeilenLauf(m.runden[1]), [2, 3, 4, 5, 6, 7]);
  assert.deepEqual(V.zeilenLauf(m.runden[2]), [2, 3, 4, 6, 7], 'Zeile 5 lief nicht');
  const n = V.spieleRunde(V.neuerLauf(0), [6, 4, 7]).lauf;
  assert.deepEqual(V.zeilenLauf(n.runden[0]), [0, 1, 2, 3, 4, 6, 7]);
});

test('bestwert: Versuche je Runde bleiben zwischen 1 und 7', () => {
  assert.equal(V.aendereVersuche(6, 1), 7);
  assert.equal(V.aendereVersuche(7, 1), 7);
  assert.equal(V.aendereVersuche(1, -1), 1);
  assert.equal(V.aendereVersuche(4, -1), 3);
  assert.deepEqual([V.VERS_MIN, V.VERS_MAX, V.RUNDEN], [1, 7, 3]);
  assert.deepEqual(V.START_WERTE, [1000, 0]);
});

test('bestwert: die Sätze sagen, ob bestwert ersetzt wurde, ohne Gedankenstrich; der Ausgangssatz verrät nichts', () => {
  let l = V.neuerLauf(1000);
  const sätze = [];
  for (let i = 0; i < 3; i++) { l = V.spieleRunde(l, [6, 4, 7]).lauf; sätze.push(V.satzRundeVoll(l, i)); }
  assert.equal(sätze[0], 'Runde 1: anzahl ist 6. 6 ist kleiner als 1000, also wird bestwert 6. Ausgabe: Bestwert: 6.');
  assert.equal(sätze[1], 'Runde 2: anzahl ist 4. 4 ist kleiner als 6, also wird bestwert 4. Ausgabe: Bestwert: 4.');
  assert.equal(sätze[2], 'Runde 3: anzahl ist 7. 7 ist nicht kleiner als 4, also bleibt bestwert 4. Ausgabe: Bestwert: 4.');
  const z = V.spieleRunde(V.neuerLauf(0), [6, 4, 7]).lauf;
  assert.equal(V.satzRundeVoll(z, 0), 'Runde 1: anzahl ist 6. 6 ist nicht kleiner als 0, also bleibt bestwert 0. Ausgabe: Bestwert: 0.');
  sätze.forEach(keinStrich); keinStrich(V.BESTWERT_START);
  assert.ok(!/\d/.test(V.BESTWERT_START), 'der Ausgangssatz nennt keine Zahl');
});

test('fach: Startliste punkte = [7, 3, 9, 4], lesen und len', () => {
  assert.deepEqual(V.LISTE_START, [7, 3, 9, 4]);
  assert.equal(V.listeText(V.LISTE_START), 'punkte = [7, 3, 9, 4]');
  assert.equal(V.laenge(V.LISTE_START), 4);
  const erwartet = [7, 3, 9, 4];
  erwartet.forEach((w, i) => {
    const r = V.lesen(V.LISTE_START, i);
    assert.equal(r.ok, true); assert.equal(r.wert, w); assert.equal(r.code, 'punkte[' + i + ']'); assert.equal(r.ausgabe, String(w));
  });
  assert.equal(V.lesen(V.LISTE_START, 1).wert, 3, 'punkte[1] ist 3');
  assert.equal(V.lesen(V.LISTE_START, V.laenge(V.LISTE_START) - 1).wert, 4, 'das letzte Fach hat die Nummer len minus 1');
});

test('fach: eine Nummer ab 4 gibt die Meldungen von Python 3.13', () => {
  /* Python 3.13: l = [7, 3, 9, 4]; l[4] und l[4] = 1 */
  assert.equal(V.INDEX_LESEN, 'IndexError: list index out of range');
  assert.equal(V.INDEX_AENDERN, 'IndexError: list assignment index out of range');
  for (let n = 4; n <= 9; n++) {
    const r = V.lesen(V.LISTE_START, n);
    assert.equal(r.ok, false); assert.equal(r.meldung, 'IndexError: list index out of range');
    const a = V.aendern(V.LISTE_START, n, 5);
    assert.equal(a.ok, false); assert.equal(a.meldung, 'IndexError: list assignment index out of range');
    assert.deepEqual(a.liste, V.LISTE_START, 'bei einem Fehler bleibt die Liste, wie sie ist');
  }
});

test('fach: ändern ersetzt genau ein Element und lässt die Startliste unberührt', () => {
  const a = V.aendern(V.LISTE_START, 2, 11);
  assert.equal(a.ok, true);
  assert.deepEqual(a.liste, [7, 3, 11, 4]);
  assert.deepEqual(V.LISTE_START, [7, 3, 9, 4]);
  assert.equal(a.code, 'punkte[2] = 11');
  assert.equal(V.listeText(a.liste), 'punkte = [7, 3, 11, 4]');
  assert.equal(V.lesen(a.liste, 2).wert, 11);
  assert.equal(V.laenge(a.liste), 4, 'ändern verändert die Länge nicht');
});

test('fach: Eingaben prüfen, negative Nummern lehnt der Baustein ab', () => {
  assert.deepEqual(V.pruefeNr('0'), { ok: true, zahl: 0 });
  assert.deepEqual(V.pruefeNr(' 9 '), { ok: true, zahl: 9 });
  assert.equal(V.pruefeNr('-1').meldung, 'Hier zählt der Baustein von 0 an.');
  assert.equal(V.pruefeNr('-0').ok, false);
  for (const falsch of ['', 'a', '10', '1,5', '2.5', '99', '+1']) {
    const p = V.pruefeNr(falsch);
    assert.equal(p.ok, false, falsch); assert.equal(p.meldung, 'Schreib eine Nummer von 0 bis 9.');
  }
  assert.deepEqual(V.pruefeWert('0'), { ok: true, zahl: 0 });
  assert.deepEqual(V.pruefeWert('999'), { ok: true, zahl: 999 });
  for (const falsch of ['', 'x', '1000', '-3', '2.5']) assert.equal(V.pruefeWert(falsch).ok, false, falsch);
  assert.equal(V.pruefeWert('x').meldung, 'Schreib eine ganze Zahl von 0 bis 999.');
});

test('fach: Sätze ohne Gedankenstrich, der Ausgangssatz verrät nichts', () => {
  keinStrich(V.MELDUNG_NR); keinStrich(V.MELDUNG_NEG); keinStrich(V.MELDUNG_WERT); keinStrich(V.FACH_START);
  keinStrich(V.satzLesen(V.lesen(V.LISTE_START, 1))); keinStrich(V.satzLesen(V.lesen(V.LISTE_START, 7)));
  keinStrich(V.satzAendern(V.aendern(V.LISTE_START, 0, 5))); keinStrich(V.satzAendern(V.aendern(V.LISTE_START, 6, 5)));
  assert.equal(V.satzLesen(V.lesen(V.LISTE_START, 1)), 'punkte[1] ergibt 3.');
  assert.equal(V.satzLesen(V.lesen(V.LISTE_START, 4)), 'punkte[4] ergibt die Meldung IndexError: list index out of range.');
  assert.equal(V.satzAendern(V.aendern(V.LISTE_START, 0, 5)), 'punkte[0] = 5. Jetzt gilt punkte = [5, 3, 9, 4].');
  assert.ok(!/\d/.test(V.FACH_START.replace('„?“', '')), 'der Ausgangssatz nennt keine Zahl');
});
