'use strict';
// Startcheck (docs/app/FORTSCHRITT.md, Abschnitt 5): Eingaben des Dozenten prüfen, Antworten bewerten.

const { wirf } = require('./antwort');
const pruefen = require('./pruefen');

const NR_RE = /^V\d{2}$/;
const ID_RE = /^[A-Za-z0-9._-]{1,40}$/;
const ANTWORT_MAX = 200;
const LEER = Object.freeze({ offen: false, termin: null, fragen: [], durchgang: '', seit: null });

/** Body von PUT /api/dozent/startcheck → {offen, termin, fragen}. */
function eingabe(body) {
  const { offen, termin, fragen } = body;
  if (typeof offen !== 'boolean') wirf(400, 'ungueltig', 'offen muss true oder false sein.');
  if (typeof termin !== 'string' || !NR_RE.test(termin)) wirf(400, 'ungueltig', 'termin muss eine Kennung wie V04 sein.');
  if (!Array.isArray(fragen) || fragen.length < 1 || fragen.length > 5) wirf(400, 'fragen-ungueltig', 'Ein Startcheck hat 1 bis 5 Fragen.');
  const ids = new Set();
  const liste = fragen.map((f, i) => {
    if (!f || typeof f !== 'object' || Array.isArray(f)) wirf(400, 'fragen-ungueltig', 'Jede Frage muss ein Objekt sein.');
    const id = f.id === undefined || f.id === '' ? `f${i + 1}` : f.id;
    // '__proto__' o. ä. taugt nicht als Schlüssel der Antworten
    if (typeof id !== 'string' || !ID_RE.test(id) || id in {} || ids.has(id)) wirf(400, 'fragen-ungueltig', 'Die Kennungen der Fragen sind ungültig oder doppelt.');
    ids.add(id);
    return {
      id,
      text: pruefen.text(f.text, { min: 1, max: 500, feld: 'text' }),
      code: pruefen.text(f.code === undefined ? '' : f.code, { max: 2000, feld: 'code' }),
      antwort: pruefen.text(f.antwort, { min: 1, max: ANTWORT_MAX, feld: 'antwort' }),
    };
  });
  return { offen, termin, fragen: liste };
}

/**
 * Neuer Stand des Dokuments. Ein neuer Durchgang beginnt beim Öffnen und wenn sich bei offenem Check der
 * Termin, die Kennungen, die Fragetexte oder der Code ändern: Wer das alte Formular noch offen hat, bekommt
 * dann 'geschlossen' und lädt die neuen Fragen, statt dass seine Antworten ins Leere gehen. Nur die erwartete
 * Antwort zu berichtigen, lässt den Durchgang stehen. 'gestellt' merkt sich die Fragen des letzten Durchgangs, damit die Ergebnisse auch
 * dann zu ihren Fragen passen, wenn danach schon die nächsten vorbereitet werden.
 */
function naechster(alt, neu, durchgangNeu) {
  const vorher = alt || LEER;
  const gestellteFragen = (liste) => JSON.stringify((liste || []).map((f) => [f.id, f.text, f.code || '']));
  const oeffnet = neu.offen && (!vorher.offen || vorher.termin !== neu.termin || gestellteFragen(vorher.fragen) !== gestellteFragen(neu.fragen));
  const durchgang = oeffnet ? durchgangNeu : vorher.durchgang || '';
  // Auch geschlossen gilt eine berichtigte Antwort für den letzten Durchgang (gleiche Fragen)
  const bisher = vorher.gestellt;
  const berichtigt = bisher && bisher.termin === neu.termin && gestellteFragen(bisher.fragen) === gestellteFragen(neu.fragen);
  const gestellt = neu.offen || berichtigt ? { termin: neu.termin, fragen: neu.fragen } : bisher || null;
  return { ...neu, durchgang, gestellt, seit: oeffnet ? new Date().toISOString() : vorher.seit || null };
}

/** Dokument → Antwort an den Dozenten. */
function ausgabe(doc) {
  const d = doc || LEER;
  return { offen: Boolean(d.offen), termin: d.termin || null, fragen: d.fragen || [], durchgang: d.durchgang || '', seit: d.seit || null };
}

/** Antworten der Studierenden auf die Fragen beschränken (fehlende = ''). */
function antworten(roh, fragen) {
  if (!roh || typeof roh !== 'object' || Array.isArray(roh)) wirf(400, 'antworten-ungueltig', 'Die Antworten fehlen.');
  return Object.fromEntries(fragen.map((f) => [
    f.id, pruefen.text(Object.hasOwn(roh, f.id) ? roh[f.id] : '', { max: ANTWORT_MAX, feld: 'antwort' }),
  ]));
}

/** Zeilenenden- und Randleerzeichen weg, mehrfache zusammengefasst, Groß/klein egal. */
function gleichform(s) {
  return String(s).replace(/\r\n?/g, '\n').split('\n').map((z) => z.replace(/\s+$/, '')).join('\n')
    .trim().replace(/[^\S\n]+/g, ' ').toLowerCase();
}

function bewerten(fragen, gegeben) {
  return Object.fromEntries(fragen.map((f) => [f.id, gleichform(gegeben[f.id] || '') === gleichform(f.antwort)]));
}

module.exports = { eingabe, naechster, ausgabe, antworten, bewerten, gleichform };
