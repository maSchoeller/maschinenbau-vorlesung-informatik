"""Sprechertext Termin 05, Video „Roboter im Lager“: Befehle, Schleife, Fehlermeldung (Quelltext mit Markup)."""
SRC = [
 ["Das ist ein Lager, von oben gesehen. Die grauen Felder sind Regale, dort kann niemand fahren. Der Karton ist ein Paket, das [[Z|Zett]] ist das Ziel.",
  "Der Roboter schaut immer in eine Richtung. Die Gabel zeigt, wo vorn ist. Hier schaut er nach rechts.",
  "Du steuerst ihn mit deinem Programm. Die erste Zeile holt die Befehle. Sie steht in jeder Aufgabe schon da."],
 ["`vor()` fährt genau ein Feld nach vorn. Jetzt steht er auf dem Paket.",
  "`nimm()` hebt das Paket auf.",
  "`links()` dreht ihn eine Vierteldrehung nach links. Er fährt dabei nicht.",
  "Mit `vor()` geht es ein Feld weiter.",
  "`rechts()` dreht ihn nach rechts, wieder auf der Stelle.",
  "`ablegen()` stellt das Paket auf sein Feld. Hier ist das gleich das Ziel."],
 ["Jetzt du. Der Roboter führt diese 4 Befehle aus.",
  "Wo steht er am Ende: auf Feld A, B oder C? Halte das Video kurz an und überleg.",
  "Er fährt 2 Felder und dreht sich dann nur. Erst das letzte `vor()` bringt ihn nach unten.",
  "Richtig ist also B."],
 ["Nun ein langer Gang. Der Roboter soll 5 Felder geradeaus fahren.",
  "Du kannst fünfmal `vor()` untereinander schreiben. Das funktioniert.",
  "Kürzer geht es mit einer Schleife: [[for i in range(5):|fohr i in rehndsch von fünf]]. Darunter steht eingerückt `vor()`.",
  "Die Schleife läuft fünfmal durch, und jedes Mal fährt er ein Feld. Gleiche Fahrt, 2 Zeilen."],
 ["Ein typischer Fehler: Du verzählst dich und schreibst [[range(6)|rehndsch von sechs]].",
  "Fünfmal geht es gut. [[Beim 6. Mal|Beim sechsten Mal]] steht ein Regal vor ihm.",
  "Die Meldung heißt: [[RoboterFehler: Vor dem Roboter steht ein Regal (Spalte 7, Zeile 2).|Roboterfehler. Vor dem Roboter steht ein Regal. Spalte sieben, Zeile zwei.]]",
  "Spalte und Zeile zeigen, wo das Regal steht. Gezählt wird ab 1, von links oben.",
  "Das Programm hält hier an, der Rest läuft nicht mehr. Zähl die freien Felder nach und ändere dann die Zahl."],
]

SZENEN = [
 "Lager von oben mit Regalen, Paket, Ziel und Roboter; Etiketten; Zeile from roboter import *.",
 "Programm links, Lager rechts; der Roboter führt Zeile für Zeile vor, nimm, links, vor, rechts, ablegen aus.",
 "Vorhersagefrage: vor, vor, rechts, vor; Felder A, B, C; Auflösung mit Fahrt, richtig ist B.",
 "Gang: links fünfmal vor(), rechts dieselbe Fahrt mit for i in range(5); beide werden abgefahren.",
 "range(6) im selben Gang: beim sechsten vor() Regal; echte Meldung; Spalte und Zeile markiert.",
]
