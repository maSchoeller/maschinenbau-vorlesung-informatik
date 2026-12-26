/* Selbsttest „Ergebnis und Aussage prüfen, nicht den Wortlaut“ (Regel: docs/app/INHALTE.md, Tests für Programmausgaben).
   1. pruefe_ausgabe (PY_PRELUDE in aufgaben.js) mit dem System-Python: Normalisierung, Zahlen, Reihenfolge, Meldungen.
   2. Robustheit je Aufgabe: Neben <id>.tests.py dürfen <id>.variante-N.py (anders formuliert, aber richtig: muss alle
      Tests bestehen) und <id>.falsch-N.py (typischer Fehler: muss mindestens einen Test nicht bestehen) liegen.
      Auch die Musterlösung muss bestehen und die Vorlage scheitern.
   3. Wächter: Kein Test vergleicht ganze Ausgabezeilen wörtlich, außer er trägt einen Kommentar „# wortlaut: <Grund>“.
   Ohne Python im PATH werden 1 und 2 übersprungen. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { SITE, APP } from '../../src/lib/pfade.mjs';

const aufgaben = fs.readFileSync(path.join(SITE, 'assets', 'js', 'aufgaben.js'), 'utf8');
const ENDE = '`;\n  /*PY-END*/'.replace(/\n/g, aufgaben.includes('\r\n') ? '\r\n' : '\n');
const PRELUDE = aufgaben.slice(aufgaben.indexOf('String.raw`') + 11, aufgaben.indexOf(ENDE));
const INHALTE = path.join(APP, 'inhalte');

const py = ['python', 'python3'].find((c) => spawnSync(c, ['--version']).status === 0);
const mitPython = { skip: py ? false : 'kein Python im PATH' };

/* Diagramme: Wo matplotlib fehlt (Bauserver), nimmt ein Ersatz jeden Aufruf an. Die Tests schreiben mit, was gezeichnet wird. */
const ERSATZ_PLT = `import sys, types
try:
    import matplotlib
    matplotlib.use("Agg")
except ImportError:
    class _Plt(types.ModuleType):
        def __getattr__(self, name):
            if name.startswith("__"):
                raise AttributeError(name)
            return lambda *a, **k: None
    sys.modules["matplotlib"] = types.ModuleType("matplotlib")
    sys.modules["matplotlib.pyplot"] = sys.modules["matplotlib"].pyplot = _Plt("matplotlib.pyplot")
`;

/* welten: Texte der Lager aus <Roboter welt="…"/>; module: site/assets/py (roboter, bauteil3d) wie im Browser einbinden;
   daten: Dateien aus data-files, die das Programm liest. Jeder Lauf bekommt damit einen eigenen, leeren Ordner. */
function lauf(src, tests, mode = 'programm', welten = [], module = false, daten = []) {
  const args = ['test', src, [], tests, mode].map((v) => JSON.stringify(v)).join(', ');
  /* über die Standardeingabe: mit -c wird die Kommandozeile unter Windows bei langen Tests zu lang (ENAMETOOLONG) */
  const kopf = module || welten.length ? `import sys\nsys.dont_write_bytecode = True\nsys.path.insert(0, ${JSON.stringify(path.join(SITE, 'assets', 'py'))})\n` : '';
  const lager = welten.length ? `\nimport roboter\n_WELTEN = ${JSON.stringify(welten)}\n` : '';
  const cwd = daten.length ? fs.mkdtempSync(path.join(os.tmpdir(), 'kurs-lauf-')) : undefined;
  daten.forEach((d) => fs.copyFileSync(d, path.join(cwd, path.basename(d))));
  const plt = /\bmatplotlib\b/.test(src + tests) ? ERSATZ_PLT : '';
  const r = spawnSync(py, ['-I', '-X', 'utf8', '-'], { input: kopf + plt + PRELUDE + lager + '\n_main(' + args + ')\n', encoding: 'utf8', timeout: 120000, cwd });
  if (cwd) fs.rmSync(cwd, { recursive: true, force: true });
  assert.equal(r.status, 0, String(r.stderr || r.error));
  const zeilen = r.stdout.split('\n').filter((l) => l.startsWith('\x1e')).map((l) => JSON.parse(l.slice(1)));
  const fatal = zeilen.find((z) => z.fatal);
  return { fatal, ergebnisse: zeilen.filter((z) => z.t !== undefined) };
}
const lies = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/* ── 1. Helfer ─────────────────────────────────────────────── */
test('pruefe_ausgabe: Wortlaut egal, Zahl und Aussage zählen', mitPython, () => {
  const tests = `
def test_a():
    pruefe_ausgabe([40], zahlen=[1.28], zuerst=["groß", "klein"])
`;
  const gut = [
    'x = input("Zahl: ")\nprint("Die große Pizza ist 1.28-mal so viel wie die 2 kleinen")',
    'x = input()\nprint(" die GROSSE pizza ist 1.2766 so viel wie die kleinen.")',
    'x = input()\nprint("Fläche: 1256")\nprint("Große Pizza: Faktor 1,28 gegenüber den kleinen!")',
  ];
  for (const src of gut) assert.ok(lauf(src, tests).ergebnisse[0].ok, src);
  const schlecht = [
    ['x = input()\nprint("Die kleinen sind 1.28-mal so viel wie die große")', /„klein“ statt „groß“/],
    ['x = input()\nprint("Die große Pizza ist 1.6-mal so viel")', /^Deine Ausgabe: Die große Pizza ist 1\.6-mal so viel\nFehler: 1\.6 statt 1\.28$/],
    ['x = input()', /Keine Ausgabe nach der letzten Eingabe/],
  ];
  for (const [src, muster] of schlecht) {
    const e = lauf(src, tests).ergebnisse[0];
    assert.equal(e.ok, false, src);
    assert.match(e.m, muster);
    /* Kurzform: höchstens drei beschriftete Zeilen, auch als Struktur d für die Oberfläche */
    assert.ok(Array.isArray(e.d) && e.d.length <= 3 && e.d.every(([k]) => ['Deine Ausgabe', 'Fehler', 'Tipp'].includes(k)), JSON.stringify(e.d));
  }
});

