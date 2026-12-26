'use strict';
// Wettbewerb „Lichtspur“: Abgeben und eigener Stand (Studierende), Abgaben, Schließen, Sperren und
// Ergebnis (Dozent). Gerechnet wird im Browser. Antworten an Studierende enthalten nur das Eigene.
const { app } = require('@azure/functions');
const { ok, json, sicher, wirf } = require('../lib/antwort');
const { verlangeBenutzer } = require('../lib/auth');
const pruefen = require('../lib/pruefen');
const { ablage } = require('../lib/ablage');
const limits = require('../lib/limits');
const { gebremst } = limits;
const zugang = require('../lib/zugang');
const { istDozent } = require('../lib/dozent');
const w = require('../lib/wettbewerb');

const zu = () => wirf(409, 'geschlossen', 'Die Abgabe ist geschlossen.');
const unveraendert = () => wirf(409, 'unveraendert', 'Dieses Programm ist schon deine gewählte Fassung.');
const zustimmungFehlt = () => wirf(400, 'zustimmung-fehlt', 'Zum ersten Abgeben brauchst du dein Einverständnis.');
const kontoVoll = () => wirf(403, 'grenze-erreicht', 'Dein Konto ist voll. Lösche alte Programme in der Werkbank und versuche es noch einmal.');
const keineAbgabe = () => wirf(404, 'nicht-gefunden', 'Du hast noch nichts abgegeben.');

/** Der eigene Stand. */
async function stand(bid) {
  const a = ablage();
  const [profil, wert, doc, rest] = await Promise.all([
    a.benutzerLesen(bid), a.wettbewerbEintrag(bid), a.wettbewerbDokument(),
    limits.stand({ benutzerId: bid, art: 'wettbewerb', limitNutzer: w.LIMIT_NUTZER }),
  ]);
  const dok = w.dokument(doc);
  const { name, ergebnis } = w.eigenes(dok, bid);
  return {
    spiel: w.SPIEL,
    offen: dok.offen,
    name,
    nameGesperrt: Boolean(dok.namen[bid] && dok.namen[bid].gesperrt),
    zustimmung: wert ? wert.zustimmung : null,
    freigeschaltet: zugang.freigeschaltet(profil),
    restHeute: rest.restNutzer,
    gewaehlt: wert ? wert.gewaehlt : null,
    fassungen: wert ? [...wert.fassungen].reverse() : [],
    ergebnis,
  };
}

