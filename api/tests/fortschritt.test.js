'use strict';
// Lernprotokoll (docs/app/FORTSCHRITT.md): Zustimmung, Akten, Dozentenrouten und Startcheck,
// gegen beide Ablagen.

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const h = require('./hilfe');
const ablageModul = require('../src/lib/ablage');
const limits = require('../src/lib/limits');
const { benutzerIdAus } = require('../src/lib/auth');
const { _setzeKursstruktur } = require('../src/lib/kursstruktur');
const akten = require('../src/lib/akten');
const startcheck = require('../src/lib/startcheck');
const vorschlaege = require('../src/lib/startcheck-vorschlaege');
const { erzeugeCosmosDoppel } = require('./cosmos-doppel');

h.lade(['ich', 'abgleich', 'eintraege', 'konto', 'dozent', 'startcheck']);

const DOZ = 'dozentin';
const ENDE = Date.parse('2027-09-30T00:00:00Z');
const iso = (ms) => new Date(ms).toISOString();
const T0 = Date.parse('2026-12-08T09:00:00.000Z');
const id = (b) => benutzerIdAus('github', b);

const KURS = [{ nr: 'V04', quiz: 'v04', abschnitte: ['a'], stationen: [{ id: 't-1', teil: 'B', pruefbar: ['t-1'] }] },
  { nr: 'V05', quiz: null, abschnitte: ['a'], stationen: [{ id: 't-1', teil: 'B', pruefbar: ['t-1'] }] }];

let am;   // zustimmung.am der letzten Zustimmung: die Akte trägt sie als za, wie im Browser
const akte = (x = {}) => ({
  v: 1, za: am, g: iso(T0), z: iso(T0 + 1000), n: 1, f: 0, l: null, nl: null, a: 10, t: 0, s: null, e: null, r: null,
  h: null, hz: null, m: null, c: null, log: [], ...x,
});
const eintrag = (pfad, wert, ms = Date.now()) => ({ pfad, wert, geaendert: iso(ms) });

async function sende(benutzer, eintraege, seit = null) {
  const r = await h.aufruf('POST', '/api/abgleich', { benutzer, body: { eintraege, seit } });
  assert.equal(r.status, 200);
  return r.daten;
}
async function zustimmen(benutzer, kursname) {
  const r = await h.aufruf('PUT', '/api/ich/zustimmung', { benutzer, body: { kursname } });
  am = r.daten?.zustimmung?.am ?? am;
  return r;
}
const widerrufen = (benutzer) => h.aufruf('DELETE', '/api/ich/zustimmung', { benutzer });
const kurs = (q = '?termin=V04', benutzer = DOZ) => h.aufruf('GET', '/api/dozent/kurs' + q, { benutzer });
const student = (sid, benutzer = DOZ) => h.aufruf('GET', '/api/dozent/student?id=' + sid, { benutzer });
const ergebnis = () => h.aufruf('GET', '/api/dozent/startcheck/ergebnis', { benutzer: DOZ });
const FRAGEN = [
  { id: 'f1', text: 'Was gibt dieses Programm aus?', code: 'print("Hallo  Welt")', antwort: 'Hallo Welt' },
  { id: 'f2', text: 'Und dieses?', code: 'print(32)', antwort: '32' },
];
const oeffnen = (offen = true, extra = {}) => h.aufruf('PUT', '/api/dozent/startcheck', { benutzer: DOZ, body: { offen, termin: 'V04', fragen: FRAGEN, ...extra } });
const checkLesen = (benutzer) => h.aufruf('GET', '/api/startcheck', { benutzer });
const abgeben = (benutzer, durchgang, antworten = { f1: ' hallo   welt ', f2: '31' }) =>
  h.aufruf('POST', '/api/startcheck', { benutzer, body: { durchgang, antworten } });

