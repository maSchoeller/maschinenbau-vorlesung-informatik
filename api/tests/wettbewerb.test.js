'use strict';
// Wettbewerb „Lichtspur“: Abgabe, Namen, Tageslimit, Dozentenrouten, Ergebnis und Löschen, gegen beide Ablagen.

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const h = require('./hilfe');
const ablageModul = require('../src/lib/ablage');
const limits = require('../src/lib/limits');
const { benutzerIdAus } = require('../src/lib/auth');
const { erzeugeCosmosDoppel } = require('./cosmos-doppel');

h.lade(['ich', 'abgleich', 'eintraege', 'konto', 'dozent', 'wettbewerb']);

const DOZ = 'dozentin';
const PFAD = 'inf-mb/wettbewerb/lichtspur';
const id = (b) => benutzerIdAus('github', b);
const CODE = 'def zug(vorn, links, rechts):\n    return "vor"\n';
const code = (n) => `${CODE}# ${n}\n`;

const lesen = async (benutzer) => (await h.aufruf('GET', '/api/wettbewerb', { benutzer })).daten;
const abgeben = (benutzer, x = {}) => h.aufruf('POST', '/api/wettbewerb', { benutzer, body: { code: CODE, satz: '', name: 'Fuchs ' + benutzer, zustimmung: true, ...x } });
const aendern = (benutzer, body) => h.aufruf('PUT', '/api/wettbewerb', { benutzer, body });
const loeschen = (benutzer) => h.aufruf('DELETE', '/api/wettbewerb', { benutzer });
const doz = async () => (await h.aufruf('GET', '/api/dozent/wettbewerb', { benutzer: DOZ })).daten;
const dozPut = (body, benutzer = DOZ) => h.aufruf('PUT', '/api/dozent/wettbewerb', { benutzer, body });
const fehler = (r, status, kurz) => assert.deepEqual([r.status, r.daten.fehler], [status, kurz]);

const backends = {
  speicher: () => ablageModul.speicherBackend(),
  'cosmos (Doppel)': () => ablageModul.cosmosBackend(erzeugeCosmosDoppel().client, 'lernapp'),
};

