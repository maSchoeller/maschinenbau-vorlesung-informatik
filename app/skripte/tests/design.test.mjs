/* Selbsttest Gestaltung (npm run selbsttest): Regeln aus DESIGN.md, Abschnitt „Farbrollen, Typografie, Systemeinstellungen“.
   1. Farben nur als Variablen: Feste Farbwerte (#…) stehen nur in Variablen-Definitionen (--name: #…).
      Alle Rollen stehen in site/assets/css/dhbw-base.css, dort mit dunkler Variante. Eine andere Datei mit eigenen Farbvariablen
      braucht einen eigenen Block für die dunkle Darstellung. Druckregeln (@media print) sind ausgenommen.
   2. Kleinste Textgröße 13 px: --fs-xs >= 0.8125rem, in der Bedienoberfläche keine kleineren festen Größen.
      Ausnahme: Beschriftungen in SVG-Grafiken (vNN.css, pap-editor.css; sie skalieren mit der Grafik) und die Wortmarke.
   3. Dunkle Darstellung, erhöhter Kontrast und Kontrastdesigns sind vorhanden.
   Geprüft werden die Stylesheets, die die App lädt: gemeinsame Dateien, app/public/app/*.css und vNN.css der umgezogenen Termine. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { APP, SITE, PUBLIC_APP } from '../../src/lib/pfade.mjs';

const CSS = path.join(SITE, 'assets', 'css');
const GEMEINSAM = ['dhbw-base', 'kurs', 'aufgaben', 'editor', 'labor', 'pap-editor', 'runner', 'begriff', 'viz', 'vorschau3d', 'roboter', 'lichtspur', 'wettbewerb'];
const termine = fs.readdirSync(path.join(APP, 'inhalte')).filter((d) => /^v\d\d$/.test(d)).filter((d) => fs.existsSync(path.join(CSS, d + '.css')));
const dateien = [
  ...GEMEINSAM.map((n) => path.join(CSS, n + '.css')),
  ...termine.map((d) => path.join(CSS, d + '.css')),
  ...fs.readdirSync(PUBLIC_APP).filter((n) => n.endsWith('.css')).map((n) => path.join(PUBLIC_APP, n)),
];
const name = (f) => path.relative(path.dirname(APP), f).replace(/\\/g, '/');

/* Kommentare und Druckblöcke entfernen */
function ohneDruck(text) {
  let s = text.replace(/\/\*[\s\S]*?\*\//g, '');
  for (;;) {
    const m = /@media\s+print\s*\{/.exec(s);
    if (!m) return s;
    let i = m.index + m[0].length, tiefe = 1;
    while (tiefe && i < s.length) { if (s[i] === '{') tiefe++; else if (s[i] === '}') tiefe--; i++; }
    s = s.slice(0, m.index) + s.slice(i);
  }
}
/* Alle Blöcke „@media … (prefers-color-scheme: dark) … { … }“ als Text */
function dunkleBloecke(s) {
  let out = '';
  for (const m of s.matchAll(/@media[^{]*prefers-color-scheme:\s*dark[^{]*\{/g)) {
    let i = m.index + m[0].length, tiefe = 1;
    while (tiefe && i < s.length) { if (s[i] === '{') tiefe++; else if (s[i] === '}') tiefe--; i++; }
    out += s.slice(m.index, i);
  }
  return out;
}
/* Deklarationen mit Selektor: [selektor, eigenschaft, wert] */
function deklarationen(s) {
  const out = [];
  for (const regel of s.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    for (const d of regel[2].split(';')) {
      const i = d.indexOf(':');
      if (i > 0) out.push([regel[1].trim(), d.slice(0, i).trim(), d.slice(i + 1).trim()]);
    }
  }
  return out;
}

test('es werden Stylesheets geprüft', () => {
  assert.ok(dateien.length >= 20, `nur ${dateien.length} Dateien gefunden`);
  for (const f of dateien) assert.ok(fs.existsSync(f), name(f));
});

test('Farben nur als Variablen (feste Werte nur in --name: …)', () => {
  const fehler = [];
  for (const f of dateien) {
    const s = ohneDruck(fs.readFileSync(f, 'utf8'));
    const dunkel = dunkleBloecke(s);
    const dunkelNamen = new Set(deklarationen(dunkel).map(([, prop]) => prop));
    const basis = path.basename(f) === 'dhbw-base.css';
    for (const [sel, prop, wert] of deklarationen(s.replace(dunkel, ''))) {
      if (!/#[0-9a-f]{3,8}\b/i.test(wert)) continue;
      if (prop.startsWith('--')) {
        /* Eigene Farbvariable einer anderen Datei: braucht im selben File einen Wert für die dunkle Darstellung.
           (dhbw-base.css prüft der Test „Kontrast der Farbrollen“ und der Test zur dunklen Darstellung.) */
        if (!basis && !dunkelNamen.has(prop)) fehler.push(`${name(f)}: ${prop} ohne Wert für die dunkle Darstellung`);
        continue;
      }
      fehler.push(`${name(f)}: ${sel.slice(-50)} { ${prop}: ${wert.slice(0, 60)} }`);
    }
  }
  assert.deepEqual(fehler, [], 'Feste Farbwerte außerhalb von Variablen:\n' + fehler.join('\n'));
});

test('kleinste Textgröße 13 px', () => {
  const basis = fs.readFileSync(path.join(CSS, 'dhbw-base.css'), 'utf8');
  const xs = /--fs-xs:\s*([0-9.]+)rem/.exec(basis);
  assert.ok(xs && Number(xs[1]) >= 0.8125, '--fs-xs muss mindestens 0.8125rem (13 px) sein');
  const svg = (f) => /\/v\d\d\.css$|pap-editor\.css$/.test(f.replace(/\\/g, '/'));
  const fehler = [];
  for (const f of dateien) {
    const roh = fs.readFileSync(f, 'utf8');
    const s = ohneDruck(roh.replace(/font-size:\s*11px;\s*\/\* Wortmarke[^*]*\*\//g, ''));
    for (const [sel, prop, wert] of deklarationen(s)) {
      if (prop !== 'font-size' && prop !== 'font') continue;
      const px = /(?:^|\s)([0-9.]+)px\b/.exec(wert), rem = /(?:^|\s)([0-9.]+)rem\b/.exec(wert);
      const groesse = px ? Number(px[1]) : rem ? Number(rem[1]) * 16 : null;
      if (groesse === null || groesse >= 13) continue;
      if (px && (svg(f) || /(^|[\s>+~,(])(text|tspan)\b|\.pap\b/.test(sel))) continue;
      fehler.push(`${name(f)}: ${sel.slice(-50)} { ${prop}: ${wert} }`);
    }
  }
  assert.deepEqual(fehler, [], 'Text kleiner als 13 px:\n' + fehler.join('\n'));
});

test('dunkle Darstellung, erhöhter Kontrast, Kontrastdesigns', () => {
  const basis = fs.readFileSync(path.join(CSS, 'dhbw-base.css'), 'utf8');
  const kurs = fs.readFileSync(path.join(CSS, 'kurs.css'), 'utf8');
  assert.match(basis, /@media screen and \(prefers-color-scheme: dark\)/);
  assert.match(basis, /color-scheme:\s*light dark/);
  assert.match(basis, /@media \(prefers-contrast: more\)/);
  assert.match(kurs, /@media \(forced-colors: active\)/);
  /* Jede Rolle, die hell definiert ist und eine Fläche oder Schrift trägt, hat einen dunklen Wert */
  const hell = /:root\s*\{([\s\S]*?)\n\}/.exec(basis)[1];
  const dunkel = /prefers-color-scheme: dark\)\s*\{\s*:root[^{]*\{([\s\S]*?)\}/.exec(basis)[1];
  const namen = (t) => new Set([...t.matchAll(/(--[\w-]+)\s*:\s*#/g)].map((m) => m[1]));
  const gleich = new Set(['--auf-farbe', '--papier', '--ok-flaeche', '--lampe-an', '--video-bg']);
  const ohne = [...namen(hell)].filter((n) => !n.startsWith('--code-') && !gleich.has(n) && !namen(dunkel).has(n));
  assert.deepEqual(ohne, [], 'Farbrollen ohne dunklen Wert');
});

/* Schalter „Darstellung“: html[data-theme="dark"] bekommt genau dieselben Werte wie die automatische dunkle Darstellung,
   html[data-theme="light"] schaltet die automatische ab (dhbw-base.css 2a, v05.css) */
test('Schalter Darstellung: dunkle Werte gleich, hell übersteuert das System', () => {
  const basis = fs.readFileSync(path.join(CSS, 'dhbw-base.css'), 'utf8');
  const werte = (re) => [...re.exec(basis)[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => m[1] + ':' + m[2].trim()).join('\n');
  const auto = werte(/prefers-color-scheme: dark\)\s*\{\s*:root:not\(\[data-theme="light"\]\)\s*\{([\s\S]*?)\}/);
  const schalter = werte(/:root\[data-theme="dark"\]\s*\{\s*color-scheme: dark;([\s\S]*?)\}/);
  assert.ok(auto.length > 200, 'automatische dunkle Werte nicht gefunden');
  assert.equal(schalter, auto, 'html[data-theme="dark"] weicht von der automatischen dunklen Darstellung ab');
  assert.equal(
    werte(/prefers-contrast: more\) and \(prefers-color-scheme: dark\)\s*\{\s*:root:not\(\[data-theme="light"\]\)\s*\{([\s\S]*?)\}/),
    werte(/prefers-contrast: more\)\s*\{\s*:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/),
    'erhöhter Kontrast: dunkle Werte weichen ab');
  for (const f of dateien) {
    const s = fs.readFileSync(f, 'utf8');
    for (const m of s.matchAll(/@media[^{]*prefers-color-scheme:\s*dark[^{]*\{\s*([^{]*)\{/g)) {
      assert.match(m[1], /data-theme="light"/, `${name(f)}: automatische dunkle Regel ohne :root:not([data-theme="light"])`);
    }
  }
});

/* Kontrast der wichtigsten Rollen-Paare in heller und dunkler Darstellung (WCAG: Text 4.5:1, Linien und Symbole 3:1) */
test('Kontrast der Farbrollen hell und dunkel', () => {
  const basis = fs.readFileSync(path.join(CSS, 'dhbw-base.css'), 'utf8');
  const block = (re) => Object.fromEntries([...re.exec(basis)[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
  const hell = block(/:root\s*\{([\s\S]*?)\n\}/);
  const dunkel = { ...hell, ...block(/@media screen and \(prefers-color-scheme: dark\)\s*\{\s*:root[^{]*\{([\s\S]*?)\}/) };
  const wert = (t, n, tiefe = 0) => {
    const v = t[n];
    assert.ok(v, `Rolle ${n} fehlt`);
    const r = /^var\((--[\w-]+)\)$/.exec(v);
    return r && tiefe < 5 ? wert(t, r[1], tiefe + 1) : v;
  };
  const lum = (hex) => {
    const h = hex.replace('#', '');
    const k = (i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * k(0) + 0.7152 * k(2) + 0.0722 * k(4);
  };
  const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => p - q); return (y + 0.05) / (x + 0.05); };
  const TEXT = 4.5, LINIE = 3;
  const paare = [
    ['--text', '--surface', TEXT], ['--text', '--canvas', TEXT], ['--text', '--flaeche-hoch', TEXT], ['--text', '--flaeche-grau', TEXT],
    ['--k-muted', '--surface', TEXT], ['--k-muted', '--flaeche-leise', TEXT], ['--text-sec', '--surface', TEXT], ['--text-sec', '--canvas', TEXT],
    ['--akzent-text', '--surface', TEXT], ['--akzent-text', '--red-tint', TEXT], ['--akzent-text', '--red-hauch', TEXT],
    ['--auf-farbe', '--red-dark', TEXT], ['--auf-farbe', '--red', TEXT], ['--auf-farbe', '--red-druck', TEXT], ['--auf-farbe', '--ok-flaeche', TEXT],
    ['--auf-farbe', '--bad-flaeche', TEXT], ['--auf-farbe', '--info-flaeche', TEXT], ['--auf-farbe', '--warn-flaeche', TEXT], ['--auf-farbe', '--meldung-bg', TEXT],
    ['--k-ok', '--k-ok-bg', TEXT], ['--k-bad', '--k-bad-bg', TEXT], ['--k-warn', '--k-warn-bg', TEXT], ['--k-info', '--k-info-bg', TEXT],
    ['--k-ok', '--surface', TEXT], ['--k-bad', '--surface', TEXT], ['--k-info', '--surface', TEXT],
    ['--code-text', '--code-bg', TEXT], ['--code-dim', '--code-bg', TEXT], ['--code-comment', '--code-bg', LINIE],
    ['--linie-feld', '--surface', LINIE], ['--red', '--surface', LINIE], ['--k-focus', '--surface', LINIE], ['--k-warn-line', '--surface', LINIE],
  ];
  const fehler = [];
  for (const [modus, t] of [['hell', hell], ['dunkel', dunkel]]) {
    for (const [a, b, min] of paare) {
      const k = kontrast(wert(t, a), wert(t, b));
      if (k < min) fehler.push(`${modus}: ${a} auf ${b} ${k.toFixed(2)}:1 < ${min}:1`);
    }
  }
  assert.deepEqual(fehler, [], 'Zu wenig Kontrast:\n' + fehler.join('\n'));
});
