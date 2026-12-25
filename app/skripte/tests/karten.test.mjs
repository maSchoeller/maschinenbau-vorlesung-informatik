/* Selbsttest Karten-Layout (DESIGN.md Regeln 20 und 21): Karten sind nie verschachtelt und haben einen Kopf, Zahlentabellen
   werden beim Bauen erkannt, und zu jedem Beispiel in Merken-Karten und Vorhersagen ist die Ausgabe hinterlegt. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';
import { mdxZuHtml, trenne } from '../../src/lib/mdx/kompilieren.mjs';
import { AUSGABEN_DATEI, gefragt } from '../../src/lib/mdx/ausgaben.mjs';

const INHALTE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../inhalte');
const seiten = fs.readdirSync(INHALTE).sort().flatMap((v) => ['lerneinheit', 'labor'].map((n) => path.join(INHALTE, v, n + '.mdx'))).filter((d) => fs.existsSync(d))
  .map((datei) => ({ name: path.relative(INHALTE, datei).replace(/\\/g, '/'), dom: parse(mdxZuHtml(trenne(fs.readFileSync(datei, 'utf8'), datei).rumpf, { ordner: path.dirname(datei), datei }), { blockTextElements: { script: true, style: true, pre: true, textarea: true } }) }));
const hat = (e, k) => (e.getAttribute('class') || '').split(/\s+/).includes(k);
const text = (e) => e.textContent.trim();

test('Karten: nie eine Karte in der Karte, immer genau ein Kopf mit Art', () => {
  assert.ok(seiten.length >= 28, `alle Terminseiten gelesen (${seiten.length})`);
  let n = 0;
  for (const { name, dom } of seiten) for (const k of dom.querySelectorAll('.k-karte')) {
    n++;
    const wo = `${name}: ${k.outerHTML.slice(0, 160)}`;
    assert.ok(!k.parentNode.closest('.k-karte'), 'Karte in der Karte, ' + wo);
    const kopf = k.childNodes.filter((x) => x.nodeType === 1 && hat(x, 'k-karte__kopf'));
    assert.equal(kopf.length, 1, 'genau ein Kopf, ' + wo);
    assert.ok(text(kopf[0].querySelector('.k-karte__art') || { textContent: '' }), 'Kopf ohne Art, ' + wo);
  }
  assert.ok(n > 150, `Karten gefunden: ${n}`);
});

test('Karten: Fragen, Bausteine, Vorhersagen und Videos stehen in einer Karte', () => {
  for (const { name, dom } of seiten) {
    for (const sel of ['.k-q', '.k-explorable', 'figure.k-video']) for (const e of dom.querySelectorAll(sel)) assert.ok(hat(e, 'k-karte') || (hat(e, 'k-video') && e.closest('details.k-deep')), `${name}: ${sel} ohne Karte`);
    for (const e of dom.querySelectorAll('.k-predict')) assert.ok(e.closest('.k-karte') || e.closest('.l-task'), `${name}: Vorhersage ohne Karte`);
  }
});

test('Zahlentabellen: Einsen getönt, Linie vor dem Ergebnis und nach vier Bits, Texttabellen bleiben', () => {
  const tabelle = (kopf, ...zeilen) => parse(mdxZuHtml('<div class="k-tablewrap"><table class="k-types"><thead><tr>' + kopf.map((x) => `<th>${x}</th>`).join('') + '</tr></thead><tbody>' + zeilen.map((r) => '<tr>' + r.map((x) => (String(x).startsWith('#') ? `<th>${x.slice(1)}</th>` : `<td>${x}</td>`)).join('') + '</tr>').join('') + '</tbody></table></div>\n')).querySelector('table');
  const w = tabelle(['A', 'B', 'A und B'], [0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]);
  assert.ok(hat(w, 'k-ziffern'));
  assert.deepEqual(w.querySelectorAll('.is-an').map(text), Array(5).fill('1'));
  assert.deepEqual(w.querySelectorAll('.is-gr').map(text), ['A und B', '0', '0', '0', '1']);
  const s = tabelle(['Zahl', 128, 64, 32, 16, 8, 4, 2, 1], ['#Bits', 0, 0, 1, 0, 1, 1, 0, 1]);
  assert.ok(hat(s, 'k-ziffern'));
  assert.deepEqual(s.querySelectorAll('.is-gr').map(text), ['8', '1']);
  assert.ok(!hat(tabelle(['Begriff', 'Größe', 'Beispiel'], ['Bit', 1, 'Schalter']), 'k-ziffern'));
});

test('Ausgaben: zu jedem Beispiel gibt es einen Eintrag, kein Eintrag ist übrig (sonst: node skripte/ausgaben-bauen.mjs)', () => {
  const da = Object.keys(JSON.parse(fs.readFileSync(AUSGABEN_DATEI, 'utf8')));
  const fehlt = [...gefragt].filter(([, b]) => !b.da).map(([, b]) => b.code.slice(0, 80));
  assert.deepEqual(fehlt, [], 'Beispiele ohne Eintrag');
  assert.deepEqual(da.filter((k) => !gefragt.has(k)), [], 'Einträge ohne Beispiel');
  assert.ok(gefragt.size >= 10, `Beispiele gefunden: ${gefragt.size}`);
});

test('Karten mit Programm: Python-Code trägt die Knopfleiste als Fuß, schmaler Code steht neben Frage oder Text', () => {
  let n = 0;
  for (const { name, dom } of seiten) for (const k of dom.querySelectorAll('.k-try.k-karte, .a-syntax.k-karte')) {
    const pres = k.childNodes.filter((x) => x.tagName === 'PRE');
    if (pres.length !== 1 || !pres[0].innerHTML.startsWith('<code>') || pres[0].getAttribute('data-run') === 'no') continue;
    n++;
    assert.ok(hat(k, 'k-karte--lauf'), `${name}: Programm ohne k-karte--lauf, ${k.outerHTML.slice(0, 160)}`);
    if (hat(k, 'k-karte--zwei')) assert.ok(parse(pres[0].innerHTML.replace(/<\/?code>/g, '')).textContent.split('\n').every((z) => z.length <= 36), `${name}: Code zu breit für die halbe Karte`);
  }
  assert.ok(n >= 10, `Karten mit Programm: ${n}`);
});