// POST /api/wettbewerb {code, satz, name?, zustimmung?:true} → 201 Stand
async function abgeben(bid, body) {
  const a = ablage();
  const beginn = new Date().toISOString();
  if (!zugang.freigeschaltet(await a.benutzerLesen(bid))) {
    wirf(403, 'freischaltung', 'Abgeben können Teilnehmende des Kurses. Gib einmal den Kurscode aus der Vorlesung ein.');
  }
  const dok = w.dokument(await a.wettbewerbDokument());
  if (!dok.offen) zu();
  const vorher = await a.wettbewerbEintrag(bid);
  if (!vorher && body.zustimmung !== true) zustimmungFehlt();
  const eigen = dok.namen[bid];
  let name = null;
  if (!vorher || !eigen || eigen.gesperrt) {
    if (vorher && eigen && !body.name) wirf(403, 'name-gesperrt', 'Dein Name ist gesperrt. Wähl einen neuen.');
    name = w.name(body.name);
    w.nameFrei(dok, bid, name);
  }
  const code = w.code(body.code);
  const satz = w.satz(body.satz);
  if (vorher && w.gewaehlte(vorher).code === code) unveraendert();

  const z = await limits.pruefeUndZaehle({ benutzerId: bid, art: 'wettbewerb', limitNutzer: w.LIMIT_NUTZER, limitKurs: w.LIMIT_KURS });
  if (!z.erlaubt) {
    wirf(429, 'tageslimit', z.grund === 'kursbudget'
      ? 'Der Kurs hat heute sehr oft abgegeben. Morgen geht es weiter.'
      : 'Du hast heute fünfmal abgegeben. Morgen geht es weiter.');
  }
  let reserviert = false;
  let erg;
  try {
    if (name) { await a.wettbewerbNameSetzen(bid, name); reserviert = true; }
    erg = await a.wettbewerbAendern(bid, (alt) => {
      if (alt && w.gewaehlte(alt).code === code) unveraendert();
      if (!alt && body.zustimmung !== true) zustimmungFehlt();
      return w.anhaengen(alt, { code, satz });
    }, beginn);
    if (erg === 'grenze') kontoVoll();
  } catch (err) {
    // beides unabhängig voneinander; gemeldet wird der ursprüngliche Fehler
    await Promise.allSettled([
      limits.erstatte({ benutzerId: bid, art: 'wettbewerb' }),
      // eine gescheiterte erste Abgabe hält keinen Namen fest
      (async () => { if (reserviert && !(await a.wettbewerbEintrag(bid))) await a.wettbewerbNameFreigeben(bid, name, vorher ? eigen : null); })(),
    ]);
    throw err;
  }
  if (erg === 'geloescht' || !(await a.wettbewerbGilt(bid, beginn))) {
    await a.wettbewerbZurueckziehen(bid);
    wirf(409, 'zurueckgezogen', 'Deine Teilnahme wurde gerade beendet. Gib neu ab, wenn du wieder mitmachen willst.');
  }
  return json(201, await stand(bid));
}

// PUT /api/wettbewerb {gewaehlt:nr} oder {name} → Stand
async function aendern(bid, body) {
  const wechsel = body.gewaehlt !== undefined;
  if (wechsel === (body.name !== undefined) || (wechsel && !Number.isInteger(body.gewaehlt))) {
    wirf(400, 'ungueltig', 'Es braucht entweder gewaehlt oder name.');
  }
  const a = ablage();
  if (!(await a.wettbewerbEintrag(bid))) keineAbgabe();
  const dok = w.dokument(await a.wettbewerbDokument());
  // ein neuer Name für einen gesperrten geht auch nach dem Schließen
  if (!dok.offen && (wechsel || !(dok.namen[bid] && dok.namen[bid].gesperrt))) zu();
  if (wechsel) {
    const erg = await a.wettbewerbAendern(bid, (alt) => {
      if (!alt) keineAbgabe();
      if (!alt.fassungen.some((f) => f.nr === body.gewaehlt)) wirf(404, 'nicht-gefunden', 'Diese Fassung gibt es nicht mehr.');
      return { ...alt, gewaehlt: body.gewaehlt };
    });
    if (erg === 'grenze') kontoVoll();
  } else {
    await a.wettbewerbNameSetzen(bid, w.name(body.name), keineAbgabe);
  }
  return ok(await stand(bid));
}

async function wettbewerb(request) {
  const b = verlangeBenutzer(request);
  return gebremst(b.benutzerId, request, async () => {
    const bid = b.benutzerId;
    if (request.method === 'POST') return abgeben(bid, await pruefen.body(request));
    if (request.method === 'PUT') return aendern(bid, await pruefen.body(request));
    if (request.method === 'DELETE') {
      // zieht die Zustimmung zurück: Fassungen, Name und Ergebniszeile
      pruefen.aenderndeAnfrage(request);
      await ablage().wettbewerbZurueckziehen(bid);
    }
    return ok(await stand(bid));
  });
}

// ---------------------------------------------------------------- Dozent

/** Gewählte Fassung je Konto, nach der ersten Abgabe geordnet. */
async function abgaben() {
  return (await ablage().eintraegeNachIds([w.PFAD]))
    .sort((x, y) => x.wert.zustimmung.am.localeCompare(y.wert.zustimmung.am) || x.benutzerId.localeCompare(y.benutzerId));
}

