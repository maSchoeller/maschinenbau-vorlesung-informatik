'use strict';
// Umbau auf 22 Termine (briefing/umbau-22-termine.md, Abschnitte 6 bis 8): Lager, Startdialog, feste
// Kontonummern, Hilfewünsche abhaken, Ablaufplan, Kursgröße; das Dozentenkonto zählt nirgends.

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const h = require('./hilfe');
const ablageModul = require('../src/lib/ablage');
const { benutzerIdAus } = require('../src/lib/auth');
const { tag } = require('../src/lib/limits');
const { kursstruktur, _setzeKursstruktur } = require('../src/lib/kursstruktur');
const gruppenbild = require('../src/lib/gruppenbild');
const { erzeugeCosmosDoppel } = require('./cosmos-doppel');

h.lade(['ich', 'abgleich', 'konto', 'kurs', 'dozent', 'lager']);
const dozentFn = require('../src/functions/dozent');
const lagerFn = require('../src/functions/lager');

const DOZ = 'dozentin';
const id = (u) => benutzerIdAus('github', u);
const vorTagen = (n) => tag(new Date(Date.now() - n * 24 * 3600 * 1000));
let uhr = Date.now() - 60000;   /* jeder Stand ist neuer als der vorige */

/* neues Format: aufgaben und quizze */
const aufgabe = (nr, teil, seite = 'programmieren') => ({ id: 's-' + nr, seite, teil, pruefbar: [nr] });
const KURS = [
  { nr: 'V04', freigabe: vorTagen(14), quiz: 'v04', abschnitte: [], stationen: [{ id: 'a-1', teil: 'A', pruefbar: ['alt'] }] },
  {
    nr: 'V05', freigabe: vorTagen(7), abschnitte: [], quizze: [{ id: 'v05-auftakt' }, { id: 'v05' }, { id: 'v05-prog' }],
    aufgaben: [aufgabe('u-1', 'A', 'theorie'), aufgabe('r-1', 'A'), aufgabe('n-1', 'B'), aufgabe('x-1', 'K')],
  },
  { nr: 'V06', freigabe: vorTagen(-7), abschnitte: [], stationen: [{ id: 'a-1', teil: 'A', pruefbar: ['neu'] }] },
];

async function sende(benutzer, eintraege) {
  const r = await h.aufruf('POST', '/api/abgleich', { benutzer, body: { eintraege: eintraege.map(([pfad, wert]) => ({ pfad: 'inf-mb/' + pfad, wert, geaendert: new Date(++uhr).toISOString() })), seit: null } });
  assert.equal(r.daten.uebernommen, eintraege.length);
}
const loese = (benutzer, ids) => sende(benutzer, [['v05/aufg', Object.fromEntries(ids.map((i) => [i, 1]))]]);
const zustimmen = async (benutzer, name) => {
  const r = await h.aufruf('PUT', '/api/ich/zustimmung', { benutzer, body: { kursname: name } });
  assert.equal(r.status, 200);
  return r.daten.zustimmung.am;
};
const ich = async (benutzer) => (await h.aufruf('GET', '/api/ich', { benutzer })).daten;
const lager = async (benutzer = 'u1') => { lagerFn._vergessen(); return (await h.aufruf('GET', '/api/kurs/lager', { benutzer })).daten; };
const kurs = async () => (await h.aufruf('GET', '/api/dozent/kurs', { benutzer: DOZ })).daten;
const setze = (body) => h.aufruf('PUT', '/api/kurs/aktuell', { benutzer: DOZ, body });

const backends = {
  speicher: () => ablageModul.speicherBackend(),
  'cosmos (Doppel)': () => ablageModul.cosmosBackend(erzeugeCosmosDoppel().client, 'lernapp'),
};