test('pruefe_ausgabe: kurze Wörter nur ganz, nicht, Tipps, Eingabeaufforderung zählt nicht', mitPython, () => {
  const tests = `
def test_ja():
    pruefe_ausgabe([1], woerter=["ja"], nicht=["nein"])
def test_tipp():
    pruefe_ausgabe([1], zahlen=[5], tipps={7: "Plus statt mal?"})
def test_prompt():
    pruefe_ausgabe([1], woerter=["Treffer"])
`;
  let r = lauf('x = input("Treffer eingeben: ")\nprint("Jacke an")\nprint("7")', tests).ergebnisse;
  assert.equal(r[0].ok, false); assert.match(r[0].m, /„ja“ fehlt/);
  assert.equal(r[1].ok, false); assert.match(r[1].m, /Tipp: Plus statt mal\?/);
  assert.equal(r[2].ok, false, 'Text der Eingabeaufforderung darf nicht zählen');
  r = lauf('x = input()\nprint("Ja!")\nprint("Nein, doch nicht")', tests).ergebnisse;
  assert.equal(r[0].ok, false); assert.match(r[0].m, /„nein“ passt hier nicht/);
  r = lauf('x = input()\nprint("Ja, 5 Stück, Treffer")', tests).ergebnisse;
  assert.deepEqual(r.map((e) => e.ok), [true, true, true]);
});

test('pruefe_ausgabe: zeile_mit, zusammen, Reihenfolge der Zahlen', mitPython, () => {
  const tests = `
def test_zeile_mit():
    pruefe_ausgabe([], zahlen=[3], zeile_mit="sechsen")
def test_zusammen():
    pruefe_ausgabe([], zahlen=[30, 7.5], zusammen=True)
def test_reihenfolge():
    pruefe_ausgabe([], zahlen=[30, 7.5])
def test_ungeordnet():
    pruefe_ausgabe([], zahlen=[30, 7.5], ungeordnet=True, zeile_mit="km")
`;
  let r = lauf('print("Sechsen: 3")\nprint("Einsen: 1")\nprint("30 Minuten")\nprint("7.5 km")', tests).ergebnisse;
  assert.deepEqual(r.map((e) => e.ok), [true, true, false, false]);
  r = lauf('print("7.5 km nach 30 Minuten")', tests).ergebnisse;
  assert.match(r[2].m, /Reihenfolge: erst 30, dann 7.5/);
  assert.equal(r[3].ok, true, 'ungeordnet: Reihenfolge egal');
});

