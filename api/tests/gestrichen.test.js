'use strict';
// Kennungen, die es im Termin nicht (mehr) gibt (gestrichene Aufgaben, fremde Schlüssel): Ihr Stand bleibt gespeichert,
// zählt im Gruppenbild der Dozierenden aber weder im Nenner noch im Zähler. Reine Rechenregeln, ohne Functions-Host.

const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { _setzeKursstruktur, kursstruktur } = require('../src/lib/kursstruktur');
const { berechne } = require('../src/lib/gruppenbild');

const KURS = [{ nr: 'V01', quiz: 'v01', abschnitte: ['warum'], stationen: [
  { id: 'a-plan', teil: 'P', pruefbar: ['w-plan'] }, { id: 't-1', teil: 'P', pruefbar: ['tr-1'] }] }];
const doc = (benutzerId, schluessel, wert) => ({ benutzerId, pfad: 'inf-mb/v01/' + schluessel, wert });
/* fünf Konten (die Mindestzahl); die gestrichenen Kennungen kommen nur in `mitAlten` dazu */
const konten = (mitAlten) => [1, 2, 3, 4, 5].flatMap((i) => {
  const alt = mitAlten ? { 'k-1': 1, 'tr-9': 1 } : {};
  return [doc('s' + i, 'aufg', { 'w-plan': 1, ...(i <= 3 ? { 'tr-1': 1 } : {}), ...alt }), doc('s' + i, 'begonnen', { 'tr-1': 1, ...alt }), doc('s' + i, 'done', { warum: 1 })];
});

describe('Gestrichene Aufgaben im Gruppenbild', () => {
  afterEach(() => _setzeKursstruktur(undefined));

  it('ändern weder Nenner noch Zähler', () => {
    _setzeKursstruktur(KURS);
    const mit = berechne(kursstruktur(), konten(true));
    assert.deepEqual(mit, berechne(kursstruktur(), konten(false)));
    assert.equal(mit.genug, true);
    assert.deepEqual(mit.lektionen[0].stationen.map((s) => [s.id, s.geloest]), [['a-plan', 5], ['t-1', 3]]);
  });

  it('ein Konto, das nur sie gelöst hat, zählt nicht als aktiv', () => {
    _setzeKursstruktur(KURS);
    const nurAlte = ['a', 'b', 'c', 'd', 'e'].map((b) => doc(b, 'aufg', { 'k-1': 1 }));
    assert.equal(berechne(kursstruktur(), nurAlte).konten, 0);
    assert.equal(berechne(kursstruktur(), [...konten(false), nurAlte[0]]).konten, 5);
  });
});
