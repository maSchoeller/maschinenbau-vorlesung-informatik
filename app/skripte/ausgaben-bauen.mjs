/* =============================================================
   ausgaben-bauen.mjs – rechnet die Ausgaben der Beispiele in Merken-Karten und Vorhersagen aus
   und schreibt sie nach src/lib/mdx/ausgaben.json (siehe src/lib/mdx/ausgaben.mjs).
   Aufruf: cd app && node skripte/ausgaben-bauen.mjs     (Python 3 im PATH, oder PYTHON=<pfad>)
   ============================================================= */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { trenne, mdxZuHtml } from '../src/lib/mdx/kompilieren.mjs';
import { AUSGABEN_DATEI, gefragt } from '../src/lib/mdx/ausgaben.mjs';

const INHALTE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../inhalte');
const PYTHON = process.env.PYTHON || 'python';
/* input() schreibt die Eingabe wie im Browser hinter die Aufforderung */
const RAHMEN = `
import builtins, json, sys
sys.stdout.reconfigure(encoding="utf-8")
daten = json.loads(sys.stdin.buffer.read().decode("utf-8"))
werte = iter(daten["eingaben"].split("\\n") if daten["eingaben"] else [])
def _input(frage=""):
    try:
        w = next(werte)
    except StopIteration:
        raise EOFError("Es fehlt eine Eingabe")
    print(str(frage) + w)
    return w
builtins.input = _input
try:
    exec(compile(daten["code"], "programm.py", "exec"), {"__name__": "__main__"})
except Exception as e:
    sys.exit(3)   # Fehler zeigt der Browser in eigener Form (und roboter gibt es nur dort)
`;
function lauf(b) {
  const r = spawnSync(PYTHON, ['-X', 'utf8', '-I', '-c', RAHMEN], { input: JSON.stringify(b), encoding: 'utf8', timeout: 20000 });
  if (r.status === 3) return null;
  if (r.error || r.status !== 0) throw new Error('Python: ' + (r.error ? r.error.message : r.stderr));
  return r.stdout.replace(/\r\n/g, '\n').replace(/\s+$/, '');
}

for (const v of fs.readdirSync(INHALTE).sort()) {
  for (const name of ['lerneinheit', 'labor']) {
    const datei = path.join(INHALTE, v, name + '.mdx');
    if (fs.existsSync(datei)) mdxZuHtml(trenne(fs.readFileSync(datei, 'utf8'), datei).rumpf, { ordner: path.dirname(datei), datei });
  }
}
const neu = {};
for (const [k, b] of [...gefragt].sort(([a], [c]) => (a < c ? -1 : 1))) {
  const text = lauf(b);
  neu[k] = text === lauf(b) ? text : null;   // Zufall, Uhrzeit, Fehler: keine feste Ausgabe
}
fs.writeFileSync(AUSGABEN_DATEI, JSON.stringify(neu, null, 1) + '\n');
console.log(`${Object.keys(neu).length} Ausgaben, davon ${Object.values(neu).filter((x) => x === null).length} ohne feste Ausgabe`);
