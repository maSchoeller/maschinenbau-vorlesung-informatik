'use strict';
// Dozentenseite. Alle Routen: 401 ohne Anmeldung, 403 kein-dozent, gebremst.
// Daten je Person gibt es nur für Konten mit Zustimmung (docs/app/FORTSCHRITT.md, Abschnitte 2 und 4);
// das Gruppenbild (uebersicht) bleibt anonym. Das Dozentenkonto selbst zählt nirgends mit.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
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
      const docs = (await a.eintraegeNachPfaden([...gruppenbild.pfade(kurs).keys()])).filter((d) => !istDozent(d.benutzerId));
      gemerkt = { ablage: a, zeit: Date.now(), daten: { stand: new Date().toISOString(), ...gruppenbild.berechne(kurs, docs) } };
    }
    return ok(gemerkt.daten);
  });
}

// ---------------------------------------------------------------- Daten je Person

const NR_RE = /^V\d{2}$/;
const KONTO_RE = /^[0-9a-f]{32}$/;
const CODE_RE = /^inf-mb\/(v\d{2})\/code:(.+)$/;
const ALLE_LEKTIONEN = Array.from({ length: 20 }, (_, i) => 'V' + String(i + 1).padStart(2, '0'));

function verlangeDozent(request) {
  const b = verlangeBenutzer(request);
  if (!istDozent(b.benutzerId)) wirf(403, 'kein-dozent', 'Dieses Konto ist nicht als Dozent eingetragen.');
  return b;
}

const person = (k, nr) => ({ id: k.id, nr, kuerzel: k.id.slice(0, 4), name: k.kursname, seit: k.zustimmung.am });

/** Konten mit Zustimmung ohne die Dozenten, mit fester Nummer, nach Nummer sortiert. */
async function teilnehmer(a) {
  const konten = (await a.kontenMitZustimmung()).filter((k) => !istDozent(k.id));
  const nr = await a.kontonummern(konten);
  return konten.map((k) => person(k, nr[k.id])).sort((x, y) => x.nr - y.nr);
}

/** Vom Dozenten abgehakte Hilfewünsche gelten nicht mehr; ein neuer Druck danach zählt wieder. */
function ohneErledigte(jeKonto, erledigt) {
  for (const [id, lektionen] of Object.entries(jeKonto)) {
    for (const [nr, aufgaben] of Object.entries(lektionen)) {
      for (const [aufgabe, akte] of Object.entries(aufgaben)) {
        if (akte.h && akte.h <= erledigt[`${id}|${nr}|${aufgabe}`]) akte.h = null;
      }
    }
  }
  return jeKonto;
}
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

    const studierende = await teilnehmer(a);
    const ids = studierende.map((s) => s.id);
    const zugestimmt = new Set(ids);
    const seitVon = new Map(studierende.map((s) => [s.id, s.seit]));

    // Lernstand-Eimer aller Konten: für 'geloest' (nur mit Zustimmung) und die Zahl der übrigen
    const kurs = lektionen.map((nr) => struktur.find((t) => t.nr === nr) || { nr, quizze: [] });
    const pfade = gruppenbild.pfade(kurs);
    const eimer = await a.eintraegeNachIds([...pfade.keys()]);
    const geloest = {};
    const ohne = new Set();
    for (const d of eimer) {
      const ziel = pfade.get(d.pfad);
      if (!ziel) continue;
      const gesetzt = ziel.art === 'quiz' ? [] : akten.eimerIds(d.wert);
      if (istDozent(d.benutzerId)) continue;
      if (zugestimmt.has(d.benutzerId)) {
        if (ziel.art === 'aufg' && gesetzt.length) (geloest[d.benutzerId] = geloest[d.benutzerId] || {})[ziel.nr] = gesetzt;
      } else if (ziel.art === 'quiz' ? d.wert : gesetzt.length) ohne.add(d.benutzerId);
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
      akten: ohneErledigte(akten.sammeln(docs.filter((d) => zugestimmt.has(d.benutzerId) && d.wert && d.wert.za === seitVon.get(d.benutzerId))), await a.hilfeErledigt()),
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
    const profil = KONTO_RE.test(id) && !istDozent(id) ? await a.benutzerLesen(id) : null;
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

    const nummern = await a.kontonummern([{ id, angelegt: profil.angelegt }]);
    return ok({
      student: person({ id, kursname: profil.kursname || '', zustimmung: profil.zustimmung }, nummern[id]),
      akten: ohneErledigte(akten.sammeln(docs.filter((d) => d.wert && d.wert.za === profil.zustimmung.am)
        .map((d) => ({ benutzerId: id, pfad: d.pfad, wert: d.wert })), { mitCode: true }), await a.hilfeErledigt())[id] || {},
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
    const konten = new Map((await teilnehmer(a)).map((p) => [p.id, p]));
    const { fragen } = d.gestellt || d;
    const docs = await a.eintraegeNachPraefix(`inf-mb/startcheck/${durchgang}`, [...konten.keys()]);
    const abgaben = docs.filter((x) => konten.has(x.benutzerId) && x.wert).map((x) => {
      const p = konten.get(x.benutzerId);
      // mit der aktuellen erwarteten Antwort bewerten: sie darf nachträglich berichtigt werden
      return { id: p.id, nr: p.nr, name: p.name, kuerzel: p.kuerzel, antworten: x.wert.antworten, richtig: startcheck.bewerten(fragen, x.wert.antworten || {}), am: x.wert.am };
    }).sort((x, y) => String(x.am).localeCompare(String(y.am)));
    return ok({ durchgang, fragen, abgaben });
  }, LESEN);
}

