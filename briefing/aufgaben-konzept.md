# Aufgaben je Termin: rund 10, eine Liste

Stand 26.12.2026 · freigegeben und für Termin 01 bis 14 umgesetzt, 15 bis 22 folgen diesen Regeln

## Kurz

Heute stehen auf den 14 Programmierseiten 250 Einträge, je Termin 15 bis 21, verteilt auf vier Gruppen. Künftig sind es 134: je Termin 9 oder 10, eine Liste, Überschrift „Aufgaben“. Die Gruppen fallen weg. Der Schwerpunkt liegt auf der Roboterwelt, der 3D-Welt und echten Python-Programmen.

| Termin | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 | 11 | 12 | 13 | 14 | Summe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| heute | 18 | 17 | 21 | 20 | 19 | 17 | 19 | 19 | 18 | 18 | 17 | 17 | 15 | 15 | 250 |
| künftig | 9 | 9 | 10 | 10 | 10 | 9 | 10 | 10 | 10 | 10 | 9 | 9 | 10 | 9 | 134 |

Ein Teil der alten Einträge waren gar keine Aufgaben, sondern Erklärungen („Genau so oft“), Quizseiten („Auftakt“, „Prüf dich“) und Werkzeugkästen. Daher kommt der Eindruck, dass alles zerstückelt ist.

![Aufgabe 1 mit der Erklärung in der Karte](bilder/aufgabe-mit-erklaerung.png)

## Was dieses Konzept ersetzt

Im Bauplan `briefing/umbau-22-termine.md` standen bis zum 25.12.2026 die Trennung „Im Termin / Zu Hause“, rund 8 Pflichtaufgaben, die alte Freigabe der Lösungen und die feste Reihenfolge in 01 bis 04. In diesen vier Punkten gilt dieses Dokument. Der Bauplan ist angepasst.

## So ist ein Termin aufgebaut

| Baustein | Anzahl | Was das ist |
|---|---|---|
| **Grundlagen** | 3 bis 4 | Leicht, ★1 oder ★2. Der neue Stoff, dazu Plan zeichnen, Plan in Code, Ablauf verfolgen, Fehler finden. Gern auch im Roboterlager. |
| **Roboterwelt** | 2 | ★3 und ★4. Eine davon ist die letzte Aufgabe. |
| **3D-Welt** | 1 bis 2 | Bauen mit dem neuen Stoff. Sobald gerechnet wird, am Bauteil: Volumen, Masse, Tragkraft. |
| **Programme** | 2 bis 3 | Python ohne Kursbefehle: Eingabe, Verarbeitung, Ausgabe in der Konsole. |

Das sind 9 oder 10 Aufgaben. Der Aufbau ist nur intern. Auf der Seite steht eine einzige Liste, grob von leicht nach schwer.

Dazu fünf Regeln:

1. Kommt eine Aufgabe dazu, fällt eine andere weg.
2. Jeder Eintrag ist eine Aufgabe, an der man etwas tut. Eine neue Erklärung steht aufklappbar in der Aufgabe, die sie braucht („Kurz erklärt“), höchstens eine je Aufgabe. Videos stehen zugeklappt am Ende der Aufgabe.
3. Je Termin mindestens eine Klausurform. In drei Terminen hintereinander kommt jede der vier Formen vor.
4. Jedes Programm liest etwas ein und gibt ein Ergebnis aus. Reine Rechenschnipsel zählen nicht als Programm.
5. Keine Aufgabe zweimal, und keine Aufgabe, die man in jedem Lehrbuch findet, wenn sie sich genauso gut mit Roboter oder Bauteil stellen lässt.

## Die 3D-Welt wird ausgebaut

Heute gibt es vier 3D-Aufgaben in 14 Terminen, und bauen kann man nur runde Teile. Wer in einer Schleife baut, muss dafür eine Zeile schreiben, die mit dem Stoff nichts zu tun hat:

```python
reihe = vereinige(reihe, verschiebe(zylinder(10, 30), 25 * i))   # heute
setze(zylinder(10, 30), 25 * i, 0, 0)                            # künftig
```

Zwei neue Kursbefehle genügen: `quader(breite, tiefe, höhe)` und `setze(teil, x, y, z)`. Damit stellt man Teile in die Welt, so wie man den Roboter fahren lässt. `zeige()` ohne Angabe zeigt alles, was steht. Die alten Befehle bleiben gültig.

Worauf es beim Einbauen ankommt: Jeder Lauf beginnt mit einer leeren Welt, sonst steht beim zweiten „Ausführen“ alles doppelt. Eine leere Welt gibt einen verständlichen Hinweis statt eines Fehlers. Ein Quader sitzt mittig auf x und y wie der Zylinder; das erklärt die erste Aufgabe, die ihn braucht.

Alle neuen 3D-Aufgaben für 05 bis 14 und eine für 16 habe ich als Lösung geschrieben, laufen lassen und mit der 3D-Ansicht des Kurses gerendert. Als Aufgabe auf der Kursseite liefen sie noch nicht. Die Programme liegen in `briefing/3d-proben/`.

![Ergebnisse der neuen 3D-Aufgaben](bilder/3d-aufgaben.png)

Noch zu bauen: „Schritt für Schritt“ soll zeigen, wie die Szene mit jedem `setze` wächst. Farben für Bauteile fehlen ebenfalls. Sie wären schön, sind aber nicht nötig.

## Was sich sonst ändert

