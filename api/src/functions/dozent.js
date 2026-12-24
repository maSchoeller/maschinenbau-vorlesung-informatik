'use strict';
// Dozentenseite. Alle Routen: 401 ohne Anmeldung, 403 kein-dozent, gebremst.
// Daten je Person gibt es nur für Konten mit Zustimmung (docs/app/FORTSCHRITT.md, Abschnitte 2 und 4);
// das Gruppenbild (uebersicht) bleibt anonym.
const crypto = require('node:crypto');
const { app } = require('@azure/functions');
const { ok, sicher, wirf } = require('../lib/antwort');
const { verlangeBenutzer } = require('../lib/auth');
const { ablage } = require('../lib/ablage');
const { gebremst } = require('../lib/limits');
const { istDozent } = require('../lib/dozent');
const pruefen = require('../lib/pruefen');
const akten = require('../lib/akten');
const startcheck = require('../lib/startcheck');
const vorschlaege = require('../lib/startcheck-vorschlaege');
const { kursstruktur } = require('../lib/kursstruktur');
const gruppenbild = require('../lib/gruppenbild');

// Das Gruppenbild liest partitionsübergreifend. Es wird je Function-Instanz kurz aufbewahrt,
// damit „Aktualisieren“ im Hörsaal nichts kostet.
const AUFBEWAHREN_MS = 30 * 1000;
let gemerkt = null;   // {ablage, zeit, daten}

// GET /api/dozent/uebersicht → {stand, mindest, konten, genug, lektionen:[{nr, konten, abschnitte, stationen, teile, quiz}]}
// 401 ohne Login · 403 kein-dozent · 503 ohne Kursstruktur
async function uebersicht(request) {
  const b = verlangeBenutzer(request);
  if (!istDozent(b.benutzerId)) {
    wirf(403, 'kein-dozent', 'Dieses Konto ist nicht als Dozent eingetragen.');
  }
  return gebremst(b.benutzerId, request, async () => {
    const kurs = kursstruktur();
    if (!kurs) wirf(503, 'nicht-eingerichtet', 'Die Kursstruktur fehlt auf dem Server (api/daten/aufgaben.json ohne Feld kurs).');
    const a = ablage();
    if (!gemerkt || gemerkt.ablage !== a || Date.now() - gemerkt.zeit > AUFBEWAHREN_MS) {
      const docs = await a.eintraegeNachPfaden([...gruppenbild.pfade(kurs).keys()]);
      gemerkt = { ablage: a, zeit: Date.now(), daten: { stand: new Date().toISOString(), ...gruppenbild.berechne(kurs, docs) } };
    }
    return ok(gemerkt.daten);
  });
}

// ---------------------------------------------------------------- Daten je Person

const NR_RE = /^V\d{2}$/;
const KONTO_RE = /^[0-9a-f]{32}$/;
const CODE_RE = /^inf-mb\/(v\d{2})\/code:(.+)$/;
const ALLE_LEKTIONEN = Array.from({ length: 22 }, (_, i) => 'V' + String(i + 1).padStart(2, '0'));

function verlangeDozent(request) {
  const b = verlangeBenutzer(request);
  if (!istDozent(b.benutzerId)) wirf(403, 'kein-dozent', 'Dieses Konto ist nicht als Dozent eingetragen.');
  return b;
}

const person = (k) => ({ id: k.id, kuerzel: k.id.slice(0, 4), name: k.kursname, seit: k.zustimmung.am });
// Leserouten der Dozentenseite zählen die Antwortgröße nicht (siehe lib/limits.js)
const LESEN = { ohneAntwort: true };