for (const [art, fabrik] of Object.entries(backends)) {
  describe(`Wettbewerb mit Ablage ${art}`, () => {
    const konto = async (b) => ablageModul.ablage().kontoStand(id(b));
    beforeEach(() => {
      h.neueAblage(fabrik());
      process.env.DOZENT_IDS = id(DOZ);
    });
    afterEach(() => { delete process.env.DOZENT_IDS; delete process.env.KURS_CODE; });

    it('401 ohne Anmeldung; leerer Stand, offen ohne Dokument', async () => {
      for (const m of ['GET', 'POST', 'PUT', 'DELETE']) {
        assert.equal((await h.aufruf(m, '/api/wettbewerb', { body: m === 'GET' ? undefined : {} })).status, 401, m);
      }
      assert.deepEqual(await lesen('u1'), {
        spiel: 'lichtspur', offen: true, name: '', nameGesperrt: false, zustimmung: null, freigeschaltet: true,
        restHeute: 5, gewaehlt: null, fassungen: [], ergebnis: null,
      });
    });

    it('erste Abgabe und weitere Fassungen', async () => {
      const r = await abgeben('u1', { code: CODE.replace(/\n/g, '\r\n'), satz: ' Erster Versuch ' });
      assert.equal(r.status, 201);
      assert.equal(r.daten.name, 'Fuchs u1');
      assert.equal(r.daten.zustimmung.version, 1);
      assert.equal(r.daten.restHeute, 4);
      assert.equal(r.daten.fassungen[0].code, CODE);
      assert.equal(r.daten.fassungen[0].satz, 'Erster Versuch');
      fehler(await abgeben('u1'), 409, 'unveraendert');
      const z = await h.aufruf('POST', '/api/wettbewerb', { benutzer: 'u1', body: { code: code(2), satz: '' } });
      assert.equal(z.status, 201);
      assert.deepEqual([z.daten.gewaehlt, z.daten.fassungen.map((f) => f.nr), z.daten.restHeute], [2, [2, 1], 3]);
      const w = await aendern('u1', { gewaehlt: 1 });
      assert.equal(w.daten.gewaehlt, 1);
      fehler(await aendern('u1', { gewaehlt: 9 }), 404, 'nicht-gefunden');
      fehler(await aendern('u1', {}), 400, 'ungueltig');
      fehler(await aendern('u1', { gewaehlt: 1, name: 'Dachs' }), 400, 'ungueltig');
      fehler(await aendern('u2', { name: 'Dachs' }), 404, 'nicht-gefunden');
      assert.equal((await aendern('u1', { name: 'Dachs' })).daten.name, 'Dachs');
    });

    it('Eingaben werden geprüft, nichts bleibt zurück', async () => {
      process.env.KURS_CODE = 'geheim';
      fehler(await abgeben('u1'), 403, 'freischaltung');
      await h.aufruf('POST', '/api/ich/freischalten', { benutzer: 'u1', body: { code: 'geheim' } });
      fehler(await abgeben('u1', { zustimmung: 'ja' }), 400, 'zustimmung-fehlt');
      for (const name of [undefined, 'A', 'x'.repeat(25), '<b>', ' - ', '__']) fehler(await abgeben('u1', { name }), 400, 'name-ungueltig');
      for (const name of ['Prof X', 'Ｄozent', 'Programm 7', 'programm-12']) fehler(await abgeben('u1', { name }), 400, 'name-reserviert');
      fehler(await abgeben('u1', { code: '  \n' }), 400, 'code-ungueltig');
      fehler(await abgeben('u1', { code: 'x = 1\u0000' }), 400, 'code-ungueltig');
      fehler(await abgeben('u1', { code: '#' + 'ä'.repeat(4096) }), 413, 'code-zu-gross');
      for (const satz of ['x'.repeat(81), 'a\nb', 'a\u202Eb', 'a\u2028b', 5]) fehler(await abgeben('u1', { satz }), 400, 'satz-ungueltig');
      const s = await lesen('u1');
      assert.deepEqual([s.name, s.fassungen, s.restHeute], ['', [], 5]);
      assert.equal((await abgeben('u1', { satz: 'x'.repeat(80), name: 'x'.repeat(24) })).status, 201);
    });

    it('Namen sind eindeutig, auch bei gleichzeitiger Wahl', async () => {
      const wer = Array.from({ length: 12 }, (_, i) => 'g' + i);
      const r = await Promise.all(wer.map((b, i) => abgeben(b, { name: i % 2 ? 'Roter Fuchs' : 'roter-FUCHS' })));
      assert.equal(r.filter((x) => x.status === 201).length, 1, r.map((x) => x.status).join());
      assert.ok(r.every((x) => x.status === 201 || x.daten.fehler === 'name-vergeben'));
      assert.equal((await doz()).abgaben.length, 1);
      for (let i = 0; i < wer.length; i++) {
        if (r[i].status === 201) continue;
        const s = await lesen(wer[i]);
        assert.deepEqual([s.name, s.restHeute], ['', 5], 'Verlierer: nichts gespeichert, nichts gezählt');
      }
    });

    it('der ganze Kurs gibt gleichzeitig zum ersten Mal ab', async () => {
      const r = await Promise.all(Array.from({ length: 25 }, (_, i) => abgeben('k' + i)));
      assert.deepEqual(r.map((x) => x.status), Array(25).fill(201));
      assert.equal((await doz()).abgaben.filter((a) => a.name.startsWith('Fuchs k')).length, 25);
    });

    it('gleichzeitige Abgaben eines Kontos verlieren keine Fassung', async () => {
      await abgeben('u1');
      const r = await Promise.all([2, 3, 4].map((n) => abgeben('u1', { code: code(n) })));
      assert.deepEqual(r.map((x) => x.status), [201, 201, 201]);
      const s = await lesen('u1');
      assert.deepEqual(s.fassungen.map((f) => f.nr), [4, 3, 2, 1]);
      assert.equal(s.restHeute, 1);
      const gleich = await Promise.all([abgeben('u1', { code: code(5) }), abgeben('u1', { code: code(5) })]);
      assert.deepEqual(gleich.map((x) => x.status).sort(), [201, 429], 'nur noch ein Versuch frei');
      assert.equal((await konto('u1')).n, 1);
    });

    it('Tageslimit: 5 je Konto, ein Fehlschlag wird erstattet', async () => {
      for (let n = 1; n <= 5; n++) assert.equal((await abgeben('u1', { code: code(n) })).status, 201);
      fehler(await abgeben('u1', { code: code(6) }), 429, 'tageslimit');
      assert.equal((await lesen('u1')).restHeute, 0);
      // volles Konto: kein Name, kein verbrauchter Versuch
      const a = ablageModul.ablage();
      const gross = 'x'.repeat(ablageModul.MAX_KONTO_BYTES - 100);
      await a.eintragSetzen(id('u2'), { pfad: 'inf-mb/v04/code:t', wert: gross, geaendert: new Date().toISOString(), geloescht: false });
      fehler(await abgeben('u2'), 403, 'grenze-erreicht');
      const s = await lesen('u2');
      assert.deepEqual([s.name, s.restHeute], ['', 5]);
      assert.equal((await abgeben('u3', { name: 'Fuchs u2' })).status, 201, 'der Name ist wieder frei');
    });

    it('höchstens 20 Fassungen, die älteste nicht gewählte fällt weg', async () => {
      const a = ablageModul.ablage();
      await abgeben('u1');
      for (let n = 2; n <= 21; n++) {
        await limits.erstatte({ benutzerId: id('u1'), art: 'wettbewerb' });
        assert.equal((await abgeben('u1', { code: code(n) })).status, 201);
      }
      const s = await lesen('u1');
      assert.deepEqual([s.fassungen.length, s.fassungen[0].nr, s.fassungen[19].nr, s.gewaehlt], [20, 21, 2, 21]);
      assert.equal((await konto('u1')).b, Buffer.byteLength(JSON.stringify(await a.wettbewerbEintrag(id('u1')))), 'Kontingent passt nach dem Wegfallen');
    });

    it('der Eintrag geht nie in den Abgleich und kommt nicht über den Browser herein', async () => {
      await abgeben('u1');
      const geaendert = new Date(Date.now() + 1000).toISOString();
      assert.deepEqual((await h.aufruf('GET', '/api/eintraege', { benutzer: 'u1' })).daten.eintraege, []);
      const g = await h.aufruf('POST', '/api/abgleich', { benutzer: 'u1', body: { eintraege: [{ pfad: PFAD, wert: {}, geaendert }, { pfad: PFAD, geaendert, geloescht: true }], seit: null } });
      assert.deepEqual(g.daten.eintraege, []);
      assert.deepEqual(g.daten.abgelehnt.map((x) => x.fehler), ['pfad-gesperrt', 'pfad-gesperrt']);
      fehler(await h.aufruf('PUT', '/api/eintraege/' + PFAD, { benutzer: 'u1', body: { wert: 1, geaendert } }), 403, 'pfad-gesperrt');
      fehler(await h.aufruf('DELETE', '/api/eintraege/' + PFAD, { benutzer: 'u1' }), 403, 'pfad-gesperrt');
      assert.equal((await lesen('u1')).fassungen.length, 1);
    });

    it('geschlossen: keine Abgabe, kein Wechsel, Löschen geht', async () => {
      await abgeben('u1');
      assert.equal((await dozPut({ offen: false })).daten.offen, false);
      fehler(await abgeben('u1', { code: code(2) }), 409, 'geschlossen');
      fehler(await abgeben('u2'), 409, 'geschlossen');
      fehler(await aendern('u1', { gewaehlt: 1 }), 409, 'geschlossen');
      fehler(await aendern('u1', { name: 'Dachs' }), 409, 'geschlossen');
      assert.equal((await lesen('u1')).offen, false);
      assert.equal((await loeschen('u1')).status, 200);
      assert.equal((await dozPut({ offen: true })).daten.offen, true);
    });

    it('Sperren und Entsperren', async () => {
      await abgeben('u1', { name: 'Böser Name' });
      let d = (await dozPut({ sperren: id('u1') })).daten;
      assert.deepEqual([d.abgaben[0].name, d.abgaben[0].nameGesperrt, d.abgaben[0].gesperrterName], ['Programm 1', true, 'Böser Name']);
      const s = await lesen('u1');
      assert.deepEqual([s.name, s.nameGesperrt], ['Böser Name', true]);
      fehler(await abgeben('u2', { name: 'böser-name' }), 403, 'name-gesperrt');
      fehler(await abgeben('u1', { code: code(2), name: undefined }), 403, 'name-gesperrt');
      await dozPut({ offen: false });
      fehler(await aendern('u1', { gewaehlt: 1 }), 409, 'geschlossen');
      fehler(await aendern('u1', { name: 'BÖSER NAME' }), 403, 'name-gesperrt');
      d = (await dozPut({ entsperren: id('u1') })).daten;
      assert.equal(d.abgaben[0].name, 'Böser Name');
      await dozPut({ sperren: id('u1') });
      const neu = await aendern('u1', { name: 'Lieber Name' });
      assert.deepEqual([neu.status, neu.daten.name, neu.daten.nameGesperrt], [200, 'Lieber Name', false]);
      await dozPut({ offen: true });
      fehler(await abgeben('u2', { name: 'Böser Name' }), 403, 'name-gesperrt');
      await loeschen('u1');
      fehler(await abgeben('u1', { name: 'Böser Name' }), 403, 'name-gesperrt');
      fehler(await dozPut({ sperren: id('u9') }), 404, 'nicht-gefunden');
    });

    it('Namen nur in lateinischer Schrift: kein Doppelgänger für vergebene, gesperrte oder reservierte', async () => {
      await abgeben('u1', { name: 'Bloedmann' });
      await dozPut({ sperren: id('u1') });
      for (const name of ['Bloedmann\u3164', '\u3164\u3164', 'Bloedmann\u115F', 'Bl\u043Eedmann', '\u0420rogramm 3', 'D\u043Ezent']) {
        fehler(await aendern('u1', { name }), 400, 'name-ungueltig');
        fehler(await abgeben('u2', { name }), 400, 'name-ungueltig');
      }
      assert.equal((await abgeben('u2', { name: 'Größe Ångström 7' })).status, 201);
    });

    it('Gesperrt wird der Name, den der Dozent gesehen hat', async () => {
      await abgeben('u1', { name: 'Böser Name' });
      await aendern('u1', { name: 'Lieber Name' });
      const d = (await dozPut({ sperren: id('u1'), name: 'Böser Name' })).daten;
      assert.deepEqual([d.abgaben[0].name, d.abgaben[0].nameGesperrt], ['Lieber Name', false]);
      fehler(await abgeben('u2', { name: 'Böser Name' }), 403, 'name-gesperrt');
      assert.equal((await dozPut({ sperren: id('u1'), name: 'Lieber Name' })).daten.abgaben[0].nameGesperrt, true);
      for (const name of [5, '', '--', 'x'.repeat(101)]) fehler(await dozPut({ sperren: id('u1'), name }), 400, 'ungueltig');
    });

    /** Führt 'zwischen' einmal aus, direkt vor oder nach einem Schritt der Ablage. */
    const dazwischen = (schritt, wann, zwischen) => {
      const a = ablageModul.ablage(), echt = a[schritt];
      a[schritt] = async function (...x) {
        a[schritt] = echt;
        if (wann === 'vor') await zwischen();
        const r = await echt.apply(a, x);
        if (wann === 'nach') await zwischen();
        return r;
      };
    };
    const warte = () => new Promise((r) => setTimeout(r, 3));

    it('Aufhören während der ersten Abgabe: nichts bleibt zurück, der Name ist frei', async () => {
      for (const wann of ['vor', 'nach']) {
        dazwischen('wettbewerbAendern', wann, () => loeschen('u1'));
        fehler(await abgeben('u1', { name: 'Hase' }), 409, 'zurueckgezogen');
        assert.deepEqual([(await lesen('u1')).fassungen, (await lesen('u1')).name, (await doz()).abgaben], [[], '', []], wann);
      }
      assert.equal((await abgeben('u2', { name: 'Hase' })).status, 201);
    });

    it('Kontolöschung während der Abgabe: keine Abgabe überlebt, danach geht es neu', async () => {
      for (const wann of ['vor', 'nach']) {
        dazwischen('wettbewerbAendern', wann, async () => { await warte(); await h.aufruf('DELETE', '/api/konto', { benutzer: 'u1' }); });
        fehler(await abgeben('u1', { name: 'Hase' }), 409, 'zurueckgezogen');
        assert.deepEqual([(await doz()).abgaben, Object.keys((await ablageModul.ablage().wettbewerbDokument()).namen)], [[], []], wann);
      }
      await warte();
      assert.equal((await abgeben('u1', { name: 'Hase' })).status, 201);
    });

    it('Kontolöschung während der ersten Abgabe: Der Löschvermerk verfällt weiter, keine Löschmarke entsteht', async () => {
      const a = ablageModul.ablage();
      dazwischen('wettbewerbAendern', 'vor', async () => { await warte(); await h.aufruf('DELETE', '/api/konto', { benutzer: 'u1' }); });
      fehler(await abgeben('u1', { name: 'Hase' }), 409, 'zurueckgezogen');
      assert.ok((await a.kontoStand(id('u1'))).ttl > 0);
      assert.equal(await a.wettbewerbEintrag(id('u1')), null);
    });

    it('Umbenennen, während die Teilnahme endet: Der neue Name bleibt nicht zurück', async () => {
      for (const enden of [() => loeschen('u1'), () => h.aufruf('DELETE', '/api/konto', { benutzer: 'u1' })]) {
        await warte();
        assert.equal((await abgeben('u1', { name: 'Hase' })).status, 201);
        dazwischen('wettbewerbNameSetzen', 'vor', enden);
        fehler(await aendern('u1', { name: 'Igel' }), 404, 'nicht-gefunden');
        assert.deepEqual(Object.keys((await ablageModul.ablage().wettbewerbDokument()).namen), []);
        await warte();
        await h.aufruf('POST', '/api/ich/freischalten', { benutzer: 'u1', body: { code: 'pruefkurs' } });
      }
    });

    it('Ein übrig gebliebener Name hält die erste Abgabe nicht auf; scheitert sie, ist er wieder frei', async () => {
      await ablageModul.ablage().wettbewerbNameSetzen(id('u1'), 'Alter Name');
      assert.equal((await abgeben('u1', { name: 'Neuer Name' })).daten.name, 'Neuer Name');
      dazwischen('wettbewerbAendern', 'vor', () => { throw new Error('Ablage weg'); });
      const echt = limits.erstatte;
      limits.erstatte = async () => { throw new Error('auch weg'); };
      try { assert.equal((await abgeben('u2', { name: 'Hase' })).status, 500); } finally { limits.erstatte = echt; }
      assert.equal((await abgeben('u3', { name: 'Hase' })).status, 201);
    });

    it('Zurückziehen, während das Ergebnis gespeichert wird: keine Zeile bleibt', async () => {
      await abgeben('u1'); await abgeben('u2'); await dozPut({ offen: false });
      dazwischen('wettbewerbDokumentAendern', 'vor', () => loeschen('u1'));
      const d = (await dozPut({ ergebnis: { fahrten: 100, von: 2, feld: [{ id: id('u1'), fassung: 1, platz: 1, prozent: 60 }, { id: id('u2'), fassung: 1, platz: 2, prozent: 40 }] } })).daten;
      assert.deepEqual(d.ergebnis.feld.map((z) => z.id), [id('u2')]);
      assert.equal((await lesen('u1')).ergebnis, null);
    });

    it('Volles Konto: auch der Wechsel der Fassung meldet es', async () => {
      await abgeben('u1'); await abgeben('u1', { code: code(2) });
      const a = ablageModul.ablage(), echt = a.wettbewerbAendern;
      a.wettbewerbAendern = async () => 'grenze';
      try { fehler(await aendern('u1', { gewaehlt: 1 }), 403, 'grenze-erreicht'); } finally { a.wettbewerbAendern = echt; }
    });

    it('gesperrt und neu abgeben in einem Schritt', async () => {
      await abgeben('u1', { name: 'Alt' });
      await dozPut({ sperren: id('u1') });
      const r = await abgeben('u1', { code: code(2), name: 'Neu' });
      assert.deepEqual([r.status, r.daten.name, r.daten.nameGesperrt], [201, 'Neu', false]);
    });

    it('Dozent: nur Dozent; Abgaben mit Kursname nur bei Zustimmung, stabil sortiert', async () => {
      fehler(await h.aufruf('GET', '/api/dozent/wettbewerb', { benutzer: 'u1' }), 403, 'kein-dozent');
      fehler(await dozPut({ offen: false }, 'u1'), 403, 'kein-dozent');
      assert.equal((await h.aufruf('GET', '/api/dozent/wettbewerb')).status, 401);
      assert.deepEqual(await doz(), { offen: true, seit: null, abgaben: [], ergebnis: null });
      await h.aufruf('PUT', '/api/ich/zustimmung', { benutzer: 'u1', body: { kursname: 'Anna Kurs' } });
      await abgeben('u1');
      await new Promise((r) => setTimeout(r, 3));
      await abgeben('u2');
      assert.equal((await abgeben(DOZ, { name: 'Eule' })).status, 201);
      await abgeben('u1', { code: code(2), satz: 'neu' });
      const d = await doz();
      assert.deepEqual(d.abgaben.map((a) => a.id), [id('u1'), id('u2'), id(DOZ)]);
      assert.deepEqual(d.abgaben.map((a) => a.kursname), ['Anna Kurs', '', '']);
      assert.deepEqual([d.abgaben[0].fassung, d.abgaben[0].code], [2, code(2)]);
      // Satz und Zeitpunkt braucht die Dozentenseite nicht, also bekommt sie sie nicht
      assert.deepEqual(Object.keys(d.abgaben[0]), ['id', 'name', 'nameGesperrt', 'kursname', 'fassung', 'code']);
      for (const body of [{}, { offen: 'ja' }, { offen: true, sperren: id('u1') }, { sperren: 'x' }]) fehler(await dozPut(body), 400, 'ungueltig');
      // die übrige Dozentenseite liefert den Eintrag nicht mit
      const st = (await h.aufruf('GET', '/api/dozent/student?id=' + id('u1'), { benutzer: DOZ })).daten;
      assert.deepEqual([st.code, st.akten, st.startcheck], [{}, {}, []]);
      assert.ok(!JSON.stringify(st).includes('Fuchs u1'));
      const k = (await h.aufruf('GET', '/api/dozent/kurs', { benutzer: DOZ })).daten;
      assert.deepEqual([k.akten, k.geloest, k.ohneZustimmung], [{}, {}, 0]);
    });

    it('Ergebnis: nur geschlossen, streng geprüft, jeder sieht nur seines', async () => {
      await abgeben('u1');
      await abgeben('u2');
      await abgeben('u3');
      await abgeben('u5');
      const feld = [
        { id: id('u1'), fassung: 1, platz: 1, prozent: 75.5, name: 'fremd', code: 'x' },
        { id: id('u2'), fassung: 1, platz: 2, prozent: 24.5 },
        { id: id('u3'), fassung: 1, fehler: true, platz: 1 },
      ];
      // u4 hat inzwischen zurückgezogen: Die Zeile fällt weg, der Rest gilt
      feld.push({ id: id('u4'), fassung: 1, platz: 3, prozent: 1 }, { id: id('u5'), fassung: 1, raus: true });
      const erg = { fahrten: 100, von: 2, feld, extra: 1 };
      fehler(await dozPut({ ergebnis: erg }), 409, 'offen');
      await dozPut({ offen: false });
      for (const schlecht of [
        null, 5, { fahrten: 100, von: 2 }, { ...erg, fahrten: -1 }, { ...erg, von: 101 }, { ...erg, feld: Array(101).fill(feld[0]) },
        { ...erg, feld: [{ ...feld[0], id: 'niemand' }] }, { ...erg, feld: [feld[0], feld[0]] }, { ...erg, feld: [null] },
        { ...erg, feld: [{ ...feld[0], prozent: 101 }] }, { ...erg, feld: [{ ...feld[0], prozent: null }] },
        { ...erg, feld: [{ ...feld[0], platz: 1.5 }] }, { ...erg, feld: [{ ...feld[0], fassung: 0 }] },
      ]) {
        const r = await dozPut({ ergebnis: schlecht });
        assert.equal(r.status, 400, JSON.stringify(schlecht)?.slice(0, 200));
      }
      const d = (await dozPut({ ergebnis: erg })).daten;
      assert.deepEqual(Object.keys(d.ergebnis), ['am', 'fahrten', 'von', 'feld']);
      assert.deepEqual(d.ergebnis.feld[0], { id: id('u1'), fassung: 1, platz: 1, prozent: 75.5 });
      assert.deepEqual(d.ergebnis.feld[2], { id: id('u3'), fassung: 1, fehler: true });
      const s = await lesen('u1');
      assert.deepEqual(s.ergebnis, { am: d.ergebnis.am, fassung: 1, platz: 1, prozent: 75.5, von: 2, fahrten: 100 });
      assert.deepEqual((await lesen('u3')).ergebnis, { am: d.ergebnis.am, fassung: 1, fehler: true });
      assert.deepEqual((await lesen('u5')).ergebnis, { am: d.ergebnis.am, fassung: 1, raus: true });
      assert.equal(d.ergebnis.feld.length, 4);
      assert.equal((await lesen('u4')).ergebnis, null);
      const text = JSON.stringify(s);
      for (const fremd of [id('u1'), id('u2'), id('u3'), 'Fuchs u2', 'Fuchs u3', '24.5']) assert.ok(!text.includes(fremd), fremd);
      await loeschen('u2');
      assert.deepEqual((await doz()).ergebnis.feld.map((z) => z.id), [id('u1'), id('u3'), id('u5')]);
      const { ablage } = require('../src/lib/ablage');
      assert.ok((await ablage().wettbewerbDokument()).ttl > 0, 'Namen und Ergebnis verfallen mit dem Kurs');
    });

    it('Zurückziehen löscht alles und gibt das Kontingent frei', async () => {
      await abgeben('u1');
      assert.equal((await konto('u1')).n, 1);
      assert.ok((await konto('u1')).b > 0);
      const r = await loeschen('u1');
      assert.deepEqual([r.daten.name, r.daten.zustimmung, r.daten.fassungen, r.daten.gewaehlt], ['', null, [], null]);
      assert.deepEqual([(await konto('u1')).n, (await konto('u1')).b], [0, 0]);
      assert.equal((await loeschen('u1')).status, 200);
      assert.equal((await loeschen('niemand')).status, 200);
      assert.deepEqual((await doz()).abgaben, []);
      fehler(await abgeben('u1', { zustimmung: undefined }), 400, 'zustimmung-fehlt');
      const neu = await abgeben('u2', { name: 'Fuchs u1' });
      assert.equal(neu.status, 201, 'Name ist wieder frei');
      assert.equal((await abgeben('u1', { name: 'Anderer' })).daten.gewaehlt, 1);
    });

    it('Mitmachen-Widerruf lässt die Abgabe stehen; Export und Kontolöschung erfassen sie', async () => {
      await h.aufruf('PUT', '/api/ich/zustimmung', { benutzer: 'u1', body: { kursname: 'Anna' } });
      await abgeben('u1');
      await abgeben('u2');
      await dozPut({ offen: false });
      await dozPut({ ergebnis: { fahrten: 100, von: 2, feld: [{ id: id('u1'), fassung: 1, platz: 1, prozent: 60 }, { id: id('u2'), fassung: 1, platz: 2, prozent: 40 }] } });
      await h.aufruf('DELETE', '/api/ich/zustimmung', { benutzer: 'u1' });
      assert.equal((await lesen('u1')).fassungen.length, 1);

      const ex = (await h.aufruf('GET', '/api/konto/export', { benutzer: 'u1' })).daten;
      assert.equal(ex.eintraege.find((e) => e.pfad === PFAD).wert.fassungen[0].code, CODE);
      assert.equal(ex.wettbewerb.name, 'Fuchs u1');
      assert.equal(ex.wettbewerb.ergebnis.platz, 1);
      assert.ok(!JSON.stringify(ex).includes(id('u2')));

      assert.equal((await h.aufruf('DELETE', '/api/konto', { benutzer: 'u1' })).status, 200);
      const doc = await ablageModul.ablage().wettbewerbDokument();
      assert.ok(!JSON.stringify(doc).includes(id('u1')));
      assert.deepEqual(Object.keys(doc.namen), [id('u2')]);
      assert.deepEqual((await doz()).abgaben.map((a) => a.id), [id('u2')]);
    });
  });
}