const backends = {
  speicher: () => { const be = ablageModul.speicherBackend(); return { be, doc: (b, pfad) => be._stand().eintraege[id(b)]?.[ablageModul.idAusPfad(pfad)] }; },
  'cosmos (Doppel)': () => {
    const d = erzeugeCosmosDoppel();
    return {
      be: ablageModul.cosmosBackend(d.client, 'lernapp'),
      doc: (b, pfad) => d.daten.eintraege.get(JSON.stringify([id(b), ablageModul.idAusPfad(pfad)])),
    };
  },
};

for (const [name, fabrik] of Object.entries(backends)) {
  describe(`Lernprotokoll mit Ablage ${name}`, () => {
    let roh;   // Dokument, wie es in der Ablage liegt
    beforeEach(() => {
      const f = fabrik();
      roh = f.doc;
      h.neueAblage(f.be);
      _setzeKursstruktur(KURS);
      process.env.DOZENT_IDS = id(DOZ);
    });
    afterEach(() => { delete process.env.DOZENT_IDS; _setzeKursstruktur(undefined); });

    describe('Zustimmung', () => {
      it('/api/ich meldet Name und Zustimmung; erneutes PUT ändert nur den Namen', async () => {
        let d = (await h.aufruf('GET', '/api/ich', { benutzer: 'u1' })).daten;
        assert.equal(d.kursname, '');
        assert.equal(d.zustimmung, null);
        const a = (await zustimmen('u1', '  Blauer   Fuchs ')).daten;
        assert.equal(a.kursname, 'Blauer Fuchs');
        assert.equal(a.zustimmung.version, 1);
        await new Promise((r) => setTimeout(r, 5));
        const b = (await zustimmen('u1', 'Roter Fuchs')).daten;
        assert.equal(b.zustimmung.am, a.zustimmung.am);
        d = (await h.aufruf('GET', '/api/ich', { benutzer: 'u1' })).daten;
        assert.equal(d.kursname, 'Roter Fuchs');
        assert.deepEqual(d.zustimmung, a.zustimmung);
        assert.equal(d.anzeigename, '', 'der öffentliche Anzeigename bleibt getrennt');
      });

      it('401 ohne Anmeldung, 400 bei ungültigem Namen', async () => {
        assert.equal((await zustimmen(undefined, 'Anna')).status, 401);
        assert.equal((await widerrufen(undefined)).status, 401);
        for (const n of ['', 'A', 'x'.repeat(31), '<b>', 'Prof X', 5, undefined]) {
          assert.equal((await zustimmen('u1', n)).status, 400, String(n));
        }
        assert.equal((await h.aufruf('GET', '/api/ich', { benutzer: 'u1' })).daten.zustimmung, null);
      });

      it('Widerruf löscht Akten und Startcheck-Antworten, anderes bleibt', async () => {
        await zustimmen('u1', 'Anna');
        const P = 'inf-mb/v04/akte:t-1:geraet01';
        await sende('u1', [eintrag(P, akte({ c: 'geheim = 1' })), eintrag('inf-mb/v04/code:t-1', { v: 1, code: 'x = 1' })]);
        await oeffnen();
        const durchgang = (await checkLesen('u1')).daten.durchgang;
        assert.equal((await abgeben('u1', durchgang)).status, 200);
        const seit = iso(Date.now() - 1000);

        const r = await widerrufen('u1');
        assert.equal(r.status, 200);
        assert.deepEqual(r.daten, { kursname: '', zustimmung: null });
        for (const pfad of [P, `inf-mb/startcheck/${durchgang}`]) {
          assert.equal(roh('u1', pfad).geloescht, true, pfad);
          assert.equal(roh('u1', pfad).wert, undefined, pfad);
        }
        assert.equal(roh('u1', 'inf-mb/v04/code:t-1').geloescht, false);
        // das Gerät erfährt von der Löschung der Akte, nicht vom Startcheck
        const d = await sende('u1', [], seit);
        assert.equal(d.eintraege.find((e) => e.pfad === P).geloescht, true);
        assert.ok(d.eintraege.every((e) => !e.pfad.startsWith('inf-mb/startcheck/')));
        assert.deepEqual((await ergebnis()).daten.abgaben, []);
        assert.equal((await student(id('u1'))).status, 404);
        assert.deepEqual((await kurs()).daten.studierende, []);
      });

      it('nach dem Widerruf kommt kein alter Stand zurück, auch nicht nach neuer Zustimmung', async () => {
        await zustimmen('u1', 'Anna');
        await widerrufen('u1');
        const P = 'inf-mb/v04/akte:t-2:geraet02';
        // zweites Gerät ohne Kenntnis vom Widerruf: angenommen, aber nicht gespeichert
        let d = await sende('u1', [eintrag(P, akte())]);
        assert.equal(d.uebernommen, 1);
        assert.equal(d.abgelehnt, undefined);
        assert.equal(roh('u1', P), undefined);
        const put = await h.aufruf('PUT', '/api/eintraege/' + P, { benutzer: 'u1', body: { wert: akte(), geaendert: iso(Date.now()) } });
        assert.equal(put.status, 200);
        assert.equal(roh('u1', P), undefined);
        const alt = am;
        await zustimmen('u1', 'Anna');
        await sende('u1', [eintrag(P, akte({ za: alt }))]);
        assert.equal(roh('u1', P), undefined, 'Stand unter der alten Zustimmung');
        // direkt nach dem Zustimmen, Geräteuhr eine Minute nach: zählt (maßgeblich ist za, nicht geaendert)
        await sende('u1', [eintrag(P, akte(), Date.now() - 60000)]);
        assert.equal(roh('u1', P).geloescht, false);
        assert.equal(roh('u1', P).wert.za, am);
      });

      it('Akten gelten nur für die Zustimmung, unter der sie begonnen wurden', async () => {
        const P = 'inf-mb/v04/akte:t-3:geraet02';
        await zustimmen('u1', 'Anna');
        const alt = am;
        await zustimmen('u1', 'Berta');
        assert.equal(am, alt, 'Namensänderung behält am');
        await widerrufen('u1');
        await new Promise((r) => setTimeout(r, 5));
        await zustimmen('u1', 'Anna');
        assert.notEqual(am, alt);
        // Gerät, das vom Widerruf nichts weiß: neuer Zeitstempel, alte Zustimmung
        for (const za of [alt, undefined]) {
          await sende('u1', [eintrag(P, akte({ za }))]);
          assert.equal(roh('u1', P), undefined, String(za));
        }
        await sende('u1', [eintrag(P, akte())]);
        assert.equal(roh('u1', P).wert.za, am);
      });

      it('ein abgebrochener Widerruf bleibt als loeschenOffen stehen, bis er durchgelaufen ist', async () => {
        await zustimmen('u1', 'Anna');
        await sende('u1', [eintrag('inf-mb/v04/akte:t-1:geraet01', akte())]);
        const a = ablageModul.ablage();
        const echt = a.aufzeichnungenLoeschen;
        a.aufzeichnungenLoeschen = async () => { throw new Error('Abbruch'); };
        const offen = async () => (await h.aufruf('GET', '/api/ich', { benutzer: 'u1' })).daten;
        try { assert.ok((await widerrufen('u1')).status >= 500); } finally { a.aufzeichnungenLoeschen = echt; }
        let d = await offen();
        assert.deepEqual([d.zustimmung, d.loeschenOffen], [null, true]);
        assert.equal((await widerrufen('u1')).status, 200);
        d = await offen();
        assert.equal(d.loeschenOffen, false);
      });

      it('Nachzügler eines gleichzeitigen Abgleichs ist nach neuer Zustimmung weg', async () => {
        await zustimmen('u1', 'Anna');
        const P = 'inf-mb/v04/akte:t-1:geraet01';
        await widerrufen('u1');
        // der Abgleich hatte das Profil noch mit Zustimmung gelesen und schreibt erst jetzt
        await ablageModul.ablage().abgleich(id('u1'), [eintrag(P, akte())], null);
        assert.equal(roh('u1', P).geloescht, false);
        await zustimmen('u1', 'Anna');
        assert.equal(roh('u1', P).geloescht, true);
      });

      it('die Dozenten-API liefert nur Akten der geltenden Zustimmung', async () => {
        await zustimmen('u1', 'Anna');
        const alt = 'inf-mb/v04/akte:t-1:geraet01', neu = 'inf-mb/v04/akte:t-2:geraet01';
        // an der Prüfung vorbei gespeichert (z. B. ein Nachzügler): darf trotzdem nicht erscheinen
        await ablageModul.ablage().abgleich(id('u1'), [eintrag(alt, akte({ za: '2026-01-01T00:00:00.000Z' })), eintrag(neu, akte())], null);
        assert.deepEqual(Object.keys((await kurs()).daten.akten[id('u1')].V04), ['t-2']);
        assert.deepEqual(Object.keys((await student(id('u1'))).daten.akten.V04), ['t-2']);
      });

      it('der Export nennt Name und Zustimmung, aber keine Bewertung des Startchecks', async () => {
        await zustimmen('u1', 'Anna');
        await oeffnen();
        await abgeben('u1', (await checkLesen('u1')).daten.durchgang);
        const d = (await h.aufruf('GET', '/api/konto/export', { benutzer: 'u1' })).daten;
        assert.equal(d.profil.kursname, 'Anna');
        assert.ok(d.profil.zustimmung.am);
        const s = d.eintraege.find((e) => e.pfad.startsWith('inf-mb/startcheck/'));
        assert.equal(s.wert.antworten.f2, '31');
        assert.ok(!JSON.stringify(d).includes('richtig'));
      });
    });

    describe('Akten', () => {
      it('Akten bekommen ein ttl bis 30.09.2027, anderes nicht', async () => {
        await zustimmen('u1', 'Anna');
        await sende('u1', [eintrag('inf-mb/v04/akte:t-1:geraet01', akte()), eintrag('inf-mb/v04/aufg', { 't-1': 1 })]);
        const ttl = roh('u1', 'inf-mb/v04/akte:t-1:geraet01').ttl;
        assert.ok(Math.abs(ttl - (ENDE - Date.now()) / 1000) < 60, String(ttl));
        assert.equal(roh('u1', 'inf-mb/v04/aufg').ttl, undefined);
      });
    });

    describe('Dozentenrouten', () => {
      const WEGE = [['GET', '/api/dozent/kurs'], ['GET', '/api/dozent/student?id=' + 'a'.repeat(32)], ['GET', '/api/dozent/startcheck'],
        ['PUT', '/api/dozent/startcheck'], ['GET', '/api/dozent/startcheck/ergebnis']];

      it('401 ohne Anmeldung, 403 kein-dozent, nichts verändert', async () => {
        for (const [m, url] of WEGE) {
          const body = m === 'PUT' ? { offen: true, termin: 'V04', fragen: FRAGEN } : undefined;
          assert.equal((await h.aufruf(m, url, { body })).status, 401, url);
          const r = await h.aufruf(m, url, { benutzer: 'u1', body });
          assert.equal(r.status, 403, url);
          assert.deepEqual(Object.keys(r.daten).sort(), ['fehler', 'meldung']);
          assert.equal(r.daten.fehler, 'kein-dozent');
        }
        assert.deepEqual((await checkLesen('u1')).daten, { offen: false });
      });

      it('ohne Zustimmung keine Daten je Person, nur die Anzahl', async () => {
        await sende('u2', [
          eintrag('inf-mb/v04/aufg', { 't-1': 1 }), eintrag('inf-mb/v04/code:t-1', { v: 1, code: 'geheim_code' }),
          eintrag('inf-mb/v04/akte:t-1:geraet09', akte({ c: 'geheim_akte' })),
        ]);
        await sende('u3', [eintrag('inf-mb/v04/begonnen', { 't-1': 1 })]);
        await sende('u4', [eintrag('inf-mb/v05/aufg', { 't-1': 1 })]);
        await sende('u5', [eintrag('inf-mb/v04/aufg', {})]);
        const r = await kurs();
        assert.equal(r.status, 200);
        assert.deepEqual(r.daten.studierende, []);
        assert.deepEqual(r.daten.akten, {});
        assert.deepEqual(r.daten.geloest, {});
        assert.equal(r.daten.ohneZustimmung, 2);
        const text = JSON.stringify(r.daten);
        for (const u of ['u2', 'u3', 'u4', 'u5']) assert.ok(!text.includes(id(u)), u);
        assert.ok(!text.includes('geheim'));
        const s = await student(id('u2'));
        assert.equal(s.status, 404);
        assert.ok(!JSON.stringify(s.daten).includes('geheim'));
        assert.equal((await kurs('')).daten.ohneZustimmung, 3, 'ohne termin zählen alle Lektionen');
      });

      it('kurs: führt Geräte zusammen, ohne Code; geloest auch von vor der Zustimmung', async () => {
        await sende('u1', [eintrag('inf-mb/v04/aufg', { 'gap-9': 1 })]);
        await zustimmen('u1', 'Anna');
        await sende('u1', [
          eintrag('inf-mb/v04/akte:t-1:geraet01', akte({ n: 3, f: 2, a: 30, l: iso(T0 + 5000), nl: 3, c: 'spaet', z: iso(T0 + 5000) })),
          eintrag('inf-mb/v04/akte:t-1:geraet02', akte({ n: 2, f: 1, a: 7, t: 2, l: iso(T0 + 4000), nl: 2, c: 'frueh', m: 'schwer', z: iso(T0 + 4000) })),
          eintrag('inf-mb/v04/akte:quiz.v04.frage:geraet01', akte({ h: iso(T0 + 100), hz: iso(T0 + 100), e: 'SyntaxError' })),
          eintrag('inf-mb/v05/akte:t-1:geraet01', akte({ c: 'fuenf' })),
        ]);
        const d = (await kurs()).daten;
        assert.deepEqual(d.studierende.map((s) => [s.id, s.kuerzel, s.name]), [[id('u1'), id('u1').slice(0, 4), 'Anna']]);
        assert.ok(d.studierende[0].seit);
        assert.deepEqual(Object.keys(d.akten[id('u1')]), ['V04']);
        const t1 = d.akten[id('u1')].V04['t-1'];
        assert.deepEqual([t1.n, t1.f, t1.a, t1.t, t1.l, t1.nl, t1.m], [5, 3, 37, 2, iso(T0 + 4000), 2, 'schwer']);
        assert.equal(t1.c, undefined);
        assert.equal(d.akten[id('u1')].V04['quiz.v04.frage'].h, iso(T0 + 100));
        assert.deepEqual(d.geloest, { [id('u1')]: { V04: ['gap-9'] } });
        assert.equal(d.ohneZustimmung, 0);
        const alle = (await kurs('')).daten;
        assert.deepEqual(Object.keys(alle.akten[id('u1')]).sort(), ['V04', 'V05']);
        assert.equal((await kurs('?termin=v04')).status, 400);
      });

      it('student: Akten mit Code, gespeicherter Code und Startcheck', async () => {
        await zustimmen('u1', 'Anna');
        const am = Date.now();
        await sende('u1', [
          eintrag('inf-mb/v04/akte:t-1:geraet01', akte({ l: iso(T0), nl: 1, c: 'geloest = 1' })),
          eintrag('inf-mb/v04/code:t-1', { v: 1, code: 'x = 2', eingaben: '' }, am),
        ]);
        await oeffnen();
        const durchgang = (await checkLesen('u1')).daten.durchgang;
        await abgeben('u1', durchgang);
        const r = await student(id('u1'));
        assert.equal(r.status, 200);
        assert.equal(r.daten.student.name, 'Anna');
        assert.equal(r.daten.akten.V04['t-1'].c, 'geloest = 1');
        assert.deepEqual(r.daten.code.V04['t-1'], { code: 'x = 2', geaendert: iso(am) });
        assert.equal(r.daten.startcheck.length, 1);
        assert.deepEqual(r.daten.startcheck[0].richtig, { f1: true, f2: false });
        for (const unbekannt of ['', 'kurs-einstellung', 'startcheck', 'f'.repeat(32)]) {
          assert.equal((await student(unbekannt)).status, 404, unbekannt);
        }
      });

      it('das Nachladen alle 20 s läuft nicht in die Mengenbremse', async () => {
        await zustimmen('u1', 'Anna');
        const log = Array.from({ length: 20 }, () => [iso(T0), 0, 1, 2, 'Ergebnis']);
        await sende('u1', Array.from({ length: 200 }, (_, i) => eintrag(`inf-mb/v04/akte:t-${i}:geraet01`, akte({ log }))));
        process.env.MENGE_LIMIT_NUTZER_TAG = '200';
        limits._bremseZuruecksetzen();
        try {
          for (let i = 0; i < 100; i++) assert.equal((await kurs()).status, 200, 'Aufruf ' + i);
        } finally { delete process.env.MENGE_LIMIT_NUTZER_TAG; }
      });
    });

    describe('Startcheck', () => {
      it('Dozent: Dokument mit Antworten und Vorschlägen, Eingaben geprüft', async () => {
        let d = (await h.aufruf('GET', '/api/dozent/startcheck', { benutzer: DOZ })).daten;
        assert.equal(d.offen, false);
        assert.deepEqual(d.fragen, []);
        assert.equal(d.vorschlaege.V04.length, 3);
        assert.equal(d.vorschlaege.V05.length, 3);
        for (const [termin, fragen] of Object.entries(vorschlaege)) assert.equal((await oeffnen(false, { termin, fragen })).status, 200, termin);
        const schlecht = [{ offen: 'ja' }, { termin: 'V4' }, { fragen: [] }, { fragen: Array(6).fill(FRAGEN[0]) },
          { fragen: [FRAGEN[0], FRAGEN[0]] }, { fragen: [{ ...FRAGEN[0], id: '__proto__' }] },
          { fragen: [{ ...FRAGEN[0], text: 'x'.repeat(501) }] }, { fragen: [{ ...FRAGEN[0], code: 'x'.repeat(2001) }] },
          { fragen: [{ ...FRAGEN[0], antwort: '' }] }, { fragen: [{ ...FRAGEN[0], antwort: 'x'.repeat(201) }] }];
        for (const x of schlecht) assert.equal((await oeffnen(true, x)).status, 400, JSON.stringify(x).slice(0, 80));
        d = (await h.aufruf('GET', '/api/dozent/startcheck', { benutzer: DOZ })).daten;
        assert.equal(d.offen, false);
      });

      it('Studierende sehen nie Antworten oder Bewertung; nur mit Zustimmung, nur einmal', async () => {
        assert.equal((await checkLesen(undefined)).status, 401);
        assert.deepEqual((await checkLesen('u1')).daten, { offen: false });
        const auf = (await oeffnen()).daten;
        assert.equal(auf.offen, true);
        assert.ok(auf.durchgang && auf.seit);
        let d = (await checkLesen('u1')).daten;
        assert.deepEqual(d, {
          offen: true, durchgang: auf.durchgang, termin: 'V04', abgegeben: false,
          fragen: FRAGEN.map(({ antwort, ...f }) => f),
        });
        let r = await abgeben('u1', d.durchgang);
        assert.equal(r.status, 403);
        assert.equal(r.daten.fehler, 'keine-zustimmung');
        await zustimmen('u1', 'Anna');
        r = await abgeben('u1', 'falsch');
        assert.equal(r.status, 409);
        assert.equal(r.daten.fehler, 'geschlossen');
        const beide = await Promise.all([abgeben('u1', d.durchgang), abgeben('u1', d.durchgang)]);
        assert.deepEqual(beide.map((x) => x.status).sort(), [200, 409]);
        assert.deepEqual(beide.find((x) => x.status === 200).daten, { abgegeben: true });
        r = await abgeben('u1', d.durchgang, { f1: 'anders', f2: '32' });
        assert.equal(r.status, 409);
        assert.equal(r.daten.fehler, 'schon-abgegeben');
        assert.equal((await checkLesen('u1')).daten.abgegeben, true);

        // kein Weg zum Ergebnis oder daran vorbei
        const P = `inf-mb/startcheck/${d.durchgang}`;
        const stand = await sende('u1', [eintrag(P, { richtig: { f1: true } }), { pfad: P, geaendert: iso(Date.now()), geloescht: true }]);
        assert.deepEqual(stand.abgelehnt.map((x) => x.fehler), ['pfad-gesperrt', 'pfad-gesperrt']);
        assert.deepEqual(stand.eintraege, []);
        assert.deepEqual((await h.aufruf('GET', '/api/eintraege', { benutzer: 'u1' })).daten.eintraege, []);
        assert.equal((await h.aufruf('DELETE', '/api/eintraege/' + P, { benutzer: 'u1' })).status, 403);
        assert.equal((await h.aufruf('PUT', '/api/eintraege/' + P, { benutzer: 'u1', body: { wert: 1, geaendert: iso(Date.now()) } })).status, 403);

        const e = (await ergebnis()).daten;
        assert.equal(e.durchgang, d.durchgang);
        assert.equal(e.fragen[0].antwort, 'Hallo Welt');
        assert.equal(e.abgaben.length, 1);
        assert.deepEqual([e.abgaben[0].name, e.abgaben[0].kuerzel], ['Anna', id('u1').slice(0, 4)]);
        assert.deepEqual(e.abgaben[0].antworten, { f1: ' hallo   welt ', f2: '31' });
        assert.deepEqual(e.abgaben[0].richtig, { f1: true, f2: false });
        assert.ok(roh('u1', P).ttl > 0);
      });

      it('Fragen bei offenem Check ändern beginnt einen neuen Durchgang, die erwartete Antwort berichtigen nicht', async () => {
        await zustimmen('u1', 'Anna');
        const erster = (await oeffnen()).daten.durchgang;
        const berichtigt = [{ ...FRAGEN[0] }, { ...FRAGEN[1], antwort: '33' }];
        assert.equal((await oeffnen(true, { fragen: berichtigt })).daten.durchgang, erster);
        const getauscht = (await oeffnen(true, { fragen: [{ id: 'v04-1', text: 'Neu', code: '', antwort: '1' }] })).daten.durchgang;
        assert.notEqual(getauscht, erster);
        const r = await abgeben('u1', erster);
        assert.equal(r.daten.fehler, 'geschlossen');
        assert.equal((await checkLesen('u1')).daten.durchgang, getauscht);
      });

      it('eine berichtigte Antwort bewertet vorhandene Abgaben neu, auch bei geschlossenem Check', async () => {
        await zustimmen('u1', 'Anna');
        await abgeben('u1', (await oeffnen()).daten.durchgang);
        for (const [offen, antwort, richtig] of [[true, '31', true], [false, '32', false], [false, '31', true]]) {
          await oeffnen(offen, { fragen: [FRAGEN[0], { ...FRAGEN[1], antwort }] });
          const e = (await ergebnis()).daten;
          assert.equal(e.fragen[1].antwort, antwort);
          assert.equal(e.abgaben[0].richtig.f2, richtig, `${offen} ${antwort}`);
          assert.equal((await student(id('u1'))).daten.startcheck[0].richtig.f2, richtig);
        }
      });

      it('Schließen sperrt; erneutes Öffnen ist ein neuer Durchgang; Ergebnisse passen zu ihren Fragen', async () => {
        await zustimmen('u1', 'Anna');
        const erster = (await oeffnen()).daten.durchgang;
        assert.equal((await oeffnen()).daten.durchgang, erster, 'Speichern bei offenem Check ist kein Öffnen');
        await abgeben('u1', erster);
        await oeffnen(false, { fragen: [{ id: 'n', text: 'Neu', code: '', antwort: '1' }] });
        const r = await abgeben('u1', erster);
        assert.equal(r.status, 409);
        assert.equal(r.daten.fehler, 'geschlossen');
        const e = (await ergebnis()).daten;
        assert.equal(e.durchgang, erster);
        assert.deepEqual(e.fragen.map((f) => f.id), ['f1', 'f2']);
        assert.equal(e.abgaben.length, 1);
        const zweiter = (await oeffnen()).daten.durchgang;
        assert.notEqual(zweiter, erster);
        assert.equal((await checkLesen('u1')).daten.abgegeben, false);
        assert.deepEqual((await ergebnis()).daten.abgaben, []);
      });
    });
  });
}