async function dozentStand() {
  const a = ablage();
  const dok = w.dokument(await a.wettbewerbDokument());
  const kursnamen = new Map((await a.kontenMitZustimmung()).map((k) => [k.id, k.kursname]));
  return {
    offen: dok.offen,
    seit: dok.seit,
    abgaben: (await abgaben()).map((x, i) => {
      const id = x.benutzerId;
      const n = dok.namen[id];
      const gesperrt = Boolean(n && n.gesperrt);
      const f = w.gewaehlte(x.wert);
      return {
        id,
        name: n && !gesperrt ? n.name : `Programm ${i + 1}`,
        nameGesperrt: gesperrt,
        ...(gesperrt ? { gesperrterName: n.name } : {}),
        kursname: kursnamen.get(id) || '',
        fassung: f.nr, code: f.code,
      };
    }),
    ergebnis: dok.ergebnis,
  };
}

const AKTIONEN = ['offen', 'sperren', 'entsperren', 'ergebnis'];

// PUT /api/dozent/wettbewerb mit genau einem von {offen}, {sperren:id, name}, {entsperren:id}, {ergebnis}
// name: der Name, den der Dozent gesehen hat. Hat sich das Konto inzwischen umbenannt, ist nur dieser gesperrt.
async function dozentAendern(body) {
  const da = AKTIONEN.filter((k) => body[k] !== undefined);
  const [art] = da;
  const wert = body[art];
  if (da.length !== 1 || (art === 'offen' && typeof wert !== 'boolean')
    || ((art === 'sperren' || art === 'entsperren') && !w.KONTO_RE.test(wert))
    || (body.name !== undefined && (typeof body.name !== 'string' || body.name.length > 100 || !w.normal(body.name)))) {
    wirf(400, 'ungueltig', 'Es braucht genau eines von offen, sperren, entsperren oder ergebnis.');
  }
  await ablage().wettbewerbDokumentAendern((dok) => {
    if (art === 'offen') {
      if (dok.offen !== wert) { dok.offen = wert; dok.seit = new Date().toISOString(); }
    } else if (art === 'ergebnis') {
      if (dok.offen) wirf(409, 'offen', 'Die Abgabe ist noch offen. Schließ sie zuerst.');
      dok.ergebnis = w.ergebnisEingabe(wert, new Set(Object.keys(dok.namen)));   // einen Namen hat genau, wer abgegeben hat
    } else {
      const n = dok.namen[wert];
      if (!n) wirf(404, 'nicht-gefunden', 'Zu diesem Konto gibt es keinen Namen.');
      const jetzt = w.normal(n.name), s = art === 'sperren' ? w.normal(body.name ?? n.name) : jetzt;
      dok.gesperrt = dok.gesperrt.filter((x) => x !== s);
      if (art === 'sperren') dok.gesperrt.push(s);
      if (s === jetzt) dok.namen[wert] = art === 'sperren' ? { name: n.name, gesperrt: true } : { name: n.name };
    }
    return dok;
  });
}

async function dozent(request) {
  const b = verlangeBenutzer(request);
  if (!istDozent(b.benutzerId)) wirf(403, 'kein-dozent', 'Dieses Konto ist nicht als Dozent eingetragen.');
  const lesen = request.method === 'GET';
  return gebremst(b.benutzerId, request, async () => {
    if (!lesen) await dozentAendern(await pruefen.body(request));
    return ok(await dozentStand());
  }, { ohneAntwort: lesen });
}

app.http('wettbewerb', { methods: ['GET', 'POST', 'PUT', 'DELETE'], authLevel: 'anonymous', route: 'wettbewerb', handler: sicher(wettbewerb) });
app.http('dozentWettbewerb', { methods: ['GET', 'PUT'], authLevel: 'anonymous', route: 'dozent/wettbewerb', handler: sicher(dozent) });

module.exports = { wettbewerb, dozent };
