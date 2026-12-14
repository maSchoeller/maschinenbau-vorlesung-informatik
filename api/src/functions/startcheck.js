'use strict';
// Startcheck für Studierende. Fragen und Antworten liegen im Dokument 'startcheck'; die erwarteten
// Antworten und die Bewertung verlassen den Server nur zum Dozenten (functions/dozent.js).
const { app } = require('@azure/functions');
const { ok, sicher, wirf } = require('../lib/antwort');
const { verlangeBenutzer } = require('../lib/auth');
const pruefen = require('../lib/pruefen');
const { ablage } = require('../lib/ablage');
const { gebremst } = require('../lib/limits');
const startcheck = require('../lib/startcheck');

// GET /api/startcheck → {offen:false} oder {offen:true, durchgang, termin, fragen:[{id,text,code}], abgegeben}
async function lesen(request) {
  const b = verlangeBenutzer(request);
  return gebremst(b.benutzerId, request, async () => {
    const a = ablage();
    const d = await a.startcheckLesen();
    if (!d || !d.offen) return ok({ offen: false });
    return ok({
      offen: true,
      durchgang: d.durchgang,
      termin: d.termin,
      fragen: d.fragen.map((f) => ({ id: f.id, text: f.text, code: f.code })),
      abgegeben: await a.startcheckAbgegeben(b.benutzerId, d.durchgang),
    });
  });
}

// POST /api/startcheck {durchgang, antworten:{id: text}} → {abgegeben:true}
// 403 keine-zustimmung · 409 geschlossen · 409 schon-abgegeben
async function abgeben(request) {
  const b = verlangeBenutzer(request);
  return gebremst(b.benutzerId, request, async () => {
    const body = await pruefen.body(request);
    const a = ablage();
    const profil = await a.benutzerLesen(b.benutzerId);
    if (!profil || !profil.zustimmung) wirf(403, 'keine-zustimmung', 'Den Startcheck kannst du abgeben, wenn du in deinem Konto bei „Mitmachen“ zugestimmt hast.');
    const d = await a.startcheckLesen();
    if (!d || !d.offen || body.durchgang !== d.durchgang) wirf(409, 'geschlossen', 'Dieser Startcheck ist geschlossen.');
    const antworten = startcheck.antworten(body.antworten, d.fragen);
    const erg = await a.startcheckAbgeben(b.benutzerId, d.durchgang, {
      termin: d.termin, antworten, richtig: startcheck.bewerten(d.fragen, antworten), am: new Date().toISOString(),
    });
    if (erg === 'schon-abgegeben') wirf(409, 'schon-abgegeben', 'Du hast diesen Startcheck schon abgegeben.');
    if (erg === 'grenze') wirf(403, 'grenze-erreicht', 'Dein Konto ist voll. Lösche alte Programme in der Werkbank und versuche es noch einmal.');
    return ok({ abgegeben: true });
  });
}

async function check(request, context) {
  return request.method === 'POST' ? abgeben(request, context) : lesen(request, context);
}

app.http('startcheck', { methods: ['GET', 'POST'], authLevel: 'anonymous', route: 'startcheck', handler: sicher(check) });

module.exports = { check };
