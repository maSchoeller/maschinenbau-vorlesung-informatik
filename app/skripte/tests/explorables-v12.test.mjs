/* Selbsttest Termin 12: Rechenkern der Bausteine nachbar, merker und wort (site/assets/js/explorables-v12.js).
   Die Erwartungswerte sind mit Python 3.13 erzeugt: math.hypot über die zehn Beispiele für alle 121 Einstellungen
   (kein Gleichstand, kleinster Unterschied 0,032), Merker-Zähler der vier Listen, Zählung der Folgewörter des Trainingstexts.
   Das Verhalten im Browser (Ausgangszustand ohne Lösung, Tastatur, Ansagen) prüft pruefe-v12.mjs an der gebauten Seite. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { SITE } from '../../src/lib/pfade.mjs';

const lade = createRequire(path.join(SITE, 'assets', 'js', 'x.js'));
const V = lade('./explorables-v12.js');
const keinStrich = (s) => assert.ok(!/[–—]/.test(s), 'kein Gedankenstrich: ' + s);
const folge = (rs) => { let i = 0; return () => rs[i++]; };

/* Python 3.13: Zeile = Tempo 0 bis 10, Spalte = Lautstärke 0 bis 10; L = Lernen, S = Sport */
const EIN = ['LLLLLLSSSSS', 'LLLLLLSSSSS', 'LLLLLSSSSSS', 'LLLLLSSSSSS', 'LLLLLLSSSSS', 'LLLLLLSSSSS', 'LLLLLSSSSSS', 'LLLLSSSSSSS', 'LLLSSSSSSSS', 'LLLSSSSSSSS', 'LLSSSSSSSSS'];
const DREI = ['LLLLLLLLLSS', 'LLLLLLLLLSS', 'LLLLLLLLSSS', 'LLLLLLLLSSS', 'LLLLLLSSSSS', 'LLLLLSSSSSS', 'LLLLLSSSSSS', 'LLLLSSSSSSS', 'LLSSSSSSSSS', 'LSSSSSSSSSS', 'SSSSSSSSSSS'];

test('nachbar: zehn Beispiele laut Zuschnitt, Beispiel 10 ist das falsch einsortierte', () => {
  assert.equal(V.BEISPIELE.length, 10);
  assert.deepEqual(V.BEISPIELE.map((b) => b.tempo), [3.2, 4.7, 2.0, 1.4, 1.1, 8.5, 7.0, 5.9, 6.9, 2.6]);
  assert.deepEqual(V.BEISPIELE.map((b) => b.laut), [3.6, 1.9, 1.8, 3.7, 1.3, 6.4, 8.4, 9.4, 6.9, 5.9]);
  assert.deepEqual(V.BEISPIELE.map((b) => b.klasse), ['Lernen', 'Lernen', 'Lernen', 'Lernen', 'Lernen', 'Sport', 'Sport', 'Sport', 'Sport', 'Sport']);
  for (const b of V.BEISPIELE) assert.ok(b.tempo >= 0 && b.tempo <= 10 && b.laut >= 0 && b.laut <= 10);
});

test('nachbar: alle 121 Einstellungen für 1 und 3 Nachbarn stimmen mit Python überein', () => {
  for (let x = 0; x <= 10; x++) for (let y = 0; y <= 10; y++) {
    const e = V.vorschlag(V.BEISPIELE, { tempo: x, laut: y }, 1).klasse === 'Sport' ? 'S' : 'L';
    const d = V.vorschlag(V.BEISPIELE, { tempo: x, laut: y }, 3).klasse === 'Sport' ? 'S' : 'L';
    assert.equal(e, EIN[x][y], 'ein Nachbar bei ' + x + ', ' + y);
    assert.equal(d, DREI[x][y], 'drei Nachbarn bei ' + x + ', ' + y);
  }
});

