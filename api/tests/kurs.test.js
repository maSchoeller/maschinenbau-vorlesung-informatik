'use strict';
// Aktueller Termin: /api/kurs/aktuell (Lesen für alle, Setzen nur für Dozierende), gegen beide Ablagen.

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const h = require('./hilfe');
const ablageModul = require('../src/lib/ablage');
const { benutzerIdAus } = require('../src/lib/auth');
const { erzeugeCosmosDoppel } = require('./cosmos-doppel');
const { tag } = require('../src/lib/limits');

h.lade(['kurs']);

const DOZ = 'dozentin';
const backends = {
  speicher: () => ablageModul.speicherBackend(),
  'cosmos (Doppel)': () => ablageModul.cosmosBackend(erzeugeCosmosDoppel().client, 'lernapp'),
};

for (const [name, fabrik] of Object.entries(backends)) {
  describe(`Kurs: aktueller Termin mit Ablage ${name}`, () => {
    beforeEach(() => {
      h.neueAblage(fabrik());
      process.env.DOZENT_IDS = benutzerIdAus('github', DOZ);
    });
    afterEach(() => { delete process.env.DOZENT_IDS; });

    const lesen = (opt) => h.aufruf('GET', '/api/kurs/aktuell', opt);
    const setzen = (aktuell, benutzer) => h.aufruf('PUT', '/api/kurs/aktuell', { benutzer, body: { aktuell } });

    it('ohne Wahl: null, auch ohne Login lesbar', async () => {
      const r = await lesen();
      assert.equal(r.status, 200);
      assert.deepEqual(r.daten, { aktuell: null, loesungen: {}, termine: {}, heute: tag() });
    });

    it('Lösungsfreigabe übersteuern: setzen, mischen, zurücknehmen', async () => {
      const put = (body, benutzer) => h.aufruf('PUT', '/api/kurs/aktuell', { benutzer, body });
      assert.equal((await setzen('V04', DOZ)).status, 200);
      assert.equal((await put({ loesungen: { V04: 'frei', V05: 'zu' } }, DOZ)).status, 200);
      let d = (await lesen()).daten;
      assert.equal(d.aktuell, 'V04');
      assert.deepEqual(d.loesungen, { V04: 'frei', V05: 'zu' });
      assert.equal((await put({ aktuell: 'V05', loesungen: { V04: null } }, DOZ)).status, 200);
      d = (await lesen()).daten;
      assert.equal(d.aktuell, 'V05');
      assert.deepEqual(d.loesungen, { V05: 'zu' });
      assert.equal((await put({ loesungen: { V04: 'frei' } }, 'student')).status, 403);
      for (const loesungen of [null, [], 'frei', { v04: 'frei' }, { V04: 'offen' }, { V04: true }]) {
        assert.equal((await put({ loesungen }, DOZ)).status, 400, JSON.stringify(loesungen));
      }
      assert.deepEqual((await lesen()).daten.loesungen, { V05: 'zu' });
    });

    it('Termine verschieben: setzen, ersetzen, zurücknehmen; andere Einstellungen bleiben', async () => {
      const put = (body, benutzer) => h.aufruf('PUT', '/api/kurs/aktuell', { benutzer, body });
      assert.equal((await put({ aktuell: 'V04', loesungen: { V04: 'zu' } }, DOZ)).status, 200);
      const erst = { V05: { ab: '2027-01-14' }, V06: { ab: '2027-01-21', loesungenAb: '2027-01-28' } };
      assert.equal((await put({ termine: erst }, DOZ)).status, 200);
      let d = (await lesen()).daten;
      assert.deepEqual(d.termine, erst);
      assert.equal(d.aktuell, 'V04');
      assert.deepEqual(d.loesungen, { V04: 'zu' });
      assert.equal((await put({ termine: { V05: null, V06: { loesungenAb: '2027-01-22' } } }, DOZ)).status, 200);
      d = (await lesen()).daten;
      assert.deepEqual(d.termine, { V06: { loesungenAb: '2027-01-22' } });
      assert.equal((await put({ termine: { V05: { ab: '2027-01-14' } } }, 'student')).status, 403);
      for (const termine of [null, [], { v05: null }, { V05: '2027-01-14' }, { V05: { ab: '14.01.2027' } },
        { V05: { ab: '2027-02-30' } }, { V05: { ab: null } }, { V05: { von: '2027-01-14' } }]) {
        assert.equal((await put({ termine }, DOZ)).status, 400, JSON.stringify(termine));
      }
      assert.deepEqual((await lesen()).daten.termine, { V06: { loesungenAb: '2027-01-22' } });
    });

    it('Dozent setzt, alle lesen, Dozent ändert und löscht', async () => {
      assert.equal((await setzen('V03', DOZ)).status, 200);
      assert.equal((await lesen()).daten.aktuell, 'V03');
      assert.equal((await setzen('V04', DOZ)).daten.aktuell, 'V04');
      assert.equal((await setzen(null, DOZ)).status, 200);
      assert.equal((await lesen()).daten.aktuell, null);
    });

    it('Studierende dürfen nicht setzen, ohne Login 401', async () => {
      const r = await setzen('V03', 'student');
      assert.equal(r.status, 403);
      assert.equal(r.daten.fehler, 'kein-dozent');
      assert.equal((await setzen('V03', undefined)).status, 401);
      assert.equal((await lesen()).daten.aktuell, null);
    });

    it('lehnt ungültige Kennungen ab', async () => {
      for (const v of ['v03', 'V3', 'V033', '', 3, undefined, 'V03; drop']) {
        const r = await setzen(v, DOZ);
        assert.equal(r.status, 400, String(v));
      }
    });
  });
}
