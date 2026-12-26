/* Selbsttest „Lichtspur“: Spielmotor assets/py/lichtspur.py (mit System-Python) und die reinen Funktionen aus
   assets/js/lichtspur.js (Einwurf zerlegen, Plätze). Die Seite selbst prüft skripte/pruefe-lichtspur.mjs im Browser. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { SITE } from '../../src/lib/pfade.mjs';

const lade = createRequire(import.meta.url);
for (const f of ['lichtspur-motor.js', 'lichtspur.js']) lade(path.join(SITE, 'assets', 'js', f));
const L = globalThis.KursLichtspur;
const py = ['python', 'python3'].find((c) => spawnSync(c, ['--version']).status === 0);
const mitPython = { skip: py ? false : 'kein Python im PATH' };

/* Mehrere Aufträge in einem Python-Lauf */
function motor(...auftraege) {
  const r = spawnSync(py, ['-I', '-X', 'utf8', '-'], {
    input: `import sys, json\nsys.dont_write_bytecode = True\nsys.path.insert(0, ${JSON.stringify(path.join(SITE, 'assets', 'py'))})\nimport lichtspur\nfor a in json.loads(${JSON.stringify(JSON.stringify(auftraege))}):\n    print(lichtspur.auftrag(json.dumps(a)))\n`,
    encoding: 'utf8', timeout: 60000,
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim().split('\n').map((z) => JSON.parse(z));
}
const zug = (rumpf) => 'def zug(vorn, links, rechts):\n' + rumpf.split('\n').map((z) => '    ' + z + '\n').join('');
const haus = (name) => ({ haus: name });

test('Lichtspur: Startbild, Hausprogramme und Startprogramm der Seite stimmen mit dem Motor überein', mitPython, () => {
  const [liste, halle] = motor({ art: 'liste' }, { art: 'halle', halle: L.ERSTE_HALLE.nr });
  assert.equal(liste.start, L.STARTPROGRAMM);
  assert.deepEqual(liste.haus, L.HAUS);
  assert.deepEqual(halle, L.ERSTE_HALLE.bild);
});

test('Lichtspur: Hallen sind punktsymmetrisch, die Starts frei und verschieden', mitPython, () => {
  for (const h of motor(...Array.from({ length: 60 }, (_, i) => ({ art: 'halle', halle: i })))) {
    const kisten = new Set(h.kisten.map(String)), [[a], [b]] = h.wege;
    assert.ok(kisten.size >= 6 && kisten.size <= 14 && kisten.size === h.kisten.length, kisten.size + ' Kisten');
    for (const [x, y] of h.kisten) assert.ok(kisten.has(String([19 - x, 13 - y])), 'Gegenstück zu ' + x + ',' + y);
    assert.deepEqual(b, [19 - a[0], 13 - a[1]]);
    assert.ok(!kisten.has(String(a)));
  }
});

test('Lichtspur: Seiten tauschen ändert nichts, gleiche Programme fahren unentschieden', mitPython, () => {
  const paare = [['Nachseher', 'Weitblick'], ['Kreisel', 'Abschneider'], ['Zweitblick', 'Wandwender']];
  const e = motor(...paare.flatMap(([a, b]) => [{ art: 'serie', a: haus(a), b: haus(b), ab: 0, anzahl: 40 }, { art: 'serie', a: haus(b), b: haus(a), ab: 0, anzahl: 40 }]), { art: 'serie', a: haus('Weitblick'), b: haus('Weitblick'), ab: 0, anzahl: 20 });
  paare.forEach((p, i) => assert.equal(e[2 * i].punkte + e[2 * i + 1].punkte, 40, p.join(' gegen ')));
  assert.equal(e.at(-1).punkte, 10);
});

test('Lichtspur: Eine Fahrt läuft Feld für Feld und endet am Hindernis', mitPython, () => {
  for (const f of motor(...[1, 2, 3, 4, 5].map((halle) => ({ art: 'fahrt', a: { code: L.STARTPROGRAMM }, b: haus('Weitblick'), halle })))) {
    const belegt = new Set(f.kisten.map(String));
    for (const weg of f.wege) {
      weg.forEach((p, i) => { if (i) assert.equal(Math.abs(p[0] - weg[i - 1][0]) + Math.abs(p[1] - weg[i - 1][1]), 1); assert.ok(!belegt.has(String(p)), 'Feld doppelt befahren: ' + p); belegt.add(String(p)); });
    }
    assert.ok([0, 0.5, 1].includes(f.ende));
    f.aus.forEach((z) => { if (z) assert.ok(belegt.has(String(z)) || z[0] < 0 || z[1] < 0 || z[0] > 19 || z[1] > 13 || String(f.aus[0]) === String(f.aus[1]), 'kein Hindernis bei ' + z); });
    assert.equal(f.aus[0] === null, f.ende === 1);
  }
});

test('Lichtspur: Fehler im Programm werden auf Deutsch und mit Zeile gemeldet, nichts hängt', mitPython, () => {
  const faelle = [
    ['if vorn > 0\n    return "vor"', 2, /Doppelpunkt/], ['while True:\n    vorn = 1', null, /./], ['return zug(vorn, links, rechts)', null, /./],
    ['return vorne', 2, /vorne/], ['return "vor" + 1', 2, /./], ['return weit("oben", 1, "vor")', 2, /./],
  ];
  const e = motor(...faelle.map(([c]) => ({ art: 'fahrt', a: { code: zug(c) }, b: haus('Geradeaus'), halle: 4 })), { art: 'fahrt', a: { code: 'print("hallo")\n' }, b: haus('Geradeaus'), halle: 4 });
  faelle.forEach(([c, zeile, muster], i) => { assert.ok(e[i].fehler, c); if (zeile) assert.equal(e[i].fehler.zeile, zeile, c); assert.match(e[i].fehler.text, muster, c); assert.doesNotMatch(e[i].fehler.text, /Traceback|Error/, c); });
  assert.match(e.at(-1).fehler.text, /zug/);
});

test('Lichtspur: ungültige Antwort heißt geradeaus und wird gemeldet, print steht beim Schritt', mitPython, () => {
  const [f, gerade] = motor({ art: 'fahrt', a: { code: zug('print("Hallo", vorn)\nif vorn > 0:\n    return "vor"') }, b: haus('Geradeaus'), halle: 4 }, { art: 'fahrt', a: { code: zug('return "vor"') }, b: haus('Geradeaus'), halle: 4 });
  assert.equal(f.hinweis[1], null);
  assert.deepEqual(f.wege, gerade.wege);
  assert.match(f.ausgabe[0][1], /^Hallo \d+/);
  assert.equal(f.ausgabe[0][0], 0);
});

test('Lichtspur: Im Turnier ist nur Kursstoff erlaubt, beim Üben gibt es einen Hinweis', mitPython, () => {
  const spaeter = ['a = [vorn, links]\nreturn "vor"', 'return max("vor", "links")', 'import random\nreturn "vor"', 'return "links" if links > vorn else "vor"'];
  const erlaubt = 'beste = "vor"\nfor i in range(1, 3):\n    if weit("vor", i, "links") > 3 and not links == 0:\n        beste = "links"\nreturn beste';
  const e = motor(...spaeter.flatMap((c) => [{ art: 'pruefe', code: zug(c), streng: true }, { art: 'pruefe', code: zug(c) }]), { art: 'pruefe', code: zug(erlaubt), streng: true }, ...L.HAUS.map(([n]) => ({ art: 'serie', a: haus(n), b: haus('Geradeaus'), ab: 0, anzahl: 20, streng: true })));
  spaeter.forEach((c, i) => { assert.match(e[2 * i].fehler.text, /nur Stoff bis Termin 08/, c); assert.ok(!e[2 * i + 1].fehler && e[2 * i + 1].fremd.length, c); });
  assert.ok(!e[8].fehler && !e[8].fremd.length);
  for (const s of e.slice(9)) assert.deepEqual([s.abbruch, s.abbruchgrund], [[0, 0], null]);
});

test('Lichtspur: Probeaufruf unter der Funktion rechnet schon im frischen Python richtig, seine Ausgabe steht beim Start', mitPython, () => {
  const code = zug('if weit("vor", 0, "links") > vorn:\n    return "links"\nreturn "vor"') + 'print("Test:", zug(5, 2, 3))\n', ohne = code.slice(0, code.indexOf('print('));
  const auftraege = [{ art: 'fahrt', a: { code }, b: haus('Geradeaus'), halle: 4 }, { art: 'pruefe', code, streng: true }, { art: 'serie', a: { code }, b: haus('Geradeaus'), ab: 0, anzahl: 25, streng: true }];
  for (const a of auftraege) assert.ok(!motor(a)[0].fehler, a.art);
  const [f] = motor(auftraege[0]), [s] = motor(auftraege[2]), [t] = motor({ ...auftraege[2], a: { code: ohne } });
  assert.equal(f.ausgabe[0][0], -1); assert.match(f.ausgabe[0][1], /^Test: /);
  assert.deepEqual(s, t); assert.deepEqual(s.abbruch, [0, 0]);
  const [b] = motor({ art: 'serie', a: haus('Geradeaus'), b: { code }, ab: 0, anzahl: 25, streng: true });
  assert.deepEqual(b.abbruch, [0, 0]);
});

test('Lichtspur: typische Anfängerfehler bekommen die passende Erklärung', mitPython, () => {
  const faelle = [
    [zug('if vorn > 0:\n    return "vor"\nelse if links > 0:\n    return "links"'), 4, /elif/], [zug('if vorn > 0:\n    return "vor"\nelse\n    return "links"'), 4, /fehlt ein Doppelpunkt/],
    [zug('if gegner_vorn > 2:\n    return "vor"'), 2, /Klammern \(\)/], [zug('if links(2) > 2:\n    return "vor"'), 2, /Rechenzeichen/],
    [zug('print(int(h(vorn)))') + 'def h(x):\n    x = 1\n', 2, /return/], ['def zug(vorn, links, rechts):\n    x = 1\nreturn "vor"\n', 3, /eingerückt/],
    [zug('x = input("?")\nreturn "vor"'), 2, /input\(\) geht hier nicht/],
  ];
  const e = motor(...faelle.flatMap(([code]) => [{ art: 'fahrt', a: { code }, b: haus('Geradeaus'), halle: 4 }, { art: 'pruefe', code, streng: true }]));
  faelle.forEach(([c, zeile, muster], i) => { for (const r of [e[2 * i], e[2 * i + 1]]) { assert.equal(r.fehler.zeile, zeile, c); assert.match(r.fehler.text, muster, c); } });
});

test('Lichtspur: type() ist Kursstoff, fremder Stoff hat eine Zeile, zwei Programme in einem fallen auf', mitPython, () => {
  const e = motor({ art: 'pruefe', code: zug('print(type(vorn))\nreturn "vor"'), streng: true }, ...['x = [i for i in range(3)]', 'x = sum(i for i in range(3))'].map((c) => ({ art: 'pruefe', code: zug(c + '\nreturn "vor"') })), { art: 'pruefe', code: zug('return "vor"') + '\n' + zug('return "links"'), streng: true });
  assert.ok(!e[0].fehler && !e[0].fremd.length);
  assert.equal(e[1].fremd[0][0], 2); assert.equal(e[2].fremd[0][0], 2);
  assert.match(e[3].fehler.text, /zweimal.*# Gruppe/);
});

test('Lichtspur: Viele print-Zeilen reichen bis zum letzten Schritt', mitPython, () => {
  const [f] = motor({ art: 'fahrt', a: { code: zug('for i in range(30):\n    print(i)\nif links > 0:\n    return "links"\nelif vorn > 0:\n    return "vor"\nelse:\n    return "rechts"') }, b: haus('Weitblick'), halle: 2 });
  assert.equal(f.ausgabe.at(-1)[0], f.schritte - 1);
  assert.match(f.ausgabe.at(-1)[1], /gekürzt/);
  assert.equal(f.ausgabe.length, 21 * f.schritte);
});

test('Lichtspur: von Hand gefahren gelten dieselben Regeln', mitPython, () => {
  const e = motor({ art: 'handstart', halle: 4, b: haus('Geradeaus') }, ...Array.from({ length: 6 }, () => ({ art: 'handzug', richtung: 1 })));
  assert.deepEqual(e[0].wege, L.ERSTE_HALLE.bild.wege);
  assert.deepEqual(e.slice(1, 4).map((z) => z.schritte), [1, 2, 3]);
  assert.deepEqual(e[1].orte[0], [3, 6]);
  assert.ok(e.at(-1).ende !== null, 'rechts von Feld 6 steht eine Kiste');
});

test('Lichtspur, Einwurf: Links, Kennungen und kopierte Programme, auch gemischt', () => {
  const p = zug('return "vor"');
  assert.deepEqual(L.zerlege(''), []);
  assert.deepEqual(L.zerlege('Hallo zusammen, anbei unser Programm'), []);
  assert.deepEqual(L.zerlege('https://x.org/geteilt.html?id=aB3_x-9ZkQ\nhttps://x.org/geteilt.html?id=aB3_x-9ZkQ, https://x.org/geteilt?id=0123456789#x'), [{ id: 'aB3_x-9ZkQ' }, { id: '0123456789' }]);
  for (const t of [',', ';', ', ', '\n']) assert.deepEqual(L.zerlege('https://x.org/geteilt.html?id=AAAAAAAAA1' + t + '<https://x.org/geteilt.html?id=BBBBBBBBB2>'), [{ id: 'AAAAAAAAA1' }, { id: 'BBBBBBBBB2' }], JSON.stringify(t));
  assert.deepEqual(L.zerlege('Hallo, hier unser Programm in Informatik für das Turnier'), []);
  assert.deepEqual(L.zerlege('Informatik\n0123456789'), [{ id: '0123456789' }]);
  assert.deepEqual(L.zerlege('aB3_x-9ZkQ'), [{ id: 'aB3_x-9ZkQ' }]);
  assert.deepEqual(L.zerlege(p), [{ name: '', code: p }]);
  assert.deepEqual(L.zerlege('```python\r\n# Gruppe: Turbo\r\n' + p + '```\n\n# Gruppe: ' + 'x'.repeat(40) + '\n' + p), [{ name: 'Turbo', code: p }, { name: 'x'.repeat(24), code: p }]);
});

test('Lichtspur, Plätze: weniger als drei Prozentpunkte zum Ersten des Platzes heißt gleicher Platz', () => {
  const platz = (...p) => L.plaetze(p.map((x, i) => ({ name: String(i), p: x }))).map((t) => t.platz);
  assert.deepEqual(platz(70, 68, 66, 50), [1, 1, 3, 4]);
  assert.deepEqual(platz(50, 80), [1, 2]);
  assert.deepEqual(platz(60, 57), [1, 2]);
  assert.deepEqual(platz(60, 60, 60), [1, 1, 1]);
  assert.deepEqual(L.plaetze([]), []);
});

/* ── Turnier ohne Python: auftrag ist nachgestellt. Ein „Programm“ ist nur sein Name, stärker gewinnt jede Fahrt. ── */
const feld = (...namen) => namen.map((n) => ({ id: 'id-' + n, name: n, code: n }));
function attrappe({ haengt = [], paar = null, netz = false, dauer = null } = {}) {
  const rufe = [];
  const auftrag = async (w, ms) => {
    const a = w.a.code, b = w.b.code || w.b.haus;
    rufe.push({ a, b, ab: w.ab, anzahl: w.anzahl, ms, streng: w.streng });
    if (dauer) dauer(w.anzahl);
    if (netz) return { fehler: { text: 'Python lässt sich gerade nicht laden.' }, netz: true };
    if (haengt.includes(a) || haengt.includes(b) || String(paar) === String([a, b])) return { fehler: { text: 'zu lange' }, haengt: true };
    return { punkte: a < b ? w.anzahl : 0, abbruch: [0, 0], abbruchgrund: null };
  };
  return { rufe, auftrag };
}
const turnier = (f, m, o = {}) => L.turnier(f, { gilt: () => true, ab: 100, auftrag: m.auftrag, ...o });
const stand = (e) => e.feld.map((t) => [t.name, Math.round(t.p), t.raus]);

test('Lichtspur, Turnier: Stufen in Blöcken, eigene Hallen je Paar, Zeitgrenze je Block, Eingabe bleibt erhalten', async () => {
  const m = attrappe(), teile = [], e = await turnier(feld('A', 'B', 'C'), m, { fortschritt: (x, a, b, nr, von) => teile.push([x, a.name + b.name, nr, von]) });
  assert.equal(e.fahrten, 100);
  assert.deepEqual(stand(e), [['A', 100, false], ['B', 50, false], ['C', 0, false]]);
  assert.equal(e.feld[0].id, 'id-A');
  const bloecke = [5, 10, 10, 10, 10, 5, 10, 10, 10, 10, 10];
  for (const [paar, ab] of [['AB', 100], ['AC', 1100], ['BC', 2100]]) {
    const seine = m.rufe.filter((r) => r.a + r.b === paar);
    assert.deepEqual(seine.map((r) => r.anzahl), bloecke);
    assert.deepEqual(seine.map((r) => r.ab), bloecke.map((_, i) => ab + bloecke.slice(0, i).reduce((x, y) => x + y, 0)), 'lückenlos und ohne fremde Hallen');
  }
  assert.ok(m.rufe.every((r) => r.streng && r.ms === 5000 + 2000 * r.anzahl));
  assert.deepEqual(teile[1].slice(1), ['AC', 2, 3]);
  assert.ok(teile.every((t, i) => t[0] >= (i ? teile[i - 1][0] : 0) && t[0] < 1));
});

test('Lichtspur, Turnier: Nach jeder Stufe wird geschätzt, ob die nächste ins Budget passt', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const m = attrappe({ dauer: (n) => t.mock.timers.tick(n * 100) });   // drei Paare: Stufen brauchen 1,5 s, 6 s, 7,5 s, 15 s
  for (const [budget, fahrten] of [[1000, 5], [7500, 25], [15000, 50], [30000, 100]]) assert.equal((await turnier(feld('A', 'B', 'C'), m, { budget })).fahrten, fahrten, 'Budget ' + budget);
});

test('Lichtspur, Turnier: Das Budget gilt auch mitten in einer Stufe, die angefangene zählt nicht', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  let nr = 0;
  const m = attrappe({ dauer: () => t.mock.timers.tick(++nr <= 6 ? 100 : 20000) });   // nach der ersten Stufe wird alles plötzlich langsam
  const e = await turnier(feld('A', 'B', 'C', 'D'), m, { budget: 30000 });
  assert.equal(e.fahrten, 5);
  assert.deepEqual(stand(e).map((x) => x[1]), [100, 67, 33, 0]);
  assert.equal(nr, 8);
});

test('Lichtspur, Turnier: Reicht die Zeit nicht für die erste Stufe, nennt die Meldung die Nummer des langsamsten', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const m = attrappe(), langsam = async (w, ms) => { t.mock.timers.tick([w.a.code, w.b.code].includes('C') ? 9000 : 10); return m.auftrag(w, ms); };
  await assert.rejects(turnier(feld('A', 'B', 'C', 'D'), { auftrag: langsam }, { budget: 5000 }), /zu lange.*Nummer 3 der Liste/);
});