test('nachbar: Beispiele aus dem Zuschnitt, nächstes Beispiel und Abstand', () => {
  const fall = [[3, 6, 'Sport', 'Lernen', 10, '0,41'], [7, 6, 'Sport', 'Sport', 9, '0,91'], [2, 2, 'Lernen', 'Lernen', 3, '0,20'],
    [8, 8, 'Sport', 'Sport', 7, '1,08'], [10, 0, 'Lernen', 'Sport', 2, '5,63']];
  for (const [t, l, a, b, nr, ab] of fall) {
    const p = { tempo: t, laut: l };
    const v1 = V.vorschlag(V.BEISPIELE, p, 1), v3 = V.vorschlag(V.BEISPIELE, p, 3);
    assert.equal(v1.klasse, a); assert.equal(v3.klasse, b);
    assert.equal(v1.nachbarn.length, 1); assert.equal(v3.nachbarn.length, 3);
    assert.equal(v1.nachbarn[0].nr, nr); assert.equal(V.abstandText(v1.nachbarn[0].abstand), ab);
    assert.equal(v3.nachbarn[0].nr, nr, 'der nächste ist auch bei 3 Nachbarn der erste');
  }
  const v = V.vorschlag(V.BEISPIELE, { tempo: 3, laut: 6 }, 3);
  assert.deepEqual(v.nachbarn.map((n) => n.nr), [10, 1, 4]);
  assert.deepEqual(v.nachbarn.map((n) => V.abstandText(n.abstand)), ['0,41', '2,41', '2,80']);
  assert.deepEqual(v.stimmen, { Sport: 1, Lernen: 2 });
});

test('nachbar: mit korrigiertem Beispiel 10 (Lernen) sagt schon ein Nachbar Lernen für 3, 6', () => {
  const korrekt = V.BEISPIELE.map((b) => (b.nr === 10 ? { ...b, klasse: 'Lernen' } : b));
  assert.equal(V.vorschlag(korrekt, { tempo: 3, laut: 6 }, 1).klasse, 'Lernen');
});

test('nachbar: Abstand ist die Luftlinie, Grenzen werden festgehalten, Sätze ohne Gedankenstrich', () => {
  assert.equal(V.abstand({ tempo: 0, laut: 0 }, { tempo: 3, laut: 4 }), 5);
  assert.equal(V.ganzGrenze(-3), 0); assert.equal(V.ganzGrenze(14), 10); assert.equal(V.ganzGrenze(4.6), 5); assert.equal(V.ganzGrenze('x'), 0);
  const v = V.vorschlag(V.BEISPIELE, { tempo: 3, laut: 6 }, 1);
  assert.equal(V.satzVorschlag(v), 'Vorschlag: Sport');
  for (const k of [1, 3]) keinStrich(V.satzNachbarn(V.vorschlag(V.BEISPIELE, { tempo: 3, laut: 6 }, k), k));
  keinStrich(V.NACHBAR_START); keinStrich(V.HINWEIS_NACHBAR);
  assert.ok(!/Sport|Lernen|Vorschlag:/.test(V.NACHBAR_START), 'der Ausgangssatz verrät keinen Vorschlag');
  assert.ok(/ausgedacht/i.test(V.HINWEIS_NACHBAR));
});

test('merker: Zähler für die vier Listen (Python: Merker nur ersetzen, wenn kleiner)', () => {
  const lauf = Object.fromEntries(V.LISTEN.map((l) => [l.schluessel, V.merkerLauf(l.werte)]));
  assert.deepEqual(V.LISTEN.map((l) => l.werte), [[5, 3, 8, 1, 9, 2], [1, 2, 3, 5, 8, 9], [9, 8, 5, 3, 2, 1], [5, 3, 8, 3, 9, 1]]);
  assert.equal(lauf.gemischt.zaehler, 2);
  assert.equal(lauf.aufsteigend.zaehler, 0);
  assert.equal(lauf.absteigend.zaehler, 5);
  assert.equal(lauf.doppelt.zaehler, 2);
  for (const l of V.LISTEN) assert.equal(lauf[l.schluessel].merker, Math.min(...l.werte), 'kleinste von ' + l.schluessel);
});

test('merker: Start leer, das erste Element zählt nicht, gleiche Werte setzen nicht neu (<, nicht <=)', () => {
  let s = V.merkerNeu([5, 3, 8, 3, 9, 1]);
  assert.equal(s.merker, null); assert.equal(s.zaehler, 0); assert.equal(s.index, -1); assert.equal(s.fertig, false);
  s = V.merkerSchritt(s);
  assert.equal(s.merker, 5); assert.equal(s.zaehler, 0, 'das erste Element zählt nicht');
  s = V.merkerSchritt(s); assert.equal(s.merker, 3); assert.equal(s.zaehler, 1); assert.equal(s.neu, true);
  s = V.merkerSchritt(s); assert.equal(s.merker, 3); assert.equal(s.neu, false);
  s = V.merkerSchritt(s); assert.equal(s.merker, 3); assert.equal(s.zaehler, 1, 'die zweite 3 ist nicht kleiner');
  s = V.merkerSchritt(s); assert.equal(s.fertig, false);
  s = V.merkerSchritt(s); assert.equal(s.fertig, true); assert.equal(s.merker, 1); assert.equal(s.zaehler, 2);
  assert.equal(V.merkerSchritt(s), s, 'nach dem Ende ändert sich nichts');
  assert.equal(V.merkerLauf([7, 9, 8]).merker, 7, 'der Merker beginnt mit dem ersten Element, nicht mit 0');
});

