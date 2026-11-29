"""Sprechertext Termin 13, Video 2: Python-Werkzeugkasten: Listen im Griff (Index-Schleife, Zählliste, Funktion mit Liste, sum min max) (Quelltext mit Markup)."""
SRC = [
 ["Vier Karten für deine Listen.",
  "Karte 1 läuft mit dem Index durch eine Liste. Karte 2 ist eine Zählliste. Karte 3 gibt einer Funktion eine Liste. Karte 4 zeigt die Abkürzungen [[sum|sam]], [[min|minn]] und [[max|mäx]].",
  "Alles aus den Terminen zwei bis zwölf gilt weiter."],
 ["Karte 1. Die Liste [[temperaturen|temperaturen]] hat drei Werte: 12, 15 und 9.",
  "Die Schleife läuft mit [[i|i]] durch die Indizes. [[range(len(temperaturen))|range von len von temperaturen]] liefert 0, 1 und 2. Der Stoppwert gehört nicht dazu.",
  "In jeder Runde zeigt [[print|print]] den Index und den Wert: [[temperaturen[i]|temperaturen, eckige Klammer i]].",
  "Das ergibt 0 und 12, dann 1 und 15, dann 2 und 9. [[i|i]] ist die Nummer, [[temperaturen[i]|temperaturen, eckige Klammer i]] ist der Wert."],
 ["Karte 2. Die Zählliste hat drei Plätze, alle auf 0. Jeder Platz zählt etwas anderes.",
  "Die Zeile [[zaehler[1] = zaehler[1] + 1|zaehler, eckige Klammer eins, gleich zaehler, eckige Klammer eins, plus eins]] erhöht nur den Platz 1.",
  "Die Ausgabe ist 0, 1, 0. Ein Platz zählt, die anderen bleiben."],
 ["Karte 3. Die Funktion [[summe_liste|summe liste]] bekommt eine Liste. Sie heißt hier [[werte|werte]].",
  "Eine Schleife addiert alle Werte zu [[summe|summe]]. Am Ende steht [[return|rietörn]], nicht [[print|print]]. Die Funktion gibt die Summe zurück.",
  "Der Aufruf mit der Liste 4, 6, 2 ergibt 12. Die Funktion bekommt die Liste und gibt eine Zahl zurück."],
 ["Karte 4. Summe, kleinster und größter Wert sind fertig da: [[sum|sam]], [[min|minn]] und [[max|mäx]].",
  "Mit der Liste 4, 6, 2 ergibt das 12, 2 und 6. Das sind dieselben Werte, die du vorher mit einer Schleife gerechnet hast.",
  "Die Liste braucht mindestens ein Element. Bei einer leeren Liste gibt es einen Fehler."],
]

SZENEN = [
 "Vier Karten nebeneinander: 1 Index-Schleife, 2 Zählliste, 3 Funktion mit einer Liste, 4 sum, min, max; blass dahinter die Termine 02 bis 12.",
 "Karte 1: Code temperaturen = [12, 15, 9] und for i in range(len(temperaturen)) mit print(i, temperaturen[i]); Ausgabe 0 12, 1 15, 2 9; i und temperaturen[i] markiert.",
 "Karte 2: Code zaehler = [0, 0, 0], zaehler[1] = zaehler[1] + 1, print(zaehler); Ausgabe [0, 1, 0].",
 "Karte 3: Code def summe_liste(werte) mit Schleife und return summe; Aufruf print(summe_liste([4, 6, 2])); Ausgabe 12; Hinweis: return, nicht print.",
 "Karte 4: Code print(sum([4, 6, 2]), min([4, 6, 2]), max([4, 6, 2])); Ausgabe 12 2 6; Hinweis: mindestens ein Element.",
]