**Fortschritt.** Alle Aufgaben zählen gleich: „6 von 10 gelöst“. Ein Haken nur bei 10 von 10 wäre falsch. Dann bekämen die Schwächeren nie einen Termin fertig, weil die ★4-Aufgaben jetzt mitzählen. Vorschlag: Ein Termin gilt als geschafft, wenn die Theorie fertig ist und **6 Aufgaben** gelöst sind, egal welche. Die Zahl läuft danach weiter bis 10. Der Preis dafür: Wer will, kann so die Klausurformen auslassen. Eine Zusatzbedingung würde das verhindern, aber die Regel unverständlich machen. In deiner Auswertung siehst du es je Aufgabe.

**Heute-Seite.** Statt „Zu Hause offen“ steht dort „Offene Aufgaben“: die nächsten drei ungelösten aus dem zuletzt gehaltenen Termin, auch wenn er schon geschafft ist. Danach kommen ältere Termine, die noch nicht geschafft sind.

**Lösungen.** Heute öffnen die Lösungen „Im Termin“ am Folgetag und „Zu Hause“ erst beim nächsten Termin. Künftig gilt eine Regel: alle Lösungen ab dem nächsten Termin, spätestens eine Woche nach dem eigenen. Ohne diese Frist blieben sie nach Termin 11 die ganze Praxisphase über zu und nach Termin 22 für immer. Für 01 bis 04 bleiben sie offen, wie sie sind. Du kannst weiterhin je Termin früher freigeben.

**Deine Auswertung.** Die Spalte „Zuhause“ entfällt. Je Konto siehst du, wie viele Programmieraufgaben des Termins gelöst sind; oben stehen die, denen am meisten bis 6 fehlt. Theorieübungen werden getrennt gezählt, heute sind sie dort vermischt.

**Im Raum.** Realistisch schaffen die Langsamen im Termin 4 bis 6 Aufgaben, der Rest ist für daheim. Das sagst du am besten so an. Auf der Seite steht keine Pflichtzahl.

**Theorieseiten.** Sie bleiben. Gekürzt wird nur, was sich dort wiederholt: „Umrechnen“ in Termin 05 von 8 auf 5 Zeilen, das Quiz in 09 von 5 auf 3 Fragen, die Fragen in 12 von 12 auf 7.

## Die Listen, Termin 01 bis 14

„Neu darin“ nennt, was aus gestrichenen Einträgen in die Aufgabe wandert oder an ihr geändert wird. Einige Sterne sind neu vergeben, zum Beispiel beim Kopfrechentrainer von ★2 auf ★3.

### Termin 01 bis 04 (schon gehalten)

Hier würde ich nur streichen und ordnen, keine neuen 3D-Aufgaben. Grundlagen, Programme und zwei Roboteraufträge sind schon da. Neue Aufgaben für gehaltene Termine würden kaum noch bearbeitet, und die Arbeit ist in 05 bis 14 besser angelegt. Die 3D-Welt beginnt damit in Termin 05.

Aufgabenstellungen bleiben, gelöste Aufgaben bleiben gelöst. Angepasst werden nur Einleitungen und Verweise auf gestrichene Stationen. Das vorgerechnete Beispiel steht künftig aufklappbar in „Plan zeichnen“.

| | 01 | 02 | 03 | 04 |
|---|---|---|---|---|
| 1 | Ablauf verfolgen | Ablauf verfolgen | Ablauf verfolgen | Ablauf verfolgen |
| 2 | ★1 Dein erster Plan | ★1 Plan zeichnen | ★2 Plan zeichnen: Freibad | ★2 Plan zeichnen: Sparziel |
| 3 | Lücken füllen | Lücken füllen | ★1 Pizza-Lieferung | ★1 Türcode |
| 4 | ★1 Vom Plan zum Programm | ★1 Jacke oder T-Shirt | Lücken: Schere-Stein-Papier | Lücken: Monat eintragen |
| 5 | ★2 Fehler finden | ★2 Fehler finden: Achterbahn | ★1 Wahrheitstabelle | ★2 Plan in Code: Summe bis n |
| 6 | ★2 Plan in Code | ★2 Plan in Code: Zahlenraten | ★2 Plan in Code: Würfelglück | ★2 Fehler finden: 1 bis n |
| 7 | ★3 Sparziel | ★3 Kinoticket | ★3 Grenzen testen | ★3 Endet die Schleife sicher? |
| 8 | ★3 Roboter: Lieferung um die Ecke | ★3 Roboter: Liegt da was? | ★3 Zahlenraten mit Hinweis | ★3 PIN mit drei Versuchen |
| 9 | ★4 Roboter: Zwei Pakete, ein Greifer | ★4 Roboter: Umleitung | ★3 Roboter: Die richtige Abzweigung | ★3 Roboter: Ende des Tunnels |
| 10 | | | ★4 Roboter: Die enge Stelle | ★4 Roboter: Der kurvige Gang |

Weg in allen vieren: Zeilen ordnen, das erste „Fehler finden“, beide Knobelaufgaben. Außerdem in 01 Kinoabend, Ausgabe vorhersagen, Rechteck; in 02 Gutschein, Paketporto; in 03 Paketporto, Blitzer (übt dasselbe wie „Grenzen testen“), Wellendurchmesser, Schraubenbestellung, Bergbahn; in 04 Wahrheitstabelle, Druck prüfen, Kassenzettel, Münzautomat.

### Termin 05 bis 14

Auftakt, „Prüf dich“ und die Werkzeugkästen entfallen überall. Unter jeder Liste steht, was sonst noch wegfällt.

#### Termin 05: for