test('merker: Sätze, kein Ergebnis im Ausgangszustand, ohne Gedankenstrich', () => {
  assert.equal(V.satzZaehler(0), 'Der Merker wurde 0-mal neu gesetzt');
  assert.equal(V.satzZaehler(1), 'Der Merker wurde 1-mal neu gesetzt');
  assert.equal(V.satzMerker(V.merkerNeu([5, 3])), V.MERKER_START);
  assert.ok(!/\d/.test(V.MERKER_START) && !/kleinste/.test(V.MERKER_START));
  let s = V.merkerNeu([5, 3, 3]); const alle = [];
  while (!s.fertig) { s = V.merkerSchritt(s); alle.push(V.satzMerker(s)); }
  alle.forEach(keinStrich);
  assert.ok(/nicht kleiner/.test(alle[2]) && /kleinste Zahl ist 3/.test(alle[2]));
  assert.ok(!/kleinste Zahl/.test(alle[1]), 'vor dem Ende steht kein Ergebnis');
});

test('wort: Zählung der Folgewörter (Python) und Wahrscheinlichkeit als Anzahl durch Summe', () => {
  const m = V.zaehleModell(V.TEXT);
  const w = (a) => V.folgen(m, a).map((f) => f.wort + ':' + f.anzahl + '/' + f.summe).join(' ');
  assert.equal(w('Paris'), 'ist:2/2'); assert.equal(w('Berlin'), 'ist:2/2'); assert.equal(w('Rom'), 'ist:2/2');
  assert.equal(w('ist'), 'die:3/6 eine:3/6');
  assert.equal(w('die'), 'Hauptstadt:3/3'); assert.equal(w('Hauptstadt'), 'von:3/3');
  assert.equal(w('von'), 'Frankreich:1/3 Deutschland:1/3 Italien:1/3');
  assert.equal(w('eine'), 'große:3/3'); assert.equal(w('große'), 'Stadt:3/3'); assert.equal(w('Stadt'), '.:3/3');
  assert.equal(w('Frankreich'), '.:1/1'); assert.equal(w('Deutschland'), '.:1/1'); assert.equal(w('Italien'), '.:1/1');
  assert.equal(V.folgen(m, 'von').map((f) => f.prozent).join(','), '33,33,33');
  assert.equal(V.folgen(m, 'ist').map((f) => f.prozent).join(','), '50,50');
  assert.deepEqual(V.folgen(m, '.'), [], 'nach dem Punkt gibt es nichts');
  assert.equal(V.TEXT.length, 6);
});

test('wort: Ziehen mit festen Zufallswerten, Anteile liegen hintereinander', () => {
  const m = V.zaehleModell(V.TEXT);
  assert.equal(V.ziehe(m, 'ist', 0), 'die'); assert.equal(V.ziehe(m, 'ist', 0.4999), 'die');
  assert.equal(V.ziehe(m, 'ist', 0.5), 'eine'); assert.equal(V.ziehe(m, 'ist', 0.9999), 'eine');
  assert.equal(V.ziehe(m, 'von', 0.1), 'Frankreich'); assert.equal(V.ziehe(m, 'von', 0.5), 'Deutschland');
  assert.equal(V.ziehe(m, 'von', 0.9), 'Italien'); assert.equal(V.ziehe(m, 'von', 1 / 3), 'Deutschland', '1/3 gehört schon zum zweiten Wort');
  assert.equal(V.satzText(V.ziehSatz(m, 'Rom', folge([0.9, 0.1, 0.9, 0.9, 0.5, 0.9]))), 'Rom ist die Hauptstadt von Deutschland .');
  assert.equal(V.satzText(V.ziehSatz(m, 'Rom', folge([0.9, 0.7, 0.9, 0.9, 0.5, 0.9]))), 'Rom ist eine große Stadt .');
});

test('wort: ab Rom gibt es vier Sätze, der falsche Satz kommt genauso oft dran wie der richtige (je 1 von 6)', () => {
  const m = V.zaehleModell(V.TEXT);
  const haeufig = {};
  const N = 12;
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
    const t = V.satzText(V.ziehSatz(m, 'Rom', folge([0.5, (a + 0.5) / N, 0.5, 0.5, (b + 0.5) / N, 0.5])));
    haeufig[t] = (haeufig[t] || 0) + 1;
  }
  /* 144 gleich verteilte Wege: "die" 72, davon je Land 24; "eine" 72 */
  assert.equal(haeufig['Rom ist die Hauptstadt von Italien .'], 24);
  assert.equal(haeufig['Rom ist die Hauptstadt von Deutschland .'], 24);
  assert.equal(haeufig['Rom ist die Hauptstadt von Frankreich .'], 24);
  assert.equal(haeufig['Rom ist eine große Stadt .'], 72);
  assert.equal(Object.keys(haeufig).length, 4);
});

