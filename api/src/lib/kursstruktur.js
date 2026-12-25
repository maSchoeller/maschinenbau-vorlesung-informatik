'use strict';
// Kursstruktur für Gruppenbild und Lager: je Lektion das Datum, die Abschnitte, die Quizze und die
// Aufgaben mit ihren prüfbaren Teilen (Feld `stationen` oder, im neuen Format, `aufgaben`). Kommt aus api/daten/aufgaben.json, Feld `kurs`
// (vom App-Build erzeugt, app/skripte/index-bauen.mjs). Ohne die Datei gibt es kein Gruppenbild.

const fs = require('node:fs');
const path = require('node:path');

const DATEI = path.join(__dirname, '..', '..', 'daten', 'aufgaben.json');
const NR_RE = /^V\d{2}$/;
const ID_RE = /^[A-Za-z0-9:._-]{1,80}$/;
const TEILE = ['P', 'A', 'B'];   // P: die eine Liste; A und B: ältere Form und Übungen der Theorie
const SEITEN = ['theorie', 'programmieren'];
const ARTEN = ['lernen', 'ueben', 'anwenden'];
const TAG_RE = /^\d{4}-\d\d-\d\d$/;

let cache;   // undefined = noch nicht gelesen, null = fehlt

const ids = (liste) => (Array.isArray(liste) ? liste.filter((x) => typeof x === 'string' && ID_RE.test(x)) : []);

/** quizze[] ({id} oder Kennung), sonst quiz. Der Auftakt ist ungezählt. */
function quizze(t) {
  const liste = Array.isArray(t.quizze) ? t.quizze.map((q) => (q && typeof q === 'object' ? q.id : q)) : [t.quiz];
  return ids(liste).filter((id) => !id.endsWith('-auftakt'));
}

function normal(roh) {
  if (!Array.isArray(roh)) return null;
  const kurs = [];
  for (const t of roh) {
    if (!t || !NR_RE.test(t.nr)) continue;
    kurs.push({
      nr: t.nr,
      freigabe: typeof t.freigabe === 'string' && TAG_RE.test(t.freigabe) ? t.freigabe : null,
      quizze: quizze(t),
      abschnitte: ids(t.abschnitte),
      stationen: (Array.isArray(t.stationen) ? t.stationen : Array.isArray(t.aufgaben) ? t.aufgaben : [])
        .filter((s) => s && typeof s.id === 'string' && ID_RE.test(s.id) && !s.knobel && s.teil !== 'K')   // Extra zählt nirgends
        .map((s) => ({ id: s.id, seite: SEITEN.includes(s.seite) ? s.seite : null, teil: TEILE.includes(s.teil) ? s.teil : null, art: ARTEN.includes(s.art) ? s.art : null, pruefbar: ids(s.pruefbar) })),
    });
  }
  return kurs.length ? kurs : null;
}

/** Kursstruktur oder null (Datei fehlt oder hat das Feld `kurs` nicht). */
function kursstruktur() {
  if (cache !== undefined) return cache;
  try {
    cache = normal(JSON.parse(fs.readFileSync(DATEI, 'utf8')).kurs);
  } catch (e) {
    cache = null;
  }
  return cache;
}

/** Nur für Tests: eigene Struktur setzen (undefined = wieder aus der Datei lesen). */
function _setzeKursstruktur(roh) { cache = roh === undefined ? undefined : normal(roh); }

module.exports = { kursstruktur, _setzeKursstruktur, DATEI };
