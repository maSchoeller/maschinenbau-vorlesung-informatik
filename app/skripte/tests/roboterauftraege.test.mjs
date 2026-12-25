/* Roboteraufträge (<Station id="roboter-N"> in der einen Liste, in alten Terminen <Roboterauftrag>): je Termin mindestens zwei, richtig aufgebaut,
   nur mit dem Stoff und den Kursbefehlen bis zu diesem Termin, Lösung besteht, Vorlage und falsche Fassungen nicht.
   Beim Schreiben:  ROBOTER_TERMIN=05 node --test skripte/tests/roboterauftraege.test.mjs  (nur ein Termin). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { APP, SITE } from '../../src/lib/pfade.mjs';

const lies = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const INHALTE = path.join(APP, 'inhalte');
const aufgabenJs = lies(path.join(SITE, 'assets', 'js', 'aufgaben.js'));
const PRELUDE = aufgabenJs.slice(aufgabenJs.indexOf('String.raw`') + 11, aufgabenJs.indexOf('`;\n  /*PY-END*/'));
const AB = Object.fromEntries(JSON.parse(lies(path.join(SITE, 'assets', 'data', 'kursbefehle.json'))).befehle.filter((b) => b.modul === 'roboter').map((b) => [b.name, b.ab]));
const py = ['python', 'python3'].find((c) => spawnSync(c, ['--version']).status === 0);
const mitPython = { skip: py ? false : 'kein Python im PATH' };
function python(programm) {
  const r = spawnSync(py, ['-I', '-X', 'utf8', '-'], { input: `import sys\nsys.dont_write_bytecode = True\nsys.path.insert(0, ${JSON.stringify(path.join(SITE, 'assets', 'py'))})\n${programm}`, encoding: 'utf8', timeout: 120000 });
  assert.equal(r.status, 0, String(r.stderr || r.error));
  return r.stdout.replace(/\r/g, '');
}

/* Was ein Programm benutzt, und ab welchem Termin das im Kurs vorkommt */
const STOFF = String.raw`
import ast, json
def stoff(quelle, befehle):
    funde = []
    def merke(k, ab, was): funde.append([k.lineno, ab, was])
    baum = ast.parse(quelle)
    eigene = {k.name for k in ast.walk(baum) if isinstance(k, ast.FunctionDef)}
    ab_name = {"print":1,"input":1,"int":1,"float":1,"range":5,"round":7,"str":8,"bool":8,"ord":11,"chr":11,"len":12,"sum":14,"min":14,"max":14}
    ab_name.update(befehle)
    erlaubt = (ast.Module, ast.Expr, ast.Assign, ast.Name, ast.Load, ast.Store, ast.Constant, ast.BinOp, ast.UnaryOp, ast.USub, ast.Add, ast.Sub, ast.Mult, ast.Div,
               ast.Call, ast.ImportFrom, ast.alias, ast.operator, ast.cmpop, ast.boolop, ast.unaryop, ast.FormattedValue, ast.arguments, ast.arg, ast.expr_context)
    def geh(n, schleife):
        for k in ast.iter_child_nodes(n):
            if isinstance(k, ast.If):
                merke(k, 2, "if")
                if not k.orelse: merke(k, 3, "if ohne else")
                if len(k.orelse) == 1 and isinstance(k.orelse[0], ast.If): merke(k, 3, "elif")
            elif isinstance(k, ast.Compare):
                merke(k, 2, "Vergleich")
                if len(k.ops) > 1: merke(k, 99, "verketteter Vergleich")
                for o in k.ops:
                    if isinstance(o, ast.NotEq): merke(k, 4, "!=")
                    elif not isinstance(o, (ast.Eq, ast.Lt, ast.LtE, ast.Gt, ast.GtE)): merke(k, 99, type(o).__name__)
            elif isinstance(k, ast.JoinedStr): merke(k, 2, "f-String")
            elif isinstance(k, ast.BoolOp): merke(k, 3, "and/or")
            elif isinstance(k, (ast.While, ast.For)):
                merke(k, 4 if isinstance(k, ast.While) else 5, "Schleife")
                if schleife: merke(k, 6 if isinstance(k, ast.For) else 4, "Schleife in Schleife")
                if k.orelse: merke(k, 99, "else an Schleife")
                if isinstance(k, ast.For) and not (isinstance(k.iter, ast.Call) and getattr(k.iter.func, "id", "") == "range"): merke(k, 11, "for über Text oder Liste")
            elif isinstance(k, ast.FunctionDef):
                merke(k, 7, "def")
                if k.args.defaults or k.args.kwonlyargs or k.args.vararg or k.decorator_list: merke(k, 99, "Vorgabewerte")
            elif isinstance(k, ast.Return): merke(k, 7, "return")
            elif isinstance(k, ast.Import):
                merke(k, 9 if [a.name for a in k.names] == ["random"] else 99, "import")
            elif isinstance(k, ast.Attribute): merke(k, {"randint": 9, "append": 13}.get(k.attr, 99), "." + k.attr)
            elif isinstance(k, ast.List): merke(k, 12, "Liste")
            elif isinstance(k, ast.Subscript):
                merke(k, 12, "Index")
                if isinstance(k.slice, ast.Slice): merke(k, 99, "Ausschnitt")
            elif isinstance(k, ast.Mod): funde.append([0, 8, "%"])
            elif isinstance(k, ast.Not): funde.append([0, 4, "not"])
            elif not isinstance(k, erlaubt): merke(k, 99, type(k).__name__) if hasattr(k, "lineno") else funde.append([0, 99, type(k).__name__])
            if isinstance(k, ast.Constant) and isinstance(k.value, bool): merke(k, 2, "True/False")
            if isinstance(k, ast.Assign) and (len(k.targets) > 1 or isinstance(k.targets[0], ast.Tuple)): merke(k, 99, "Mehrfachzuweisung")
            if isinstance(k, ast.Call) and isinstance(k.func, ast.Name):
                if k.func.id not in eigene: merke(k, ab_name.get(k.func.id, 99), k.func.id + "()")
                if k.func.id == "range" and len(k.args) == 3: merke(k, 6, "range mit Schritt")
                if k.keywords: merke(k, 99, "Schlüsselwort-Argument")
            geh(k, schleife or isinstance(k, (ast.For, ast.While)))
    geh(baum, False)
    return funde
`;

