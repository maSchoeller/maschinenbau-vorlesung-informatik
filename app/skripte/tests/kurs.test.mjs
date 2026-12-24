/* Selbsttest Kursplan (npm run selbsttest): kurs.yaml entspricht dem Plan aus KONZEPT.md
   (22 Termine, 4 Blöcke je Termin, 52 Blöcke Programmieren, 36 Theorie einschließlich 2 Puffer). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ladeKurs, terminLektion, TERMINE, BLOECKE_JE_TERMIN } from '../../src/lib/kurs.mjs';

const { semester, einheiten, termine, lektionen } = ladeKurs();
const summe = (liste) => liste.reduce((s, x) => s + x, 0);

test('22 Termine in zwei Semestern, je Termin 4 Blöcke', () => {
  assert.equal(termine.length, TERMINE);
  assert.deepEqual(semester.map((s) => s.nr), [1, 2]);
  assert.deepEqual(termine.map((t) => t.semester), [...Array(11).fill(1), ...Array(11).fill(2)]);
  for (const t of termine) assert.equal(summe(t.teile.map((x) => x.bloecke)) + t.puffer, BLOECKE_JE_TERMIN, `Termin ${t.kennung}`);
  assert.deepEqual(termine.map((t) => t.kennung).slice(0, 3), ['01', '02', '03']);
});

test('52 Blöcke Programmieren, 34 Theorie und 2 Puffer', () => {
  const je = (strang) => summe(termine.flatMap((t) => t.teile.filter((x) => x.strang === strang).map((x) => x.bloecke)));
  assert.equal(je('programmieren'), 52);
  assert.equal(je('theorie'), 34);
  assert.equal(summe(termine.map((t) => t.puffer)), 2);
  assert.equal(einheiten.filter((e) => e.strang === 'programmieren').length, 13);
  assert.equal(einheiten.filter((e) => e.strang === 'theorie').length, 13);
});

test('Neu im Plan: Geheimbotschaften in Termin 11, Zustandsautomaten in Termin 17 vor dem großen Spiel, ab Termin 11 ohne Datum', () => {
  const einheitenVon = (nr) => termine[nr - 1].teile.map((x) => `${x.einheit}:${x.bloecke}`);
  assert.deepEqual(einheitenVon(11), ['T12:2', 'P12:2']);
  assert.deepEqual(einheitenVon(17), ['T13:2', 'P13:2']);
  assert.deepEqual(einheitenVon(18), ['T10:2', 'P10:2']);
  assert.deepEqual(termine.slice(10).filter((t) => t.freigabe), []);
});

test('Teil x von y zählt eine Einheit über ihre Termine durch', () => {
  const schleifen = termine.flatMap((t) => t.teile.filter((x) => x.einheit === 'P3').map((x) => [t.nr, x.teil, x.vonTeilen, x.bloecke]));
  assert.deepEqual(schleifen, [[4, 1, 3, 2], [5, 2, 3, 3], [6, 3, 3, 2]]);
  const p1 = termine.flatMap((t) => t.teile.filter((x) => x.einheit === 'P1').map((x) => [t.nr, x.teil, x.vonTeilen]));
  assert.deepEqual(p1, [[1, 1, 2], [2, 2, 2]]);
});

test('Lektionen: nur Seiten fertiger Termine (Kennung V + Terminnummer); der alte Kurs ist entfernt', () => {
  assert.equal(termine[0].lektion, 'V01', 'Termin 01 hat eigene Seiten');
  assert.equal(termine[0].entwurf, null);
  assert.ok(lektionen.some((l) => l.nr === 'V01'), 'V01 steht unter lektionen');
  /* jede Lektion gehört zu genau einem Termin und trägt dessen Nummer: Termin 02 = V02 usw. */
  for (const l of lektionen) {
    const zu = termine.filter((t) => t.lektion === l.nr || t.entwurf === l.nr);
    assert.equal(zu.length, 1, `${l.nr} gehört zu ${zu.length} Terminen`);
    assert.equal(l.nr, 'V' + zu[0].kennung, `${l.nr} steht bei Termin ${zu[0].kennung}`);
    assert.ok(l.lerneinheit && l.labor, `${l.nr}: Lerneinheit und Labor`);
  }
  /* Entwürfe (aktiv: false) sind gebaut, aber nicht angeboten, bis der Dozent sie freischaltet (aktiv: false streichen).
     Die Regeln gelten für jeden Stand, damit eine Freischaltung keinen Test ändern muss. */
  for (const l of lektionen) {
    const t = termine.find((x) => x.lektion === l.nr || x.entwurf === l.nr);
    if (l.aktiv) {
      assert.equal(t.lektion, l.nr, `Termin ${t.kennung} zeigt auf die freigeschaltete Lektion ${l.nr}`);
      assert.equal(t.entwurf, null, `Termin ${t.kennung} ist kein Entwurf mehr`);
    } else {
      assert.equal(t.lektion, null, `Termin ${t.kennung}: kein Verweis im Lernpfad, solange ${l.nr} abgeschaltet ist`);
      assert.equal(t.entwurf, l.nr, `Termin ${t.kennung} zeigt auf den Entwurf ${l.nr}`);
    }
  }
  /* freigeschaltet wird in Kursreihenfolge: nach dem ersten Entwurf kommt kein aktiver Termin mehr */
  const ersterEntwurf = termine.findIndex((t) => t.entwurf);
  if (ersterEntwurf >= 0) for (const t of termine.slice(ersterEntwurf)) assert.equal(t.lektion, null, `Termin ${t.kennung} ist freigeschaltet, obwohl ein früherer Termin noch Entwurf ist`);
  assert.ok(lektionen.find((l) => l.nr === 'V01').aktiv, 'V01 ist aktiv');
  assert.ok(lektionen.some((l) => l.aktiv), 'mindestens eine aktive Lektion (app/src/pages/index.astro setzt sie voraus)');
  /* bisheriges Material (stoff) gibt es nicht mehr: keine Einheit nennt alte Lektionen, kein Termin zeigt welche */
  for (const e of einheiten) assert.deepEqual(e.stoff, [], `${e.id} nennt kein altes Material`);
  for (const t of termine) assert.deepEqual(t.stoff, [], `Termin ${t.kennung} zeigt kein bisheriges Material`);
});