| | Art | Aufgabe | Sterne | Neu darin |
|---|---|---|---|---|
| 1 | Grundlage | Kürzer mit for (Roboter) | ★1 | Erklärung zu `for i in range` |
| 2 | Grundlage | Wochenschritte (Lücken) | ★1 | Erklärung zum Aufsummieren |
| 3 | Grundlage | Pakete zählen (Roboter) | ★2 | Erklärung zu `if` ohne `else` |
| 4 | Grundlage | Sparplan (Plan in Code) | ★2 |  |
| 5 | **3D** | Treppe | ★2 | mit `setze` statt `vereinige(verschiebe(…))` |
| 6 | **3D** | Stufenpyramide: Was wiegt sie? | ★3 | **neu**, Stufenzahl eingeben (1 bis 7), bauen, Masse aufsummieren |
| 7 | Programm | Wärmster Tag | ★3 |  |
| 8 | **Roboter** | Slalom | ★3 |  |
| 9 | Programm | Bits einlesen | ★3 |  |
| 10 | **Roboter** | Die größte Lücke | ★4 |  |

Weg: Zähl etwas aus deinem Leben (zu beliebig), Papier falten, Klausurauswertung, Bis zur Wand, Reiskörner.

#### Termin 06: Schleife in Schleife

| | Art | Aufgabe | Sterne | Neu darin |
|---|---|---|---|---|
| 1 | Grundlage | Countdown reparieren (Fehler finden) | ★1 | Erklärung zur Schrittweite |
| 2 | Grundlage | Sitznummern (Ablauf verfolgen) | ★2 | Erklärung zu Schleife in Schleife |
| 3 | Grundlage | Einmaleins-Tafel (Plan zeichnen) | ★2 |  |
| 4 | **3D** | Leiter | ★2 | **neu**, Sprossen mit Schrittweite: `range(30, 271, 40)` |
| 5 | Programm | Dosenpyramide | ★2 |  |
| 6 | **3D** | Säulenhalle mit Dach | ★3 | **neu**, Reihen und Spalten eingeben |
| 7 | **Roboter** | Die Halle streichen | ★3 |  |
| 8 | Programm | Ausflugsbudget | ★4 |  |
| 9 | **Roboter** | Treppe aus Farbfeldern | ★4 |  |

Weg: Säulenreihe in 3D (steckt in der Säulenhalle), Durchläufe zählen, Negativ (schwächster Roboterauftrag), Deine Flagge, Schachbrett, Händedruck-Runde, Pythagoras-Tripel.

#### Termin 07: Funktionen

| | Art | Aufgabe | Sterne | Neu darin |
|---|---|---|---|---|
| 1 | Grundlage | Dreh dich um (Roboter) | ★1 | Erklärung zu `def` |
| 2 | Grundlage | Geh so weit (Roboter) | ★2 | Erklärung zum Parameter |
| 3 | Grundlage | Spielstand (Lücken) | ★1 | Erklärung zu `return` |
| 4 | Grundlage | Funktionsaufruf verfolgen (Ablauf) | ★2 |  |
| 5 | **3D** | Tisch mit vier Beinen | ★2 | **neu**, eine Funktion `bein(x, y)`, vier Aufrufe |
| 6 | Programm | Angebot für Drehteile | ★2 | **neu**, Stückzahl und Maße eingeben, Masse und Materialkosten ausgeben |
| 7 | **3D** | Hantel nach Maß: Was wiegt sie? | ★3 | **neu**, eine Funktion baut, die Funktion für die Masse kommt aus Aufgabe 6 |
| 8 | Programm | Museumskasse (mit Plan) | ★3 | ohne Rabatt |
| 9 | **Roboter** | Hindernisse umfahren | ★3 |  |
| 10 | **Roboter** | Spirale | ★4 |  |

Weg: Was kostet der Ausflug? (dafür das Angebot), Passt die Summe, Primzahlen ohne Rest, Zeit in Sekunden, Hin und zurück, Stromtarif, Wann läuft der Zähler über?.

#### Termin 08: Funktionen, Text und Rest

| | Art | Aufgabe | Sterne | Neu darin |
|---|---|---|---|---|
| 1 | Grundlage | Bonus zu den Punkten (Fehler finden) | ★1 | Erklärung zu `int` und `str` |
| 2 | Grundlage | Zwei Plätze für einen Namen (Ablauf verfolgen) | ★2 | Erklärung zu Namen in Funktionen |
| 3 | Grundlage | Gerade Zahlen zählen (Plan in Code) | ★2 | Erklärung zum Rest mit `%` |
| 4 | Grundlage | Schilder sortieren (Roboter) | ★2 |  |
| 5 | **3D** | Schraube | ★2 | die Funktion gibt weiter ein Teil zurück, `setze` stellt zwei davon auf |
| 6 | Programm | Artikelnummer prüfen | ★2 | „Prüfziffer als Funktion“ mit Eingabe und Meldung |
| 7 | **3D** | Mauer im Verband | ★3 | **neu**, jede zweite Reihe versetzt: `nummer % 2` |
| 8 | **Roboter** | Wegweiser | ★3 |  |
| 9 | Programm | Wecker | ★4 |  |
| 10 | **Roboter** | Kacheln mit Rest | ★4 |  |

Weg: Schaltjahr, Gerecht teilen, Bonuskarte, Quersumme, Vollkommene Zahlen.

#### Termin 09: Zufall und Zerlegen

