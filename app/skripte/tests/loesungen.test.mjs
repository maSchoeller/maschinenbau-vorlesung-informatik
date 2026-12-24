/* Lösungsfreigabe (Vertrag FORTSCHRITT.md, Abschnitt 6): app/loesungen.js in einer nachgestellten Seite, dazu das Datum aus kurs.yaml. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { APP } from '../../src/lib/pfade.mjs';
import { ladeKurs, loesungenAb, tagDanach } from '../../src/lib/kurs.mjs';

const QUELLE = fs.readFileSync(path.join(APP, 'public/app/loesungen.js'), 'utf8');

function seite({ lektion = 'V04', ab = '2026-12-16', jetzt = '2026-12-15T12:00:00', speicher = {}, antwort = null, konto = null, kurs = null } = {}) {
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
      kurs: () => (kurs ? Promise.resolve(kurs) : Promise.reject(new Error('offline'))),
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
  assert.equal(loesungenAb('V11'), null);
  const { termine, lektionen } = ladeKurs();
  for (const t of termine) {
    const l = lektionen.find((x) => x.nr === (t.lektion || t.entwurf));
    if (l) assert.equal(l.freigabe, t.freigabe, l.nr);
  }
});

test('Freigabe: Die Werkbank (data-lesson PAP) ist keine Lektion und bleibt frei', () => {
  assert.equal(seite({ lektion: 'PAP', ab: null }).L.frei(), true);
});

/* ── Zuhause (Teil B) ab Termin 05 erst ab dem nächsten Termin ── */
const PLAN = { termine: [
  { kennung: '04', lektion: 'V04', freigabe: '2026-12-15' }, { kennung: '05', lektion: 'V05', freigabe: '2027-01-12' },
  { kennung: '06', lektion: 'V06', freigabe: '2027-01-19' }, { kennung: '11', lektion: 'V11', freigabe: null }, { kennung: '12', lektion: 'V12', freigabe: null },
] };
const zuHause = { closest: (s) => (s === '[data-part="B"]' ? {} : null) };
const imTermin = { closest: () => null };
const v05 = async (o) => {
  const s = seite({ lektion: 'V05', ab: '2027-01-13', kurs: PLAN, ...o });
  await warten();
  return s.L;
};

test('Zuhause: gesperrt bis zum nächsten Termin, im Termin ab dem Folgetag', async () => {
  const L = await v05({ jetzt: '2027-01-18T12:00:00' });
  assert.equal(L.frei(imTermin), true);
  assert.equal(L.frei(), true);
  assert.equal(L.frei(zuHause), false);
  assert.equal(L.abText(zuHause), 'Ab Dienstag, 19.01. sichtbar.');
  assert.equal((await v05({ jetzt: '2027-01-19T00:05:00' })).frei(zuHause), true);
});

test('Zuhause: Termin 01 bis 04 wie bisher ab dem Folgetag', async () => {
  const s = seite({ lektion: 'V04', ab: '2026-12-16', jetzt: '2026-12-24T12:00:00', kurs: PLAN });
  await warten();
  assert.equal(s.L.frei(zuHause), true);
});

test('Zuhause: verschobener Folgetermin und Sofort-Schalter; ohne Folgedatum oder Plan gesperrt', async () => {
  const antwort = (loesungen, termine) => ({ loesungen, termine, heute: '2027-01-19' });
  const spaet = await v05({ jetzt: '2027-01-19T12:00:00', antwort: antwort({}, { V06: { ab: '2027-01-26' } }) });
  assert.equal(spaet.frei(zuHause), false);
  assert.equal(spaet.abText(zuHause), 'Ab Dienstag, 26.01. sichtbar.');
  assert.equal((await v05({ jetzt: '2027-01-13T12:00:00', antwort: { loesungen: { V05: 'frei' }, heute: '2027-01-13' } })).frei(zuHause), true);
  const offen = seite({ lektion: 'V11', ab: '2027-03-03', jetzt: '2027-06-01T12:00:00', kurs: PLAN });
  await warten();
  assert.deepEqual([offen.L.frei(imTermin), offen.L.frei(zuHause), offen.L.abText(zuHause)], [true, false, 'Noch nicht freigegeben.']);
  assert.equal((await v05({ jetzt: '2027-06-01T12:00:00', kurs: null })).frei(zuHause), false);
});

test('Zuhause: der gemerkte Folgetermin gilt ohne Netz', async () => {
  const s = seite({ lektion: 'V05', ab: '2027-01-13', jetzt: '2027-01-19T12:00:00', kurs: PLAN });
  await warten();
  const offline = seite({ lektion: 'V05', ab: '2027-01-13', jetzt: '2027-01-19T12:00:00', speicher: Object.fromEntries(s.daten) });
  assert.equal(offline.L.frei(zuHause), true);
});
