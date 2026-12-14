'use strict';
// Akten für die Dozentenseite (docs/app/FORTSCHRITT.md, Abschnitte 3 und 4): Werte prüfen und über
// Geräte zusammenführen. Die Werte schreibt der Browser der Studierenden, sie sind fälschbar und können
// alles enthalten: hier wird jedes Feld auf seine Form beschränkt, Unbekanntes fällt weg.

const PFAD_AKTE_RE = /^inf-mb\/([a-z0-9-]{1,40})\/akte:([A-Za-z0-9:._-]{1,110}):([a-z0-9]{8})$/;
const ID_RE = /^[A-Za-z0-9:._-]{1,120}$/;
const FEHLERARTEN = new Set(['SyntaxError', 'IndentationError', 'NameError', 'TypeError', 'ValueError', 'IndexError',
  'ZeroDivisionError', 'Zeitlimit', 'Ergebnis', 'Andere']);
const SCHAETZUNGEN = new Set(['leicht', 'ging', 'schwer']);
const CODE_MAX = 4000;
const LOG_JE_GERAET = 20;
const LOG_GESAMT = 40;
const ZAHL_MAX = 1e7;

/** 'inf-mb/v04/akte:t-1:abcd1234' → {lektion: 'V04', aufgabe: 't-1', geraet} oder null. */
function ausPfad(pfad) {
  const m = PFAD_AKTE_RE.exec(String(pfad));
  return m ? { lektion: m[1].toUpperCase(), aufgabe: m[2], geraet: m[3] } : null;
}

const zahl = (x) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.min(Math.trunc(x), ZAHL_MAX) : 0);
const zeit = (x) => {
  if (typeof x !== 'string' || x.length > 40) return null;
  const ms = Date.parse(x);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
};
const art = (x) => (typeof x === 'string' ? (FEHLERARTEN.has(x) ? x : 'Andere') : null);

function normal(wert) {
  if (!wert || typeof wert !== 'object' || Array.isArray(wert)) return null;
  const r = Array.isArray(wert.r) && wert.r.length === 2 ? [zahl(wert.r[0]), zahl(wert.r[1])] : null;
  const log = [];
  for (const z of (Array.isArray(wert.log) ? wert.log.slice(-LOG_JE_GERAET) : [])) {
    if (!Array.isArray(z) || !zeit(z[0])) continue;
    log.push([zeit(z[0]), z[1] ? 1 : 0, zahl(z[2]), zahl(z[3]), art(z[4])]);
  }
  return {
    v: 1,
    g: zeit(wert.g),
    z: zeit(wert.z),
    n: zahl(wert.n),
    f: zahl(wert.f),
    l: zeit(wert.l),
    nl: typeof wert.nl === 'number' ? zahl(wert.nl) : null,
    a: zahl(wert.a),
    t: zahl(wert.t),
    s: zeit(wert.s),
    e: art(wert.e),
    r,
    h: zeit(wert.h),
    hz: zeit(wert.hz),
    m: SCHAETZUNGEN.has(wert.m) ? wert.m : null,
    c: typeof wert.c === 'string' ? wert.c.slice(0, CODE_MAX) : null,
    log,
  };
}

// ISO-Zeichenketten in einheitlicher Form lassen sich direkt vergleichen
const frueh = (liste) => liste.filter(Boolean).sort()[0] || null;
const spaet = (liste) => liste.filter(Boolean).sort().pop() || null;

/** Akten derselben Aufgabe von mehreren Geräten → eine Akte (mit c). */
function zusammenfuehren(akten) {
  const nachZ = [...akten].sort((x, y) => String(x.z || '').localeCompare(String(y.z || '')));
  const juengste = nachZ[nachZ.length - 1];
  const geloest = akten.filter((a) => a.l).sort((x, y) => x.l.localeCompare(y.l))[0] || null;
  const l = geloest ? geloest.l : null;
  const h = spaet(akten.map((a) => a.h));
  const mitM = nachZ.filter((a) => a.m).pop();
  const summe = (feld) => akten.reduce((s, a) => s + a[feld], 0);
  return {
    v: 1,
    g: frueh(akten.map((a) => a.g)),
    z: juengste.z,
    n: summe('n'),
    f: summe('f'),
    l,
    nl: geloest ? geloest.nl : null,
    a: summe('a'),
    t: Math.max(...akten.map((a) => a.t)),
    s: frueh(akten.map((a) => a.s)),
    e: juengste.e,
    r: juengste.r,
    h: h && l && l > h ? null : h,
    hz: spaet(akten.map((a) => a.hz)),
    m: mitM ? mitM.m : null,
    c: geloest ? geloest.c : null,
    log: akten.flatMap((a) => a.log).sort((x, y) => x[0].localeCompare(y[0])).slice(-LOG_GESAMT),
  };
}

/**
 * @param {Array<{benutzerId, pfad, wert}>} docs
 * @param {{mitCode?: boolean}} [o]
 * @returns {Object} <benutzerId> → <lektion> → <aufgabeId> → Akte
 */
function sammeln(docs, { mitCode = false } = {}) {
  const je = new Map();   // bid → lektion → aufgabe → [Akte]
  const holen = (m, k) => { if (!m.has(k)) m.set(k, new Map()); return m.get(k); };
  for (const d of docs) {
    const p = ausPfad(d.pfad);
    const a = p && normal(d.wert);
    if (!a) continue;
    const aufgaben = holen(holen(je, d.benutzerId), p.lektion);
    if (!aufgaben.has(p.aufgabe)) aufgaben.set(p.aufgabe, []);
    aufgaben.get(p.aufgabe).push(a);
  }
  const ziel = (m, f) => Object.fromEntries([...m].map(([k, v]) => [k, f(v)]));
  return ziel(je, (lektionen) => ziel(lektionen, (aufgaben) => ziel(aufgaben, (akten) => {
    const eine = zusammenfuehren(akten);
    if (!mitCode) delete eine.c;
    return eine;
  })));
}

/** Schlüssel eines Eimers {id: 1, …} als Liste gültiger Kennungen. */
function eimerIds(wert) {
  if (!wert || typeof wert !== 'object' || Array.isArray(wert)) return [];
  return Object.keys(wert).slice(0, 500).filter((k) => wert[k] && ID_RE.test(k));
}

module.exports = { ausPfad, normal, zusammenfuehren, sammeln, eimerIds };