| | Art | Aufgabe | Sterne | Neu darin |
|---|---|---|---|---|
| 1 | Grundlage | Ein Tipp (Lücken) | ★1 | Erklärung zu `random.randint` |
| 2 | Grundlage | Saugroboter (Roboter) | ★2 |  |
| 3 | Grundlage | Schere, Stein, Papier (Plan zeichnen) | ★2 |  |
| 4 | Grundlage | Der Würfel klemmt (Fehler finden) | ★2 | **neu**, kurz |
| 5 | Programm | Einkauf zerlegen (Plan in Code) | ★2 | Erklärung zum Zerlegen in Funktionen |
| 6 | Programm | Münzwurf-Duell | ★2 |  |
| 7 | **3D** | Zufallsstadt | ★3 | **neu**, 30 Häuser im Maßstab 1:1000, höchstes finden |
| 8 | Programm | Wie oft kommt ein Pasch? | ★3 |  |
| 9 | **Roboter** | Irrfahrt | ★3 |  |
| 10 | **Roboter** | Bunt ohne Nachbarn | ★4 |  |

Weg: Der Zufall entscheidet (zu beliebig), Zahlenraten Teil 1, Würfelraten, Tombola, Hoch ohne Mal, Würfelduell mit Pasch.

#### Termin 10: Zahlenraten

| | Art | Aufgabe | Sterne | Neu darin |
|---|---|---|---|---|
| 1 | Grundlage | Raten, bis es stimmt | ★1 | Erklärung zu `while` mit Eingabe |
| 2 | Grundlage | Versuche zählen | ★2 | Erklärung zum Mitzählen |
| 3 | Grundlage | Dein Spiel verfolgen (Ablauf verfolgen) | ★2 |  |
| 4 | Grundlage | Wärmer, kälter (Roboter) | ★2 |  |
| 5 | **3D** | Palette beladen | ★3 | **neu**, zwei Gründe zum Aufhören: Last und Höhe; Erklärung zu `and` |
| 6 | Programm | Dein Spiel | ★3 |  |
| 7 | Programm | Kopfrechentrainer | ★3 | Erklärung „Noch einmal?“ |
| 8 | Programm | Der Rechner rät (Plan in Code) | ★3 |  |
| 9 | **Roboter** | Immer an der rechten Wand | ★3 |  |
| 10 | **Roboter** | Container an den Platz | ★4 |  |

Weg: Würfeln bis zur Gefahr (den Gedanken übernimmt die Palette), Sieben Versuche, Noch einmal?, Bankautomat.

#### Termin 11: Geheimbotschaften

| | Art | Aufgabe | Sterne | Neu darin |
|---|---|---|---|---|
| 1 | Grundlage | Botschaft einsammeln (Roboter) | ★1 |  |
| 2 | Grundlage | Buchstaben zählen (Plan in Code) | ★2 | Erklärung zu `for zeichen in text` |
| 3 | Grundlage | Ein Buchstabe weiter (Lücken) | ★2 | Erklärung zu `ord` und `chr` |
| 4 | **3D** | Dein Name als Skyline | ★2 | **neu**, A wird 1 hoch, Z wird 26 hoch |
| 5 | Programm | Verschlüsseln und tauschen | ★3 | `verschiebe` selbst schreiben; mit dem Nachbarn tauschen |
| 6 | Programm | Geknackt | ★3 | Geheimtext wird eingegeben |
| 7 | **Roboter** | Fahrplan als Text | ★3 |  |
| 8 | Programm | Schlüssel automatisch finden | ★4 |  |
| 9 | **Roboter** | Geheimer Fahrplan | ★4 |  |

Weg: Löffelsprache, Deine Botschaft, Verschlüsselte Schilder, Bits mit XOR, Schlüsselwort.

#### Termin 12: Auffrischer und Listen

| | Art | Aufgabe | Sterne | Neu darin |
|---|---|---|---|---|
| 1 | Programm | Begrenzte Versuche | ★2 | startet mit dem fertigen Spiel aus Termin 10, zum Wiederreinkommen |
| 2 | Grundlage | Liste verfolgen (Ablauf verfolgen) | ★1 | Erklärung zu Liste und Index |
| 3 | Grundlage | Liste lesen und ändern | ★2 |  |
| 4 | Grundlage | Erster und letzter Messwert (Fehler finden) | ★2 | Durchmesser statt Noten |
| 5 | **3D** | Buchse nach Maßliste | ★2 | **neu**, ein Maß in der Liste ändern, das Teil ändert sich |
| 6 | Grundlage | Noch einmal und Bestwert (Plan zeichnen) | ★2 |  |
| 7 | Programm | Noch einmal und Bestwert: Programm zum Plan | ★3 |  |
| 8 | **Roboter** | Farbtabelle | ★3 |  |
| 9 | **Roboter** | Bestellung ausliefern | ★4 | **neu**, die Liste steuert, wie viele Pakete in welchen Gang kommen |

Weg: Bestand je Gang (fast gleich wie der Auftrag in 13), Auffrischer auf Papier (die Theorieseite frischt schon auf), Einsen zählen, Dein Spiel laden, Dein Spiel verfolgen, Wahrheitstabelle, Bestzeit mit for, Der Schnitt des Computers.

#### Termin 13: Listen durchgehen

| | Art | Aufgabe | Sterne | Neu darin |
|---|---|---|---|---|
| 1 | Grundlage | Liste durchgehen von Hand (Ablauf verfolgen) | ★1 | Erklärung zur Schleife über eine Liste |
| 2 | Grundlage | Würfe sammeln (Lücken) | ★1 | Erklärung zu `append` |
| 3 | Grundlage | Mittlerer Durchmesser (Plan zeichnen) | ★2 | Messreihe statt Noten, Werte werden eingelesen |
| 4 | Grundlage | Das größte Element (Fehler finden) | ★2 | Erklärung zum Merker |
| 5 | Programm | Mittlerer Durchmesser: Programm zum Plan | ★2 |  |
| 6 | **3D** | Bolzen sortieren: Gut oder Ausschuss | ★3 | **neu**, zwei Reihen, gute Maße in eine zweite Liste |
| 7 | Programm | Kleinste und größte Temperatur | ★3 |  |
| 8 | Programm | Die längste Serie | ★3 | Werte werden eingegeben |
| 9 | **Roboter** | Der vollste Gang | ★3 | Zählfunktion ist vorgegeben |
| 10 | **Roboter** | Denselben Weg zurück | ★4 | Schleife rückwärts über die Liste ist vorgegeben, sie kommt erst in 14 |

