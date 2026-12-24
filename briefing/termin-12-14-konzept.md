# Termin 11 bis 13 · Konzept mit den Entscheidungen vom 2026-11-28

> Stand vor dem Umbau auf 22 Termine (`umbau-22-termine.md`): Termin 11 bis 13 (V11 bis V13) in diesem Text sind heute Termin 12 bis 14 (V12 bis V14). Die Videonamen `v11-*` bis `v13-*` gelten weiter.

Rahmen aus `kurs.yaml` (2. Semester, nach rund drei Monaten Praxisphase):

| Termin | Theorie | Programmieren |
|---|---|---|
| 11 | T7 Auffrischer Pflichttheorie (1) | P6 Auffrischer (2), P7 Listen, Teil 1 (1) |
| 12 | T8 Wie funktioniert KI?, Teil 1 und 2 (2) | P7 Listen, Teil 2 und 3 (2) |
| 13 | T8 Wie funktioniert KI?, Teil 3 (1) | P7 Listen, Teil 4 bis 6 (3) |

Stand vorher (Ende 1. Semester, Termin 10): alle Konstrukte bis Zahlenraten (Verzweigungen, `while`, `for` mit `range` und Schrittweite, Schleife in Schleife, Funktionen mit Parametern und `return`, `return` im Zweig, lokale Namen, `str`, `bool`, Umwandlung, Text mit `+`, `%`, `import random`, `random.randint`, `round(x, 2)`, `type()`, `bauteil3d`). Das Spiel Zahlenraten ist in Funktionen gegliedert (`hinweis(geraten, geheim)`, `spiel()`); der Knopf „Meinen Code laden“ (`data-start-aus`) kann Code aus einer anderen Lektion holen (`V10:w-stufe4`). Training 10 war freiwillig; der Auffrischer in Termin 11 übernimmt, was fehlt.

# Entscheidungen des Dozenten (2026-11-28)

1. **Umfang:** Termin 11 bis 13 werden zusammen geplant und gebaut.
2. **P6 Auffrischer (Termin 11, 2 Blöcke): Zahlenraten wieder starten.** Das eigene Zahlenraten laden (aus Termin 10) oder die Musterlösung nehmen, lesen und erklären, dann geführt ausbauen (begrenzte Versuche, „Noch einmal?“, Bestwert). Dabei kommen `if`, `while`, `for`, Funktionen und `random` wieder vor.
3. **T7 Auffrischer (Termin 11, 1 Block): Rechenthemen T2 bis T5, klausurnah.** Wahrheitstabelle, binär und hex umrechnen, XOR auf Papier, Datentyp und Wertebereich, `0.1 + 0.2`. Als gemischtes Quiz plus Papieraufgaben.
4. **P7 Listen (6 Blöcke): Grundlagen und eigene Schleifen.** Liste anlegen, Index ab 0, `len`, `append`, `for x in liste` und `for i in range(len(liste))`, Summe, Minimum und Maximum erst selbst mit einer Schleife, danach `sum`, `min`, `max` als Abkürzung, Liste als Parameter und Rückgabe, 3D: gestufte Welle aus einer Liste. **Nicht:** Slices, `sort`/`sorted`, `in`, `remove`, `pop`, List Comprehension.
5. **Beispielwelt Listen: Spiele und Messwerte.** Punktestände, Würfelstatistik (Häufigkeit je Augenzahl), Noten, Tagestemperaturen; dazu die 3D-Welle aus einer Liste von Durchmessern. Bereitet Messwerte (P8) und Schiffe versenken (P10) vor.
6. **T8 Wie funktioniert KI? (3 Blöcke, Tiefe „verstehen“):** (1) Aus Beispielen lernen statt Regeln schreiben, Baustein „nächster Nachbar“ (Punkte einordnen). (2) Sprachmodelle sagen das nächste Wort voraus, Baustein mit Wort-Wahrscheinlichkeiten, warum sie sich irren (Halluzination). (3) KI verantwortlich nutzen: Grenzen, Daten, Ergebnis prüfen; Bezug zum Tutor der App. In der Klausur nur Verständnisfragen.

# Vorschlag: Aufteilung der Listen über die drei Termine

Damit die Zuschnitte zusammenpassen; im Zuschnitt verfeinerbar, aber jedes Konstrukt wird genau einmal eingeführt:

| Teil | Termin | Inhalt |
|---|---|---|
| 1 | 11 | Liste anlegen (`punkte = [7, 3, 9]`), Index ab 0, `len`, ein Element lesen und ändern, `IndexError` lesen |
| 2 | 12 | `for x in liste`: alle Elemente durchgehen, selbst aufsummieren, Mittelwert |
| 3 | 12 | Liste füllen mit `append` (Eingaben, Würfe), Minimum und Maximum selbst suchen |
| 4 | 13 | `for i in range(len(liste))`: Index-Schleife, Elemente ändern; Würfelstatistik mit einer Zählliste `[0, 0, 0, 0, 0, 0]` |
| 5 | 13 | Liste als Parameter und Rückgabe (`def mittelwert(werte)`), danach `sum`, `min`, `max` als Abkürzung |
| 6 | 13 | 3D: gestufte Welle aus einer Liste von Durchmessern. Nicht mit `bauteil3d.welle()` (braucht Paare, also Tupel), sondern mit einer Schleife: je Durchmesser ein `zylinder(d, laenge)`, mit `verschiebe(…, 0, 0, z)` aufeinandergesetzt und mit `vereinige` verbunden |

# Was weiter gilt

Alle Festlegungen aus den Zuschnitten von Termin 02 bis 10 (Stationsreihenfolge, drei gestufte Tipps, Grenzfall in jeder Aufgabe, höchstens 28 Minuten je Block verplant, Pausen nicht in der App, drei Bausteine je Termin, Vermutung vor der Auflösung, Quiz mischbar, 1 bis 2 Knobelaufgaben, Training rund 45 Minuten Pflicht mit Warm-up im nächsten Termin, PAP zuerst bei neuem Ablauf, drei Klausurformen in jedem Termin). Python-Umfang laut `KONZEPT.md`: keine Dictionaries, Tupel, `try/except`, List Comprehension, `break`/`continue`/`while True:`, `global`, `//`.