test('Lichtspur, Turnier: Wer mit drei Gegnern hängt, scheidet aus, auch wenn er es allein nicht tut', async () => {
  const m = attrappe(), launisch = async (w, ms) => (w.a.code === 'A' && w.b.code ? { fehler: {}, haengt: true } : m.auftrag(w, ms));
  assert.deepEqual(stand(await turnier(feld('A', 'B', 'C', 'D'), { auftrag: launisch })), [['A', 0, true], ['B', 100, false], ['C', 67, false], ['D', 33, false]]);
});

test('Lichtspur, Turnier: Drei, die nur paarweise hängen, reißen keinen Unbeteiligten mit', async (t) => {
  /* X und Y sind harmlos. In langen Fahrten hängen die drei H mit jedem, allein nie. */
  const gemein = (langsam) => { const m = attrappe(); return { auftrag: async (w, ms) => {
    if (w.b.code && [w.a.code, w.b.code].some((c) => c[0] === 'H')) return { fehler: {}, haengt: true };
    if (w.b.haus) langsam(w.a.code);
    return m.auftrag(w, ms);
  } }; };
  const raus = (e) => e.feld.filter((x) => x.raus).map((x) => x.name).join();
  assert.equal(raus(await turnier(feld('H1', 'H2', 'H3', 'X', 'Y', 'Z', 'P'), gemein(() => {}))).includes('X'), false);
  t.mock.timers.enable({ apis: ['Date'] });
  const e = await turnier(feld('P1', 'P2', 'P3', 'P4', 'H1', 'H2', 'H3', 'X'), gemein((c) => t.mock.timers.tick(c[0] === 'H' ? 900 : 100)));
  assert.equal(raus(e), 'H1,H2,H3', 'der langsamere trägt die Schuld, egal in welcher Reihenfolge abgegeben wurde');
});

