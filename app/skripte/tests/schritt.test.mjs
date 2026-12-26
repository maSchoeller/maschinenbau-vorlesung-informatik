// „Schritt für Schritt“: Die Aufzeichnung (TRACE_PY in site/assets/js/viz.js) läuft hier mit dem Python des Rechners.
// Geprüft wird, was die Ansicht braucht: Kursbefehle bleiben zu, Bauteile sind ein Kasten statt Hunderter Listen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const wurzel = fileURLToPath(new URL('../../../', import.meta.url));
const viz = readFileSync(wurzel + 'site/assets/js/viz.js', 'utf8').replace(/\r\n/g, '\n');
const trace = /var TRACE_PY = String\.raw`([\s\S]*?)`;/.exec(viz)[1];
const HUELLE = `
import sys, json, ast, types
sys.dont_write_bytecode = True
sys.path.insert(0, 'site/assets/py')
d = json.load(sys.stdin)
ka = types.ModuleType('kursausgabe'); gesendet = []
ka.zeige = lambda art, daten: gesendet.append(art)
sys.modules['kursausgabe'] = ka
g = {'__name__': '__main__', '_kc_src': d['code'], '_kc_stdin': '', '_kc_inputs': '', '_kc_max': d.get('max', 1000), '_kc_welt': d.get('welt', '')}
b = ast.parse(d['trace']); letzte = b.body.pop()
exec(compile(b, 'trace', 'exec'), g)
r = json.loads(eval(compile(ast.Expression(letzte.value), 'trace', 'eval'), g))
r['gesendet'] = gesendet
print(json.dumps(r))
`;
function lauf(code, mehr = {}) {
  const r = spawnSync(process.env.PYTHON || 'python', ['-X', 'utf8', '-c', HUELLE], { cwd: wurzel, input: JSON.stringify({ trace, code, ...mehr }), encoding: 'utf8', maxBuffer: 1 << 26 });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout.trim().split('\n').pop());
}

/* Eine Welle aus Stufen, jedes Bauteil steckt in einer Variablen */
const WELLE = `from bauteil3d import *

durchmesser = [30, 24, 18, 12]
laenge = 20
teile = []
for i in range(len(durchmesser)):
    stufe = zylinder(durchmesser[i], laenge)
    stufe = verschiebe(stufe, 0, 0, i * laenge)
    teile.append(stufe)
meine_welle = vereinige(teile)
zeige(meine_welle)
`;

test('Bauteile: ein Kasten je Teil, Netzdaten nur einmal, nichts wird während der Aufzeichnung gezeichnet', () => {
  const d = lauf(WELLE);
  assert.equal(d.err ?? null, null);
  assert.ok(Math.max(...d.steps.map((s) => Object.keys(s.h).length)) <= 10, 'der Speicher bleibt klein');
  const kaesten = d.steps.flatMap((s) => Object.values(s.h)).filter((h) => h.t === 'Bauteil');
  assert.ok(kaesten.length && kaesten.every((h) => h.k === 'teil' && !h.items && Object.keys(h).length <= 3));
  assert.ok(Object.values(d.teile).some((t) => t.p === 'Zylinder, Durchmesser 30, Länge 20' && t.v.length === t.e));
  assert.deepEqual(d.gesendet, []);
});

test('Bauteile: geschachtelte Aufrufe stehen von innen nach außen im Schritt', () => {
  const d = lauf('from bauteil3d import *\nb = vereinige(zylinder(20, 5), verschiebe(zylinder(10, 40), 0, 0, 5))\nzeige(b)\n');
  const namen = d.steps.map((s) => (s.k || []).map((k) => k.n)).filter((n) => n.length);
  assert.deepEqual(namen, [['zylinder', 'zylinder', 'verschiebe', 'vereinige'], ['zeige']]);
});

test('3D-Welt: jedes setze() hält das hingestellte Teil fest, zeige() ohne Angabe nennt keines', () => {
  const d = lauf('from bauteil3d import *\nfor i in range(3):\n    setze(quader(20, 20, 10), 0, 0, 10 * i)\nzeige()\n');
  assert.equal(d.err ?? null, null);
  const rufe = d.steps.flatMap((s) => s.k || []);
  assert.deepEqual(rufe.map((k) => k.n), ['quader', 'setze', 'quader', 'setze', 'quader', 'setze', 'zeige']);
  const gestellt = rufe.filter((k) => k.n === 'setze').map((k) => d.teile[k.w]);
  assert.deepEqual(gestellt.map((t) => Math.min(...t.v.map((p) => p[2]))), [0, 10, 20]);
  assert.ok(gestellt.every((t) => t.v.length === 8 && t.g.length === 12));
  assert.deepEqual(rufe.at(-1).a.filter((a) => a[1]), []);
  assert.deepEqual(d.gesendet, []);
});