test('Termin mit Entwurf: abgeschaltete Lektion ergibt lektion null und entwurf', () => {
  const lek = [{ nr: 'V02', aktiv: false }, { nr: 'V01', aktiv: true }];
  assert.deepEqual(terminLektion('V02', lek), { lektion: null, entwurf: 'V02' });
  assert.deepEqual(terminLektion('V01', lek), { lektion: 'V01', entwurf: null });
  assert.deepEqual(terminLektion(null, lek), { lektion: null, entwurf: null });
  assert.equal(terminLektion('V09', lek).fehlt, true, 'unbekannte Lektion wird gemeldet');
  /* jeder Termin hat höchstens eins von beiden */
  for (const t of termine) assert.ok(!(t.lektion && t.entwurf), `Termin ${t.kennung}`);
});

test('Kennung intern, Termin sichtbar: jede Lektion trägt „Termin NN“ und „TNN“ aus dem Termin, der auf sie zeigt', () => {
  for (const l of lektionen) {
    const t = termine.find((x) => x.lektion === l.nr || x.entwurf === l.nr);
    assert.ok(t, `${l.nr}: ein Termin zeigt auf die Lektion`);
    assert.equal(l.terminNr, t.nr, `${l.nr}: terminNr`);
    assert.equal(l.terminLang, 'Termin ' + t.kennung, `${l.nr}: terminLang`);
    assert.equal(l.terminKurz, 'T' + t.kennung, `${l.nr}: terminKurz`);
    assert.doesNotMatch(l.terminLang + l.terminKurz, /\bV\d\d\b/, 'die Anzeige enthält keine Kennung');
  }
});
