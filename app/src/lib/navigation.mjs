/* =============================================================
   navigation.mjs – eine Quelle für Bereiche (Leiste) und Reiter (Kopfzeile).
   Architektur-Vertrag, Abschnitt 4.1. Pfade relativ zur Wurzel der App.
   Neuen Reiter anlegen: Eintrag in reiter[] des Bereichs und die Seite in SEITEN eintragen.
   ============================================================= */

export const BEREICHE = [
  { id: 'heute', name: 'Heute', icon: 'home', ziel: 'index.html', reiter: [] },
  /* Die Kennung 'kurs' bleibt (Lektionsseiten, Attribute); sichtbar heißt der Bereich „Lernpfad“, ohne Reiter. */
  { id: 'kurs', name: 'Lernpfad', icon: 'route', ziel: 'lernpfad.html', label: 'Lernpfad', reiter: [] },
  {
    id: 'werkbank', name: 'Werkbank', icon: 'code', ziel: 'werkbank.html', label: 'Werkbank',
    reiter: [
      { id: 'werkbank', name: 'Programme', ziel: 'werkbank.html' },
      { id: 'pap-editor', name: 'PAP-Editor', ziel: 'pap-editor.html' },
      { id: 'roboterwelt', name: 'Roboterwelt', ziel: 'werkzeuge/roboterwelt.html' },
      { id: 'lichtspur', name: 'Lichtspur', ziel: 'werkzeuge/lichtspur.html' },
      { id: 'wettbewerb', name: 'Wettbewerb', ziel: 'werkzeuge/wettbewerb.html' },
      { id: '3d-vorschau', name: '3D-Vorschau', ziel: 'werkzeuge/3d-vorschau.html' },
    ],
  },
  {
    id: 'nachschlagen', name: 'Nachschlagen', icon: 'book', ziel: 'bibliothek.html', label: 'Nachschlagen',
    reiter: [
      { id: 'befehle', name: 'Befehle', ziel: 'bibliothek.html' },
      { id: 'glossar', name: 'Glossar', ziel: 'glossar.html' },
    ],
  },
];

/* Abgeschaltet, bis er zum neuen Kurs passt (2026-11-23): der Reiter „Über den Kurs“ (kurs.html); die Seite wird noch gebaut,
   aber nicht angeboten.
   Der Klausurtrainer (klausurtrainer.html) und die Probeklausur (probeklausur-2026-27.html) sind entfernt (2026-11-25): Von seinen Aufgaben ließ sich keine mit dem Stoff
   von Termin 01 lösen und zugleich im neuen Kurs belassen. Der alte Stand liegt im Tag altbestand-alter-kurs. */

/* Unten in der Leiste */
export const UNTEN = [
  /* Nur sichtbar, wenn /api/ich eine Dozentenrolle meldet (app/startdialog.js) */
  { id: 'dozent', name: 'Dozent', icon: 'users', ziel: 'dozent.html', nurDozent: true },
  { id: 'tutor', name: 'Tutor', icon: 'chat', aktion: 'tutor' },
  { id: 'konto', name: 'Konto', icon: 'user', ziel: 'konto.html' },
];

/* Seite (Pfad relativ zur Wurzel) -> Bereich und aktiver Reiter.
   Lektionsseiten (lektionen/*.html) gehören zum Bereich Kurs ohne Reiter (Lektionsleiste). */
export const SEITEN = {
  'index.html': { bereich: 'heute', reiter: null, titel: 'Heute' },
  'startcheck.html': { bereich: 'heute', reiter: null, titel: 'Startcheck' },
  'lernpfad.html': { bereich: 'kurs', reiter: null, titel: 'Lernpfad' },
  'glossar.html': { bereich: 'nachschlagen', reiter: 'glossar', titel: 'Glossar' },
  'kurs.html': { bereich: 'kurs', reiter: null, titel: 'Über den Kurs' },
  'werkbank.html': { bereich: 'werkbank', reiter: 'werkbank', titel: 'Werkbank' },
  'geteilt.html': { bereich: 'werkbank', reiter: null, titel: 'Geteiltes Programm' },
  'pap-editor.html': { bereich: 'werkbank', reiter: 'pap-editor', titel: 'PAP-Editor' },
  'werkzeuge/3d-vorschau.html': { bereich: 'werkbank', reiter: '3d-vorschau', titel: '3D-Vorschau' },
  'werkzeuge/roboterwelt.html': { bereich: 'werkbank', reiter: 'roboterwelt', titel: 'Roboterwelt' },
  'werkzeuge/lichtspur.html': { bereich: 'werkbank', reiter: 'lichtspur', titel: 'Lichtspur' },
  'werkzeuge/wettbewerb.html': { bereich: 'werkbank', reiter: 'wettbewerb', titel: 'Wettbewerb' },
  /* Demoseite für docs/ROBOTER.md und pruefe-roboter.mjs, nicht verlinkt */
  'werkzeuge/roboter.html': { bereich: 'werkbank', reiter: null, titel: 'Roboter im Lager' },
  'bibliothek.html': { bereich: 'nachschlagen', reiter: 'befehle', titel: 'Befehle' },
  'konto.html': { bereich: 'konto', reiter: null, titel: 'Konto' },
  'dozent.html': { bereich: 'dozent', reiter: null, titel: 'Kursübersicht' },
  'offline.html': { bereich: null, reiter: null, titel: 'Offline' },
  '404.html': { bereich: null, reiter: null, titel: 'Seite nicht gefunden' },
};

export function seiteInfo(pfad) {
  if (/^lektionen\//.test(pfad)) return { bereich: 'kurs', reiter: null, titel: null, lektion: true };
  const s = SEITEN[pfad];
  if (!s) throw new Error(`navigation.mjs: Seite "${pfad}" ist nicht eingetragen (SEITEN ergänzen).`);
  return { ...s, lektion: false };
}

export function bereich(id) { return BEREICHE.find((b) => b.id === id) || null; }

/* Relativer Verweis von einer Seite (Pfad relativ zur Wurzel) zur Wurzel: '' | '../' */
export function basisVon(pfad) {
  const tiefe = pfad.split('/').length - 1;
  return tiefe ? '../'.repeat(tiefe) : '';
}