test('Lichtspur, Turnier: „am meisten Zeit“ meint je Fahrt, nicht wer schon mehr Paare gefahren ist', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const namen = Array.from({ length: 25 }, (_, i) => 'P' + String(i + 1).padStart(2, '0')), m = attrappe();
  const auftrag = async (w, ms) => { t.mock.timers.tick([w.a.code, w.b.code].some((c) => c > 'P15') ? 4000 : 60); return m.auftrag(w, ms); };
  await assert.rejects(turnier(feld(...namen), { auftrag }), (e) => +/Nummer (\d+)/.exec(e.message)[1] > 15);
});

test('Lichtspur, Turnier: Ein hängendes Programm scheidet aus, die Gegner bekommen alle seine Fahrten', async () => {
  const m = attrappe({ haengt: ['A'] }), e = await turnier(feld('A', 'B', 'C'), m);
  assert.deepEqual(stand(e), [['A', 0, true], ['B', 100, false], ['C', 50, false]]);
  assert.equal(e.fahrten, 100);
  assert.deepEqual(m.rufe.slice(0, 3).map((r) => r.a + r.b), ['AB', 'AWeitblick', 'BWeitblick']);
  assert.ok(m.rufe.slice(3).every((r) => r.a === 'B' && r.b === 'C'));
});

