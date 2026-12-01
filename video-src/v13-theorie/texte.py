"""Sprechertext Termin 13, Video 1: Wem glaubst du? (Testdaten, das Verfahren antwortet immer, Ergebnis prüfen, Tutor der App) (Quelltext mit Markup).
Keine Produktnamen. Das Video gehört hinter die Vorhersage „Stimmt die Antwort?“ der Lerneinheit (Szene 3 löst sie auf)."""
SRC = [
 ["Ein Verfahren lernt aus Beispielen. Wie gut ist es? Das prüfst du mit Liedern, die es nicht gelernt hat. Das sind die Testdaten.",
  "Wir nehmen dieselben 8 Testlieder und drei Datensätze. Mit dem ersten Datensatz stimmen 8 von 8. Mit dem zweiten stimmen 5 von 8. Mit dem dritten stimmen 7 von 8.",
  "Dasselbe Verfahren, dieselben Lieder, aber andere Beispiele. Die Beispiele bestimmen das Ergebnis mit.",
  "Mehr Beispiele helfen nur, wenn sie das ganze Feld abdecken und richtig eingeordnet sind."],
 ["Jetzt ein Lied mit Tempo 10 und Lautstärke 0. In seiner Nähe liegt kein einziges Beispiel.",
  "Das Verfahren antwortet trotzdem: Lernen. Es zeigt keine Warnung und sagt nicht, wie sicher es ist.",
  "Ob die Antwort hier stimmt, kann niemand sagen. Das Verfahren klingt genauso bestimmt wie überall sonst.",
  "Auch ein Sprachmodell formuliert flüssig, wenn die Antwort falsch ist. Wie sicher etwas klingt, sagt nichts darüber, ob es stimmt."],
 ["Jemand fragt eine KI: Welcher Wert steht in [[punkte[3]|punkte, eckige Klammer drei]], wenn [[punkte|punkte]] die Liste 7, 3, 9, 4 ist? Die Antwort klingt sicher: Das ist das dritte Element, also 9.",
  "Stimmt das? Du musst es nicht glauben. Du kannst es prüfen. Führe [[print(punkte[3])|print von punkte, eckige Klammer drei]] aus.",
  "Es erscheint die 4. Der Index beginnt bei 0, die 3 ist darum das vierte Element. Die Antwort war falsch, und sie klang sicher.",
  "Das war der erste Weg: selbst ausführen. Der zweite: einen Grenzfall probieren. Der dritte: von Hand nachrechnen oder eine zweite Quelle fragen."],
 ["Auch der Tutor in der App ist ein Sprachmodell. Er gibt Hinweise statt fertiger Lösungen. Und er kann sich irren.",
  "So nutzt du ihn gut: Erst selbst versuchen. Dann fragen, warum, und nicht, gib mir den Code. Dann die Antwort mit einem eigenen Beispiel ausführen.",
  "Passwörter und persönliche Daten schreibst du nicht in eine Anfrage. Die Fragen gehen an einen Anbieter in den [[USA|U S A]]. Den Tutor nutzt du mit einem Konto.",
  "Code, den du nur kopierst, fehlt dir in der Klausur im Kopf."],
]

SZENEN = [
 "Drei Datensätze als kleine Felder mit Punkten, daneben dieselben 8 Testlieder; Ergebnis je Datensatz: 8 von 8, 5 von 8, 7 von 8 als Balken; Merksatz: Die Beispiele bestimmen das Ergebnis mit.",
 "Ein Feld mit Tempo und Lautstärke, Beispiele links unten und oben rechts, ein Lied bei Tempo 10, Lautstärke 0 weit weg von allen; Antwort Lernen ohne Warnung; Hinweis: klingt sicher, sagt nichts.",
 "Frage an die KI mit der Liste 7, 3, 9, 4 und der Antwort 9 (am Ende durchgestrichen); darunter Code print(punkte[3]) mit Ausgabe 4; die drei Wege zum Prüfen als Karten.",
 "Drei Schritte für den Tutor: erst selbst versuchen, dann fragen warum, dann am eigenen Beispiel ausführen; daneben ein Kasten: nicht in die Anfrage, Passwörter und persönliche Daten; Merksatz zum Kopieren.",
]