Weg: Sechsen zählen, Summe verfolgen, Nächstes Wort, Fehler im Durchschnitt, Der zweitgrößte Wert.

#### Termin 14: Listen und Funktionen

| | Art | Aufgabe | Sterne | Neu darin |
|---|---|---|---|---|
| 1 | Grundlage | Zählliste verfolgen (Ablauf verfolgen) | ★1 | Erklärung zur Zählliste |
| 2 | Grundlage | Schwankung | ★1 | Erklärung: Funktion mit einer Liste |
| 3 | Grundlage | Werte über der Grenze (Plan in Code) | ★2 |  |
| 4 | Grundlage | Liste in der Funktion (Ablauf verfolgen) | ★2 | Erklärung zur Schleife über den Index |
| 5 | Programm | Würfelstatistik | ★2 | Anzahl eingeben, der Rechner würfelt, Auszählung ausgeben |
| 6 | **3D** | Welle bauen und wiegen | ★3 | **erweitert**: Bauen wie bisher, dazu eine Funktion für die Masse mit zwei Listen |
| 7 | Programm | Messreihe glätten | ★3 | „Glätten“ mit Eingabe und Ausgabe |
| 8 | **Roboter** | Balkendiagramm | ★3 |  |
| 9 | **Roboter** | Stapel sortieren | ★4 |  |

Weg: Die Liste umdrehen, Plan zur Würfelstatistik, Mittelwert (steht fertig in der Theorie), Funktion von Hand, Fehler in der Würfelstatistik.

## Zuschnitt für Termin 15 bis 22

Das ist der Rahmen für den Bau. Titel und Einzelheiten dürfen sich dabei noch ändern, Zahl und Mischung nicht. Der Theorieteil dieser Termine bekommt Fragen, aber keine Programmieraufgaben.

G = Grundlage, R = Roboter, 3D = 3D-Welt, P = Programm.

| | 15 Messwerte | 16 Raster | 17 Automaten | 18 Schiffe 1 |
|---|---|---|---|---|
| 1 | G ★1 Zeilen einer Datei zählen | G ★1 Raster: ein Feld lesen und ändern | G ★1 Ampel verfolgen (Ablauf) | G ★1 Leeres Meer anlegen und anzeigen |
| 2 | G ★1 Datei in eine Liste lesen | G ★2 Zeile und Spalte (Ablauf) | G ★1 Ampel schalten | G ★2 Ein Schiff setzen |
| 3 | G ★2 Text statt Zahl (Fehler finden) | G ★2 Zeile und Spalte vertauscht (Fehler finden) | G ★2 Drehkreuz (Plan zeichnen) | G ★2 Ein Schuss (Ablauf) |
| 4 | G ★2 Ausreißer überspringen (Plan zeichnen) | G ★2 Raster ausgeben | G ★2 Zustand ohne Ausgang (Fehler finden) | G ★2 Schuss neben das Raster (Fehler finden) |
| 5 | P ★2 Messprotokoll: Mittelwert, Minimum, Maximum | 3D ★2 Höhenkarte | P ★2 Drehkreuz (Plan in Code) | P ★2 Schuss einlesen |
| 6 | 3D ★2 Drehteil aus einer Maßdatei | P ★2 Wochenbericht in eine Datei schreiben | P ★3 Getränkeautomat mit Rückgeld und Abbruch | P ★2 Treffer oder Wasser |
| 7 | P ★3 Ausreißer melden: Programm zum Plan | P ★3 Volle Reihe finden (Plan in Code) | 3D ★3 Baukran: greifen, heben, absetzen | 3D ★3 Das Meer in 3D |
| 8 | P ★3 Zwei Maschinen vergleichen, mit Diagramm | 3D ★3 Hochregal: belegte und freie Plätze | P ★3 Spielablauf: Start, Spiel, Ende | P ★3 Der Computer versteckt ein Schiff, du suchst |
| 9 | R ★3 Messfahrt | R ★3 Lagerplan aufnehmen | R ★3 Suchen, bringen, zurück | R ★3 Zwei Schilder, ein Ziel |
| 10 | R ★4 Wärmekarte | R ★4 Fahren nach Plan | R ★4 Nachtwache | R ★4 Suchgebiet |