test('wort: richtig oder falsch erst nach dem Satz, nur bei Hauptstadt-Sätzen; Zähler', () => {
  const m = V.zaehleModell(V.TEXT);
  assert.equal(V.bewerte('Rom ist die Hauptstadt von Italien .'.split(' ')), true);
  assert.equal(V.bewerte('Rom ist die Hauptstadt von Deutschland .'.split(' ')), false);
  assert.equal(V.bewerte('Berlin ist die Hauptstadt von Deutschland .'.split(' ')), true);
  assert.equal(V.bewerte('Paris ist die Hauptstadt von Italien .'.split(' ')), false);
  assert.equal(V.bewerte('Rom ist eine große Stadt .'.split(' ')), null);
  let s = V.wortNeu();
  assert.equal(s.start, null); assert.equal(s.anzahl, 0);
  assert.equal(V.wortSchritt(m, s, () => 0.1), s, 'ohne Startwort passiert nichts');
  assert.equal(V.satzWort(s), V.WORT_START);
  s = V.wortWaehle(s, 'Rom');
  const z = folge([0.9, 0.1, 0.9, 0.9, 0.5, 0.9,  0.9, 0.7, 0.9, 0.9, 0.9,  0.9, 0.1, 0.9, 0.9, 0.1, 0.9]);
  s = V.wortSchritt(m, s, z); assert.equal(V.satzText(s.satz), 'Rom ist'); assert.equal(s.anzahl, 0);
  assert.ok(!/stimmt/.test(V.satzWort(s)), 'vor dem Ende des Satzes steht kein Urteil');
  s = V.wortSatz(m, s, z);
  assert.equal(V.satzText(s.satz), 'Rom ist die Hauptstadt von Deutschland .');
  assert.equal(s.fertig, true); assert.equal(s.anzahl, 1); assert.equal(s.falsch, 1);
  assert.equal(s.gezogen[0].urteil, false);
  assert.ok(/stimmt nicht/.test(V.satzWort(s)));
  assert.equal(V.satzZahl(s), 'Sätze: 1, davon falsch: 1');
  s = V.wortSatz(m, s, z);
  assert.equal(V.satzText(s.satz), 'Rom ist eine große Stadt .'); assert.equal(s.anzahl, 2); assert.equal(s.falsch, 1); assert.equal(s.gezogen[1].urteil, null);
  s = V.wortSatz(m, s, z);
  assert.equal(V.satzText(s.satz), 'Rom ist die Hauptstadt von Frankreich .'); assert.equal(s.falsch, 2); assert.equal(s.anzahl, 3);
  const n = V.wortSchritt(m, s, folge([0.9]));
  assert.equal(V.satzText(n.satz), 'Rom ist', 'nach einem fertigen Satz beginnt das nächste Wort wieder beim Startwort');
  assert.equal(n.anzahl, 3);
});

test('wort: Texte ohne Gedankenstrich, Hinweis auf ausgedachten Text, keine Antwort im Ausgangstext', () => {
  const m = V.zaehleModell(V.TEXT);
  keinStrich(V.WORT_START); keinStrich(V.HINWEIS_WORT); keinStrich(V.balkenFrage('von'));
  assert.equal(V.balkenText(V.folgen(m, 'von')[0]), 'Frankreich: 1 von 3 (33 %)');
  keinStrich(V.balkenText(V.folgen(m, 'von')[0]));
  assert.equal(V.balkenFrage('von'), 'Wie geht es nach von weiter?');
  assert.ok(/ausgedacht/i.test(V.HINWEIS_WORT));
  const kern = [V.WORT_START, V.HINWEIS_WORT, V.MERKER_START, V.NACHBAR_START, V.HINWEIS_NACHBAR].join(' ');
  assert.ok(!/genauso oft|gleich oft|gleich wahrscheinlich/.test(kern), 'die Antwort steht nicht im Ausgangstext');
  let s = V.wortWaehle(V.wortNeu(), 'Rom'); let i = 0;
  while (!s.fertig && i++ < 20) { s = V.wortSchritt(m, s, Math.random); keinStrich(V.satzWort(s)); }
  assert.ok(s.fertig, 'ein Satz endet immer nach wenigen Wörtern');
});
