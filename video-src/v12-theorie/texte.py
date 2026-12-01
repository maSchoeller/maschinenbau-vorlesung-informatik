"""Sprechertext Termin 12, Video 1: Beispiele sind die Regel (nächster Nachbar mit Playlist, Mini-Sprachmodell, Halluzination) (Quelltext mit Markup)."""
SRC = [
 ["Eine Playlist-App soll Lieder sortieren: Lernen oder Sport. Eine Regel von Hand passt schon bei zwei Zahlen nicht für alle Lieder.",
  "Besser: Du zeigst dem Rechner Lieder, die ein Mensch eingeordnet hat. Das sind die Trainingsdaten.",
  "Tempo und Lautstärke sind die Merkmale, Lernen oder Sport ist die Klasse. So finden viele [[KI|Ka I]]-Verfahren Muster."],
 ["Jedes Lied ist ein Punkt: das Tempo nach rechts, die Lautstärke nach oben.",
  "Ein neues Lied hat Tempo 7 und Lautstärke 6. Es bekommt die Klasse des nächsten Beispiels.",
  "Nächster heißt: kleinster Abstand, die Luftlinie. Liegen zwei Punkte 3 nach rechts und 4 nach oben auseinander, ist der Abstand 5.",
  "Hier ist es Beispiel 9, Abstand 0,91. Der Vorschlag lautet Sport."],
 ["Das Ergebnis ist nur so gut wie die Beispiele. Beispiel 10 ist ein langsames Lied, das aus Versehen bei Sport gelandet ist.",
  "Ein neues Lied hat Tempo 3 und Lautstärke 6. Der nächste Nachbar ist Beispiel 10, Abstand 0,41. Der Vorschlag lautet Sport, und das ist falsch.",
  "Besser fragst du die drei nächsten und zählst die Mehrheit: Sport, Lernen, Lernen. Das ergibt Lernen.",
  "Echte Systeme nutzen viel mehr Beispiele und viele Merkmale. Das Prinzip bleibt."],
 ["Die Tastatur am Handy schlägt das nächste Wort vor. Ein Sprachmodell sagt das nächste Wort voraus, Wort für Wort.",
  "Unser Mini-Modell hat sechs ausgedachte Sätze gelesen und schaut nur auf das letzte Wort. Echte Modelle schauen auf viel mehr Text.",
  "Es zählt. Auf [[ist|ist]] folgt dreimal [[die|die]] und dreimal [[eine|eine]]. Das sind 3 von 6, also 50 Prozent. Wahrscheinlichkeit heißt: Anzahl durch Summe."],
 ["Auf [[von|von]] folgen drei Länder, je 1 von 3.",
  "Das Modell kennt die Stadt davor nicht. So kann ein Satz entstehen wie: Rom ist die Hauptstadt von Deutschland.",
  "Das klingt flüssig und ist falsch. Das nennt man Halluzination. Das Modell wählt das wahrscheinliche Wort und prüft nicht, ob es stimmt.",
  "Ab Rom sind vier Sätze möglich. Zwei sind falsch, ein Drittel."],
 ["Merke dir: Wahrscheinlich ist nicht wahr. Was ein Sprachmodell sagt, prüfst du selbst."],
]

SZENEN = [
 "Links die Regel mit if und zwei Zahlen, ein Lied passt nicht; rechts zehn Lieder als Punkte im Feld mit Tempo nach rechts und Lautstärke nach oben, blau Lernen, rot Sport; Beschriftung Trainingsdaten, Merkmale, Klasse.",
 "Das Feld mit den zehn Beispielen; ein neues Lied bei Tempo 7 und Lautstärke 6; eine Linie zum nächsten Beispiel Nr 9 mit Abstand 0,91; daneben ein Dreieck 3, 4, 5; Vorschlag Sport.",
 "Das Feld mit Beispiel 10 gelb markiert (falsch einsortiert); ein neues Lied bei 3 und 6, Linie zu Nr 10 mit 0,41, Vorschlag Sport und falsch; dann drei Linien zu Nr 10, Nr 1 und Nr 4 und die Stimmen Sport, Lernen, Lernen: Lernen.",
 "Sechs Sätze untereinander, drei über Hauptstädte, drei über große Städte; Pfeile von ist zu die und eine; Anteile je 3 von 6 gleich 50 Prozent; Hinweis: ausgedachte Sätze.",
 "Die Zählung nach von mit drei Ländern, je 1 von 3; der Satz Rom ist die Hauptstadt von Deutschland wird gezogen und als stimmt nicht markiert; vier mögliche Sätze ab Rom mit Anteilen, zwei falsche gleich ein Drittel.",
 "Schlusskarte: Wahrscheinlich ist nicht wahr; Sprachmodelle können sich irren; was sie sagen, prüfst du.",
]