| | 19 Schiffe 2 | 20 Schiffe 3 | 21 Schiffe 4 | 22 Klausurtraining |
|---|---|---|---|---|
| 1 | G ★1 Treffer mitzählen | G ★1 Wer macht was? (Code lesen) | G ★1 Testplan für dein Spiel | G ★1 Code lesen: Verzweigung |
| 2 | G ★2 Spielablauf (Plan zeichnen) | G ★2 Restliche Schiffe (Plan in Code) | G ★2 Spielzug (Ablauf) | G ★2 Ablauf verfolgen: Schleife und Raster |
| 3 | G ★2 Spiel endet zu früh (Fehler finden) | G ★2 Munition falsch gezählt (Fehler finden) | G ★2 Spiel des Nachbarn testen | G ★2 Plan zeichnen |
| 4 | G ★2 Fünf Schiffe ohne Doppelte | P ★2 Hauptprogramm mit Zuständen | G ★2 Eine Funktion erklären | G ★2 Fehler finden: Liste |
| 5 | P ★2 Spielen, bis alles versenkt ist | G ★2 Begrenzte Munition | P ★2 Spiel fertigstellen | P ★2 Plan in Code: Zähler |
| 6 | P ★2 Eingabe prüfen, auch schon beschossene Felder | 3D ★3 Ein Schiff aus Bauteilen, längs und quer | P ★3 Bestenliste mit mehreren Werten | P ★3 Plan in Code: Liste und Funktion |
| 7 | 3D ★3 Trefferbild: versenkte Schiffe liegen tiefer | P ★3 Hinweis „nah dran“ | 3D ★3 Siegertreppchen aus der Bestenliste | P ★3 Ein ganzes Programm ohne Hilfe |
| 8 | P ★3 Bestwert in einer Datei merken | R ★3 Bergung nach Plan | R ★3 Zielscheibe malen | 3D ★3 Baugruppe aus einer Stückliste |
| 9 | R ★3 Meer abfahren | P ★4 Schiff der Länge 2 | P ★4 Eigener Ausbau | R ★3 Gemischter Auftrag |
| 10 | R ★4 Klug suchen | R ★4 Ausweichen und bergen | R ★4 Großauftrag | R ★4 Abschlussfahrt |

Zu beachten:

- **Schiffe versenken ist eine Kette.** Wer Termin 18 verpasst, kommt in 19 nicht weiter. Darum startet jeder Termin auf Wunsch mit einem fertigen Zwischenstand. Ab 20 gibt es nur noch die Aufgabe, keine Anleitung Zeile für Zeile.
- **Termin 21 ist auch Puffer.** Fehlt Zeit, entfallen zuerst Bestenliste, Siegertreppchen und eigener Ausbau. Testen, Erklären und der eigene Ausbau lassen sich nicht automatisch prüfen. Diese Aufgaben hakt man selbst ab, und der Haken zählt.
- **Termin 22** nimmt Klausurformen aus dem Vorrat der gestrichenen Aufgaben. Roboter und 3D kommen in der Klausur nicht vor.
- **Neue Roboterbefehle** nur, wo der Stoff sie braucht: in 15 einer zum Messen (Temperatur des Feldes), in 16 zwei für die eigene Position (`zeile()` und `spalte()`). Sie werden wie bisher als Kursbefehle gekennzeichnet.
- **Aufwand dämpfen:** Bei zwei Roboteraufträgen je Termin sind das 16 neue. Ab Termin 18 dürfen sie dasselbe Lager wiederverwenden.

## Vorrat statt Papierkorb

Gestrichene Aufgaben verschwinden von den Seiten und werden nicht weiter gepflegt. Sie bleiben in der Versionsgeschichte. Die Liste unten nennt Titel und Fundstelle, damit Termin 22 daraus schöpfen kann. Videos, deren Erklärung in eine Aufgabe wandert, wandern mit. Neu vertont wird nichts. Wo ein Begleittext auf einen alten Stationsnamen verweist, wird er angepasst.

Fundstelle ist der letzte Stand vor dem Umbau, Commit `835517f`, Ordner `app/inhalte/vNN/labor/`:

