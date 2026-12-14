'use strict';
const { app } = require('@azure/functions');
const { ok, sicher, wirf } = require('../lib/antwort');
const { verlangeBenutzer } = require('../lib/auth');
const { ablage } = require('../lib/ablage');
const { gebremst, tag } = require('../lib/limits');
const { istDozent } = require('../lib/dozent');
const pruefen = require('../lib/pruefen');

const NR_RE = /^V\d{2}$/;

// GET /api/kurs/aktuell (ohne Login) → {aktuell: 'V03' | null, loesungen: {V04: 'frei'|'zu'}, heute: 'JJJJ-MM-TT'}
// aktuell: der Termin, den die Dozentin oder der Dozent als „jetzt dran“ angehakt hat.
// loesungen: Übersteuerungen der Lösungsfreigabe (ohne Eintrag gilt das Datum). heute: Servertag, Europe/Berlin.
async function lesen() {
  return ok({ ...(await ablage().kursEinstellungLesen()), heute: tag() });
}

// PUT /api/kurs/aktuell {aktuell?: 'V03' | null, loesungen?: {V04: 'frei'|'zu'|null}} → wie GET
// 401 ohne Login · 403 kein-dozent · 400 ungueltig
async function setzen(request) {
  const b = verlangeBenutzer(request);
  if (!istDozent(b.benutzerId)) wirf(403, 'kein-dozent', 'Dieses Konto ist nicht als Dozent eingetragen.');
  return gebremst(b.benutzerId, request, async () => {
    const body = await pruefen.body(request);
    const { aktuell: nr, loesungen } = body;
    if (nr === undefined && loesungen === undefined) wirf(400, 'ungueltig', 'Es fehlt aktuell oder loesungen.');
    if (nr !== undefined && nr !== null && !(typeof nr === 'string' && NR_RE.test(nr))) wirf(400, 'ungueltig', 'aktuell muss eine Kennung wie V03 oder null sein.');
    if (loesungen !== undefined) {
      const gueltig = loesungen && typeof loesungen === 'object' && !Array.isArray(loesungen)
        && Object.entries(loesungen).every(([k, v]) => NR_RE.test(k) && (v === 'frei' || v === 'zu' || v === null));
      if (!gueltig) wirf(400, 'ungueltig', "loesungen muss je Kennung 'frei', 'zu' oder null nennen.");
    }
    return ok({ ...(await ablage().kursEinstellungSetzen({ aktuell: nr, loesungen })), heute: tag() });
  });
}

async function aktuell(request, context) {
  return request.method === 'PUT' ? setzen(request, context) : lesen(request, context);
}

app.http('kursAktuell', { methods: ['GET', 'PUT'], authLevel: 'anonymous', route: 'kurs/aktuell', handler: sicher(aktuell) });

module.exports = { aktuell };
