"""Sprechertext Termin 13, Video 3: Würfelstatistik Schritt für Schritt (Plan, Zählliste, Code, von Hand gezählt, die Falle haeufigkeit[w], die Ausgabe mit i + 1) (Quelltext mit Markup)."""
SRC = [
 ["Du hast sieben Würfe in der Liste [[wuerfe|würfe]]. Das Programm soll zeigen, wie oft jede Augenzahl vorkam.",
  "Dafür brauchst du sechs Zähler, einen für jede Augenzahl. Statt sechs Namen nimmst du eine Liste mit sechs Nullen: [[haeufigkeit|häufigkeit]]."],
 ["Der Plan hat vier Teile. Erst die Liste der Würfe. Dann die Zählliste mit sechs Nullen.",
  "Dann eine Schleife über die Würfe. Der Wurf [[w|w]] erhöht den Platz [[w - 1|w minus eins]], denn Platz 0 zählt die Einsen.",
  "Zuletzt eine zweite Schleife über die Plätze, die die Zeilen ausgibt. Zwei Schleifen: erst zählen, dann ausgeben."],
 ["Aus dem Plan wird Code, Zeile für Zeile. Die ersten zwei Zeilen sind die Liste der Würfe und die Zählliste.",
  "Die erste Schleife heißt [[for w in wuerfe|for w in würfe]]. Im Rumpf steht [[haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1|häufigkeit, eckige Klammer w minus eins, gleich häufigkeit, eckige Klammer w minus eins, plus eins]].",
  "Die zweite Schleife läuft mit [[i|i]] über die Indizes: [[range(len(haeufigkeit))|range von len von häufigkeit]]. Im Rumpf steht die Ausgabe."],
 ["Wir zählen von Hand. Am Anfang stehen überall Nullen. Der erste Wurf ist eine 2. Sie zählt Platz 1.",
  "Dann kommt eine 5, sie zählt Platz 4. Dann wieder eine 2, der Platz 1 steht jetzt auf 2. Dann die 6 auf Platz 5, die 1 auf Platz 0, noch eine 2 und eine 5.",
  "Am Ende steht da: 1, 3, 0, 0, 2, 1. Die Zahl an Platz 1 ist 3, denn die 2 kam dreimal vor."],
 ["Die Falle: Du schreibst [[haeufigkeit[w]|häufigkeit, eckige Klammer w]] statt [[haeufigkeit[w - 1]|häufigkeit, eckige Klammer w minus eins]].",
  "Bei der 2 geht das noch. Bei der 6 aber suchst du den Platz 6. Die Liste hat nur die Plätze 0 bis 5.",
  "Python meldet einen [[IndexError|Index-Error]]: list index out of range. Eine 6 braucht den Platz 5."],
 ["Jetzt die Ausgabe. Die zweite Schleife zeigt für jeden Platz eine Zeile. Der Index [[i|i]] beginnt bei 0, die Augenzahl bei 1.",
  "Darum steht in der Ausgabe [[i + 1|i plus eins]]. Ohne das Plus eins fängt die Zählung bei null an, und die Zeilen stimmen nicht.",
  "Das Ergebnis: 1 kam einmal vor, die 2 dreimal, die 3 und die 4 keinmal, die 5 zweimal und die 6 einmal."],
]

SZENEN = [
 "Oben die Liste wuerfe = [2, 5, 2, 6, 1, 2, 5] als sieben Würfel-Felder; darunter sechs Zähler-Felder für 1 bis 6, zusammengefasst als haeufigkeit = [0, 0, 0, 0, 0, 0].",
 "Der Plan als vier Kästen mit Pfeilen: wuerfe, haeufigkeit, Schleife über die Würfe mit haeufigkeit[w - 1] plus 1, Schleife über die Plätze mit Ausgabe; Hinweis: erst zählen, dann ausgeben.",
 "Der Code mit sechs Zeilen baut sich auf; die Zeilen sind farbig dem Plan zugeordnet: Liste, Zählliste, Zählschleife, Ausgabeschleife.",
 "Eine Tabelle mit den Spalten Wurf, Platz und der Zählliste nach jedem Wurf: 2, Platz 1; 5, Platz 4; 2, 1; 6, 5; 1, 0; 2, 1; 5, 4; Endstand 1, 3, 0, 0, 2, 1.",
 "Der Code mit haeufigkeit[w] in rot; die Fächer 0 bis 5 und ein gestricheltes Fach 6 mit Fragezeichen; die Meldung IndexError: list index out of range; Hinweis: eine 6 braucht den Platz 5.",
 "Die Ausgabe mit sechs Zeilen 1: 1 mal bis 6: 1 mal wird gezeigt; die Stelle i + 1 im Code ist markiert; daneben i gleich 0 bis 5 und die Augenzahl 1 bis 6.",
]