| Termin | Aufgabe | Dateien | Übt |
|---|---|---|---|
| 01 | Minuten in Stunden | `w-parsons.*` | Zeilen ordnen: Eingabe, Rechnung, Ausgabe |
| 01 | Pizza teilen | in `labor.mdx` | Fehler finden, zwei Fehler |
| 01 | Kinoabend | `tr-1.*` | Variablen anlegen, rechnen, ausgeben |
| 01 | Ausgabe vorhersagen | `tr-2.*` | Ablauf verfolgen |
| 01 | Rechteck | `tr-3.*` | Plan zeichnen |
| 01 | Punkteschnitt | `k-1.*` | rückwärts rechnen |
| 01 | Treffpunkt | `k-2.*` | Bewegung aufeinander zu |
| 02 | Gewonnen mit der 6 | `w-parsons.*` | Zeilen ordnen, Einrückung bei `if` und `else` |
| 02 | Eiskugeln | in `labor.mdx` | Fehler finden, zwei Nachkommastellen |
| 02 | Gutschein | `tr-1.*` | Ablauf verfolgen |
| 02 | Paketporto | `tr-2.*` | Plan zeichnen |
| 02 | Wettlauf mit Vorsprung | `k-1.*` | zwei Zeiten vergleichen |
| 02 | Eine große oder mehrere kleine Pizzen | `k-2.*` | Flächen vergleichen |
| 03 | Automat mit Flaschen | `w-parsons.*` | `elif`, Zeilen ordnen |
| 03 | Freibad-Kasse | in `labor.mdx` | Fehler finden, `or` und `elif` |
| 03 | Paketporto mit drei Stufen | `tr-2.*` | Plan zeichnen, `elif` |
| 03 | Blitzer | `tr-4.*` | Fehler finden und beheben |
| 03 | Wellendurchmesser prüfen | `tr-6.*` | `and`, Toleranz |
| 03 | Schraubenbestellung mit Mengenrabatt | `tr-7.*` | Fälle, Prozentrechnung, f-String |
| 03 | Bergbahn bei Wind und Gewitter | `tr-8.*` | Fälle und ihre Reihenfolge |
| 03 | Drei Stäbe, ein Dreieck? | `k-1.*` | drei Vergleiche mit `and` |
| 03 | Die mittlere Wertung | `k-2.*` | mittlerer von drei Werten |
| 04 | Countdown | `w-parsons.*` | `while`, Zeilen ordnen |
| 04 | Becken füllen | in `labor.mdx` | Fehler finden, Zähler in der Schleife |
| 04 | Wahrheitstabelle ausfüllen | `tr-1.*` | `and`, `or`, `not`, 16 Zeilen |
| 04 | Druck prüfen | `tr-4.*` | `while` mit `or`, Eingabe wiederholen und zählen |
| 04 | Kassenzettel | `tr-5.*` | Summe und größter Wert in der Schleife |
| 04 | Münzautomat | `tr-6.*` | `while`, zählen und summieren, Rückgeld |
| 04 | Streichholzspiel für zwei | `k-1.*` | Spielablauf mit `while` |
| 04 | Genau zwei von drei Tastern | `k-2.*` | Logik mit drei Eingängen |
| 05 | Zähl etwas aus deinem Leben | `n-2.*` | `for`, zählen mit `if` |
| 05 | Papier falten | `n-3.*` | `while`, verdoppeln und zählen |
| 05 | Klausurauswertung | `tr-7.*` | zählen, Durchschnitt, Sonderfall 0 |
| 05 | Bis zur Wand (Roboter) | `r-3.*` | `while frei()` |
| 05 | Reiskörner auf dem Schachbrett | `k-2.*` | `while`, drei Werte zugleich |
| 05 | Auftakt, Prüf dich | in `labor.mdx` | sieben Quizfragen |
| 06 | Säulenreihe in 3D | `w-3d.*` | range mit Schrittweite, 3D mit vereinige und verschiebe |
| 06 | Durchläufe zählen | `w-aufwand.*` | Doppelschleife mit abhängigem Start schreiben und Durchläufe zählen |
| 06 | Negativ | `rw-1.*` (alte Fassung, nur noch in git; die Kennung trägt jetzt Die Halle streichen) | for in for mit Entscheidung je Feld im Roboterlager |
| 06 | Deine Flagge | `r-2.*` | Fläche in Streifen abfahren, Farbe je Reihe in einer Variable |
| 06 | Schachbrett malen | `r-3.*` | Doppelte Fahrt mit wechselnder Farbe |
| 06 | Händedruck-Runde | `k-1.*` | Innere Schleife beginnt beim äußeren Zähler |
| 06 | Pythagoras-Tripel | `k-2.*` | Drei Schleifen ineinander mit Bedingung |
| 07 | Was kostet der Ausflug? | `n-1.*` | einlesen, Funktion mit `if` und `return`, ausgeben |
| 07 | Passt die Summe (Fehler finden) | `tr-3.*` | `def` vor dem Aufruf, Kommazahlen runden |
| 07 | Primzahlen ohne Rest | `k-1.*` | Schleife in Schleife in einer Funktion |
| 07 | Zeit in Sekunden | `zeit.*` | Rundungsfehler vermeiden |
| 07 | Hin und zurück | `w-hin-zurueck.*` | Umkehrfunktion, Probe mit `round` |
| 07 | Stromtarif-Vergleich | `tr-6.*` | Funktion zweimal aufrufen, gerundet vergleichen |
| 07 | Wann läuft der Zähler über? | `k-2.*` | Wertebereich aus der Bitzahl, Funktion mit `return` |
| 07 | Auftakt, Prüf dich | in `labor.mdx` | sieben Quizfragen |
| 08 | Schaltjahr | `tr-4.*` | Funktion ruft Funktion, Fälle in richtiger Reihenfolge |
| 08 | Gerecht teilen | `tr-5.*` | Rest mit %, Funktion mit True oder False |
| 08 | Bonuskarte im Café | `tr-6.*` | ist_teilbar in der Schleife, strengere Frage zuerst |
| 08 | Quersumme Ziffer für Ziffer | `k-1.*` | % und int(n / 10), while |
| 08 | Vollkommene Zahlen | `k-2.*` | Teiler zählen, Funktion ruft Funktion, verschachtelte Schleifen |
| 08 | Schraubenbezeichnung | `w-bezeichnung.*` | str() und Text mit +, Rückgabewert |
| 09 | Der Zufall entscheidet | `n-1.*` | Eigene Funktion mit drei Rückgaben, in einer Schleife mit randint aufgerufen |
| 09 | Würfelraten | `w-wuerfel.*` | Plan in Code: Funktion bewerte mit Tipp und Wurf |
| 09 | Tombola | `tr-6.*` | Funktion gewinn mit drei Fällen, in der Schleife summieren |
| 09 | Würfelduell mit Pasch | `tr-7.*` | Punktefunktion, vier Würfe je Runde, Sieger bestimmen |
| 09 | Hoch ohne Mal | `k-1.*` | Verschachtelte Schleifen, Potenz nur mit Addition |
| 10 | Würfeln bis zur Gefahr | `tr-6.*` | Zwei Gründe zum Aufhören mit and, Funktion mit Zufall |
| 10 | Sieben Versuche | `w-ausbau-a.*` | begrenzte Versuche im eigenen Spiel, and in der while-Bedingung |
| 10 | Noch einmal? | `w-ausbau-b.*` | äußere Schleife um das Spiel |
| 10 | Bankautomat | `tr-7.*` | Befehlsschleife, Funktion mit Rückgabe, Buchungen zählen |
| 11 | Löffelsprache | `g-6.*` | Neuen Text mit Fallunterscheidung aufbauen (for über Text, or) |
| 11 | Deine Botschaft | `g-4.*` | Ver- und Entschlüsseln in einem Programm mit Wahl v oder e |
| 11 | Verschlüsselte Schilder | `g-r2.*` | Zeichen mit dem Roboter einsammeln und entschlüsseln |
| 11 | Bits mit XOR | `g-7.*` | XOR Bit für Bit über zwei Texte, Stelle mit innerer Schleife suchen |
| 11 | Schlüsselwort | `g-9.*` | Verschlüsseln mit Schlüsselwort, % zum Wiederholen des Worts |
| 12 | Auffrischer auf Papier | `w-papier.*` | Umrechnen, Logik und Datentypen von Hand |
| 12 | Dein Spiel laden | `w-laden.*` | eigenes Spiel aus Termin 10 laden und starten |
| 12 | Dein Spiel verfolgen | `w-ablauf.*` | Ablauf verfolgen mit Schleife, Zähler und Rückgabe |
| 12 | Wahrheitstabelle ausfüllen | `l-tr-1.*` | Wahrheitstabelle mit drei Eingängen |
| 12 | Bestzeit mit for | `l-tr-2.*` | Plan in Code übertragen, kleinsten Wert merken |
| 12 | Bestand je Gang | `rw-2.*` (alte Fassung) | Zählliste beim Fahren führen, größten Wert suchen |
| 12 | Einsen zählen | `l-k-1.*` | Binärstellen mit `%` und `int` holen |
| 12 | Der Schnitt des Computers | `l-k-2.*` | Summe und Anzahl über alle Zahlen von 1 bis 100 |
| 13 | Ablauf verfolgen: Summe über eine Liste | `l-trace.*` | Summe in der Listenschleife verfolgen |
| 13 | Sechsen zählen | `l-tr-2.*` | Klausurform Plan in Code: Würfe sammeln, dann in zweiter Schleife zählen |
| 13 | Nächstes Wort von Hand | `l-tr-3.*` | Folgewörter zählen wie das Mini-Sprachmodell (Kennung gehört zu v13, nicht zu „Liste verfolgen“ in v12) |
| 13 | Fehler finden: Durchschnitt | `l-tr-4.*` | Fehlender Doppelpunkt und Summe, die in der Schleife neu beginnt |
| 13 | Der zweitgrößte Wert | `l-k-2.*` | Zwei Merker ohne Sortieren |
| 14 | Die Liste umdrehen | `k-1.*` | Liste in einer Funktion an Ort und Stelle ändern, Elemente tauschen |
| 14 | Plan zeichnen: Würfelstatistik | `w-plan.*` | PAP mit Zählliste und zwei Schleifen |
| 14 | Funktion mit einer Liste: Mittelwert | `w-mittelwert.*` | Funktion mit Liste, Summenschleife, return |
| 14 | Funktion mit einer Liste von Hand | `tr-1.*` | Ablauf verfolgen: Maximum-Merker in einer Funktion |
| 14 | Fehler finden: Würfelstatistik | `tr-4.*` | IndexError bei der Zählliste und falsche Augenzahl finden |

