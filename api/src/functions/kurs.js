'use strict';
const { app } = require('@azure/functions');
const { ok, sicher, wirf } = require('../lib/antwort');
const { verlangeBenutzer } = require('../lib/auth');
const { ablage } = require('../lib/ablage');
const { gebremst, tag } = require('../lib/limits');
const { istDozent } = require('../lib/dozent');
const pruefen = require('../lib/pruefen');

const NR_RE = /^V\d{2}$/;
const TERMIN_FELDER = ['ab', 'loesungenAb'];

const objekt = (x) => Boolean(x) && typeof x === 'object' && !Array.isArray(x);
/** JJJJ-MM-TT, das es im Kalender gibt (kein 2027-02-30). */
function datum(x) {
  if (typeof x !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(x)) return false;
  const d = new Date(`${x}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === x;
}

// GET /api/kurs/aktuell (ohne Login) → {aktuell: 'V03' | null, loesungen: {V04: 'frei'|'zu'},
//                                        termine: {V05: {ab?, loesungenAb?}}, heute: 'JJJJ-MM-TT', kursgroesse?: 25}
// aktuell: der Termin, den die Dozentin oder der Dozent als „jetzt dran“ angehakt hat.
// loesungen: Übersteuerungen der Lösungsfreigabe (ohne Eintrag gilt das Datum). heute: Servertag, Europe/Berlin.
// termine: zur Laufzeit verschobene Daten; ab = Vorlesung/veröffentlicht, loesungenAb = Lösungen sichtbar.
//          Ohne ab gilt kurs.yaml, ohne loesungenAb die Regel aus app/public/app/loesungen.js.
async function lesen() {
  return ok({ ...(await ablage().kursEinstellungLesen()), heute: tag() });
}

// PUT /api/kurs/aktuell {aktuell?: 'V03' | null, loesungen?: {V04: 'frei'|'zu'|null},
//                        termine?: {V05: {ab?, loesungenAb?} | null}, kursgroesse?: 1..500 | null} → wie GET
// 401 ohne Login · 403 kein-dozent · 400 ungueltig
async function setzen(request) {
  const b = verlangeBenutzer(request);
  if (!istDozent(b.benutzerId)) wirf(403, 'kein-dozent', 'Dieses Konto ist nicht als Dozent eingetragen.');
  return gebremst(b.benutzerId, request, async () => {
    const body = await pruefen.body(request);
    const { aktuell: nr, loesungen, termine, kursgroesse } = body;
    if (nr === undefined && loesungen === undefined && termine === undefined && kursgroesse === undefined) wirf(400, 'ungueltig', 'Es fehlt aktuell, loesungen, termine oder kursgroesse.');
    if (kursgroesse !== undefined && kursgroesse !== null && !(Number.isInteger(kursgroesse) && kursgroesse >= 1 && kursgroesse <= 500)) wirf(400, 'ungueltig', 'kursgroesse muss eine ganze Zahl von 1 bis 500 oder null sein.');
    if (nr !== undefined && nr !== null && !(typeof nr === 'string' && NR_RE.test(nr))) wirf(400, 'ungueltig', 'aktuell muss eine Kennung wie V03 oder null sein.');
    if (loesungen !== undefined) {
      const gueltig = objekt(loesungen) && Object.entries(loesungen).every(([k, v]) => NR_RE.test(k) && (v === 'frei' || v === 'zu' || v === null));
      if (!gueltig) wirf(400, 'ungueltig', "loesungen muss je Kennung 'frei', 'zu' oder null nennen.");
    }
    if (termine !== undefined) {
      const gueltig = objekt(termine) && Object.entries(termine).every(([k, v]) => NR_RE.test(k) && (v === null
        || (objekt(v) && Object.entries(v).every(([feld, wert]) => TERMIN_FELDER.includes(feld) && datum(wert)))));
      if (!gueltig) wirf(400, 'ungueltig', 'termine muss je Kennung null oder die Daten ab und loesungenAb (JJJJ-MM-TT) nennen.');
    }
    return ok({ ...(await ablage().kursEinstellungSetzen({ aktuell: nr, loesungen, termine, kursgroesse })), heute: tag() });
  });
}

async function aktuell(request, context) {
  return request.method === 'PUT' ? setzen(request, context) : lesen(request, context);
}

app.http('kursAktuell', { methods: ['GET', 'PUT'], authLevel: 'anonymous', route: 'kurs/aktuell', handler: sicher(aktuell) });

module.exports = { aktuell };