// GET /api/dozent/kurs?termin=V04 → {stand, studierende, ohneZustimmung, akten, geloest}
async function kursStand(request) {
  const b = verlangeDozent(request);
  return gebremst(b.benutzerId, request, async () => {
    const termin = request.query.get('termin') || null;
    if (termin && !NR_RE.test(termin)) wirf(400, 'ungueltig', 'termin muss eine Kennung wie V04 sein.');
    const struktur = kursstruktur() || [];
    const lektionen = termin ? [termin] : struktur.length ? struktur.map((t) => t.nr) : ALLE_LEKTIONEN;
    const a = ablage();

    const studierende = (await a.kontenMitZustimmung()).map(person)
      .sort((x, y) => String(x.seit).localeCompare(String(y.seit)) || x.id.localeCompare(y.id));
    const ids = studierende.map((s) => s.id);
    const zugestimmt = new Set(ids);
    const seitVon = new Map(studierende.map((s) => [s.id, s.seit]));

    // Lernstand-Eimer aller Konten: für 'geloest' (nur mit Zustimmung) und die Zahl der übrigen
    const kurs = lektionen.map((nr) => struktur.find((t) => t.nr === nr) || { nr, quiz: null });
    const pfade = gruppenbild.pfade(kurs);
    const eimer = await a.eintraegeNachIds([...pfade.keys()]);
    const geloest = {};
    const ohne = new Set();
    for (const d of eimer) {
      const ziel = pfade.get(d.pfad);
      if (!ziel) continue;
      const gesetzt = ziel.art === 'quiz' ? [] : akten.eimerIds(d.wert);
      if (zugestimmt.has(d.benutzerId)) {
        if (ziel.art === 'aufg' && gesetzt.length) (geloest[d.benutzerId] = geloest[d.benutzerId] || {})[ziel.nr] = gesetzt;
      } else if (!istDozent(d.benutzerId) && (ziel.art === 'quiz' ? d.wert : gesetzt.length)) ohne.add(d.benutzerId);
    }

    const docs = [];
    for (let i = 0; i < lektionen.length; i += 5) {
      const teil = await Promise.all(lektionen.slice(i, i + 5).map((nr) => a.eintraegeNachPraefix(`inf-mb/${nr.toLowerCase()}/akte:`, ids)));
      for (const t of teil) docs.push(...t);
    }

    return ok({
      stand: new Date().toISOString(),
      studierende,
      ohneZustimmung: ohne.size,
      // nur Akten, die unter der geltenden Zustimmung begonnen wurden (za = zustimmung.am)
      akten: akten.sammeln(docs.filter((d) => zugestimmt.has(d.benutzerId) && d.wert && d.wert.za === seitVon.get(d.benutzerId))),
      geloest,
    });
  }, LESEN);
}

// GET /api/dozent/student?id=<id> → {student, akten, code, startcheck} · 404 ohne Zustimmung oder unbekannt
async function student(request) {
  const b = verlangeDozent(request);
  return gebremst(b.benutzerId, request, async () => {
    const id = request.query.get('id') || '';
    const a = ablage();
    const profil = KONTO_RE.test(id) ? await a.benutzerLesen(id) : null;
    if (!profil || !profil.zustimmung) wirf(404, 'nicht-gefunden', 'Zu diesem Konto gibt es keine Daten.');
    const docs = await a.eintraegeEinesKontos(id);

    const code = {};
    const checks = [];
    for (const d of docs) {
      const m = CODE_RE.exec(d.pfad);
      if (m) {
        const text = typeof d.wert === 'string' ? d.wert : d.wert && d.wert.code;
        if (typeof text !== 'string') continue;
        const nr = m[1].toUpperCase();
        (code[nr] = code[nr] || {})[m[2]] = { code: text, geaendert: d.geaendert };
      } else if (d.pfad.startsWith('inf-mb/startcheck/') && d.wert) {
        const { termin, antworten, richtig, am } = d.wert;
        checks.push({ durchgang: d.pfad.slice('inf-mb/startcheck/'.length), termin, antworten, richtig, am });
      }
    }
    // der letzte Durchgang wie im Ergebnis: mit der aktuellen erwarteten Antwort
    const d = await a.startcheckLesen();
    for (const c of checks) {
      if (d && c.durchgang === d.durchgang && c.antworten) c.richtig = startcheck.bewerten((d.gestellt || d).fragen, c.antworten);
    }
    checks.sort((x, y) => String(x.am).localeCompare(String(y.am)));

    return ok({
      student: person({ id, kursname: profil.kursname || '', zustimmung: profil.zustimmung }),
      akten: akten.sammeln(docs.filter((d) => d.wert && d.wert.za === profil.zustimmung.am)
        .map((d) => ({ benutzerId: id, pfad: d.pfad, wert: d.wert })), { mitCode: true })[id] || {},
      code,
      startcheck: checks,
    });
  }, LESEN);
}