test('Lichtspur, Turnier: Hängt ein Programm erst später, zählen auch die schon gefahrenen Paare für die Gegner', async () => {
  const m = attrappe(), spaet = async (w, ms) => (w.anzahl > 5 && (w.a.code === 'A') ? { fehler: {} } : m.auftrag(w, ms));
  assert.deepEqual(stand(await turnier(feld('A', 'B', 'C'), { auftrag: spaet })), [['A', 0, true], ['B', 100, false], ['C', 50, false]]);
});

test('Lichtspur, Turnier: zwei hängende teilen ihr Paar, ein Paar, das nur zusammen hängt, zählt halb', async () => {
  const zwei = await turnier(feld('A', 'B', 'C'), attrappe({ haengt: ['A', 'B'] }));
  assert.deepEqual(stand(zwei), [['A', 25, true], ['B', 25, true], ['C', 100, false]]);
  const m = attrappe({ paar: ['A', 'B'] }), e = await turnier(feld('A', 'B', 'C'), m);
  assert.deepEqual(stand(e), [['A', 75, false], ['B', 75, false], ['C', 0, false]]);
  assert.equal(m.rufe.filter((r) => r.a === 'A' && r.b === 'B').length, 1);
});

test('Lichtspur, Turnier: ohne Python bricht es mit Meldung ab, gilt() bricht sofort ab', async () => {
  await assert.rejects(turnier(feld('A', 'B'), attrappe({ netz: true })), /nicht laden/);
  const m = attrappe();
  await assert.rejects(turnier(feld('A', 'B', 'C'), m, { gilt: () => m.rufe.length < 2 }), /Abgebrochen/);
  assert.equal(m.rufe.length, 2);
});

test('Lichtspur, Turnier: 25 Programme sind 300 Paare je Stufe', async () => {
  const m = attrappe(), e = await turnier(feld(...Array.from({ length: 25 }, (_, i) => 'P' + String(i).padStart(2, '0'))), m);
  assert.equal(m.rufe.length, 11 * 300);
  assert.equal(e.fahrten, 100);
  assert.deepEqual(L.plaetze(e.feld).map((t) => t.id).slice(0, 2), ['id-P00', 'id-P01']);
});