/* ── 2. Aufgaben mit Varianten ─────────────────────────────── */
function codeAufgaben() {
  const liste = [];
  for (const v of fs.readdirSync(INHALTE).filter((d) => /^v\d+$/.test(d)).sort()) {
    const mdx = path.join(INHALTE, v, 'labor.mdx');
    if (!fs.existsSync(mdx)) continue;
    const text = lies(mdx);
    for (const m of text.matchAll(/<Aufgabe\b([^>]*)>([\s\S]*?)<\/Aufgabe>/g)) {
      const kopf = m[1], rumpf = m[2];
      const tests = rumpf.match(/<Python rolle="tests" datei="([^"]+)"/);
      if (!tests) continue;
      const loesung = rumpf.match(/<Python rolle="solution" datei="([^"]+)"/);
      const vorlage = rumpf.match(/<Editor datei="([^"]+)"/);
      const modus = (kopf.match(/data-mode="([^"]+)"/) || [])[1] || 'programm';
      const p = (d) => path.join(INHALTE, v, d);
      liste.push({
        name: `${v}/${tests[1]}`, art: (kopf.match(/art="([^"]+)"/) || [])[1], modus, tests: p(tests[1]),
        loesung: loesung && p(loesung[1]), vorlage: vorlage && !/data-vorlage-fertig/.test(kopf) && p(vorlage[1]), dateien: /data-files=/.test(kopf),
        daten: ((kopf.match(/data-files="([^"]+)"/) || [])[1] || '').split(/\s+/).filter((d) => d && !d.endsWith('.py')).map((d) => path.join(SITE, d.replace(/^\.\.\//, ''))),
        welten: ((rumpf.match(/<Roboter [^>]*welt="([^"]+)"/) || [])[1] || '').split(/\s+/).filter(Boolean).map((w) => lies(p(w)).replace(/^\n+|\s+$/g, '')),
      });
    }
  }
  return liste;
}
const AUFGABEN = codeAufgaben();

for (const a of AUFGABEN) {
  const stamm = a.tests.replace(/\.tests\.py$/, '');
  const ordner = path.dirname(stamm), basis = path.basename(stamm);
  const extra = fs.readdirSync(ordner).filter((f) => f.startsWith(basis + '.') && /\.(variante|falsch)-\d+\.py$/.test(f)).sort();
  if (!extra.length || !['code', 'klausur', 'pap-zeichnen'].includes(a.art)) continue;
  test(`Robustheit ${a.name}: Lösung und Varianten bestehen, Fehlerbilder und Vorlage nicht`, mitPython, () => {
    const tests = lies(a.tests);
    const pruefe = (datei, soll) => {
      const { fatal, ergebnisse } = lauf(lies(datei), tests, a.modus, a.welten, a.dateien, a.daten);
      const ok = !fatal && ergebnisse.length > 0 && ergebnisse.every((e) => e.ok);
      const detail = fatal ? fatal.fatal : ergebnisse.filter((e) => !e.ok).map((e) => `${e.t}: ${e.m}`).join('\n');
      assert.equal(ok, soll, `${path.basename(datei)} soll ${soll ? 'bestehen' : 'scheitern'}${soll ? '\n' + detail : ''}`);
    };
    if (a.loesung) pruefe(a.loesung, true);
    if (a.vorlage) pruefe(a.vorlage, false);
    for (const f of extra) pruefe(path.join(ordner, f), f.includes('.variante-'));
  });
}

/* ── 3. Wächter ────────────────────────────────────────────── */
test('Wächter: Tests für Programmausgaben vergleichen keine ganzen Zeilen wörtlich (außer „# wortlaut: Grund“)', () => {
  /* wörtliche Zeilenvergleiche: zeile.lower() == …, … == soll, l.lower() in ("zu klein", …), zeile.split(":")[-1].strip() == "…" */
  const muster = /\.lower\(\)\s*==|==\s*soll\b|\bist\s*==\s*soll|\bletzte\s*==|\b[a-z]\.lower\(\)\s+in\s+[\w("]|\.strip\(\)\s*==\s*"/;
  const treffer = [];
  for (const a of AUFGABEN) {
    const t = lies(a.tests);
    if (!/run_program|mit_zufall|mit_liste/.test(t)) continue;
    if (/#\s*wortlaut:\s*\S/.test(t)) continue;
    if (muster.test(t)) treffer.push(a.name);
  }
  assert.deepEqual(treffer, [], 'Diese Tests vergleichen Ausgabezeilen wörtlich. Auf pruefe_ausgabe umstellen oder „# wortlaut: <Grund>“ ergänzen:\n' + treffer.join('\n'));
});

test('Wächter: Testmeldungen kommen kurz über pruefe_ausgabe oder fehler(), nicht als eigener Fließtext', () => {
  /* verboten: assert … (mit oder ohne Text) und raise AssertionError("…");
     erlaubt: raise AssertionError("Erklärung" + t) – eine abgefangene Meldung bekommt einen eigenen Tipp vorangestellt */
  const treffer = [];
  for (const a of AUFGABEN) {
    lies(a.tests).split('\n').forEach((z, i) => {
      if (/^\s*#/.test(z)) return;
      const roh = /^\s*assert\b/.test(z) || (/raise AssertionError\(/.test(z) && !/\+\s*(t|str\(e\))\s*\)\s*$/.test(z));
      if (roh) treffer.push(`${a.name}:${i + 1}`);
    });
  }
  assert.deepEqual(treffer, [], 'Diese Stellen melden mit eigenem Text. Auf fehler(problem, ausgabe=…, tipp=…) umstellen (Regel: INHALTE.md, Tests für Programmausgaben):\n' + treffer.join('\n'));
});