// ---------------------------------------------------------------- Startcheck

// GET /api/dozent/startcheck → Dokument mit Antworten plus vorschlaege
// PUT /api/dozent/startcheck {offen, termin, fragen} → Dokument
async function startcheckDozent(request) {
  const b = verlangeDozent(request);
  if (request.method === 'PUT') {
    return gebremst(b.benutzerId, request, async () => {
      const neu = startcheck.eingabe(await pruefen.body(request));
      const durchgang = crypto.randomBytes(6).toString('hex');
      const doc = await ablage().dokumentAendern('startcheck', (alt) => startcheck.naechster(alt, neu, durchgang));
      return ok(startcheck.ausgabe(doc));
    });
  }
  return gebremst(b.benutzerId, request, async () => ok({ ...startcheck.ausgabe(await ablage().startcheckLesen()), vorschlaege }), LESEN);
}

// GET /api/dozent/startcheck/ergebnis → {durchgang, fragen, abgaben:[{id, name, kuerzel, antworten, richtig, am}]}
async function ergebnis(request) {
  const b = verlangeDozent(request);
  return gebremst(b.benutzerId, request, async () => {
    const a = ablage();
    const d = await a.startcheckLesen();
    const durchgang = (d && d.durchgang) || '';
    if (!durchgang) return ok({ durchgang: '', fragen: [], abgaben: [] });
    const konten = new Map((await a.kontenMitZustimmung()).map((k) => [k.id, k]));
    const { fragen } = d.gestellt || d;
    const docs = await a.eintraegeNachPraefix(`inf-mb/startcheck/${durchgang}`, [...konten.keys()]);
    const abgaben = docs.filter((x) => konten.has(x.benutzerId) && x.wert).map((x) => {
      const p = person(konten.get(x.benutzerId));
      // mit der aktuellen erwarteten Antwort bewerten: sie darf nachträglich berichtigt werden
      return { id: p.id, name: p.name, kuerzel: p.kuerzel, antworten: x.wert.antworten, richtig: startcheck.bewerten(fragen, x.wert.antworten || {}), am: x.wert.am };
    }).sort((x, y) => String(x.am).localeCompare(String(y.am)));
    return ok({ durchgang, fragen, abgaben });
  }, LESEN);
}

/** Nur für Tests: aufbewahrtes Gruppenbild verwerfen. */
function _vergessen() { gemerkt = null; }

app.http('dozentUebersicht', { methods: ['GET'], authLevel: 'anonymous', route: 'dozent/uebersicht', handler: sicher(uebersicht) });

for (const [name, route, methods, handler] of [
  ['dozentKurs', 'dozent/kurs', ['GET'], kursStand],
  ['dozentStudent', 'dozent/student', ['GET'], student],
  ['dozentStartcheck', 'dozent/startcheck', ['GET', 'PUT'], startcheckDozent],
  ['dozentStartcheckErgebnis', 'dozent/startcheck/ergebnis', ['GET'], ergebnis],
]) app.http(name, { methods, authLevel: 'anonymous', route, handler: sicher(handler) });

module.exports = { uebersicht, kursStand, student, startcheckDozent, ergebnis, _vergessen };
