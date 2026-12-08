'use strict';
// Aktueller Termin: /api/kurs/aktuell (Lesen für alle, Setzen nur für Dozierende), gegen beide Ablagen.

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const h = require('./hilfe');
const ablageModul = require('../src/lib/ablage');
const { benutzerIdAus } = require('../src/lib/auth');
const { erzeugeCosmosDoppel } = require('./cosmos-doppel');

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
      assert.deepEqual(r.daten, { aktuell: null });
    });

    it('Dozent setzt, alle lesen, Dozent ändert und löscht', async () => {
      assert.equal((await setzen('V03', DOZ)).status, 200);
      assert.deepEqual((await lesen()).daten, { aktuell: 'V03' });
      assert.equal((await setzen('V04', DOZ)).daten.aktuell, 'V04');
      assert.equal((await setzen(null, DOZ)).status, 200);
      assert.deepEqual((await lesen()).daten, { aktuell: null });
    });

    it('Studierende dürfen nicht setzen, ohne Login 401', async () => {
      const r = await setzen('V03', 'student');
      assert.equal(r.status, 403);
      assert.equal(r.daten.fehler, 'kein-dozent');
      assert.equal((await setzen('V03', undefined)).status, 401);
      assert.deepEqual((await lesen()).daten, { aktuell: null });
    });

    it('lehnt ungültige Kennungen ab', async () => {
      for (const v of ['v03', 'V3', 'V033', '', 3, undefined, 'V03; drop']) {
        const r = await setzen(v, DOZ);
        assert.equal(r.status, 400, String(v));
      }
    });
  });
}