// ---------------------------------------------------------------- Hilfewünsche und Ablaufplan

const ID_RE = /^[A-Za-z0-9:._-]{1,120}$/;

// PUT /api/dozent/erledigt {id, termin, aufgaben:[id], bis} → {erledigt:true}
// bis: Zeitpunkt des neuesten Hilfewunsches, den der Dozent gesehen hat.
async function erledigt(request) {
  const b = verlangeDozent(request);
  return gebremst(b.benutzerId, request, async () => {
    const { id, termin, aufgaben, bis } = await pruefen.body(request);
    const ms = typeof bis === 'string' && bis.length <= 40 ? Date.parse(bis) : NaN;
    if (!KONTO_RE.test(id) || !NR_RE.test(termin) || !Number.isFinite(ms)
      || !Array.isArray(aufgaben) || !aufgaben.length || aufgaben.length > 20 || !aufgaben.every((x) => typeof x === 'string' && ID_RE.test(x))) {
      wirf(400, 'ungueltig', 'Es braucht id, termin, aufgaben und bis.');
    }
    await ablage().hilfeErledigen(aufgaben.map((x) => `${id}|${termin}|${x}`), new Date(ms).toISOString());
    return ok({ erledigt: true });
  });
}

// Ablaufpläne schreibt der App-Build nach api/daten/ablauf.json: {V05: {titel, html}}. Sie stehen in keiner Seite.
const ABLAUF = path.join(__dirname, '..', '..', 'daten', 'ablauf.json');
let ablaufDatei = ABLAUF;

// GET /api/dozent/ablauf?termin=V05 → {termin, titel, html} · 404 ohne Plan
async function ablauf(request) {
  const b = verlangeDozent(request);
  return gebremst(b.benutzerId, request, async () => {
    const termin = request.query.get('termin') || '';
    if (!NR_RE.test(termin)) wirf(400, 'ungueltig', 'termin muss eine Kennung wie V05 sein.');
    let plan = null;
    try { plan = JSON.parse(fs.readFileSync(ablaufDatei, 'utf8'))[termin]; } catch (e) { /* noch nicht gebaut */ }
    if (!plan || typeof plan.html !== 'string') wirf(404, 'nicht-gefunden', 'Für diesen Termin gibt es keinen Ablaufplan.');
    return ok({ termin, titel: String(plan.titel || ''), html: plan.html });
  }, LESEN);
}

/** Nur für Tests: aufbewahrtes Gruppenbild verwerfen bzw. eine andere Ablaufdatei lesen. */
function _vergessen() { gemerkt = null; }
function _setzeAblauf(datei) { ablaufDatei = datei || ABLAUF; }

app.http('dozentUebersicht', { methods: ['GET'], authLevel: 'anonymous', route: 'dozent/uebersicht', handler: sicher(uebersicht) });

for (const [name, route, methods, handler] of [
  ['dozentKurs', 'dozent/kurs', ['GET'], kursStand],
  ['dozentStudent', 'dozent/student', ['GET'], student],
  ['dozentStartcheck', 'dozent/startcheck', ['GET', 'PUT'], startcheckDozent],
  ['dozentStartcheckErgebnis', 'dozent/startcheck/ergebnis', ['GET'], ergebnis],
  ['dozentErledigt', 'dozent/erledigt', ['PUT'], erledigt],
  ['dozentAblauf', 'dozent/ablauf', ['GET'], ablauf],
]) app.http(name, { methods, authLevel: 'anonymous', route, handler: sicher(handler) });

module.exports = { uebersicht, kursStand, student, startcheckDozent, ergebnis, erledigt, ablauf, _vergessen, _setzeAblauf };
