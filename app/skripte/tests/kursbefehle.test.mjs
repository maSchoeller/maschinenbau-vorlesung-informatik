/* Kursbefehle: kursbefehle.json ist die einzige Quelle für Leiste, Editor, Bibliothek und „Schritt für Schritt“ und muss
   zu den Python-Modulen passen. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SITE } from '../../src/lib/pfade.mjs';

const kurs = JSON.parse(fs.readFileSync(path.join(SITE, 'assets/data/kursbefehle.json'), 'utf8'));

test('Kursbefehle: Jeder Befehl der Module ist beschrieben und umgekehrt', () => {
  for (const modul of Object.keys(kurs.module)) {
    const py = fs.readFileSync(path.join(SITE, `assets/py/${modul}.py`), 'utf8');
    const alle = /__all__\s*=\s*[[(]([\s\S]*?)[\])]/.exec(py)[1].match(/['"](\w+)['"]/g).map((x) => x.slice(1, -1));
    const oeffentlich = alle.filter((n) => !n.startsWith('pruefe') && n !== 'fahrten' && !/^[A-Z]/.test(n)).sort();
    assert.deepEqual(kurs.befehle.filter((b) => b.modul === modul).map((b) => b.name).sort(), oeffentlich, modul);
  }
});

test('Kursbefehle: vollständig, kurz genug für die Leiste, ohne Gedankenstriche', () => {
  for (const b of kurs.befehle) {
    for (const f of ['name', 'modul', 'aufruf', 'art', 'tut', 'mehr', 'kurz', 'beispiel', 'setzt']) assert.ok(b[f], `${b.name}: ${f} fehlt`);
    assert.ok(['tun', 'fragen', 'antworten'].includes(b.art), b.name);
    assert.ok(b.kurz.length <= 22, `${b.name}: „${b.kurz}“ ist zu lang für die Leiste`);
    assert.ok(b.aufruf.startsWith(b.name + '(') && b.setzt.startsWith(b.name + '('), b.name);
    assert.ok(!/ [–—] /.test([b.tut, b.mehr, b.kurz].join(' ')), `${b.name}: Gedankenstrich`);
    if (b.art !== 'tun') assert.ok(b.antwort || b.modul === 'bauteil3d', `${b.name}: Antwort nicht beschrieben`);
  }
});

const editor = fs.readFileSync(path.join(SITE, 'assets/js/editor.js'), 'utf8');
const eigeneNamen = Function(`${/\/\*NAMEN-BEGIN\*\/([\s\S]*?)\/\*NAMEN-END\*\//.exec(editor)[1]}; return eigeneNamen;`)();
const namen = (t) => Object.keys(eigeneNamen(t)).sort();

test('Eigene Namen: def und Parameter, for, Mehrfachzuweisung, as, class', () => {
  assert.deepEqual(namen('def vor(nimm, male=2, *frei, **lies):\n    pass'), ['frei', 'lies', 'male', 'nimm', 'vor']);
  assert.deepEqual(namen('def f(\n    a: int = g(1, 2),\n    b=(3, 4),\n):\n    pass'), ['a', 'b', 'f']);
  assert.deepEqual(namen('for vor in range(3):\n    pass\nfor a, (b, c) in x:\n    pass'), ['a', 'b', 'c', 'vor']);
  assert.deepEqual(namen('a, b = 1, 2\n(c, *d) = e\nf = g = 0'), ['a', 'b', 'c', 'd', 'f', 'g']);
  assert.deepEqual(namen('x: int = 1; y = 2\nif x: z = 3\nif (w := 4) > 1:\n    pass'), ['w', 'x', 'y', 'z']);
  assert.deepEqual(namen('import roboter as r\nwith open(p) as datei:\n    pass\nclass Lager:\n    pass'), ['Lager', 'datei', 'r']);
});

test('Eigene Namen: Aufrufe, Vergleiche, Texte, Kommentare und Attribute vergeben keinen Namen', () => {
  assert.deepEqual(namen('from roboter import *\nvor()\nif frei() == True:\n    male(farbe="rot")\nf(\n    nimm=1,\n)'), []);
  assert.deepEqual(namen('# vor = 1\nprint("links = 2")\n"""\nfor rechts in x\ndef nimm():\n"""\nroboter.vor = 1\nl[frei] = 2\nn += 1\nn <= 2'), []);
  assert.deepEqual(namen(''), []);
});
