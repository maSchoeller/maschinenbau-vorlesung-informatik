/* Selbsttest „Unser Lager“ ohne Browser (app/public/app/lager.js): Fächer und Marke im Regal, Sätze darunter. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { APP } from '../../src/lib/pfade.mjs';

const ctx = {
  KursApp: { termin: { lang: (nr) => 'Termin ' + nr.slice(1) } },
  document: { readyState: 'loading', addEventListener() {} },
};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(APP, 'public', 'app', 'lager.js'), 'utf8'), ctx);
const L = ctx.KursLager;
const regal = (d) => ({ ...L.regal(d) });

test('Regal: ein Fach je Paket des Ziels, Marke, nie mehr gefüllt als da ist', () => {
  assert.deepEqual(regal({ pakete: 56, ziel: 204, marke: 143 }), { faecher: 204, voll: 56, marke: 143 });
  assert.equal(regal({ pakete: 250, ziel: 204, marke: 143 }).voll, 204);
  /* unter fünf Konten fehlt das Ziel: ein kleines Regal, ohne Marke */
  assert.deepEqual(regal({ pakete: 3 }), { faecher: 24, voll: 3, marke: null });
  assert.equal(regal({ pakete: 30 }).faecher, 30);
  /* große Kurse: ein Fach steht für mehrere Pakete */
  assert.deepEqual(regal({ pakete: 601, ziel: 1200, marke: 840 }), { faecher: 600, voll: 300, marke: 420 });
});

test('Sätze: Zahl, Ziel, Marke erreicht, voll; ohne Termin und unter fünf Konten', () => {
  const d = { termin: 'V05', pakete: 1, ziel: 100, marke: 70 };
  assert.deepEqual([L.saetze(d).zahl, L.saetze(d).ziel], ['1 Paket', 'Marke bei 70, voll bei 100.']);
  assert.ok(L.saetze(d).satz.includes('Termin 05'));
  assert.equal(L.saetze({ ...d, pakete: 70 }).ziel, 'Marke erreicht. Voll ist es bei 100.');
  assert.equal(L.saetze({ ...d, pakete: 100 }).ziel, 'Das Regal ist voll.');
  assert.equal(L.saetze({ termin: 'V05', pakete: 4 }).ziel, 'Das Ziel erscheint, sobald fünf mitarbeiten.');
  assert.deepEqual({ ...L.saetze({ termin: null }) }, { zahl: '', ziel: '', satz: 'Noch läuft kein Termin.' });
});
