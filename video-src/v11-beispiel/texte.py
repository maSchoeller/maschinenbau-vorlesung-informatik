"""Sprechertext Termin 11, Video 2: Noch einmal und Bestwert (Quelltext mit Markup)."""
SRC = [
 ["Dein Spiel ist eine Funktion: [[spiel|spiel]]. Sie zeigt selbst Gewonnen oder Verloren und gibt die Zahl der Versuche zurück.",
  "Jetzt fehlt das Hauptprogramm. Es soll das Spiel wiederholen, solange du ja sagst. Nach jedem Spiel zeigt es den Bestwert. Das sind die wenigsten Versuche in einer Runde."],
 ["Erst der Plan. Am Anfang stehen zwei Startwerte. [[bestwert|bestwert]] beginnt bei 1000. [[weiter|weiter]] beginnt bei [[\"ja\"|ja in Anführungszeichen]].",
  "Dann kommt die Schleife. Sie läuft, solange [[weiter == \"ja\"|weiter ist gleich ja]] gilt.",
  "Im Rumpf ruft das Hauptprogramm [[spiel()|spiel]] auf. Die Zahl der Versuche landet in [[anzahl|anzahl]].",
  "Dann die Entscheidung: Ist [[anzahl < bestwert|anzahl kleiner als bestwert]]? Wenn ja, wird [[anzahl|anzahl]] der neue [[bestwert|bestwert]]. Wenn nein, passiert nichts. Diese Entscheidung hat nur einen Weg.",
  "Danach zeigt der Plan den Bestwert und fragt: Noch einmal? Die Antwort kommt in [[weiter|weiter]]. Dann springt der Pfeil zurück zur Raute."],
 ["Aus dem Plan wird Code, Zeile für Zeile. Die Funktionen stehen schon darüber.",
  "Zwei Startwerte, dann die Schleife mit [[while|weil]]. Der Rumpf ist eingerückt.",
  "[[spiel()|spiel]] liefert die Versuche, [[if|if]] vergleicht, und [[print|print]] zeigt den Bestwert.",
  "Die letzte Zeile liest [[weiter|weiter]] mit [[input|input]]. Das bleibt Text, darum steht kein [[int|int]] davor."],
 ["Ein Lauf mit drei Spielen. Im ersten Spiel brauchst du 2 Versuche. Der Bestwert ist 2.",
  "Das zweite Spiel dauert 3 Versuche. Die 3 ist nicht kleiner als 2, der Bestwert bleibt 2.",
  "Im dritten Spiel triffst du gleich. Das ist [[1|ein]] Versuch, und der Bestwert wird 1. Du sagst nein, und das Programm endet."],
 ["Die Falle: Der Startwert von [[bestwert|bestwert]] ist 0.",
  "Du gewinnst in 2 Versuchen. Das Programm fragt: Ist 2 kleiner als 0? Nein. Kein Spiel hat weniger als 0 Versuche. Der Bestwert wird nie ersetzt.",
  "Es steht Bestwert 0 da, obwohl du gewonnen hast. Der Startwert muss größer sein als jede Versuchszahl. Darum steht dort 1000."],
]

SZENEN = [
 "Oben ein Hinweis, dass spiel() schon da ist und die Versuche zurückgibt; drei Aufgaben des Hauptprogramms als Liste: Spiel wiederholen, solange ja; Zahl der Versuche merken; Bestwert zeigen.",
 "Der Plan des Hauptprogramms baut sich auf: Start, bestwert = 1000, weiter = ja, die Raute weiter == ja, der Aufruf anzahl = spiel(), die Entscheidung anzahl < bestwert mit nur einem Weg, Ausgabe bestwert, Eingabe weiter, der Pfeil zurück zur Raute.",
 "Der Code mit sieben Zeilen, jede Zeile mit einer Notiz zum Plansymbol: Startwerte, Schleife, Aufruf, Vergleich, Ausgabe, Eingabe als Text.",
 "Eine Tabelle mit drei Spielen: Zahl, Tipps, Versuche, der Vergleich mit dem Bestwert und der Bestwert danach (2, 2, 1).",
 "Der Code mit bestwert = 0, rot markiert; ein Lauf mit 2 Versuchen zeigt Bestwert: 0; Hinweis: 2 < 0 stimmt nie; zum Schluss der richtige Startwert 1000.",
]
