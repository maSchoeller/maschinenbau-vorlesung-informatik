/* Lösungsfreigabe (Vertrag FORTSCHRITT.md, Abschnitt 6): app/loesungen.js in einer nachgestellten Seite, dazu das Datum aus kurs.yaml. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { APP } from '../../src/lib/pfade.mjs';
import { ladeKurs, loesungenAb, tagDanach } from '../../src/lib/kurs.mjs';

const QUELLE = fs.readFileSync(path.join(APP, 'public/app/loesungen.js'), 'utf8');

function seite({ lektion = 'V04', ab = '2026-12-16', jetzt = '2026-12-15T12:00:00', speicher = {}, antwort = null, konto = null } = {}) {
  const daten = new Map(Object.entries(speicher));
  const uhr = { jetzt: new Date(jetzt).getTime() };
  class Zeit extends Date { constructor(...a) { super(...(a.length ? a : [uhr.jetzt])); } static now() { return uhr.jetzt; } }
  const hoerer = {};
  const attrs = { 'data-lesson': lektion, 'data-loesungen-ab': ab };
  const fenster = {
    Date: Zeit,
    console,
    localStorage: { getItem: (k) => (daten.has(k) ? daten.get(k) : null), setItem: (k, v) => daten.set(k, String(v)) },
    KursApp: {
      konto: { stand: () => konto },
      an: (n, fn) => { hoerer[n] = fn; },
      api: () => (antwort ? Promise.resolve(antwort) : Promise.reject(new Error('offline'))),
    },
    document: { body: { getAttribute: (n) => attrs[n] || null }, querySelectorAll: () => [], addEventListener: () => {} },
  };
  fenster.window = fenster;
  vm.runInNewContext(QUELLE, fenster);
  return { L: fenster.KursLoesung, daten, hoerer };
}
const warten = () => new Promise((r) => setImmediate(r));

test('Freigabe: am Vorlesungstag gesperrt, ab dem Tag danach sichtbar, ohne Datum gesperrt', () => {
  assert.equal(seite().L.frei(), false);
  assert.equal(seite().L.abText(), 'Ab Mittwoch, 16.12. sichtbar.');
  assert.equal(seite({ jetzt: '2026-12-16T00:05:00' }).L.frei(), true);
  assert.equal(seite({ ab: null, jetzt: '2027-06-01T12:00:00' }).L.frei(), false);
  assert.equal(seite({ lektion: null, ab: null }).L.frei(), true, 'Seiten ohne data-lesson sind frei');
});

test('Freigabe: Ein verschobener Termin geht vor dem Datum aus kurs.yaml', async () => {
  const mit = async (termine, jetzt) => {
    const s = seite({ jetzt, antwort: { loesungen: {}, termine, heute: jetzt.slice(0, 10) } });
    await warten();
    return s;
  };
  const spaeter = { V04: { ab: '2026-12-17' } };
  assert.equal((await mit(spaeter, '2026-12-17T12:00:00')).L.frei(), false, 'am neuen Vorlesungstag noch gesperrt');
  assert.equal((await mit(spaeter, '2026-12-17T12:00:00')).L.abText(), 'Ab Freitag, 18.12. sichtbar.');
  const s = await mit(spaeter, '2026-12-18T12:00:00');
  assert.equal(s.L.frei(), true);
  assert.equal(seite({ jetzt: '2026-12-16T12:00:00', speicher: Object.fromEntries(s.daten) }).L.frei(), false, 'ohne Netz gilt der gemerkte Termin');
  const eigen = { V04: { ab: '2026-12-17', loesungenAb: '2026-12-22' } };
  assert.equal((await mit(eigen, '2026-12-21T12:00:00')).L.frei(), false);
  assert.equal((await mit(eigen, '2026-12-22T12:00:00')).L.frei(), true);
});

test('Freigabe: Dozentenkonten sehen alles', () => {
  assert.equal(seite({ konto: { angemeldet: true, dozent: true } }).L.frei(), true);
  assert.equal(seite({ konto: { angemeldet: true, dozent: false } }).L.frei(), false);
});

test('Freigabe: Übersteuerung und Servertag kommen vom Server, werden gemerkt und gemeldet', async () => {
  const s = seite({ antwort: { aktuell: null, loesungen: { V04: 'frei' }, heute: '2026-12-15' } });
  let meldungen = 0;
  s.L.an(() => meldungen++);
  await warten();
  assert.equal(s.L.frei(), true);
  assert.equal(meldungen, 1);
  const offline = seite({ speicher: Object.fromEntries(s.daten) });
  assert.equal(offline.L.frei(), true, 'ohne Netz gilt die gemerkte Wahl');
  const zu = seite({ jetzt: '2027-01-01T12:00:00', antwort: { loesungen: { V04: 'zu' }, heute: '2027-01-01' } });
  await warten();
  assert.equal(zu.L.frei(), false);
  assert.equal(zu.L.abText(), 'Zurzeit gesperrt.');
});

test('Freigabe: Der Servertag zählt gegen eine vorgestellte Uhr nur am selben Tag, danach gilt das Gerätedatum', () => {
  const gemerkt = (geraet) => ({ 'inf-mb-app:loesungen': JSON.stringify({ loesungen: {}, heute: '2026-12-15', geraet }) });
  assert.equal(seite({ jetzt: '2026-12-20T12:00:00', speicher: gemerkt('2026-12-20') }).L.frei(), false);
  assert.equal(seite({ jetzt: '2026-12-21T12:00:00', speicher: gemerkt('2026-12-20') }).L.frei(), true);
});

test('Freigabe: Datum aus kurs.yaml, Termin 01 und 02 eingetragen, Termine und Lektionen stimmen überein', () => {
  assert.equal(tagDanach('2026-12-31'), '2027-01-01');
  assert.equal(tagDanach(null), null);
  assert.equal(loesungenAb('V01'), '2026-11-25');
  assert.equal(loesungenAb('V02'), '2026-12-02');
  assert.equal(loesungenAb('V12'), null);
  const { termine, lektionen } = ladeKurs();
  for (const t of termine) {
    const l = lektionen.find((x) => x.nr === (t.lektion || t.entwurf));
    if (l) assert.equal(l.freigabe, t.freigabe, l.nr);
  }
});

test('Freigabe: Die Werkbank (data-lesson PAP) ist keine Lektion und bleibt frei', () => {
  assert.equal(seite({ lektion: 'PAP', ab: null }).L.frei(), true);
});