test('Kursbefehle stehen nicht einzeln im Speicher, eine eigene Funktion gleichen Namens schon', () => {
  const d = lauf('from bauteil3d import *\ndef verschiebe(zeichen, schluessel):\n    return chr(ord(zeichen) + schluessel)\nx = verschiebe("A", 2)\n');
  const letzter = d.steps.at(-1);
  const namen = letzter.f[0][2].map((v) => v[0]);
  assert.deepEqual(namen, ['verschiebe', 'x']);
  assert.equal(letzter.kn.bauteil3d, 11);
});

test('Roboter: Lager, Fahrt und Antworten passen zu jedem Schritt', () => {
  const d = lauf('from roboter import *\nwhile frei():\n    vor()\nif paket_da():\n    nimm()\nvor()\n', { welt: '>.P\n...\n' });
  assert.match(d.err, /^Vor dem Roboter ist die Wand/);
  assert.equal(d.rob.schritte.length >= 3, true);
  const bedingungen = d.steps.filter((s) => s.c).map((s) => s.c);
  assert.deepEqual(bedingungen.map((c) => [c[0], c[3]]), [['frei()', true], ['frei()', true], ['frei()', false], ['paket_da()', true]]);
  assert.deepEqual(d.steps.map((s) => s.sp ?? 0).filter((n, i, a) => n !== a[i - 1]), [0, 1, 2, 3, 4]);
  assert.deepEqual(d.gesendet, []);
});

test('Ohne Kursbefehle bleibt die Aufzeichnung wie sie war', () => {
  const d = lauf('a = [1, 2]\nb = a\nb.append(3)\nprint(a)\n');
  assert.equal(d.rob, undefined);
  assert.equal(d.teile, undefined);
  assert.equal(d.out, '[1, 2, 3]\n');
  assert.ok(d.steps.every((s) => !s.k && !s.kn && s.sp === undefined));
});

test('Endlosschleife endet mit Hinweis', () => {
  const d = lauf('from roboter import *\nwhile True:\n    links()\n', { max: 60 });
  assert.ok(d.trunc);
  assert.ok(d.steps.length <= 61);
});

/* ── Schleifen: Durchläufe zählen, auch wenn der Wert gleich bleibt ── */
const schleifenRunden = new Function(/  function schleifenRunden\(data\) \{[\s\S]*?\n  \}\n/.exec(viz)[0] + 'return schleifenRunden;')();
const runden = (code, zeile, mehr) => schleifenRunden(lauf(code, mehr)).filter((r) => r && (!zeile || r.zeile === zeile)).map((r) => r.nr);

test('for-Schleife: gleiche Werte hintereinander sind trotzdem eigene Durchläufe', () => {
  assert.deepEqual(runden('for x in [70, 70, 81]:\n    print(x)\n'), [1, 2, 3, 0]);
  assert.deepEqual(runden('for z in "aab":\n    pass\nprint("ende")\n'), [1, 2, 3, 0]);
  assert.deepEqual(runden('for x in []:\n    print(x)\nprint("leer")\n'), [0]);
});

test('Verschachtelte Schleifen: die innere beginnt jedes Mal wieder bei 1', () => {
  const stern = 'for zeile in range(1, 4):\n    for stern in range(zeile):\n        print("*", end="")\n    print()\n';
  assert.deepEqual(runden(stern, 1), [1, 2, 3, 0]);
  assert.deepEqual(runden(stern, 2), [1, 0, 1, 2, 0, 1, 2, 3, 0]);
});

test('Schleifen in Funktionen, mit Aufruf im Kopf und while', () => {
  assert.deepEqual(runden('def summe(liste):\n    s = 0\n    for x in liste:\n        s = s + x\n    return s\na = summe([1, 1])\nb = summe([2])\n', 3), [1, 2, 0, 1, 0]);
  assert.deepEqual(runden('def werte():\n    return [5, 5]\nfor x in werte():\n    print(x)\n', 3), [1, 2, 0]);
  assert.deepEqual(runden('i = 0\nwhile i < 2:\n    i = i + 1\nprint(i)\n'), [1, 2, 0]);
  assert.deepEqual(runden('def f(liste):\n    for x in liste:\n        if x == 7:\n            return x\n    return 0\nf([1, 7, 3])\nf([7])\n', 2), [1, 2, 1]);
});

test('Viele Bauteile: das gezeigte Teil hat immer ein Bild, Zwischenergebnisse dürfen leer bleiben', () => {
  const d = lauf('from bauteil3d import *\nteil = zylinder(50, 5)\nfor i in range(39):\n    teil = vereinige(teil, verschiebe(zylinder(5, 10), i, 0, 5))\nzeige(teil)\n');
  const ruf = d.steps.flatMap((s) => s.k || []).find((k) => k.n === 'zeige');
  const fertig = d.teile[ruf.a[0][1][1]];
  assert.ok(fertig.v && fertig.v.length === fertig.e);
  const summe = Object.values(d.teile).reduce((n, t) => n + (t.v ? t.v.length : 0), 0);
  assert.ok(summe <= 60000, String(summe));
});

