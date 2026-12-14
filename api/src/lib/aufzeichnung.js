'use strict';
// Akten (Aufzeichnung je Aufgabe und Gerät) werden nur gespeichert, solange das Konto zugestimmt hat, und nur,
// wenn sie unter genau dieser Zustimmung begonnen wurden (wert.za = zustimmung.am, Serverzeit).
// Die App schreibt ohnehin nur dann; hier fängt der Server alte Stände ab (zweites Gerät, das vom
// Widerruf noch nichts weiß, oder Stände von vor dem Widerruf). Solche Einträge werden still verworfen,
// damit auf dem Gerät keine Fehlermeldung erscheint. Löschungen gehen immer durch.

const { ablage, istAkte } = require('./ablage');

/** → {speichern: [Einträge], verworfen: [Einträge]} */
async function filtern(benutzerId, liste) {
  const akte = (e) => !e.geloescht && istAkte(e.pfad);
  if (!liste.some(akte)) return { speichern: liste, verworfen: [] };
  const profil = await ablage().benutzerLesen(benutzerId);
  const am = (profil && profil.zustimmung && profil.zustimmung.am) || null;
  // Nur za, nicht 'geaendert' gegen 'widerrufen': 'geaendert' ist Gerätezeit, eine nachgehende Uhr verlöre
  // sonst Akten direkt nach erneutem Zustimmen. Eine neue Zustimmung hat immer ein neues am.
  const gilt = (e) => am !== null && e.wert?.za === am;
  const speichern = [];
  const verworfen = [];
  for (const e of liste) (akte(e) && !gilt(e) ? verworfen : speichern).push(e);
  return { speichern, verworfen };
}

module.exports = { filtern };