## Was schiefgehen kann

- **Roboter und 3D sind Übungsfelder, die Klausur ist es nicht.** Wer nur baut und fährt, hat Eingabe, Rechnung und Ausgabe zu wenig geübt. Darum bleiben die Klausurformen und die zwei bis drei Programme fest eingeplant.
- **3D kann vom Stoff ablenken.** Koordinaten sind eine eigene Hürde. Jede 3D-Aufgabe zeigt deshalb vorab das fertige Bild, und nur eine Richtung ändert sich je Schleife.
- **Mehr Neubau als gedacht.** Für 05 bis 14 entstehen 14 Aufgaben neu, einige weitere bekommen andere Werte oder eine Eingabe, dazu je Termin 15 bis 22 eine bis zwei in 3D.
- **Weniger Karten, aber vollere Karten.** Das wäre keine Verbesserung. Dagegen steht Regel 2. Beim Umbau wird jede Aufgabe mit Erklärung im Browser bei 1180, 820 und 768 Pixeln angesehen.
- **Die Schnellen sind früher fertig.** Für sie bleiben je Termin mindestens drei Aufgaben mit ★3 oder ★4. Mehr Vorrat auf der Seite würde wieder alle erschlagen.
- **Manches wird nicht mehr geübt:** Überlauf und XOR als Programm, die Wahrheitstabelle mit 16 Zeilen aus 04 und ihre Wiederholung in 12. Die Tabelle mit acht Zeilen bleibt in 03. Für die Klausur kommt sie in Termin 22 noch einmal auf die Theorieseite.
- **Termin 12** wird am stärksten umgebaut, „Liste lesen“ und „Liste ändern“ werden eine Aufgabe mit neuen Tests.

## Umsetzung

1. `quader` und `setze` einbauen, auch in „Schritt für Schritt“ und in den Hilfekarten.
2. Eine Liste statt vier Gruppen: Seitenaufbau, Zählung, Heute-Seite, Lösungsfreigabe, Auswertung, Tests.
3. Termin 05 als Muster umbauen und ansehen.
4. Termine 06 bis 14, danach 01 bis 04 (nur streichen und ordnen).
5. Ablaufpläne für dich, Verweise und Dokumentation nachziehen, Gesamtprüfung.
6. Termine 15 bis 22 entstehen gleich nach diesen Regeln.

Termin 05 wird frühestens am 12.01.2027 freigegeben. Die Heute-Seite lädt aber schon vorher zum Hineinschauen ein. Vor dem Umbau prüfe ich deshalb, ob es in 05 bis 14 gespeicherte Lösungen gibt. Aufgaben, deren Inhalt sich ändert, bekommen eine neue Kennung, damit keine alte Lösung in einer neuen Aufgabe auftaucht.