test('Roboter: ein zweites Lager mitten im Programm gehört nur zu den Schritten danach', () => {
  const d = lauf('from roboter import *\nhalle(4, 3)\nvor()\nhalle(6, 2)\nvor()\nvor()\n');
  assert.equal(d.rob.lager.length, 3);
  const letzter = d.steps.at(-1);
  assert.equal(d.rob.lager[letzter.w].schritte.length, 2);
  assert.ok(d.rob.lager[1].welt.startsWith('>...\n'));
  assert.ok(d.rob.lager[2].welt.startsWith('>.....\n'));
  assert.deepEqual(d.steps.map((s) => [s.w ?? 0, s.sp ?? 0]).slice(-4), [[1, 1], [2, 0], [2, 1], [2, 2]]);
});

test('Durchläufe: zwei Aufrufe in einer Zeile, Rekursion und mehrzeilige Köpfe zählen richtig', () => {
  const enthaelt = 'def enthaelt(liste, wert):\n    for w in liste:\n        if w == wert:\n            return True\n    return False\n';
  assert.deepEqual(runden(enthaelt + 'print(enthaelt([1, 2, 3], 3) and enthaelt([4, 5, 6], 5))\n', 2), [1, 2, 3, 1, 2]);
  assert.deepEqual(runden('def f(n):\n    for i in range(3):\n        if n == 0:\n            return 0\n        return f(n - 1)\nf(2)\nf(0)\n', 2), [1, 1, 1, 1]);
  assert.deepEqual(runden('n = 3\nfor i in range(\n    1,\n    n,\n):\n    print(i)\nprint("ende")\n', 2), [1, 2, 0]);
  assert.deepEqual(runden('i = 0\nwhile (i < 5 and\n       i < 2):\n    i = i + 1\nprint(i)\n', 2), [1, 2, 0]);
  assert.deepEqual(runden('for x in [i * 2 for i in range(3)]:\n    print(x)\nprint("ende")\n', 1), [1, 2, 3, 0]);
  assert.deepEqual(runden('for p in sorted([[1, 5], [2, 3]], key=lambda q: q[1]):\n    print(p)\nprint("ende")\n', 1), [1, 2, 0]);
  assert.deepEqual(runden('n = 0\nwhile True:\n    for x in [1, 2]:\n        n = n + x\n    if n > 3:\n        break\n', 3), [1, 2, 0, 1, 2, 0]);
});

test('Eingesetzte Werte: nur im Kopf der Schleife, nicht im Rumpf dahinter und nicht für Laufvariablen', () => {
  const ersetzt = (code) => lauf(code).steps.map((s) => s.s).filter(Boolean);
  assert.deepEqual(ersetzt('i = 7\nfor x in [i * 2 for i in range(3)]:\n    pass\n'), []);
  assert.deepEqual([...new Set(ersetzt('l = [1, 2]\nfor x in l: print(x)\n'))], []);
  assert.deepEqual([...new Set(ersetzt('n = 2\nfor x in range(n): print(x)\n'))], ['for x in range(2): print(x)']);
});

test('Ein Programm nur aus Kommentaren hat keinen Schritt mit einer Zeile', () => {
  assert.ok(!lauf('# nichts\n# zu tun\n').steps.some((s) => s.l > 0));
  assert.ok(!lauf('').steps.some((s) => s.l > 0));
});

test('Mehrzeilige Liste im Kopf und break: Der nächste Anlauf beginnt wieder bei 1', () => {
  const teile = 'for gesucht in [3, 5]:\n    for teil in [\n        [3, "Schraube"],\n        [5, "Mutter"]\n    ]:\n        if teil[0] >= 3:\n            print(teil[1])\n            break\n';
  assert.deepEqual(runden(teile, 2), [1, 1]);
});

test('range(...) wird nur beim Betreten der Schleife ausgewertet: nur dann heißt es „setzt ein“', () => {
  const d = lauf('for a in range(2):\n    n = 2\n    for i in range(n):\n        n = n - 1\n');
  assert.deepEqual(schleifenRunden(d).filter((r) => r && r.zeile === 3).map((r) => [r.nr, r.erst]), [[1, true], [2, false], [0, false], [1, true], [2, false], [0, false]]);
});

test('Datei: In der Ansicht steht „offene Datei …“, nach dem Block „geschlossene Datei …“, nie der Name aus Python', () => {
  const pfad = 'app/inhalte/v15/labor/w-plan.start.json';
  const d = lauf(`with open("${pfad}") as datei:\n    for zeile in datei:\n        n = 1\nprint(n)\n`);
  const text = JSON.stringify(d.steps);
  assert.ok(!text.includes('TextIOWrapper'));
  assert.ok(text.includes(`"offene Datei ${pfad}","Datei"`) && text.includes(`"geschlossene Datei ${pfad}","Datei"`));
});
