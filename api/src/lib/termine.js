'use strict';
// Termindaten auf dem Server: Welcher Termin läuft, und wann war der letzte?
// Datum eines Termins: verschobenes Datum aus den Einstellungen (termine.<nr>.ab), sonst das geplante
// aus der Kursstruktur (freigabe). Ohne Datum zählt ein Termin nicht.

const tagVon = (t, einstellung) => ((einstellung.termine || {})[t.nr] || {}).ab || t.freigabe || null;

/** Termine, deren Tag erreicht ist, nach Datum: [{t, tag}]. heute: 'JJJJ-MM-TT'. */
function gehalten(kurs, einstellung, heute) {
  return kurs.map((t) => ({ t, tag: tagVon(t, einstellung) }))
    .filter((x) => x.tag && x.tag <= heute)
    .sort((a, b) => a.tag.localeCompare(b.tag) || a.t.nr.localeCompare(b.t.nr));
}

/** Der laufende Termin: die Wahl des Dozenten, sonst der jüngste gehaltene; sonst null. */
function laufender(kurs, einstellung, heute) {
  const gewaehlt = kurs.find((t) => t.nr === einstellung.aktuell);
  if (gewaehlt) return gewaehlt;
  const g = gehalten(kurs, einstellung, heute);
  return g.length ? g[g.length - 1].t : null;
}

module.exports = { gehalten, laufender };
