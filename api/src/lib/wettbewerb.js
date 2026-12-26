'use strict';
// Wettbewerb „Lichtspur“: Eingabeprüfungen und Formen (ohne Ablage). Speicherung: lib/ablage.js.

const { wirf } = require('./antwort');
const pruefen = require('./pruefen');

const SPIEL = 'lichtspur';
const PFAD = `inf-mb/wettbewerb/${SPIEL}`;       // Eintrag je Konto, nur vom Server geschrieben
const DOKUMENT = `wettbewerb-${SPIEL}`;          // Dokument für alle im Container benutzer
const CODE_BYTES = 8 * 1024;
const FASSUNGEN_MAX = 20;
const LIMIT_NUTZER = 5;
const LIMIT_KURS = 500;
const ZUSTIMMUNG_VERSION = 1;
const KONTO_RE = /^[0-9a-f]{32}$/;
// nur lateinische Schrift: Unsichtbare Füllzeichen und gleich aussehende fremde Buchstaben täuschen sonst vergebene oder gesperrte Namen vor
const NAME_RE = /^[\p{Script=Latin}0-9 _.-]+$/u;
const ZEILE_VERBOTEN_RE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u;

/** Gespeichertes Dokument (oder null) mit allen Feldern; fehlt es, ist die Abgabe offen. */
function dokument(d) {
  return {
    offen: !d || d.offen !== false,
    seit: (d && d.seit) || null,
    namen: { ...((d && d.namen) || {}) },
    gesperrt: [...((d && d.gesperrt) || [])],
    ergebnis: (d && d.ergebnis) || null,
  };
}

/** Vergleichsform eines Namens: NFKC, klein, nur Buchstaben und Ziffern. */
const normal = (n) => String(n).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** Fantasiename: Regeln wie der Kursname, höchstens 24 Zeichen, „Programm <Zahl>“ ist vergeben. */
function name(n) {
  const t = pruefen.kursname(typeof n === 'string' ? n.normalize('NFKC') : n);
  if ([...t].length > 24 || !NAME_RE.test(t) || !normal(t)) {
    wirf(400, 'name-ungueltig', 'Der Name muss 2 bis 24 Zeichen lang sein, mit lateinischen Buchstaben oder Ziffern.');
  }
  if (/^programm\p{N}+$/u.test(normal(t))) wirf(400, 'name-reserviert', 'Namen wie „Programm 3“ sind reserviert. Wähl einen anderen.');
  return t;
}

/** Wirft, wenn der Name gesperrt ist oder einem anderen Konto gehört. */
function nameFrei(dok, bid, n) {
  const s = normal(n);
  if (dok.gesperrt.includes(s)) wirf(403, 'name-gesperrt', 'Dieser Name ist gesperrt. Wähl einen anderen.');
  if (Object.entries(dok.namen).some(([id, x]) => id !== bid && normal(x.name) === s)) {
    wirf(409, 'name-vergeben', 'Diesen Namen hat schon jemand. Wähl einen anderen.');
  }
}

function code(c) {
  if (typeof c !== 'string' || !c.trim()) wirf(400, 'code-ungueltig', 'Der Code fehlt.');
  if (pruefen.bytes(c) > CODE_BYTES) wirf(413, 'code-zu-gross', 'Dein Programm darf höchstens 8 KB groß sein.');
  return pruefen.code(c).replace(/\r\n?/g, '\n');
}

function satz(s) {
  if (s === undefined) return '';
  const t = typeof s === 'string' ? s.trim() : null;
  if (t === null || [...t].length > 80 || ZEILE_VERBOTEN_RE.test(t)) {
    wirf(400, 'satz-ungueltig', 'Der Satz darf höchstens 80 Zeichen lang sein, in einer Zeile.');
  }
  return t;
}

const gewaehlte = (wert) => wert.fassungen.find((f) => f.nr === wert.gewaehlt);

/** Hängt eine Fassung an und wählt sie; über 20 fällt die älteste nicht gewählte weg. */
function anhaengen(alt, neu) {
  const am = new Date().toISOString();
  const wert = alt || { zustimmung: { version: ZUSTIMMUNG_VERSION, am }, naechste: 1, fassungen: [] };
  const nr = wert.naechste;
  const fassungen = [...wert.fassungen, { nr, satz: neu.satz, am, code: neu.code }];
  while (fassungen.length > FASSUNGEN_MAX) fassungen.splice(fassungen.findIndex((f) => f.nr !== nr), 1);
  return { zustimmung: wert.zustimmung, gewaehlt: nr, naechste: nr + 1, fassungen };
}

/** Nur das Eigene aus dem Dokument: {name, ergebnis}. */
function eigenes(dok, bid) {
  const e = dok.ergebnis;
  const z = e && e.feld.find((x) => x.id === bid);
  let ergebnis = null;
  if (z) {
    ergebnis = z.fehler || z.raus
      ? { am: e.am, fassung: z.fassung, ...(z.raus ? { raus: true } : { fehler: true }) }
      : { am: e.am, fassung: z.fassung, platz: z.platz, prozent: z.prozent, von: e.von, fahrten: e.fahrten };
  }
  return { name: (dok.namen[bid] && dok.namen[bid].name) || '', ergebnis };
}

/** Dokument ohne Name und Ergebniszeile dieses Kontos (ein gesperrter Name bleibt gesperrt). */
function ohneKonto(dok, bid) {
  delete dok.namen[bid];
  if (dok.ergebnis) dok.ergebnis = { ...dok.ergebnis, feld: dok.ergebnis.feld.filter((x) => x.id !== bid) };
  return dok;
}

/**
 * Turnierergebnis vom Dozenten, streng geprüft; fremde Felder werden nicht übernommen.
 * Zeilen ohne Abgabe fallen weg: Wer während des Turniers zurückzieht, macht das Ergebnis nicht unbrauchbar.
 */
function ergebnisEingabe(e, abgegeben) {
  const ganz = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
  const falsch = () => wirf(400, 'ergebnis-ungueltig', 'Das Ergebnis ist ungültig. Lade die Abgaben neu und rechne noch einmal.');
  if (!e || !ganz(e.fahrten, 0, 100000) || !ganz(e.von, 0, 100) || !Array.isArray(e.feld) || e.feld.length > 100) falsch();
  const gesehen = new Set();
  const feld = e.feld.map((z) => {
    if (!z || !KONTO_RE.test(z.id) || gesehen.has(z.id) || !ganz(z.fassung, 1, 1e6)) falsch();
    gesehen.add(z.id);
    if (z.fehler === true) return { id: z.id, fassung: z.fassung, fehler: true };
    if (z.raus === true) return { id: z.id, fassung: z.fassung, raus: true };   // rechnete im Turnier zu lange
    if (!ganz(z.platz, 1, 100) || !Number.isFinite(z.prozent) || z.prozent < 0 || z.prozent > 100) falsch();
    return { id: z.id, fassung: z.fassung, platz: z.platz, prozent: z.prozent };
  }).filter((z) => abgegeben.has(z.id));
  return { am: new Date().toISOString(), fahrten: e.fahrten, von: e.von, feld };
}

module.exports = {
  SPIEL, PFAD, DOKUMENT, LIMIT_NUTZER, LIMIT_KURS, KONTO_RE,
  dokument, normal, name, nameFrei, code, satz, gewaehlte, anhaengen, eigenes, ohneKonto, ergebnisEingabe,
};
