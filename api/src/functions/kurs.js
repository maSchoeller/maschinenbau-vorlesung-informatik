'use strict';
const { app } = require('@azure/functions');
const { ok, sicher, wirf } = require('../lib/antwort');
const { verlangeBenutzer } = require('../lib/auth');
const { ablage } = require('../lib/ablage');
const { gebremst } = require('../lib/limits');
const { istDozent } = require('../lib/dozent');
const pruefen = require('../lib/pruefen');

const NR_RE = /^V\d{2}$/;

// GET /api/kurs/aktuell (ohne Login) → {aktuell: 'V03' | null}
// Der Termin, den die Dozentin oder der Dozent als „jetzt dran“ angehakt hat. null = nichts gewählt.
async function lesen() {
  return ok(await ablage().kursEinstellungLesen());
}

// PUT /api/kurs/aktuell {aktuell: 'V03' | null} → {aktuell}
// 401 ohne Login · 403 kein-dozent · 400 ungueltig
async function setzen(request) {
  const b = verlangeBenutzer(request);
  if (!istDozent(b.benutzerId)) wirf(403, 'kein-dozent', 'Dieses Konto ist nicht als Dozent eingetragen.');
  return gebremst(b.benutzerId, request, async () => {
    const body = await pruefen.body(request);
    const nr = body.aktuell;
    if (nr !== null && !(typeof nr === 'string' && NR_RE.test(nr))) wirf(400, 'ungueltig', 'aktuell muss eine Kennung wie V03 oder null sein.');
    return ok(await ablage().kursEinstellungSetzen(nr));
  });
}

async function aktuell(request, context) {
  return request.method === 'PUT' ? setzen(request, context) : lesen(request, context);
}

app.http('kursAktuell', { methods: ['GET', 'PUT'], authLevel: 'anonymous', route: 'kurs/aktuell', handler: sicher(aktuell) });

module.exports = { aktuell };