for (const [name, backend] of Object.entries(backends)) {
  describe(`Umbau: Dozent und Lager mit Ablage ${name}`, () => {
    beforeEach(() => {
      h.neueAblage(backend());
      dozentFn._vergessen();
      lagerFn._vergessen();
      _setzeKursstruktur(KURS);
      process.env.DOZENT_IDS = id(DOZ);
    });
    afterEach(() => { delete process.env.DOZENT_IDS; _setzeKursstruktur(undefined); dozentFn._setzeAblauf(); });

    it('Kursstruktur: neues Format, Extra und Auftakt zählen nicht', () => {
      const v05 = kursstruktur()[1];
      assert.deepEqual(v05.stationen.map((s) => s.pruefbar[0]), ['u-1', 'r-1', 'n-1']);
      assert.deepEqual(v05.quizze, ['v05', 'v05-prog']);
      assert.deepEqual(kursstruktur()[0].quizze, ['v04'], 'altes Format: quiz');
    });

    it('Lager: Pakete des laufenden Termins, Ziel erst ab fünf Konten, ohne Dozent', async () => {
      assert.equal((await h.aufruf('GET', '/api/kurs/lager')).status, 401);
      await loese('u1', ['u-1', 'r-1', 'n-1', 'x-1']);
      await loese('u2', ['r-1']);
      await loese(DOZ, ['u-1', 'r-1', 'n-1']);
      await sende('u3', [['v05/begonnen', { 'n-1': 1 }]]);
      await sende('u4', [['v05/aufg', { 'x-1': 1 }]]);   // nur Extra: nicht beteiligt
      assert.deepEqual(await lager(), { termin: 'V05', pakete: 4, ziel: null, marke: null });
      await loese('u4', ['u-1']);
      await loese('u5', ['u-1']);
      assert.deepEqual(await lager(), { termin: 'V05', pakete: 6, ziel: 15, marke: 11 });
      const text = JSON.stringify(await lager());
      for (const u of ['u1', 'u2']) assert.ok(!text.includes(id(u)));
    });

    it('Lager: Zwischenspeicher für alle Geräte; die Wahl des Dozenten geht vor', async () => {
      await loese('u1', ['r-1']);
      assert.equal((await lager()).pakete, 1);
      await loese('u2', ['r-1']);
      assert.equal((await h.aufruf('GET', '/api/kurs/lager', { benutzer: 'u2' })).daten.pakete, 1, '30 s aufbewahrt');
      assert.equal((await lager()).pakete, 2);
      await setze({ aktuell: 'V04' });
      assert.equal((await lager()).termin, 'V04');
      await setze({ aktuell: null, termine: { V06: { ab: vorTagen(0) } } });
      assert.equal((await lager()).termin, 'V06', 'verschobenes Datum zählt');
    });

    it('Lager: ohne jedes Datum kein Termin', async () => {
      _setzeKursstruktur(KURS.map((t) => ({ ...t, freigabe: null })));
      assert.deepEqual(await lager(), { termin: null, pakete: 0, ziel: null, marke: null });
    });

    it('/api/ich: Namensvorschlag nur ohne Zustimmung; fragen bis zur Ablehnung, wieder ab dem nächsten Termin', async () => {
      const erst = await ich({ userId: 'u1', userDetails: 'octo-cat' });
      assert.deepEqual([erst.fragen, erst.nameVorschlag], [true, 'octo-cat']);
      assert.equal((await ich({ userId: 'u9', userDetails: 'Prof X' })).nameVorschlag, '', 'unpassend: kein Vorschlag');
      const nein = await h.aufruf('PUT', '/api/ich/zustimmung', { benutzer: 'u1', body: { ablehnen: true } });
      assert.deepEqual(nein.daten, { fragen: false });
      assert.equal((await ich('u1')).fragen, false);
      assert.equal((await ich('u1')).zustimmung, null);
      // die Ablehnung liegt vor dem letzten Termin, sobald ein Termin danach begonnen hat
      await ablageModul.ablage().profilSetzen(id('u1'), { abgelehnt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString() });
      assert.equal((await ich('u1')).fragen, true);
      await zustimmen('u1', 'Anna');
      assert.deepEqual([(await ich('u1')).fragen, (await ich('u1')).nameVorschlag], [false, '']);
      await h.aufruf('DELETE', '/api/ich/zustimmung', { benutzer: 'u1' });
      assert.equal((await ich('u1')).fragen, false, 'aufgehört zählt wie abgelehnt');
      assert.equal((await ich(DOZ)).fragen, false);
    });

    it('feste Nummern je Konto nach Anlage; Dozent nirgends dabei', async () => {
      await ich('u1'); await new Promise((r) => setTimeout(r, 5)); await ich('u2');
      await zustimmen('u2', 'Bert');
      await zustimmen('u1', 'Anna');
      await zustimmen(DOZ, 'Chefin');
      await loese(DOZ, ['r-1']);
      let d = await kurs();
      assert.deepEqual(d.studierende.map((s) => [s.nr, s.name]), [[1, 'Anna'], [2, 'Bert']]);
      assert.deepEqual(d.geloest, {});
      assert.equal(d.ohneZustimmung, 0);
      assert.equal((await h.aufruf('GET', `/api/dozent/student?id=${id(DOZ)}`, { benutzer: DOZ })).status, 404);
      await ich('u3'); await zustimmen('u3', 'Cora');
      await h.aufruf('DELETE', '/api/konto', { benutzer: 'u1' });
      await ich('u4'); await zustimmen('u4', 'Dirk');
      d = await kurs();
      assert.deepEqual(d.studierende.map((s) => [s.nr, s.name]), [[2, 'Bert'], [3, 'Cora'], [4, 'Dirk']]);
      assert.equal((await h.aufruf('GET', `/api/dozent/student?id=${id('u3')}`, { benutzer: DOZ })).daten.student.nr, 3);
    });

    it('Gruppenbild ohne Dozent; Selbstcheck als Mittel der gezählten Quizze', async () => {
      for (const u of ['u1', 'u2', 'u3', 'u4', 'u5']) await loese(u, ['r-1']);
      await loese(DOZ, ['r-1']);
      await sende('u1', [['v05/quiz-v05', { got: 1, total: 2 }], ['v05/quiz-v05-prog', { got: 2, total: 2 }], ['v05/quiz-v05-auftakt', { got: 0, total: 4 }]]);
      const r = (await h.aufruf('GET', '/api/dozent/uebersicht', { benutzer: DOZ })).daten;
      const v05 = r.lektionen[1];
      assert.deepEqual([r.konten, v05.stationen[1].geloest], [5, 5]);
      assert.deepEqual(v05.quiz, { konten: 1, anteil: 0.75 });
    });

    it('Hilfewunsch abhaken: nur Dozent; ein neuer Druck zählt wieder', async () => {
      const am = await zustimmen('u1', 'Anna');
      const h1 = new Date(Date.now() - 60000).toISOString();
      const akte = (zeit) => ({ v: 1, za: am, z: zeit, h: zeit, hz: zeit, log: [] });
      await sende('u1', [['v05/akte:r-1:geraet01', akte(h1)]]);
      const body = { id: id('u1'), termin: 'V05', aufgaben: ['r-1'], bis: h1 };
      assert.equal((await h.aufruf('PUT', '/api/dozent/erledigt', { benutzer: 'u1', body })).status, 403);
      assert.equal((await h.aufruf('PUT', '/api/dozent/erledigt', { benutzer: DOZ, body: { ...body, bis: 'gestern' } })).status, 400);
      assert.equal((await kurs()).akten[id('u1')].V05['r-1'].h, h1);
      assert.equal((await h.aufruf('PUT', '/api/dozent/erledigt', { benutzer: DOZ, body })).status, 200);
      const akteJetzt = (await kurs()).akten[id('u1')].V05['r-1'];
      assert.deepEqual([akteJetzt.h, akteJetzt.hz], [null, h1]);
      assert.equal((await h.aufruf('GET', `/api/dozent/student?id=${id('u1')}`, { benutzer: DOZ })).daten.akten.V05['r-1'].h, null);
      const h2 = new Date().toISOString();
      await h.aufruf('POST', '/api/abgleich', { benutzer: 'u1', body: { eintraege: [{ pfad: 'inf-mb/v05/akte:r-1:geraet01', wert: akte(h2), geaendert: h2 }], seit: null } });
      assert.equal((await kurs()).akten[id('u1')].V05['r-1'].h, h2);
      await h.aufruf('DELETE', '/api/konto', { benutzer: 'u1' });
      assert.deepEqual(await ablageModul.ablage().hilfeErledigt(), {});
    });

    it('Ablaufplan: nur Dozent; ohne Datei oder Termin 404 mit deutschem Text', async () => {
      const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'ablauf-'));
      const datei = path.join(ordner, 'ablauf.json');
      const hole = (termin, benutzer = DOZ) => h.aufruf('GET', '/api/dozent/ablauf?termin=' + termin, { benutzer });
      try {
        dozentFn._setzeAblauf(datei);
        assert.equal((await hole('V05')).status, 404);
        fs.writeFileSync(datei, JSON.stringify({ V05: { titel: 'Ablauf', html: '<p>Start</p>' } }));
        assert.deepEqual((await hole('V05')).daten, { termin: 'V05', titel: 'Ablauf', html: '<p>Start</p>' });
        const fehlt = await hole('V06');
        assert.equal(fehlt.status, 404);
        assert.match(fehlt.daten.meldung, /Ablaufplan/);
        assert.equal((await hole('__proto__')).status, 400);
        assert.equal((await hole('V05', 'u1')).status, 403);
        assert.equal((await hole('V05', null)).status, 401);
      } finally {
        fs.rmSync(ordner, { recursive: true, force: true });
      }
    });

    it('Kursgröße: nur Dozent, 1 bis 500, null nimmt sie zurück', async () => {
      assert.equal((await setze({ kursgroesse: 25 })).daten.kursgroesse, 25);
      assert.equal((await setze({ aktuell: 'V05' })).daten.kursgroesse, 25);
      for (const schlecht of [0, 501, 2.5, '25']) assert.equal((await setze({ kursgroesse: schlecht })).status, 400, String(schlecht));
      assert.equal((await setze({ kursgroesse: null })).daten.kursgroesse, undefined);
    });
  });
}

describe('Lager: Zählregel', () => {
  it('ohne Pflichtaufgaben kein Ziel', () => {
    const t = { nr: 'V05', quizze: [], abschnitte: [], stationen: [] };
    assert.deepEqual(gruppenbild.lager(t, [], 0), { pakete: 0, ziel: null, marke: null });
  });
});
