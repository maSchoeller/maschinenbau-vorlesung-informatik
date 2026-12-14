'use strict';
// Startfragen zum Übernehmen auf der Dozentenseite. V04 prüft den Stoff aus Termin 03 (elif, and, or),
// V05 den aus Termin 04 (while, Zähler, not). Jede Antwort ist mit ausgeführtem Code nachgerechnet.
// Das Repository ist öffentlich: Wer hier liest, kennt die Antworten. Für einen Check ohne Vorwissen
// auf der Dozentenseite Zahlen ändern.

const FRAGE = 'Was gibt dieses Programm aus?';

module.exports = {
  V04: [
    {
      id: 'v04-1',
      text: FRAGE,
      code: 'punkte = 72\nif punkte >= 90:\n    print("sehr gut")\nelif punkte >= 70:\n    print("gut")\nelif punkte >= 50:\n    print("bestanden")\nelse:\n    print("nicht bestanden")',
      antwort: 'gut',
    },
    {
      id: 'v04-2',
      text: FRAGE,
      code: 'alter = 17\ngroesse = 150\nif alter >= 18 or groesse >= 150:\n    print("Einsteigen")\nelse:\n    print("Warten")',
      antwort: 'Einsteigen',
    },
    {
      id: 'v04-3',
      text: FRAGE,
      code: 'x = 8\nif x > 5 and x < 8:\n    print("A")\nelif x >= 8 or x < 0:\n    print("B")\nelse:\n    print("C")',
      antwort: 'B',
    },
  ],
  V05: [
    {
      id: 'v05-1',
      text: FRAGE,
      code: 'n = 1\nwhile n < 20:\n    n = n * 2\nprint(n)',
      antwort: '32',
    },
    {
      id: 'v05-2',
      text: FRAGE,
      code: 'i = 1\nsumme = 0\nwhile i <= 4:\n    summe = summe + i\n    i = i + 1\nprint(summe)',
      antwort: '10',
    },
    {
      id: 'v05-3',
      text: FRAGE,
      code: 'rest = 17\nanzahl = 0\nwhile not rest < 5:\n    rest = rest - 5\n    anzahl = anzahl + 1\nprint(anzahl)',
      antwort: '3',
    },
  ],
};
