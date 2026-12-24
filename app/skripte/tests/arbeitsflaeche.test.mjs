/* Selbsttest Arbeitsfläche (Terminseiten; Regeln: briefing/umbau-22-termine.md, Abschnitt 4):
   - <Labor> liefert Aufgabenliste (Überlagerung) und Mitte, keine festen Seitenspalten mehr.
   - Kopfzeile, Layout und labor.js passen zusammen: Jede Kennung, die labor.js oder shell.js sucht, gibt es im Markup.
   - Viewport und Schriftgrößen für Tablets.
   Das Verhalten im Browser (Spalten, Teiler, Tastatur) lässt sich hier nicht prüfen. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';
import { mdxZuHtml } from '../../src/lib/mdx/kompilieren.mjs';
import { APP, SITE, PUBLIC_APP } from '../../src/lib/pfade.mjs';

const lies = (...teile) => fs.readFileSync(path.join(...teile), 'utf8').replace(/\r\n/g, '\n');
const KOPF = lies(APP, 'src', 'components', 'huelle', 'Kopfzeile.astro');
const LAYOUT = lies(APP, 'src', 'layouts', 'App.astro');
const LABOR_JS = lies(SITE, 'assets', 'js', 'labor.js');
const LABOR_CSS = lies(SITE, 'assets', 'css', 'labor.css');
const SHELL_CSS = lies(PUBLIC_APP, 'shell.css');

const TASCHE = '<Station id="a-w" titel="Werkzeug" teil="A">\n\n<Werkzeugkasten>\n\n</Werkzeugkasten>\n\n</Station>\n\n';
const STATION = '<Station id="a-1" titel="Plan" teil="A" sterne="1">\n\n<Aufgabe art="code" id="w-1" titel="Plan">\n\n</Aufgabe>\n\n</Station>\n\n'
  + '<Station id="t-1" titel="Training" teil="B" sterne="2">\n\n<Aufgabe art="code" id="tr-1" titel="Training">\n\n</Aufgabe>\n\n</Station>\n\n';

test('Labor: Aufgabenliste als Überlagerung und Mitte, keine festen Seitenspalten', () => {
  const dom = parse(mdxZuHtml('<Labor nr="V99" name="Termin 99" lerneinheit="x.html">\n\n' + TASCHE + STATION + '</Labor>\n'));
  assert.ok(dom.querySelector('.lab > nav.lab__list#lab-liste .lab__zu[data-lab-zu]'), 'Liste mit Schließen-Knopf');
  assert.ok(dom.querySelector('.lab > nav.lab__list [data-lab-items]'));
  assert.ok(dom.querySelector('.lab > main#inhalt.lab__main'));
  for (const s of ['[data-library-dock]', '.lab__dock', '.lab__select', '.lab__fold']) assert.equal(dom.querySelector(s), null, s);
  assert.equal(dom.querySelectorAll('section.l-task').length, 3);
});

test('Kopfzeile: alles, was labor.js und shell.js bedienen, ist vorhanden', () => {
  for (const attr of ['data-app-menue', 'data-app-inhalt', 'data-lab-liste', 'data-lab-count', 'data-lab-vor', 'data-lab-nach']) {
    assert.match(KOPF, new RegExp(`\\s${attr}[\\s>=]`), attr);
  }
  for (const attr of ['data-lab-liste', 'data-lab-vor', 'data-lab-nach']) assert.ok(LABOR_JS.includes(`[${attr}]`), `labor.js sucht [${attr}]`);
  assert.match(KOPF, />Theorie<\/a>/);
  assert.match(KOPF, />Programmieren<\/a>/);
  assert.doesNotMatch(KOPF, />(Verstehen|Labor)<\/a>/);
  assert.ok(lies(SITE, 'assets', 'img', 'icons.svg').includes('id="i-menu"'));
});

test('Layout: Terminseiten als Arbeitsfläche, sichere Ränder', () => {
  assert.match(LAYOUT, /viewport-fit=cover/);
  assert.match(LAYOUT, /app--termin/);
  assert.match(SHELL_CSS, /body\.app--termin \{[^}]*--app-rail-w: 0px/);
  assert.match(SHELL_CSS, /env\(safe-area-inset-top/);
  assert.match(LABOR_CSS, /env\(safe-area-inset-bottom/);
});

test('Arbeitsfläche: Feld mindestens 16 px, Teiler rastet bei 0, 40 und 60 Prozent, Gruppen ohne Teil A und B', () => {
  assert.match(LABOR_CSS, /\.lab textarea[^{]*\{ font-size: max\(16px, 1em\); \}/);
  assert.match(LABOR_JS, /RASTEN = \[0, 40, 60\]/);
  for (const wort of ["'Im Termin'", "'Zu Hause weiter'", "'Extra'"]) assert.ok(LABOR_JS.includes(wort), wort);
  assert.doesNotMatch(LABOR_JS, /['"](Teil [AB]|Training|Knobelaufgaben ansehen)/);
});
