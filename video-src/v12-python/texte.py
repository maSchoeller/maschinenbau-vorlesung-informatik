"""Sprechertext Termin 12, Video 2: Python-Werkzeugkasten: Durch die Liste (Schleife über Liste, Durchschnitt, append, Merker) (Quelltext mit Markup)."""
SRC = [
 ["Vier Karten für die Arbeit mit Listen.",
  "Karte 1 geht durch alle Elemente einer Liste. Karte 2 berechnet den Durchschnitt. Karte 3 füllt eine Liste mit [[append|appänd]]. Karte 4 sucht mit einem Merker den kleinsten Wert.",
  "Alles aus den Terminen zwei bis elf gilt weiter."],
 ["Karte 1. Die Liste [[punkte|punkte]] hat drei Elemente. Die Schleife liest du so: für jedes [[p|p]] in [[punkte|punkte]].",
  "Der Rumpf läuft dreimal. Beim ersten Mal ist [[p|p]] die 7, dann die 3, dann die 9. Jedes Mal zeigt [[print|print]] den Wert plus 1: erst 8, dann 4, dann 10.",
  "Merke dir: [[p|p]] ist der Wert, nicht der Platz in der Liste."],
 ["Karte 2 berechnet den Durchschnitt. Vor der Schleife steht [[summe|summe]] bei 0. In jedem Durchlauf kommt das aktuelle [[n|n]] dazu.",
  "Nach der Schleife teilst du die Summe durch [[len(noten)|len von noten]]. [[len|len]] ist die Zahl der Elemente, hier 5.",
  "Die Summe ist 12, und 12 geteilt durch 5 ergibt 2,4. Die Ausgabe zeigt [[Durchschnitt: 2.40|Durchschnitt: zwei Komma vier null]], immer mit zwei Nachkommastellen."],
 ["Karte 3 füllt eine Liste. [[zahlen = []|zahlen gleich eckige Klammer auf, eckige Klammer zu]] legt eine leere Liste an.",
  "Mit [[zahlen.append(5)|zahlen punkt appänd von fünf]] kommt die 5 hinten dran. Dann kommt die 2, wieder hinten.",
  "Die Ausgabe ist die Liste 5, 2. Ein Aufruf hängt genau einen Wert an. Eingaben und Würfe sammelst du genauso, in einer Schleife."],
 ["Karte 4 sucht den kleinsten Wert. Du merkst dir den bisher kleinsten und ersetzt ihn, wenn ein kleinerer kommt.",
  "Der Merker [[kleinste|kleinste]] beginnt mit dem ersten Element, [[werte[0]|werte null]]. Nie mit einer festen Zahl wie 0.",
  "In der Schleife fragt die Bedingung: [[w < kleinste|w kleiner kleinste]]? Nur dann wird ersetzt. Bei 5, 3, 8, 1, 9, 2 wird der Merker erst 3, dann 1. Am Ende zeigt [[print|print]] die 1.",
  "Die Liste braucht mindestens ein Element, sonst meldet [[werte[0]|werte null]] einen [[IndexError|Index-Error]]. Den größten Wert findest du gespiegelt, mit dem Größer-Zeichen."],
]

SZENEN = [
 "Vier Karten nebeneinander: 1 Schleife über eine Liste, 2 Mittelwert, 3 Liste füllen, 4 Merker; blass dahinter die Termine 02 bis 11.",
 "Karte 1: Code punkte = [7, 3, 9], for p in punkte, print(p + 1); die Liste als drei Fächer, p springt von Fach zu Fach; Ausgabe 8, 4, 10; Hinweis: p ist der Wert, nicht der Platz.",
 "Karte 2: Code mit noten, summe, for n in noten, schnitt = summe / len(noten), print; die Summe wächst 2, 3, 6, 8, 12; Rechnung 12 / 5 = 2,4; Ausgabe Durchschnitt: 2.40.",
 "Karte 3: Code zahlen = [], zahlen.append(5), zahlen.append(2), print(zahlen); die Liste wächst von leer über [5] zu [5, 2]; Ausgabe [5, 2].",
 "Karte 4: Code werte, kleinste = werte[0], for w in werte mit if w < kleinste; der Merker springt von 5 auf 3 und auf 1; Ausgabe 1; Hinweis: leere Liste gibt IndexError.",
]
