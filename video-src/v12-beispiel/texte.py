"""Sprechertext Termin 12, Video 3: Vorgerechnet: Durchschnitt Schritt für Schritt (Noten in einer Liste, Plan, for über die Liste, Probe, Grenzfall mit einem Element) (Quelltext mit Markup)."""
SRC = [
 ["Die Aufgabe: Die Noten einer Klausur stehen in einer Liste, 2, 1, 3, 2 und 4. Das Programm soll den Durchschnitt ausgeben.",
  "Die erste Zeile mit der Liste bleibt, wie sie ist. Die Tests setzen eigene Listen ein."],
 ["Erst der Plan. Die erste Operation legt die Noten an. Dann startet die Summe bei 0.",
  "Dann kommt die Raute [[n in noten|n in noten]]. Sie fragt: Gibt es noch ein Element? Bei ja läuft der Rumpf: Die Summe wächst um [[n|n]], und der Pfeil führt zurück. Bei nein geht es weiter.",
  "Nach der Schleife teilst du die Summe durch die Zahl der Noten. Dann kommt die Ausgabe."],
 ["Jetzt der Code, Symbol für Symbol. Aus der Raute wird [[for n in noten|fohr n in noten]]. Du liest es: für jedes [[n|n]] in [[noten|noten]].",
  "Im Rumpf steht [[summe = summe + n|summe gleich summe plus n]], eingerückt.",
  "Nach der Schleife kommt [[schnitt = summe / len(noten)|schnitt gleich summe geteilt durch len von noten]], ohne Einrückung. Zuletzt die Ausgabe mit zwei Nachkommastellen."],
 ["Die Probe mit allen fünf Noten. Im ersten Durchlauf ist [[n|n]] die 2, und die Summe ist 2. Dann die 1, die Summe ist 3. Dann die 3, die Summe ist 6. Dann die 2, die Summe ist 8. Dann die 4, die Summe ist 12.",
  "Die Liste ist durch. 12 geteilt durch 5 ergibt 2,4. Das Programm zeigt [[Durchschnitt: 2.40|Durchschnitt: zwei Komma vier null]]."],
 ["Der Grenzfall: eine Liste mit nur einer Note, zum Beispiel 5.",
  "Die Schleife läuft genau einmal. Die Summe ist 5, die Zahl der Noten ist 1, und 5 geteilt durch 1 ergibt 5. Die Ausgabe ist [[Durchschnitt: 5.00|Durchschnitt: fünf Komma null null]].",
  "Eine leere Liste kommt in den Aufgaben nicht vor. Die Schleife liefe nie, und [[len|len]] wäre 0. Das gäbe einen [[ZeroDivisionError|Zero-Division-Error]]."],
]

SZENEN = [
 "Eine Liste noten = [2, 1, 3, 2, 4] als fünf Fächer; daneben der Auftrag: Durchschnitt ausgeben, Beispiel Durchschnitt: 2.40; Hinweis: Zeile 1 nicht ändern.",
 "Der Plan baut sich auf: noten = [2, 1, 3, 2, 4], summe = 0, Raute n in noten?, Rumpf summe = summe + n mit Pfeil zurück; nein: schnitt = summe / len(noten), Ausgabe.",
 "Links der Plan klein, rechts der Code: noten = ..., summe = 0, for n in noten:, eingerückt summe = summe + n, dann schnitt = summe / len(noten) und print; die drei Stellen vor, im und nach der Schleife werden farbig markiert.",
 "Eine Tabelle mit den Spalten n und summe füllt sich: 2, 2; 1, 3; 3, 6; 2, 8; 4, 12; dann 12 / 5 = 2,4; Ausgabe Durchschnitt: 2.40.",
 "Liste [5]: ein Durchlauf, summe 5, len 1, 5 / 1; Ausgabe Durchschnitt: 5.00; Hinweis: die leere Liste kommt nicht vor, sonst ZeroDivisionError.",
]
