'use strict';
// „Unser Lager“: das gemeinsame Kursziel. Jede gelöste Programmieraufgabe des laufenden Termins ist ein Paket.
// Es verlassen nur Summen den Server, nie Namen, nie Einzelne; das Dozentenkonto zählt nicht mit.
const { app } = require('@azure/functions');
const { ok, sicher, wirf } = require('../lib/antwort');
const { verlangeBenutzer } = require('../lib/auth');
const { ablage } = require('../lib/ablage');
const { gebremst, tag } = require('../lib/limits');
const { istDozent } = require('../lib/dozent');
const { kursstruktur } = require('../lib/kursstruktur');
const gruppenbild = require('../lib/gruppenbild');
const termine = require('../lib/termine');

// Alle Geräte im Hörsaal fragen dasselbe: Die Antwort gilt je Function-Instanz kurz für alle.
const AUFBEWAHREN_MS = 30 * 1000;
let gemerkt = null;   // {ablage, zeit, daten: Promise}

async function berechne(a) {
  const kurs = kursstruktur();
  if (!kurs) wirf(503, 'nicht-eingerichtet', 'Die Kursstruktur fehlt auf dem Server.');
  const t = termine.laufender(kurs, await a.kursEinstellungLesen(), tag());
  if (!t) return { termin: null, pakete: 0, ziel: null, marke: null };
  const pfade = [...gruppenbild.pfade([t]).entries()].filter(([, z]) => z.art === 'aufg' || z.art === 'begonnen').map(([p]) => p);
  const docs = (await a.eintraegeNachIds(pfade)).filter((d) => !istDozent(d.benutzerId));
  return { termin: t.nr, ...gruppenbild.lager(t, docs) };
}

// GET /api/kurs/lager → {termin: 'V05'|null, pakete, ziel: Zahl|null, marke: Zahl|null}
// ziel und marke (70 %) sind null, solange weniger als fünf Konten beteiligt sind. 401 ohne Anmeldung.
async function lager(request) {
  const b = verlangeBenutzer(request);
  return gebremst(b.benutzerId, request, async () => {
    const a = ablage();
    if (!gemerkt || gemerkt.ablage !== a || Date.now() - gemerkt.zeit > AUFBEWAHREN_MS) {
      const neu = { ablage: a, zeit: Date.now(), daten: berechne(a) };
      neu.daten.catch(() => { if (gemerkt === neu) gemerkt = null; });
      gemerkt = neu;
    }
    return ok(await gemerkt.daten);
  }, { ohneAntwort: true });
}

/** Nur für Tests: aufbewahrte Antwort verwerfen. */
function _vergessen() { gemerkt = null; }

app.http('kursLager', { methods: ['GET'], authLevel: 'anonymous', route: 'kurs/lager', handler: sicher(lager) });

module.exports = { lager, _vergessen };