describe('Akten: Zusammenführen und Prüfen', () => {
  it('Regeln über zwei Geräte', () => {
    const a = akten.normal(akte({ z: iso(T0 + 10), e: 'NameError', r: [1, 2], h: iso(T0 + 50), hz: iso(T0 + 50), m: 'leicht', s: iso(T0 + 9),
      log: [[iso(T0 + 3), 0, 1, 2, 'NameError']] }));
    const b = akten.normal(akte({ g: iso(T0 - 5), z: iso(T0 + 20), e: null, r: [2, 2], l: iso(T0 + 20), nl: 1, c: 'b', t: 3, s: iso(T0 + 7),
      log: [[iso(T0 + 2), 1, 2, 2, null]] }));
    const m = akten.zusammenfuehren([b, a]);
    assert.deepEqual([m.g, m.z, m.l, m.nl, m.c, m.t, m.s, m.e, m.r, m.m], [iso(T0 - 5), iso(T0 + 20), iso(T0 + 20), 1, 'b', 3, iso(T0 + 7), null, [2, 2], 'leicht']);
    assert.equal(m.h, iso(T0 + 50), 'Hänger nach dem Lösen bleibt');
    assert.equal(m.hz, iso(T0 + 50));
    assert.deepEqual(m.log.map((z) => z[0]), [iso(T0 + 2), iso(T0 + 3)]);
    const geloestNachH = akten.zusammenfuehren([akten.normal(akte({ h: iso(T0) })), akten.normal(akte({ l: iso(T0 + 1) }))]);
    assert.equal(geloestNachH.h, null);
  });

  it('kaputte Werte werden beschränkt', () => {
    assert.equal(akten.normal(null), null);
    assert.equal(akten.normal([1]), null);
    const x = akten.normal({ n: -3, a: 'viel', g: 'gestern', e: '<img>', m: 'egal', c: 'x'.repeat(9000), log: [null, ['nein'], [iso(T0), 'ja', 'a', 2, 7]], r: 'x' });
    assert.deepEqual([x.n, x.a, x.g, x.e, x.m, x.r], [0, 0, null, 'Andere', null, null]);
    assert.equal(x.c.length, 4000);
    assert.deepEqual(x.log, [[iso(T0), 1, 0, 2, null]]);
    assert.equal(akten.ausPfad('inf-mb/v04/akte:t-1'), null);
    assert.deepEqual(akten.ausPfad('inf-mb/v04/akte:quiz.v04.a:abcd1234'), { lektion: 'V04', aufgabe: 'quiz.v04.a', geraet: 'abcd1234' });
  });

  it('Bewertung: Leerzeichen und Groß/klein egal, Zeilen bleiben Zeilen', () => {
    assert.equal(startcheck.gleichform('  3   2  \r\nJa   '), '3 2\nja');
    assert.notEqual(startcheck.gleichform('3\n2'), startcheck.gleichform('3 2'));
  });
});
