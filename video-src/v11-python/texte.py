"""Sprechertext Termin 11, Video 1: Python-Werkzeugkasten: Eine Variable, viele Werte (Quelltext mit Markup)."""
SRC = [
 ["Bisher hatte eine Variable einen Wert. Jetzt bekommt sie viele. Das heißt Liste.",
  "Drei Karten zeigen dir, wie das geht. Karte 1 legt eine Liste an. Karte 2 liest und ändert ein Element. Karte 3 zeigt das letzte Element und eine Fehlermeldung.",
  "Alles aus den Terminen zwei bis zehn gilt weiter."],
 ["Karte 1. Die Liste heißt [[punkte|punkte]]. Sie steht in eckigen Klammern, und zwischen den Elementen steht ein Komma.",
  "Die Zeile mit [[print|print]] zeigt die ganze Liste, mit den eckigen Klammern: 7, 3, 9.",
  "Danach zählt [[len|lenn]] die Elemente. Das Ergebnis ist 3.",
  "Merke dir: Eine Liste hat einen Namen und mehrere Werte. [[len|lenn]] sagt dir, wie viele es sind."],
 ["Karte 2. Ein einzelnes Element liest du mit dem Index. Der Index steht in eckigen Klammern hinter dem Namen.",
  "Der Index beginnt bei 0. Darum zeigt [[punkte[0]|punkte, eckige Klammer auf, null, eckige Klammer zu]] die 7. Das ist das erste Element.",
  "Ändern geht genauso. Die Zeile [[punkte[1] = 5|punkte, eckige Klammer auf, eins, eckige Klammer zu, ist gleich fünf]] schreibt die 5 an die Stelle 1. Die 3 ist weg.",
  "Links vom Gleichheitszeichen steht, wohin der Wert kommt. Die Liste ist jetzt 7, 5, 9."],
 ["Karte 3. Das letzte Element hat die Nummer [[len(punkte) - 1|lenn von punkte, minus eins]]. Bei drei Elementen ist das die 2, und es steht die 9 da.",
  "Die nächste Zeile ist ein Fehler. Sie fragt nach der Nummer 3. Die gibt es nicht, denn die Nummern sind 0, 1 und 2.",
  "Python meldet einen [[IndexError|Index-Error]]: list index out of range. Das heißt: Diese Nummer gibt es in der Liste nicht.",
  "Wenn du die Meldung siehst, zähle die Nummern nach. Sie beginnen bei 0 und enden bei [[len(punkte) - 1|lenn von punkte, minus eins]]."],
]

SZENEN = [
 "Eine Variable mit einem Wert, daneben eine Liste mit drei Fächern; dann drei Karten: 1 Liste anlegen, 2 lesen und ändern, 3 letztes Element und Fehler; blass dahinter die Termine 02 bis 10.",
 "Karte 1: Code punkte = [7, 3, 9], print(punkte), print(len(punkte)); die Liste als drei Fächer mit 7, 3, 9; Ausgabe [7, 3, 9] und 3; Hinweis: len zählt die Elemente.",
 "Karte 2: Code mit punkte[0] und punkte[1] = 5; drei Fächer mit den Nummern 0, 1, 2; die 3 wird durch die 5 ersetzt; Ausgabe 7 und [7, 5, 9]; Hinweis: der Index beginnt bei 0.",
 "Karte 3: Code mit punkte[len(punkte) - 1] und punkte[3]; Ausgabe 9, dann die Meldung IndexError: list index out of range; die Fächer 0, 1, 2 und ein gestricheltes Fach 3 mit Fragezeichen; Hinweis: die Nummern enden bei len - 1.",
]