const lehrTermine = fs.readdirSync(INHALTE).filter((d) => /^v\d+$/.test(d) && fs.existsSync(path.join(INHALTE, d, 'labor.mdx'))).sort();
const NUR = process.env.ROBOTER_TERMIN;
for (const v of lehrTermine.filter((x) => !NUR || x === 'v' + NUR)) {
  const termin = Number(v.slice(1));
  const ordner = path.join(INHALTE, v);
  const text = lies(path.join(ordner, 'labor.mdx'));
  const auftraege = [...text.matchAll(/<(Roboterauftrag|Station(?= id="roboter-))\b([^>]*)>([\s\S]*?)<\/\1>/g)].map((m) => ({ kopf: m[2], rumpf: m[3], nr: (/id="roboter-(\d)"/.exec(m[2]) || [])[1] }));

  test(`Roboterwelt Termin ${v.slice(1)}: mindestens zwei Aufträge, vollständig aufgebaut`, () => {
    assert.ok(auftraege.length >= 2, `${auftraege.length} Aufträge`);
    assert.deepEqual(auftraege.map((a) => a.nr), auftraege.map((_, i) => String(i + 1)), 'Kennungen roboter-1, roboter-2, …');
    for (const { kopf, rumpf, nr } of auftraege) {
      const wo = `${v} roboter-${nr}`, st = `labor/rw-${nr}`;
      assert.match(kopf, /sterne="[34]"/, wo);
      const welten = (/<Roboter welt="([^"]+)"/.exec(rumpf) || [])[1];
      assert.ok(welten, wo + ': <Roboter welt="…">');
      assert.ok(welten.split(/\s+/).length >= (termin === 1 ? 1 : 2), wo + ': mindestens zwei Lager');
      for (const teil of [`<Aufgabe art="code" id="rw-${nr}"`, 'data-mode="programm"', `<Editor datei="${st}.vorlage.py"`, `<Python rolle="tests" datei="${st}.tests.py"`, `<Python rolle="solution" datei="${st}.solution.py"`, '<Tipps>'])
        assert.ok(rumpf.includes(teil), `${wo}: ${teil} fehlt`);
      assert.ok(rumpf.indexOf('<Roboter ') < rumpf.indexOf('<Editor '), wo + ': <Roboter> steht vor <Editor>');
      const dateien = fs.readdirSync(path.join(ordner, 'labor'));
      assert.ok(dateien.filter((f) => f.startsWith(`rw-${nr}.falsch-`)).length >= 2, wo + ': zwei falsche Fassungen');
      assert.ok(dateien.some((f) => f.startsWith(`rw-${nr}.variante-`)), wo + ': eine zweite richtige Fassung');
      const sichtbar = (kopf + rumpf).replace(/`[^`]*`/g, '');
      assert.doesNotMatch(sichtbar, /[–—]|\bMinuten?\b|\bPause\b|Java-?Kara|\bKara\b|Klausur|Knobel/, wo + ': Wortwahl');
      assert.doesNotMatch(sichtbar.replace(/<[^>]+>/g, ''), /!/, wo + ': Ausrufezeichen');
      const spalten = welten.split(/\s+/).map((w) => lies(path.join(ordner, w)).trim().split('\n')[0].length);
      assert.ok(Math.max(...spalten) <= 12, wo);
    }
  });

  test(`Roboterwelt Termin ${v.slice(1)}: nur Stoff und Kursbefehle bis zu diesem Termin`, mitPython, () => {
    const dateien = fs.readdirSync(path.join(ordner, 'labor')).filter((f) => /^rw-\d\.(solution|vorlage|falsch-\d+|variante-\d+)\.py$/.test(f));
    const quellen = Object.fromEntries(dateien.map((f) => [f, lies(path.join(ordner, 'labor', f))]));
    const aus = JSON.parse(python(`${STOFF}\nq = json.loads(${JSON.stringify(JSON.stringify(quellen))})\nb = json.loads(${JSON.stringify(JSON.stringify(AB))})\nprint(json.dumps({n: stoff(t, b) for n, t in q.items()}))`));
    const zuFrueh = Object.entries(aus).flatMap(([f, l]) => l.filter((x) => x[1] > termin).map((x) => `${f}:${x[0]} ${x[2]} (${x[1] === 99 ? 'nicht im Kurs' : 'erst ab Termin ' + x[1]})`));
    assert.deepEqual(zuFrueh, []);
  });

  for (const { rumpf, nr } of auftraege) {
    test(`Roboterwelt Termin ${v.slice(1)}, Auftrag ${nr}: Lösung und Varianten bestehen, Vorlage und falsche Fassungen nicht`, mitPython, () => {
      const lab = path.join(ordner, 'labor');
      const welten = /<Roboter welt="([^"]+)"/.exec(rumpf)[1].split(/\s+/).map((w) => lies(path.join(ordner, w)).replace(/^\n+|\s+$/g, ''));
      const tests = lies(path.join(lab, `rw-${nr}.tests.py`));
      for (const f of fs.readdirSync(lab).filter((x) => new RegExp(`^rw-${nr}\\.(solution|vorlage|falsch-\\d+|variante-\\d+)\\.py$`).test(x))) {
        const args = ['test', lies(path.join(lab, f)), [], tests, 'programm'].map((x) => JSON.stringify(x)).join(', ');
        const zeilen = python(`${PRELUDE}\nimport roboter\n_WELTEN = ${JSON.stringify(welten)}\n_main(${args})\n`).split('\n').filter((l) => l.startsWith('\x1e')).map((l) => JSON.parse(l.slice(1)));
        const fatal = zeilen.find((z) => z.fatal), erg = zeilen.filter((z) => z.t !== undefined);
        const ok = !fatal && erg.length > 0 && erg.every((e) => e.ok), soll = /solution|variante/.test(f);
        assert.equal(ok, soll, `${f} soll ${soll ? 'bestehen' : 'scheitern'}\n` + (fatal ? fatal.fatal : erg.filter((e) => !e.ok).map((e) => `${e.t}: ${e.m}`).join('\n')));
        if (NUR && !ok) console.log(`${f}:\n` + (fatal ? fatal.fatal : erg.filter((e) => !e.ok).map((e) => `   ${e.t}: ${e.m}`).join('\n')));
      }
    });
  }
}
