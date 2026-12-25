# Zuschnitt Termin 12 (Entwurf zur Bestätigung)

**Überholt seit 25.12.2026:** Für die Aufgaben auf „Programmieren“ gilt [aufgaben-konzept.md](aufgaben-konzept.md): eine Liste, 9 oder 10 Aufgaben. Die Theorieteile unten gelten weiter.

> Stand vor dem Umbau auf 22 Termine (`umbau-22-termine.md`): Termin 11 bis 13 (V11 bis V13) in diesem Text sind heute Termin 12 bis 14 (V12 bis V14). Die Videonamen `v11-*` bis `v13-*` gelten weiter.

Aufbau und Ton wie `briefing/termin-10-zuschnitt.md`. Grundlage ist `briefing/termin-12-14-konzept.md` mit den Entscheidungen des Dozenten vom 2026-11-28 (Entscheidung 4 bis 6 und die verbindliche Aufteilung der Listen auf die drei Termine). Termin 12 ist der **zweite Termin des 2. Semesters**; davor liegen Praxisphase und Termin 11 (Auffrischer T7 und P6, Listen Teil 1). Alle Zahlen, Programme, Ausgaben, Fehlermeldungen und Testdaten sind mit Python 3.13.1 nachgerechnet (Pyodide 0.26.4 ist Python 3.12; die genannten Meldungen sind in beiden gleich). Die Daten der beiden KI-Bausteine sind ausgedacht und mit Python gerechnet (Abschnitt D). Termin 13 steht in `briefing/termin-14-zuschnitt.md`; beide Papiere sind aufeinander abgestimmt.

## Aufteilung

| Einheit | Termin 12 |
|---|---|
| T8 Wie funktioniert KI?, Teil 1 von 3 | Block 1: Aus Beispielen lernen statt Regeln schreiben, Baustein „nächster Nachbar“ |
| P7 Listen, Teil 2 von 6 | Block 2: `for p in punkte`, selbst aufsummieren, Mittelwert |
| P7 Listen, Teil 3 von 6 | Block 3: leere Liste und `append`, Eingaben und Würfe sammeln, Minimum und Maximum selbst suchen |
| T8 Wie funktioniert KI?, Teil 2 von 3 | Block 4: Sprachmodelle sagen das nächste Wort voraus, Baustein „nächstes Wort“, Halluzination |

Beispielwelt: Theorie Playlists (Tempo und Lautstärke eines Lieds) und ein Mini-Text über Städte; Programmieren Punktestände, Noten, Würfe, Tagestemperaturen. Maschinenbau nur, wo es natürlich passt: nirgends erzwungen.

Reihenfolge: Die zwei Theorie-Blöcke stehen am Anfang und am Ende, die Programmierblöcke in der Mitte (wie in Termin 07 und 09). Die Pause liegt zwischen Block 2 und Block 3 (nur hier im Zuschnitt). Der letzte Block hat 24 Minuten; ein Baustein und eine Halluzination genügen dort. Der zweite KI-Block baut auf dem ersten auf („Beispiele sind die Regel“) und beginnt mit einem Rückgriff.

Abweichungen vom Konzept vorweg:

- **Leere Liste `[]`** ist in der Aufteilung nicht genannt (Teil 1 zeigt `punkte = [7, 3, 9]`). Teil 3 braucht sie für `append`. Sie wird dort in einem Satz eingeführt; Zuschnitt 11 verschiebt `append` und `[]` ausdrücklich nach Termin 12 (abgeglichen, keine Frage mehr).
- **Tests mit ersetzter Listenzeile:** Aufgaben von Teil 2 und 3 haben die Liste fest in Zeile 1 („Zeile 1 nicht ändern, die Tests setzen eigene Listen ein“). Ohne das bestünde jede Aufgabe mit `print("Durchschnitt: 2.40")`. Das braucht einen kleinen Zusatz (Technische Voraussetzung 2).
- **Kein `sum`, `min`, `max` in diesem Termin:** Die Abkürzungen kommen in Termin 13 (Teil 5), nachdem Summe, Minimum und Maximum selbst gebaut sind (Entscheidung 4).
- **Die KI-Bausteine sind Modelle, keine Produkte:** Keine Namen von Diensten, keine Versprechen. Jeder Baustein sagt in einem Satz, was echte Systeme anders machen (viel mehr Daten, viele Merkmale, viel mehr Kontext).

## Festlegungen für Termin 12

Es gelten alle Festlegungen aus Termin 02 bis 10 und aus `briefing/termin-12-14-konzept.md` (Stationsreihenfolge, drei gestufte Tipps, Grenzfall in jeder Aufgabe, höchstens 28 Minuten je Block verplant und im letzten Block höchstens 24, Videos laufen nicht im Termin, Pausen stehen nicht in der App, Meldungstexte ohne Gedankenstrich, Testdaten mit letztem Eingabewert, der das Ergebnis ändert, Zufall in den Tests über `mit_zufall`). Dazu neu:

1. **Kennung V12**, Ordner `app/inhalte/v12/`, Adressen `v12-ki-und-listen.html` und `v12-labor.html`, Bausteine in `explorables-v12.js` mit `v12.css`. Die Dateinamen sind alt belegt (Technische Voraussetzung 1). In `kurs.yaml` bekommt `termine` bei `nr: 12` den Zusatz `lektion: V12`, der Eintrag unter `lektionen` zunächst `aktiv: false`.
2. **Wörter (KI):** künstliche Intelligenz (KI), Beispiel, Trainingsdaten, Merkmal, Klasse, nächster Nachbar, Abstand, Sprachmodell, Wahrscheinlichkeit, Halluzination. Tiefe „verstehen“: keine Formeln, außer „Anzahl durch Summe“ als Bruch oder Prozent und der Abstand als Luftlinie (3-4-5-Dreieck).
3. **Ehrlichkeit über die Modelle:** Beide Bausteine zeigen das Prinzip an winzigen, ausgedachten Daten. Das steht im Text („ausgedachte Beispiele“) und in einem Satz zu echten Systemen: sehr viele Beispiele, viele Merkmale statt zwei, viel mehr Text davor. Das Wort „KI“ wird nicht mit „denkt“ oder „versteht“ erklärt; für die Verfahren dieses Termins heißt es „findet Muster in Beispielen“ (nicht jede KI arbeitet so; „maschinelles Lernen“ kommt als Wort nicht vor).
4. **Playlist-Daten für „nächster Nachbar“** (Baustein 1, ausgedachte Lieder, beide Merkmale von 0 bis 10: Tempo und Lautstärke; zwei Klassen „Lernen“ und „Sport“). Zehn Beispiele, davon ein falsch einsortiertes (Zeile 10):

   | Nr | Tempo | Lautstärke | Klasse (so eingeordnet) |
   |---|---|---|---|
   | 1 | 3,2 | 3,6 | Lernen |
   | 2 | 4,7 | 1,9 | Lernen |
   | 3 | 2,0 | 1,8 | Lernen |
   | 4 | 1,4 | 3,7 | Lernen |
   | 5 | 1,1 | 1,3 | Lernen |
   | 6 | 8,5 | 6,4 | Sport |
   | 7 | 7,0 | 8,4 | Sport |
   | 8 | 5,9 | 9,4 | Sport |
   | 9 | 6,9 | 6,9 | Sport |
   | 10 | 2,6 | 5,9 | Sport (falsch einsortiert: ein langsames Lied, das versehentlich bei Sport gelandet ist, ein Tippfehler in der Liste; Lautstärke 5,9 ist mittel, nicht leise: im Text nur „langsam“ sagen) |

   Der Baustein stellt Tempo und Lautstärke des neuen Lieds in ganzen Schritten von 0 bis 10 ein. Die Entscheidung folgt dem Abstand (Luftlinie, `math.hypot`). **Nachgerechnet** (Python 3.13): Für alle 121 ganzzahligen Einstellungen gibt es **keinen Gleichstand** der Abstände an der Stelle, die zählt (Rang 1 gegen 2 bei einem Nachbarn, Rang 3 gegen 4 bei drei Nachbarn; kleinster Unterschied größer als 0,03). Der Baustein braucht deshalb keine Gleichstandsregel. Die Ergebnisse der Beispiele:

   | Neues Lied (Tempo, Lautstärke) | 1 Nachbar | 3 Nachbarn | nächstes Beispiel, Abstand |
   |---|---|---|---|
   | 3, 6 (Vermutung im Baustein) | Sport | Lernen | Nr 10, 0,41 |
   | 7, 6 (Beamer-Beispiel) | Sport | Sport | Nr 9, 0,91 |
   | 2, 2 | Lernen | Lernen | Nr 3, 0,20 |
   | 8, 8 | Sport | Sport | Nr 7, 1,08 |
   | 10, 0 (weit weg von allen) | Lernen | Sport | Nr 2, 5,63 |

   Bei drei Nachbarn gilt die Mehrheit (drei Stimmen, also nie ein Gleichstand). Die Zeile (3, 6): die drei nächsten sind Nr 10 (0,41, Sport), Nr 1 (2,41, Lernen) und Nr 4 (2,80, Lernen). Mit der Klasse „Lernen“ für Nr 10 (der Fehler behoben) wäre auch bei einem Nachbarn „Lernen“ die Antwort (nachgerechnet; das ist Datensatz 1 in Termin 13).
5. **Mini-Sprachmodell für „nächstes Wort“** (Baustein 2). Der Trainingstext hat sechs Sätze, ein Wort je Schritt, der Punkt ist ein Wort:

   1. Paris ist die Hauptstadt von Frankreich .
   2. Berlin ist die Hauptstadt von Deutschland .
   3. Rom ist die Hauptstadt von Italien .
   4. Paris ist eine große Stadt .
   5. Berlin ist eine große Stadt .
   6. Rom ist eine große Stadt .

   Das Modell schaut **nur auf das letzte Wort** und zählt, welche Wörter im Text darauf folgten. Gezählt (nachgerechnet): nach `Paris`, `Berlin` und `Rom` je 2-mal `ist`; nach `ist` 3-mal `die` und 3-mal `eine` (je 3 von 6, also 50 %); nach `die` 3-mal `Hauptstadt`; nach `Hauptstadt` 3-mal `von`; nach `von` je 1-mal `Frankreich`, `Deutschland`, `Italien` (je 1 von 3); nach `eine` 3-mal `große`; nach `große` 3-mal `Stadt`; nach `Stadt` und nach jedem Land 1- bis 3-mal den Punkt. Die Wahrscheinlichkeit ist **Anzahl durch Summe**. Ab dem Startwort `Rom` gibt es **4 mögliche Sätze** (nachgerechnet, Summe 1): drei „Hauptstadt“-Sätze (Italien, Frankreich, Deutschland) mit je 1 von 6 (1 von 2 für `die` mal 1 von 3 für das Land) und der eine Satz `Rom ist eine große Stadt .` mit 1 von 2. **Zwei der drei Hauptstadt-Sätze sind falsch** (`Rom ist die Hauptstadt von Deutschland .`), das ist 2 von 6, auf Dauer also ein Drittel aller gezogenen Sätze. Alle Sätze mit `eine große Stadt` sind wahr. Der Baustein markiert gezogene Sätze erst nach dem Ziehen als „stimmt“ oder „stimmt nicht“ (er kennt die drei Paare, das Modell nicht).
6. **Listen, feste Namen und Muster** (gelten für Station 2 bis 7 und das Training): Listen heißen `punkte`, `noten`, `werte`, `temperaturen`, `wuerfe`, `zahlen`, die Schleifenvariable ist ein Buchstabe passend zum Inhalt (`p`, `n`, `w`, `t`); gelesen heißt `for p in punkte:` „für jedes p in punkte“. Aufsummieren wie in Termin 05 (`summe = 0`, `summe = summe + p`), Mittelwert immer `schnitt = summe / len(punkte)` und Ausgabe immer mit dem Wort `Durchschnitt:` und `:.2f` (Beispielausgabe `Durchschnitt: 5.75`); der Name `mittel` und das Ausgabewort `Mittelwert:` kommen nirgends vor. Das **Merker-Muster** für Minimum und Maximum: Der Merker startet mit dem **ersten Element der Liste** (`kleinste = werte[0]`), nie mit einer festen Zahl, und wird nur ersetzt, wenn ein Wert kleiner ist (`<`, nicht `<=`).
7. **Mittelwert nur für Listen mit mindestens einem Element.** `summe / len(werte)` meldet bei einer leeren Liste `ZeroDivisionError` (Termin 05 kennt die Meldung); Aufgaben haben immer mindestens ein Element, der Grenzfall ist die Liste mit einem Element.
8. **Eingaben in Listen:** `append(int(input(…)))` wird erst in zwei Zeilen gezeigt (`zahl = int(input(…))`, `zahlen.append(zahl)`) und nicht geschachtelt.
9. **Warm-up aus Training 11:** Training 11, Aufgabe 3 „Liste verfolgen“ (`briefing/termin-12-zuschnitt.md`, Abschnitt G, Aufgabe 3, dort „wird Warm-up von Termin 12“). Dort steht in Festlegung 9 auch, dass `append` und die leere Liste erst in Termin 12 kommen.
10. **Training 12 ist Pflicht** (rund 45 Minuten zu Hause, Warm-up von Termin 13 ist Aufgabe 1). Abweichungen vom Muster gibt es nicht.
11. **Nicht eingeführt und nicht erlaubt:** Slices, `sort`, `sorted`, `in` (als Test auf Enthaltensein), `remove`, `pop`, List Comprehension, negative Indizes, Listen in Listen, `sum`, `min`, `max` (Termin 13), `for i in range(len(liste))` (Termin 13), Liste als Parameter (Termin 13), Tupel, Dictionaries, `+=`, `//`, `break`.

---

# Termin 12

## A. Kopf

- Titel: **Wie lernt ein Rechner? Beispiele, Wörter und Listen durchgehen**
- Vorspann: Ein Rechner kann aus Beispielen lernen, statt dass jemand die Regeln schreibt. Du probierst zwei einfache Verfahren aus: Er ordnet ein Lied der Playlist zu, und er rät das nächste Wort. Dazwischen lernst du, alle Werte einer Liste durchzugehen, Werte in eine Liste zu sammeln und den kleinsten und größten Wert zu finden.
- Lernziele:
  - erklären, was „aus Beispielen lernen“ heißt, und das Verfahren „nächster Nachbar“ an einem Beispiel anwenden
  - erklären, warum ein falsch eingeordnetes Beispiel neue Lieder in seiner Nähe falsch einordnet und wie mehrere Nachbarn das ausgleichen können (einseitige Beispiele: Termin 13)
  - erklären, wie ein Sprachmodell das nächste Wort bestimmt und warum es sich irren kann (Halluzination)
  - alle Elemente einer Liste mit `for p in punkte:` durchgehen, aufsummieren und den Mittelwert ausgeben
  - eine Liste mit `append` füllen und den kleinsten und größten Wert mit einem Merker suchen
- kurz: „KI, Listen durchgehen“
- hook: „Der Rechner rät das nächste Wort“
- neu in Python (Feld `python` in `kurs.yaml`): `python: ["for p in liste:", "leere Liste [] und liste.append(x)", "Minimum und Maximum mit einem Merker"]`. Dazu `SyntaxError: expected ':'` (nur gelesen, Station 7).

## B. Warm-up (0–10)

**Training 11, Aufgabe 3 „Code lesen: Liste verfolgen“** (`tr-3` laut `briefing/termin-12-zuschnitt.md`, Abschnitt G, wird Warm-up von Termin 12, wie dort gestellt): sechs Fragen auf Papier (5 Minuten), Auflösung an der Tafel (2 Minuten). Programm: `punkte = [4, 9, 2, 6]`, `punkte[0] = punkte[1] + 1`, `punkte[3] = punkte[2] * 4`, danach `print(punkte)`, `print(len(punkte))`, `print(punkte[len(punkte) - 1])`. Auflösung laut Zuschnitt 11 (hier nachgerechnet, Python 3.13): `punkte[0]` ist 10, `punkte[3]` ist 8, `punkte[1]` ist 9, `len(punkte)` ist 4, die letzte Zeile gibt 8 aus, die Summe der vier Elemente am Ende ist 29 (10 + 9 + 2 + 8); `print(punkte)` zeigt `[10, 9, 2, 8]`. Bleibt die Aufgabe im Zuschnitt 11 anders, genügt jede, die Index, `len` und Ändern eines Elements abfragt.

Brücke in die Theorie (3 Minuten, Frage in die Runde): Du hast eine Liste mit 1000 Liedern, jedes mit vielen Merkmalen. Der Rechner soll jedes einer Playlist zuordnen. Wer schreibt die Regeln dafür, und was machst du bei Fotos? Auflösung in Abschnitt 1: Der Rechner lernt aus Liedern, die schon eingeordnet sind.

## C. Lerneinheit

### Abschnitt 1 · Wie funktioniert KI? Teil 1: Aus Beispielen lernen (T8, Teil 1 · 10–40)

Kernaussage: Viele KI-Verfahren bekommen keine Regel, sondern Beispiele. Beim Verfahren „nächster Nachbar“ übernimmt ein neues Ding die Klasse des ähnlichsten Beispiels. Das Ergebnis ist nur so gut wie die Beispiele. Block 1 hat drei Kerne: Beispiele statt Regeln, nächster Nachbar, die Daten bestimmen das Ergebnis.

- **Regeln von Hand (5 Minuten, Beamer).** Eine Playlist-App soll Lieder sortieren. Von Hand: `if tempo > 6 and laut > 6: print("Sport")` (bekannter Code aus Termin 03). Schon hier passt Lied Nr 8 (Tempo 5,9, Lautstärke 9,4, Sport) nicht zur Regel, und das Beamer-Lied (7, 6) auch nicht (6 ist nicht größer als 6). Bei zwei Zahlen kann man nachbessern, bei vielen Merkmalen oder bei einem Foto nicht mehr: Wer schreibt die Regel „das ist eine Katze“? (Die verborgene Regel von Termin 13, Summe mindestens 11, wird dabei nicht verraten.) Zweiter Weg: Man zeigt dem Rechner viele Lieder, die ein Mensch schon eingeordnet hat, und er entscheidet neue Lieder nach diesen Beispielen. Das ist die Grundidee der KI, die wir hier ansehen: **aus Beispielen lernen.**
- **Wörter:** Beispiele sind die **Trainingsdaten**. Jedes Beispiel hat **Merkmale** (hier Tempo und Lautstärke) und eine **Klasse** (hier Lernen oder Sport). Der Rechner soll für ein neues Lied die Klasse vorhersagen. Das Wort „maschinelles Lernen“ steht nicht im Text (Festlegung 2 hat es nicht).
- **Nächster Nachbar (4 Minuten, Beamer).** Jedes Lied ist ein Punkt im Feld (Tempo nach rechts, Lautstärke nach oben, beide von 0 bis 10). Ein neues Lied bekommt die Klasse des Beispiels, das ihm am nächsten liegt. „Am nächsten“ heißt kleinster **Abstand**: die Luftlinie. Ein Beispiel für den Abstand: Zwei Punkte, 3 nach rechts und 4 nach oben auseinander, haben den Abstand 5 (Pythagoras aus der Schule; im Termin nur dieses eine Dreieck, der Baustein rechnet sonst). Beamer-Beispiel: ein neues Lied mit Tempo 7 und Lautstärke 6: Das nächste Beispiel ist Nr 9 (Abstand 0,91), also schlägt das Verfahren „Sport“ vor (Festlegung 4, mit Python 3.13 nachgerechnet).
- **Daten bestimmen das Ergebnis (Beobachtung nach dem Baustein).** Ist ein Beispiel falsch eingeordnet, werden neue Lieder in seiner Nähe falsch eingeordnet. Dagegen hilft: nicht nur das nächste Beispiel fragen, sondern die **drei** nächsten und die Mehrheit zählen. Richtig eingeordnete Beispiele sind die Grundlage; auch ein besseres Verfahren (drei Nachbarn) gleicht falsche Beispiele nur teilweise aus. Wie viele Beispiele es sein müssen, bleibt Termin 13. In einem Satz zu echten Systemen: Sie nutzen viel mehr Beispiele und viele Merkmale statt zwei; das Prinzip ist dasselbe.
- Begriffs-Hinweise (`<Begriff e="…">`): Trainingsdaten „Die Beispiele, aus denen ein Rechner lernt.“ · Merkmal „Eine Eigenschaft eines Beispiels, zum Beispiel Tempo oder Lautstärke.“ · Klasse „Die Gruppe, in die ein Beispiel gehört, zum Beispiel Sport.“ · Abstand „Wie weit zwei Punkte auseinanderliegen, die Luftlinie.“

Keine Vorhersage im Text: Die Vermutung steht im Baustein (Abschnitt D).

### Abschnitt 2 · Listen, Teil 2: Alle Elemente durchgehen (P7, Teil 2 · 40–70)

Kernaussage: Mit `for p in punkte:` nimmt `p` nacheinander jedes Element der Liste an. Das Aufsummieren aus Termin 05 funktioniert genauso. Block 2 hat drei Kerne: `for p in liste`, aufsummieren, Mittelwert mit `len`.

- Rückgriff Termin 11: `punkte = [7, 3, 9, 4]`, `punkte[0]` ist 7, `len(punkte)` ist 4. Frage: Wie addierst du alle vier, ohne vier Zeilen zu schreiben? Du kennst die Schleife mit `range`. Neu: Die Schleife läuft **über die Liste selbst**. Gelesen: „für jedes p in punkte“.
- Das Muster am Beamer (mit Python 3.13 nachgerechnet, Ausgabe `Summe: 23` und `Durchschnitt: 5.75`):

```python
punkte = [7, 3, 9, 4]
summe = 0
for p in punkte:
    summe = summe + p
schnitt = summe / len(punkte)
print(f"Summe: {summe}")
print(f"Durchschnitt: {schnitt:.2f}")
```

  Der Plan: Operation `summe = 0`, Raute `p in punkte?` (Ja: Rumpf `summe = summe + p`, zurück; Nein: weiter), Operation `schnitt = summe / len(punkte)`, Ausgabe. „Schritt für Schritt“ an diesem Programm (Durchlauf 1 bis 4: `p` ist 7, 3, 9, 4; `summe` ist 7, 10, 19, 23). Der Satz „`p` ist der Wert, nicht der Index“ steht hier **nicht**: Er kommt erst in der Auflösung der Vorhersage (und danach auf Karte 1).
- Grenzfall in Worten: Die Liste mit einem Element läuft einmal. Eine leere Liste lässt den Rumpf nie laufen und `len` ist 0: `ZeroDivisionError` (Termin 05, nur gelesen, Festlegung 7).

Vorhersage „Wert oder Platz?“ (vor Station 3):

```python
tore = [2, 0, 3, 1]
for t in tore:
    print(t * 2)
```

- `0`, `2`, `4`, `6` untereinander
- [x] `4`, `0`, `6`, `2` untereinander
- `2`, `0`, `3`, `1` untereinander
- `8`

Auflösung (hier steht der Satz zum Unterschied zu `range` zum ersten Mal): `t` ist der Wert, nicht der Index: nacheinander 2, 0, 3, 1, jeweils mal 2 (mit Python 3.13 nachgerechnet: 4, 0, 6, 2). Die Indizes wären 0, 1, 2, 3.

### Abschnitt 3 · Listen, Teil 3: Sammeln, kleinster und größter Wert (P7, Teil 3 · 80–110)

Kernaussage: Eine Liste füllt man mit `append`, ein Wert pro Aufruf, am Ende der Liste. Den kleinsten und größten Wert findet man mit einem Merker, der mit dem ersten Element beginnt. Block 3 hat drei Kerne: leere Liste und `append`, Eingaben und Würfe sammeln, Merker für Minimum und Maximum.

- **Leere Liste und `append` (4 Minuten, Beamer).** `zahlen = []` ist eine leere Liste, `zahlen.append(5)` hängt eine 5 hinten an (der Punkt wie bei `random.randint`). Drei Eingaben sammeln (mit Python 3.13 nachgerechnet, Eingaben 4, 8, 1 ergeben `[4, 8, 1]`):

```python
zahlen = []
for i in range(3):
    zahl = int(input("Zahl: "))
    zahlen.append(zahl)
print(zahlen)
```

  Würfe sammeln geht genauso: statt `input` kommt `random.randint(1, 6)`; die Station 5 macht das.
- **Der Merker (Baustein 3).** Wer den kleinsten Wert sucht, merkt sich den bisher kleinsten und ersetzt ihn, wenn ein kleinerer kommt. Der Merker beginnt mit dem **ersten Element**, nicht mit 0 (dazu Station 7). Das Muster steht erst **nach** dem Baustein und der Vermutung im Text (mit Python 3.13 nachgerechnet, Ausgabe `1`):

```python
werte = [5, 3, 8, 1, 9, 2]
kleinste = werte[0]
for w in werte:
    if w < kleinste:
        kleinste = w
print(kleinste)
```

  Das Maximum geht gespiegelt (`>`). Ein Wort zum Warum: Mit `kleinste = 0` bliebe der Merker bei lauter positiven Werten bei 0 stehen; mit `groesste = 0` fände man bei lauter negativen Werten kein Maximum (Station 7).
- Hinweis zum Ausblick: Dass es dafür auch fertige Befehle gibt, zeigt Termin 13.

Vorhersage entfällt: Der Baustein hat die Vermutung.

### Abschnitt 4 · Wie funktioniert KI? Teil 2: Das nächste Wort (T8, Teil 2 · 110–135)

Kernaussage: Ein Sprachmodell sagt das nächste Wort voraus, Wort für Wort, nach Wahrscheinlichkeiten, die es aus Texten gelernt hat. Wahrscheinlich heißt nicht wahr: Das Modell kann flüssige Sätze erzeugen, die nicht stimmen. Block 4 hat drei Kerne: nächstes Wort aus Wahrscheinlichkeiten, wie sie entstehen, Halluzination. Der Block hat 24 Minuten und keine Station.

- **Die Aufgabe (3 Minuten).** Die Tastatur am Handy schlägt das nächste Wort vor. Ein Sprachmodell macht im Kern dasselbe, nur viel besser: Es bekommt Text und sagt voraus, welches Wort als Nächstes kommt. Mit dem gewählten Wort wiederholt es das, so entsteht ein Satz. **Unser Mini-Modell schaut nur auf das letzte Wort, echte Sprachmodelle auf sehr viel Text davor.** (Das verrät die Antwort der Vermutung nicht: Man muss weiter selbst zählen, was nach `von` kommt.) Rückgriff Block 1: Auch hier sind die Beispiele die Regel: Texte statt Lieder.
- **Wie die Wahrscheinlichkeiten entstehen (4 Minuten, Beamer).** Man zählt. In den sechs Sätzen des Mini-Texts (Festlegung 5, die Sätze stehen im Baustein und in der Lerneinheit) folgt auf `ist` dreimal `die` und dreimal `eine`. Das sind 3 von 6, also 50 % für `die` und 50 % für `eine`. Wahrscheinlichkeit ist **Anzahl durch Summe**. Das Wort wird dann gezogen wie beim Würfeln, aber mit diesen Anteilen. (Die Zählung für `von` steht **nicht** im Text, sie ist die Beobachtung des Bausteins.)
- **Die Halluzination (3 Minuten, nach dem Baustein).** Der Mini-Text enthält nur wahre Sätze. Das Modell kennt nur, welches Wort auf `von` folgte, nicht, welche Stadt davor stand. So kann es `Rom ist die Hauptstadt von Deutschland .` bilden: flüssig, aber falsch. Das nennt man **Halluzination**. Der Grund ist nicht Bosheit und kein Rechenfehler: Das Modell wählt das wahrscheinliche nächste Wort und **prüft nicht, ob der Satz stimmt**. Echte Sprachmodelle schauen auf viel mehr Text zurück und lernen aus riesigen Textmengen. Sie irren sich deshalb seltener, aber nicht nie: Wahrscheinlich ist nicht wahr (ein Satz zu echten Systemen, ohne Namen und ohne Zahlen).
- **Was das für dich heißt (1 Minute).** Sprachmodelle sind gut im Formulieren und können sich irren. Was sie sagen, prüfst du; Termin 13 zeigt, wie.
- Begriffs-Hinweise: Sprachmodell „Ein Programm, das aus Texten gelernt hat, welches Wort als Nächstes wahrscheinlich ist.“ · Wahrscheinlichkeit „Wie oft etwas vorkommt, im Verhältnis zu allen Möglichkeiten.“ · Halluzination „Ein flüssiger Text, der nicht stimmt.“

Keine Vorhersage: Der Baustein hat die Vermutung.

## D. Interaktive Bausteine (3)

1. **`nachbar` – „Nächster Nachbar“** (Abschnitt 1). Einstellen: zwei Regler (Tempo 0 bis 10, Lautstärke 0 bis 10, ganze Schritte; ein Klick ins Feld setzt beide), Umschalter „1 Nachbar / 3 Nachbarn“. Sehen: Feld von 0 bis 10 mal 0 bis 10 mit den zehn Beispielen (Kreis für „Lernen“, Quadrat für „Sport“, mit Beschriftung), der neue Punkt als Raute, Linien zu den gewählten Nachbarn mit Abstand, darunter „Vorschlag: Lernen“ oder „Vorschlag: Sport“. Im Ausgangszustand ist **kein neuer Punkt gesetzt**, das Feld zeigt nur die Beispiele, es gibt keine Flächenfärbung und keinen Vorschlag; „1 Nachbar“ ist eingestellt. Der Rechenkern ist `vorschlag(beispiele, punkt, k)` mit Abstand `Math.hypot` (siehe Festlegung 4, Test über alle 121 Einstellungen). Vermutung vorher, vor dem ersten Regler (Auswahl): Ein neues Lied hat Tempo 3 und Lautstärke 6. Mit **einem** Nachbarn: Welche Playlist schlägt der Rechner vor? (Lernen / Sport / Beides gleich / Er kann es nicht sagen; richtig **Sport**.) Beobachtung danach: Das nächste Beispiel (Nr 10, 0,41 entfernt) ist das falsch einsortierte Lied, es zieht das neue Lied zu „Sport“. Bei **3 Nachbarn** kippt es auf „Lernen“. Ein falsches Beispiel macht neue Lieder in seiner Nähe falsch; mehrere Nachbarn gleichen einzelne Fehler aus. Hinweis im Baustein: ausgedachte Daten. Der Baustein zeigt dem Rechner keine Absicht („der Rechner schlägt vor“).
2. **`merker` – „Der Merker“** (Abschnitt 3). Einstellen: Auswahl der Liste (gemischt `[5, 3, 8, 1, 9, 2]`, aufsteigend `[1, 2, 3, 5, 8, 9]`, absteigend `[9, 8, 5, 3, 2, 1]`, mit Doppeltem `[5, 3, 8, 3, 9, 1]`), Knöpfe „Nächstes Element“ und „Von vorn“. Sehen: die Liste als Kästchen, das aktuelle Element hervorgehoben, der Merker `kleinste` als eigenes Kästchen, darunter eine Zeile „Der Merker wurde n-mal neu gesetzt“. Im Ausgangszustand ist der Merker leer („noch nicht gestartet“), der Zähler zeigt 0, das Ergebnis fehlt. Der Merker startet mit dem ersten Element (das zählt nicht als Neusetzen). Vermutung vorher (Auswahl, für die gemischte Liste): Wie oft wird der Merker beim Durchgehen neu gesetzt? (1 / 2 / 3 / 6; richtig **2**, bei 3 und bei 1.) Beobachtung danach: Neu gesetzt wird nur, wenn ein Wert kleiner ist als der Merker. Aufsteigend: 0-mal. Absteigend: 5-mal. Mit Doppeltem: 2-mal (bei der ersten 3 und bei 1; die zweite 3 ist nicht kleiner als der Merker 3, also ändert sich nichts: `<`, nicht `<=`). Alle Zahlen nachgerechnet; so kann man die Beobachtung zu gleich großen Werten im Baustein selbst machen (Selbstcheck 6 prüft sie). Der Merker beginnt mit dem ersten Element, nicht mit 0.
3. **`wort` – „Das nächste Wort“** (Abschnitt 4). Einstellen: Startwort (`Paris`, `Berlin`, `Rom`), Knöpfe „Nächstes Wort ziehen“, „Ganzen Satz ziehen“, „Von vorn“. Sehen: der Trainingstext (sechs Sätze, immer sichtbar), der entstehende Satz, darunter Balken „Wie geht es nach `<letztes Wort>` weiter?“ mit Anzahl und Prozent, nach dem Ziehen eines ganzen Satzes die Markierung „stimmt“ oder „stimmt nicht“ (nur bei den Hauptstadt-Sätzen) und ein Zähler „Sätze: n, davon falsch: m“. Im Ausgangszustand ist **kein Startwort gewählt**: kein Satz, keine Balken, kein Zähler; die Balken zu `von` erscheinen erst, wenn der Satz dort angekommen ist. Der Rechenkern kennt die Zählung (Festlegung 5) und zieht mit einer übergebenen Zufallsfunktion (testbar mit festen Werten). Vermutung vorher, vor dem Startwort (Auswahl): Der Rechner hat nur wahre Sätze gelesen. Startet man bei `Rom`: Kann am Ende `Rom ist die Hauptstadt von Deutschland .` herauskommen? (Nein, den Satz hat er nie gelesen / Ja, aber viel seltener als der richtige Satz / Ja, genauso oft wie der richtige Satz / Nein, er prüft ja, ob der Satz stimmt; richtig **Ja, genauso oft wie der richtige Satz**: je 1 von 3 nach `von`, nachgerechnet.) Der Trainingstext steht im Ausgangszustand sichtbar da (er ist die Grundlage); die Antwort steht nirgends, man muss zählen. Beobachtung danach: Nach `von` sind Frankreich, Deutschland und Italien gleich wahrscheinlich, weil das Modell nur das letzte Wort kennt. Dass es falsche Sätze gibt, liegt am Verfahren, nicht an einem Fehler im Text.

## E. Selbstcheck (6 Fragen, 20 Punkte)

Titel ohne Nummern, Antworten ohne Bezug auf die Reihenfolge, damit sich Fragen und Antworten mischen lassen.

1. **Beispiele statt Regel**, Auswahl, 3 Punkte. Ein Verfahren ordnet ein neues Lied der Playlist zu, indem es das ähnlichste Lied sucht, das schon eingeordnet ist. Woher kommt die Entscheidung? [x] Aus den Beispielen, die schon eingeordnet sind · Aus einer Regel, die für jedes Lied einzeln geschrieben wird · Aus dem Zufall · Aus dem Namen des Lieds. Erklärung: Das Verfahren hat keine eigene Regel, die Beispiele sind die Regel.
2. **Ein falsches Beispiel**, Auswahl, 3 Punkte. In den Beispielen ist ein einziges Lied falsch eingeordnet. Was kann beim Verfahren „ein Nachbar“ passieren? [x] Neue Lieder in der Nähe dieses Lieds werden falsch eingeordnet · Das Verfahren bricht ab · Alle neuen Lieder werden falsch eingeordnet · Nichts, ein Fehler gleicht sich immer aus. Erklärung: Das falsche Beispiel zieht seine Nachbarschaft mit. Drei Nachbarn können es ausgleichen, aber nicht immer.
3. **Wahrscheinlichkeit des nächsten Worts**, Auswahl, 3 Punkte. Wie kommt ein einfaches Sprachmodell zu den Wahrscheinlichkeiten für das nächste Wort? [x] Es zählt in seinen Texten, welche Wörter auf ein Wort folgten · Es schlägt im Wörterbuch nach · Es fragt einen Menschen · Es würfelt gleichmäßig über alle Wörter. Erklärung: Anzahl durch Summe, gezählt in den Trainingstexten.
4. **Flüssig, aber falsch**, Auswahl, 3 Punkte. Warum kann ein Sprachmodell einen flüssigen, aber falschen Satz erzeugen? [x] Es wählt ein wahrscheinliches nächstes Wort und prüft nicht, ob der Satz stimmt · Es hat zu wenig Speicher · Es verändert die Wahrheit mit Absicht · Es rechnet in der Schleife falsch. Erklärung: Wahrscheinlich ist nicht wahr.
5. **Mittelwert aus einer Liste**, Zahl, 4 Punkte, Antwort `5.5`. Was gibt das Programm aus?
   ```python
   werte = [4, 9, 3, 6]
   summe = 0
   for w in werte:
       summe = summe + w
   print(summe / len(werte))
   ```
   Erklärung: Die Summe ist 22, geteilt durch 4 Elemente ergibt 5.5 (mit Python 3.13 ausgegeben).
6. **Der Merker**, Zahl, 4 Punkte, Antwort `1`. Wie oft wird die Zeile `kleinste = w` ausgeführt?
   ```python
   werte = [6, 2, 8, 2, 5]
   kleinste = werte[0]
   for w in werte:
       if w < kleinste:
           kleinste = w
   ```
   Erklärung: Nur beim ersten 2 (2 ist kleiner als 6). Das zweite 2 ist nicht kleiner als der Merker 2 (mit Python 3.13 nachgerechnet).

## F. Labor Teil A (7 Stationen, auf der Seite 43 Minuten: 5 + 4 + 7 + 8 + 5 + 9 + 5; im Termin laufen Station 3 bis 6, zu Hause Station 2 und 7)

Pflicht zu Hause sind Station 2 und 7 (9 Minuten) mit Selbstcheck und Training (Abschnitt G).

**1 · Werkzeugkasten (5 Min; Karte 1 am Beamer in Block 2, Karte 3 und 4 in Block 3, der Rest zum Nachlesen; zählt nicht zur Hausaufgabe).** Vier Karten, Video „Python-Werkzeugkasten“. Alles aus Termin 02 bis 11 gilt weiter.
- Karte 1 „Schleife über eine Liste“
  ```python
  punkte = [7, 3, 9]
  for p in punkte:
      print(p + 1)
  ```
  Ausgabe `8`, `4`, `10` (mit Python 3.13 nachgerechnet). `p` ist der Wert, nicht der Index. Diese Karte steht erst **nach** der Vorhersage „Wert oder Platz?“ auf der Seite (wie Karte 4 nach dem Baustein).
- Karte 2 „Mittelwert“
  ```python
  noten = [2, 1, 3, 2, 4]
  summe = 0
  for n in noten:
      summe = summe + n
  schnitt = summe / len(noten)
  print(f"Durchschnitt: {schnitt:.2f}")
  ```
  Ausgabe `Durchschnitt: 2.40`. `len(noten)` ist die Zahl der Elemente.
- Karte 3 „Liste füllen“
  ```python
  zahlen = []
  zahlen.append(5)
  zahlen.append(2)
  print(zahlen)
  ```
  Ausgabe `[5, 2]`. `append` hängt hinten an; die Liste beginnt leer.
- Karte 4 „Merker“
  ```python
  werte = [5, 3, 8, 1, 9, 2]
  kleinste = werte[0]
  for w in werte:
      if w < kleinste:
          kleinste = w
  print(kleinste)
  ```
  Ausgabe `1`. Diese Karte steht erst **nach** dem Baustein „Der Merker“ auf der Seite.

**2 · Ablauf verfolgen: Summe über eine Liste (★, 4 Min, zu Hause).** Art `trace` als Tabelle, `sprache: "tabelle"`, 4 Zeilen `Durchlauf 1` bis `Durchlauf 4`, zwei Spalten `w` und `summe`, `ausgabe: false`. Programm im Aufgabentext: `werte = [6, 2, 9, 5]`, `summe = 0`, `for w in werte: summe = summe + w`. Nachgerechnet (nach jedem Durchlauf):

| Durchlauf | w | summe |
|---|---|---|
| 1 | 6 | 6 |
| 2 | 2 | 8 |
| 3 | 9 | 17 |
| 4 | 5 | 22 |

Hinweise: bei Durchlauf 1 „`w` ist das erste Element, 6. Die Summe war 0 und wächst auf 6.“; bei Durchlauf 4 „Das ist das letzte Element. Danach ist die Liste durch und die Schleife zu Ende.“

**3 · Plan zeichnen: Durchschnitt der Noten (★★, 7 Min; Block 2).** Art `pap-zeichnen`, `data-erlaubt="op,out,for"`. Die erste Operation `noten = [2, 1, 3, 2, 4]` steht vorgegeben im Editor (Startdaten). Der Bereich „Erzeugten Python-Code ansehen und ausführen“ ist abgeschaltet (`data-ohne-code`, Termin 10 Technische Voraussetzung 4). Text: Die Noten einer Klausur stehen in der Liste. Zeichne den Plan, der den Durchschnitt ausgibt, zum Beispiel `Durchschnitt: 2.40`. Die Liste in der ersten Operation ändert sich nicht.
Lösung: vorgegeben `noten = [2, 1, 3, 2, 4]` · Operation `summe = 0` · Schleife `n in noten` mit Operation `summe = summe + n` im Rumpf · Operation `schnitt = summe / len(noten)` · Ausgabe `f"Durchschnitt: {schnitt:.2f}"`. Die Raute zeigt der Editor als `n in noten?` (mit `forText` ausgegeben, Technische Voraussetzung 3).
Tests (Listenzeile ersetzt, die Zeilen der Ausgabe, nachgerechnet): `[2, 1, 3, 2, 4]` ergibt `Durchschnitt: 2.40` · `[5]` ergibt `Durchschnitt: 5.00` (Grenzfall, ein Element) · `[1, 5]` ergibt `Durchschnitt: 3.00` · `[3, 1, 4, 1, 5, 2]` ergibt `Durchschnitt: 2.67` (der letzte Wert ändert das Ergebnis).
Tipps: (1) Was passiert vor der Schleife, was für jedes Element, was danach? (2) Die Raute heißt „n in noten“. In den Rumpf kommt nur das Aufsummieren. (3) Der Mittelwert steht nach der Schleife und teilt durch `len(noten)`.

**4 · Code zum Plan: Durchschnitt (★★, 8 Min; Block 2).** Art `code`, `data-mode="programm"`, Klausurform „Plan in Code übertragen“ mit Ausführen. Text: Übertrag deinen Plan in Code. Zeile 1 steht schon da und bleibt, wie sie ist: Die Tests setzen eigene Listen ein. Das Gerüst sagt dir, was jede Zeile tun soll (wie in Termin 10, Stufe 2).
Vorlage:
```python
noten = [2, 1, 3, 2, 4]
# Setze summe auf 0.
# Für jedes n in noten:
#     addiere n zu summe
# Teile summe durch die Zahl der Noten, das ist schnitt.
# Zeig: Durchschnitt: 2.40
```
Lösung zum Vergleich (aufklappbar, erst nach allen Tipps und einem Versuch, `data-loesung-nach-tipps="ja"` wie in Termin 10 und 11):
```python
noten = [2, 1, 3, 2, 4]
summe = 0
for n in noten:
    summe = summe + n
schnitt = summe / len(noten)
print(f"Durchschnitt: {schnitt:.2f}")
```
Tests wie Station 3 (Listenzeile ersetzt): `[2, 1, 3, 2, 4]` · `[5]` · `[1, 5]` · `[3, 1, 4, 1, 5, 2]`, dazu `[4, 4, 4]` ergibt `Durchschnitt: 4.00`. Alle nachgerechnet. Fehlt die Ausgabe oder ist `summe` falsch gestartet, nennt die Meldung die Zeile der Ausgabe (die Tests prüfen nur die Ausgabe).
Tipps: (1) Der Plan von Station 3, Zeile für Zeile. (2) Die Schleifenzeile heißt `for n in noten:` und endet mit einem Doppelpunkt. (3) Das Beispiel „Summe und Mittelwert“ in Abschnitt 2 und Karte 2.

**5 · Würfe sammeln (★, 5 Min; Block 3).** Art `gap` (Lückencode, `data-mode="programm"`, Lückenwerte werden gespeichert), vier Lücken. Text: Der Rechner würfelt fünfmal und sammelt die Würfe in einer Liste. Setz die vier Lücken ein.
```python
import random

wuerfe = ___
for i in range(___):
    wurf = random.randint(1, 6)
    wuerfe.___(wurf)
print(___)
```
Lösung: `[]`, `5`, `append`, `wuerfe`. Tests (Zufall fest über `mit_zufall`, Zeile der Ausgabe; `randint` genau fünfmal mit `(1, 6)`): Werte 4, 2, 6, 1, 3 ergeben `[4, 2, 6, 1, 3]` · Werte 6, 6, 1, 1, 6 ergeben `[6, 6, 1, 1, 6]` (der letzte Wert ändert die Liste). Beide nachgerechnet; die Aufrufe `[(1, 6)] * 5` stimmen.
Tipps: (1) Eine leere Liste hat nichts zwischen den Klammern. (2) Wie oft läuft die Schleife? (3) Karte 3 und der Beamer-Code in Abschnitt 3.

**6 · Kleinste und größte Temperatur (★★, 9 Min; Block 3).** Art `code`, `data-mode="programm"`. Text: Das Programm liest erst die Zahl der Tage, dann die Tageshöchsttemperatur jedes Tages (ganze Grad, auch unter 0). Es sammelt die Werte in einer Liste und zeigt zwei Zeilen: `Kleinste: -3` und `Größte: 8`. Der Merker beginnt mit dem ersten Element der Liste. Nimm weder `min` noch `max`: Das baust du jetzt selbst. Vorlage: ein Kommentargerüst in vier Zeilen (`# Lies die Zahl der Tage.`, `# Sammle so viele Temperaturen in der Liste temperaturen.`, `# Suche die kleinste und die größte Temperatur mit zwei Merkern.`, `# Zeig: Kleinste: -3 und Größte: 8`), kein fremder Code. Ohne Gerüst wären das rund 14 Zeilen frei in 9 Minuten, nur 15 Minuten nach dem ersten `append`; das Gerüst hält die Führung wie in Station 4.
Lösung zum Vergleich (aufklappbar, erst nach allen Tipps und einem Versuch, `data-loesung-nach-tipps="ja"`):
```python
n = int(input("Wie viele Tage? "))
temperaturen = []
for i in range(n):
    t = int(input("Temperatur: "))
    temperaturen.append(t)
kleinste = temperaturen[0]
groesste = temperaturen[0]
for t in temperaturen:
    if t < kleinste:
        kleinste = t
    if t > groesste:
        groesste = t
print(f"Kleinste: {kleinste}")
print(f"Größte: {groesste}")
```
Tests (Eingaben `n` und die Werte, die zwei letzten Zeilen, alle nachgerechnet): 5 Tage mit 4, -3, 8, 0, 2 ergibt `Kleinste: -3`, `Größte: 8` · 1 Tag mit 6 ergibt `Kleinste: 6`, `Größte: 6` (Grenzfall, ein Wert) · 3 Tage mit -5, -2, -8 ergibt `Kleinste: -8`, `Größte: -2` (wer das Maximum mit 0 startet, bekommt `Größte: 0`; wer das Minimum mit 0 startet, bekommt `Kleinste: 0` bei 1 Tag mit 6 und bei 3, 5, 5, 9, das ist der häufigere Fehler, nachgerechnet. In beiden Fällen, wenn die Ausgabe `0` zeigt, obwohl keine 0 eingegeben wurde, kommt die Meldung „Der Merker beginnt mit dem ersten Element, nicht mit 0.“) · 4 Tage mit 3, 5, 5, 9 ergibt `Kleinste: 3`, `Größte: 9` (der letzte Wert ist das Maximum).
Tipps: (1) Zwei Schritte: erst sammeln, dann suchen. (2) Karte 3 zum Sammeln, Karte 4 zum Suchen. (3) Für das Maximum drehst du das Vergleichszeichen um.

**7 · Fehler finden: Das größte Element (★★, 5 Min, zu Hause).** Art `code`, `data-mode="programm"`. Zwei Fehler: einer, den Python meldet, einer, den du nur an der Ausgabe findest.
Vorlage (Zeile 1 bleibt, die Tests setzen eigene Listen ein):
```python
werte = [-4, -9, -2, -7]
groesste = 0
for w in werte:
    if w > groesste
        groesste = w
print(f"Größte: {groesste}")
```
Lösung: Python meldet `SyntaxError: expected ':'` in Zeile 4 (nachgerechnet): Nach der Bedingung fehlt der Doppelpunkt. Danach läuft das Programm und gibt `Größte: 0` aus, obwohl die Liste kein `0` enthält: Der Merker beginnt mit 0 und bleibt dort. Behoben mit `groesste = werte[0]`. Ergebnis nach beiden Korrekturen: `Größte: -2`.
Tests (Listenzeile ersetzt, nachgerechnet): `[-4, -9, -2, -7]` ergibt `Größte: -2` · `[3, 8, 5]` ergibt `Größte: 8` (hier fällt der zweite Fehler nicht auf) · `[-1]` ergibt `Größte: -1` (Grenzfall) · `[5, 2, 9]` ergibt `Größte: 9`.
Tipps: (1) Führ das Programm aus und lies die Meldung von unten: In welcher Zeile fehlt etwas? (2) Läuft es, probier die Liste mit den Minuszahlen: Steht die Antwort in der Liste? (3) Mit welchem Wert muss der Merker beginnen? Abschnitt 3.

## G. Labor Teil B (Training, 4 Aufgaben, 28 Minuten) und Knobelaufgaben

Zu Hause zusammen **44 Minuten**: Ablauf verfolgen (4), Fehler finden (5), Selbstcheck (7), Training (28 = 6 + 8 + 6 + 8, nachgerechnet; vorher standen 30 und 46). Der Werkzeugkasten zählt wie bisher nicht mit. Aufgabe 1 des Trainings ist das **Warm-up von Termin 13**.

1. **Liste durchgehen von Hand** (★, 6 Min, `trace` als Tabelle, `sprache: "tabelle"`, 6 Zeilen, eine Spalte „Antwort“, `ausgabe: false`, `typhinweis: false`). **Wird Warm-up von Termin 13** (Termin 13 Abschnitt B übernimmt sie unverändert). Erst auf Papier, dann hier prüfen. Programm im Text: `werte = [5, 8, 2, 6]`, `summe = 0`, `for w in werte: summe = summe + w`. Nachgerechnet:

   | Zeile | Frage | Lösung |
   |---|---|---|
   | 1 | Welchen Wert hat `w` im 3. Durchlauf? | 2 |
   | 2 | Wie groß ist `summe` nach dem 2. Durchlauf? | 13 |
   | 3 | Wie groß ist `summe` am Ende? | 21 |
   | 4 | Wie oft läuft der Rumpf der Schleife? | 4 |
   | 5 | Wie groß ist der Mittelwert, mit zwei Nachkommastellen? | 5.25 |
   | 6 | Was ist `werte[3]`? | 6 |

   Fragetext mit Eingabeformat, weil `normVal` wörtlich vergleicht (nur Leerraum und Anführungszeichen werden angeglichen; `5,25` wäre falsch): Zeile 5 „Wie groß ist der Mittelwert, mit zwei Nachkommastellen? Schreib die Zahl mit Punkt wie in Python, zum Beispiel 3.50.“ Hinweis bei Zeile 1: „Der 3. Durchlauf nimmt das 3. Element, das hat den Index 2.“
2. **Plan in Code: Sechsen zählen** (★★, 8 Min, `klausur`). Text: Der Rechner würfelt sechsmal und sammelt die Würfe in einer Liste. Danach zählt das Programm, wie oft eine 6 dabei war, und zeigt die letzte Zeile `Sechsen: 3`. Plan:
   ```text
   wuerfe = []
   Schleife: i von 0 bis 5?
     wurf = random.randint(1, 6)
     wuerfe.append(wurf)
   anzahl = 0
   Schleife: w in wuerfe?
     Entscheidung: w == 6?
       ja: anzahl = anzahl + 1
   Ausgabe: "Sechsen:", anzahl
   ```
   Lösung (mit Python 3.13 nachgerechnet):
   ```python
   import random

   wuerfe = []
   for i in range(6):
       wurf = random.randint(1, 6)
       wuerfe.append(wurf)
   anzahl = 0
   for w in wuerfe:
       if w == 6:
           anzahl = anzahl + 1
   print(f"Sechsen: {anzahl}")
   ```
   Tests (Zufall fest, letzte Zeile, `randint` genau sechsmal mit `(1, 6)`): Werte 3, 6, 6, 1, 4, 6 ergibt `Sechsen: 3` · Werte 1 bis 6 in dieser Reihenfolge ergibt `Sechsen: 1` · Werte 2, 2, 2, 2, 2, 2 ergibt `Sechsen: 0` (Grenzfall) · Werte 6, 6, 6, 6, 6, 6 ergibt `Sechsen: 6` (Grenzfall) · Werte 6, 1, 1, 1, 1, 1 ergibt `Sechsen: 1` (die 6 steht vorn). Alle nachgerechnet. Der Plan zeigt wie Station 5 zwei Zeilen statt `append(random.randint(…))` (Festlegung 8). Der Test läuft über `mit_zufall`, nicht über `mit_liste`. Schema (je 1 Punkt): `import random` als erste Zeile · Liste vor der Schleife angelegt · `append` in der ersten Schleife · die Zählung steht in einer zweiten Schleife über die Liste. Tipps: (1) Zwei Schleifen: erst sammeln, dann zählen. (2) Karte 3 und Abschnitt 3. (3) Beim Zählen wächst `anzahl` nur, wenn `w` eine 6 ist.
3. **Nächstes Wort von Hand** (★, 6 Min, `trace` als Tabelle, `sprache: "tabelle"`, 6 Zeilen, eine Spalte „Antwort“, `ausgabe: false`, `typhinweis: false`, `gross: false`). KI Teil 2, ohne Rechner. Text: „Der Trainingstext hat vier Sätze: `der Hund läuft im Park .`, `der Hund schläft im Haus .`, `die Katze schläft im Haus .`, `der Hund schläft im Park .` Zähl, welche Wörter auf welche folgen. Trag die Zahl oder das Wort ein.“ Nachgerechnet:

   | Zeile | Frage | Lösung |
   |---|---|---|
   | 1 | Wie oft folgt auf `Hund` das Wort `schläft`? | 2 |
   | 2 | Wie oft steht `Hund` im Text (und es folgt immer ein Wort)? | 3 |
   | 3 | Wie viel Prozent der Fälle folgt auf `im` das Wort `Park`? | 50 |
   | 4 | Wie oft folgt auf `schläft` das Wort `im`? | 3 |
   | 5 | Welches Wort folgt auf `Katze` immer? | schläft |
   | 6 | Wie viele Sätze, die nicht im Text stehen, kann das Modell ab `der` bilden? | 1 |

   Fragetext Zeile 3: „Wie viel Prozent der Fälle folgt auf `im` das Wort `Park`? Trag nur die Zahl ein, ohne %.“ Hinweis bei Zeile 6: „Ab `der` kommt immer `Hund`, dann `läuft` oder `schläft`, dann `im`, dann `Park` oder `Haus`: 4 Sätze, einer steht nicht im Text, nämlich `der Hund läuft im Haus .`.“ Der Satz ist nicht falsch, er ist neu.
4. **Fehler finden: Durchschnitt** (★★, 8 Min, `code`, `data-mode="programm"`). Zwei Fehler, einer von Python gemeldet, einer an der Ausgabe. Vorlage (Zeile 1 bleibt):
   ```python
   punkte = [8, 5, 9, 6]
   summe = 0
   for p in punkte
       summe = 0
       summe = summe + p
   schnitt = summe / len(punkte)
   print(f"Durchschnitt: {schnitt:.2f}")
   ```
   Lösung: `SyntaxError: expected ':'` in Zeile 3 (nachgerechnet). Danach läuft das Programm und zeigt `Durchschnitt: 1.50` statt `7.00`: Die Zeile `summe = 0` steht im Rumpf und löscht die Summe in jeder Runde (nur der letzte Wert zählt). Behoben, indem die Zeile im Rumpf gelöscht wird. Tests (Listenzeile ersetzt, nachgerechnet): `[8, 5, 9, 6]` ergibt `Durchschnitt: 7.00` · `[7]` ergibt `Durchschnitt: 7.00` (Grenzfall; der Fehler fällt hier nicht auf) · `[2, 4]` ergibt `Durchschnitt: 3.00` (mit dem Fehler 2.00) · `[1, 2, 2]` ergibt `Durchschnitt: 1.67` (mit dem Fehler 0.67). Tipps: (1) Führ es aus, lies die Meldung von unten. (2) Läuft es: Passt die Summe zu den Zahlen? (3) Wo steht `summe = 0`, vor oder in der Schleife?

**Knobelaufgaben (freiwillig, zählen nicht im Fortschritt; je `<Knobel>` mit `<Aufgabe>` ohne `data-count`).** Nur Stoff bis Termin 12, Zeile 1 mit der Liste bleibt, die Tests setzen eigene Listen ein, beide `data-mode="programm"`. Ausgearbeitet und nachgerechnet.

- **`kn-1` · „Die längste Serie“** (`k-1`). Text: Beim Würfeln fällt oft dieselbe Zahl mehrmals hintereinander. Die Liste `folge` enthält Würfe. Zeig, wie lang die längste Serie gleicher Zahlen ist, als einzige Ausgabe, zum Beispiel `3` für `[3, 3, 5, 5, 5, 2, 2]`. Die Liste hat mindestens ein Element. Du darfst dir den vorherigen Wert merken.
  Musterlösung (nachgerechnet):
  ```python
  folge = [3, 3, 5, 5, 5, 2, 2]
  vorher = folge[0]
  serie = 0
  beste = 0
  for w in folge:
      if w == vorher:
          serie = serie + 1
      else:
          serie = 1
      if serie > beste:
          beste = serie
      vorher = w
  print(beste)
  ```
  Tests (Listenzeile ersetzt): `[3, 3, 5, 5, 5, 2, 2]` ergibt `3` · `[4]` ergibt `1` (Grenzfall) · `[1, 2, 3]` ergibt `1` · `[7, 7, 7, 7]` ergibt `4` · `[2, 2, 9, 9, 9, 9, 1, 1, 1]` ergibt `4` · `[5, 1, 1, 1, 5, 5]` ergibt `3`. Tipps: (1) Wann wird die Serie länger, wann beginnt eine neue? (2) Du brauchst drei Merker: den vorherigen Wert, die aktuelle Serie, die beste Serie. (3) Die beste Serie wird nach jedem Wert verglichen, nicht nur am Ende.
- **`kn-2` · „Der zweitgrößte Wert“** (`k-2`). Text: Die Liste `werte` hat mindestens zwei Werte, alle verschieden. Zeig den zweitgrößten Wert als einzige Ausgabe, ohne die Liste zu sortieren (`sort` gibt es noch nicht), zum Beispiel `7` für `[4, 9, 2, 7]`. Du darfst mit zwei Merkern arbeiten.
  Musterlösung (nachgerechnet):
  ```python
  werte = [4, 9, 2, 7]
  groesste = werte[0]
  zweite = werte[1]
  if zweite > groesste:
      groesste = werte[1]
      zweite = werte[0]
  for w in werte:
      if w > groesste:
          zweite = groesste
          groesste = w
      elif w > zweite and w != groesste:
          zweite = w
  print(zweite)
  ```
  Tests (Listenzeile ersetzt, jeweils gegen den zweitgrößten Wert der sortierten Liste geprüft): `[4, 9, 2, 7]` ergibt `7` · `[1, 2]` ergibt `1` (Grenzfall) · `[2, 1]` ergibt `1` · `[9, 8, 7]` ergibt `8` · `[7, 8, 9]` ergibt `8` · `[5, 9, 1, 8, 3]` ergibt `8` · `[-4, -9, -2, -7]` ergibt `-4`. Tipps: (1) Wenn ein neuer größter Wert kommt, was wird aus dem alten größten? (2) Zwei Merker, am Anfang aus den ersten zwei Elementen, in der richtigen Reihenfolge. (3) Ein Wert, der kleiner als der größte, aber größer als der zweite ist, ersetzt den zweiten.

## H. Videos (je etwa 2 bis 2,5 Minuten; hier nur der Inhalt, kein Sprechertext)

**Theorie (Lerneinheit, Abschnitt 1 und 4): „Beispiele sind die Regel“.** Playlist als Punkte im Feld, ein neues Lied und der nächste Nachbar mit Abstand; das falsch eingeordnete Beispiel und die drei Nachbarn; danach der Mini-Text, die Zählung nach `ist` und `von`, ein gezogener Satz und das Wort „Halluzination“. Keine Produktnamen.

**Python-Werkzeugkasten (Labor, Station 1): „Durch die Liste“.** Karte 1 zeigt die Schleife über die Liste, Karte 2 den Durchschnitt, Karte 3 die leere Liste mit `append`, Karte 4 den Merker.

**Beispiel (Labor, Station 3 und 4): „Durchschnitt Schritt für Schritt“.** Aus der Liste von Noten wird der Plan, dann die Schleife, dann der Code; ein Lauf mit einem Element.

Abschnitt 2 und 3 haben sonst kein eigenes Video. Die Videos werden erst geplant, dann erzeugt (Sprechertext zuerst, Vertonung später).

## I. Ablaufplan für den Dozenten

Jeder 30-Minuten-Block verplant höchstens 28 Minuten, der letzte höchstens 24. Hier im Zuschnitt mit der Pause; in der App laufen die Minuten ohne sie durch (0–10, 10–40, 40–70, 70–100, 100–125, Titel „Ablauf des Termins (125 Minuten)“), und die Pause wird nicht erwähnt.

| Minuten | Wo | Was |
|---|---|---|
| 0–10 | Papier, Beamer | **Warm-up.** Training 11, Aufgabe 3 „Liste verfolgen“ auf Papier (5), Auflösung (2). Brücke: 1000 Lieder, wer schreibt die Regel? (3) |
| 10–40 | Lerneinheit 1 | **Theorie: aus Beispielen lernen.** Regeln von Hand gegen Beispiele (5). Wörter (3). Nächster Nachbar und Abstand am Beamer (4). Baustein „Nächster Nachbar“ mit Vermutung (9). Falsches Beispiel, drei Nachbarn (3). Echte Systeme in einem Satz (1). Verplant: 25. |
| 40–70 | Lerneinheit 2, Labor 1 (Karte 1 und 2), 3, 4 | **Programmieren 1: for über die Liste.** Rückgriff Termin 11 und Frage (3). Muster und „Schritt für Schritt“ am Beamer (6). Vorhersage „Wert oder Platz?“ (2). Plan zeichnen, Station 3 (7). Code zum Plan mit Gerüst, Station 4 (8). Läufe und Grenzfall am Beamer (1). Verplant: 27. |
| 70–80 | – | **Pause** (nur im Zuschnitt). |
| 80–110 | Lerneinheit 3, Labor 1 (Karte 3 und 4), 5, 6 | **Programmieren 2: sammeln, Merker.** Leere Liste und `append`, Beamer (4). Lückencode „Würfe sammeln“ (5). Baustein „Der Merker“ mit Vermutung (7). Muster `kleinste` am Beamer (2). Station 6 selbst (9). Läufe und Grenzfälle am Beamer (1). Verplant: 28. |
| 110–135 | Lerneinheit 4 | **Theorie: das nächste Wort.** Aufgabe des Modells, Handy-Vorschlag (3). Wahrscheinlichkeit durch Zählen am Beamer (4). Baustein „Das nächste Wort“ mit Vermutung (8). Halluzination und was es für dich heißt (4). Auftrag für zu Hause, Pflicht, zusammen 44 Minuten (2). Termin 13 beginnt mit Training 1 „Liste durchgehen von Hand“ auf Papier (1). Verplant: 22. |

Wenn die Zeit knapp wird: Im Block 10–40 entfällt zuerst das Beamer-Beispiel für den Abstand (der Baustein zeigt ihn), dann die Regel von Hand. Im Block 40–70 hat der Code zum Plan (Station 4) Vorrang vor dem Plan: Der Plan wird dann nur gelesen. Im Block 80–110 entfällt zuerst „Muster am Beamer“, dann der Lückencode (Station 5, wird zu Hause gemacht, Pflicht 49 Minuten, das wird gesagt); Station 6 hat Vorrang. Im letzten Block bleibt der Baustein mit der Vermutung, die Halluzination wird dann in einem Satz gesagt. Die Pause fällt nie weg.

Die drei Klausurformen im Termin: Plan zeichnen (Station 3), Plan in Code übertragen (Station 4; Station 5 ist ein Lückencode und zählt nicht zu den drei Formen), Code lesen (Vorhersage in Block 2, Station 2 zu Hause, Selbstcheck 5 und 6). Zu Hause dazu: Plan in Code im Klausurmodus (Training 2), Fehler finden (Station 7, Training 4).

---

# Bewusst weggelassen

**KI**
- Formeln zu Wahrscheinlichkeiten, Normieren der Merkmale (Tempo und Lautstärke haben dieselbe Skala), Wahl von `k` über 3, Trainings- und Testdaten getrennt (kommt in Termin 13 im Baustein): nicht jetzt.
- Neuronale Netze, Tokens, Aufmerksamkeit, Training mit Gradienten, Größe echter Modelle: nur der Satz, dass echte Systeme viel mehr Daten und Kontext nutzen.
- Nächster Nachbar und Sprachmodell als **Code**: bleibt draußen (Listen in Listen und Zählen von Wörtern brauchen Dictionaries oder Tupel; beides ist nicht Kursstoff).
- Bilderkennung, Sprachsteuerung, Empfehlungssysteme als eigene Themen: nur als Beispiel in einem Satz.
- Klausur: nur Verständnisfragen (Selbstcheck 1 bis 4 üben das).

**Listen**
- `sum`, `min`, `max` (Termin 13), `for i in range(len(liste))` (Termin 13), Liste als Parameter (Termin 13), Zählliste (Termin 13), 3D-Welle (Termin 13).
- `sort`, `sorted`, `in`, `remove`, `pop`, Slices, negative Indizes, Listen mit Text oder gemischten Typen, Listen in Listen (Termin 15, P9).
- Eine leere Liste bei `summe / len(liste)`: nicht als Aufgabe (nur gelesen, `ZeroDivisionError`).
- Eingaben bis zu einem Stoppwert (Schleife mit `while`) in eine Liste sammeln: nur über feste Zahl n (`for i in range(n)`).

**Aufbau**
- Selbstcheck über das ganze Semester: nein. Keine Pausen in der App.
- Videos zu Abschnitt 2 und 3: nein; die Bausteine und „Schritt für Schritt“ genügen.

---

# Technische Voraussetzungen

Belegt heißt: im Code gelesen oder gerechnet. Nicht ausprobiert ist ausdrücklich gesagt.

1. **Dateinamen alt belegt (Pflicht, ca. 1 Stunde).** `site/assets/js/explorables-v12.js` (660 Zeilen, „Testen & Debuggen“) und `site/assets/css/v12.css` (127 Zeilen); ebenso `video-src/v12-beispiel`, `v12-common` (`h12.py`, `tts_run.py`), `v12-python`, `v12-theorie` (je `render.py`, `texte.py`), `site/assets/img/v12-hook.png` und `.webp`, `briefing/v12-beispiel.py`, `briefing/berichte/v12.md`. Treffer für die beiden Bausteindateien: nur in `app/dist`, `app/dist-frei` (Build-Ausgabe, wird neu erzeugt) und kein Treffer in `app/inhalte`, `app/src`, `docs`, `site`; `app/skripte/pruefe-abgleich.mjs` benutzt `inf-mb/v12/done` und `inf-mb/v13/…` nur als Schlüssel für Testdaten, nicht als Dateien (vor dem Bau gegen die neue Lektion V12 prüfen, ob der Speicherpfad kollidiert). Videos unter `site/assets/video/` gibt es für V12 und V13 nicht. Vorschlag wie bei V05 und V10: die Dateien durch die neuen ersetzen; der Verlauf steht in Git. **Der Vertonungsagent arbeitet an `video-src/v08` bis `v10`: `video-src/v12-*` ist also frei, aber erst beim Bau von V12 anzufassen.**
2. **Tests mit ersetzter Listenzeile (Pflicht, ca. 0,5 Tag).** `run_program` führt den Quelltext des Studierenden aus; `src` ist in den Tests nicht erreichbar (`aufgaben.js`, Funktion `run_program` im Python-Zweig `if mode == "programm"` mit `_run_user(src, [], True, False)`, gelesen; Zeilennummern ändern sich, vor dem Bau die Stelle suchen), und `ns` hat keinen Namen für den Quelltext. Für Aufgaben mit fester Liste in Zeile 1 braucht es eine Hilfsfunktion **`mit_liste(name, werte, eingaben=())`**: Sie ersetzt die Zeile, die mit `<name> = [` beginnt (der Name wird mitgegeben, damit bei zwei Listenzeilen, etwa `durchmesser` und `teile` in Termin 13, die richtige getauscht wird), durch `werte` und führt den Quelltext aus. **Sie gibt `(ausgabe, ns)` zurück** (Ausgabe wie `run_program` und der Namensraum nach dem Lauf; Termin 13 Station 7 braucht `meine_welle`); die Tests von Termin 12 benutzen nur die Ausgabe. Fehlt die Zeile `<name> = [`, zeigt sie die Meldung „Die Zeile `<name> = [...]` fehlt, sie darf nicht gelöscht werden.“ Gilt für Station 3, 4, 7, Training 4 und die Knobelaufgaben (Training 2 nicht: Die Liste dort entsteht erst im Programm, geprüft über `mit_zufall`). Test in `aufgaben-liste.test.mjs`: Ein Programm mit `print("Durchschnitt: 2.40")` fällt bei `[1, 5]` durch. Ohne den Zusatz bliebe nur die feste Liste: Dann besteht jede Aufgabe mit einer fest eingetragenen Ausgabe alle Tests (Aufgabe wird kopierbar), das ist die Alternative ohne Werkzeugbau. Die Station 5 (Lückencode, `mit_zufall`), Station 6 (Eingaben) und Training 2 (`mit_zufall`) brauchen den Zusatz nicht. Ob er gebaut wird, ist Offene Frage 3. Nicht ausprobiert.
3. **Plan-Editor, Schleife über eine Liste (kein Umbau nötig, Beschriftung offen).** `forText` (`pap-engine.js`, Funktion `forText`) gibt `p in punkte` unverändert aus (nachgerechnet mit `PapEngine.forText`: `n in noten` ergibt `n in noten`, `i in range(len(h))` ergibt `i von 0 bis len(h) − 1`); `toText` und die Prüfung (`:613`) verlangen `variable in …`, was erfüllt ist. Die Form `p in punkte?` gilt in beiden Papieren (Offene Frage 1). Der Plan-Editor kennt die Operation `noten = [2, 1, 3, 2, 4]` als freien Text (nicht im Browser ausprobiert). Station 3 braucht `data-ohne-code` (in Termin 10 beschlossen, Technische Voraussetzung 4): Fehlt der Zusatz beim Bau, lässt sich der Code aus dem Plan kopieren, und Station 4 verliert ihren Sinn.
4. **Bausteine `nachbar`, `merker`, `wort` (zusammen ca. 1,5 Tage).** `nachbar` etwa 0,5 Tag: SVG-Feld, zehn Beispiele als Daten (Festlegung 4), Rechenkern `vorschlag(beispiele, punkt, k)` ohne DOM; Test über alle 121 Einstellungen (kein Gleichstand an der zählenden Stelle, kleinster Unterschied größer als 0,03) und die fünf Zeilen der Tabelle in Festlegung 4. `merker` etwa 0,5 Tag: Rechenkern `schritte(liste)` liefert Merker und Zahl der Neusetzungen je Schritt; Test: `[5, 3, 8, 1, 9, 2]` ergibt 2, aufsteigend 0, absteigend 5. `wort` etwa 0,5 Tag: Zählung als Daten (Festlegung 5), Ziehen mit übergebener Zufallsfunktion; Test: vier mögliche Sätze ab `Rom` mit den Wahrscheinlichkeiten 1/6, 1/6, 1/6 und 1/2 (Summe 1), zwei der drei Hauptstadt-Sätze falsch, falscher Anteil 1/3. Test `app/skripte/tests/explorables-v12.test.mjs` nach dem Muster von `explorables-v10.test.mjs`. Alle Rechenkerne nicht im Browser ausprobiert.
5. **Meldungen und Testdaten.** Mit Python 3.13 ausgegeben: `SyntaxError: expected ':'` (Station 7 Zeile 4, Training 4 Zeile 3), `ZeroDivisionError` nur als Wort im Text. Das Warm-up (Training 11, Aufgabe 3) meldet keinen `IndexError` (nachgerechnet: `[10, 9, 2, 8]`, `4`, `8`); die Meldung kommt in Termin 12 nicht vor. Alle Zufallswerte stammen aus `mit_zufall`; kein Test hängt von einem echten Zufall ab. Antworten mit Zahlen und Wörtern (Training 1 und 3) werden wörtlich verglichen (Funktion `normVal` in `aufgaben.js`; Dezimalkomma und `%` zählen als falsch, deshalb steht das Eingabeformat im Fragetext, Abschnitt G); Zeile 5 von Training 3 hat die Antwort `schläft` (`gross: false` für die ganze Aufgabe).
6. **`kurs.yaml` (nach dem Bau, ca. 0,5 Stunden).** `lektion: V12` bei Termin 12, Eintrag V12 mit `titel` „Wie lernt ein Rechner? Beispiele, Wörter und Listen durchgehen“, `kurz` „KI, Listen durchgehen“, `hook` „Der Rechner rät das nächste Wort“, `python` laut Abschnitt A, `lerneinheit: v12-ki-und-listen.html`, `labor: v12-labor.html`, `aktiv: false`. Termin 11 muss vorher gebaut sein.
7. **Gebaut werden danach:** `kurs.yaml` (Punkt 6), `app/inhalte/v12/lerneinheit.mdx`, `app/inhalte/v12/labor.mdx` (`zuhause="44"`) mit den Aufgaben `w-trace`, `w-plan`, `w-code`, `w-wuerfe`, `w-temperatur`, `w-fehler`, `tr-1` bis `tr-4`, Knobel `k-1`, `k-2` (je `.vorlage.py`, `.tests.py`, `.solution.py`, Pläne und Daten als `.json`, `tr-2.scheme.json`), `explorables-v12.js`, `v12.css`. Der Aufwand der Werkzeug-Punkte 2 und 4 liegt bei rund 2 Tagen.

---

# Entscheidungen des Dozenten (2026-11-28)

Alle drei Fragen unten sind mit der Empfehlung beantwortet: (1) die Raute über eine Liste heißt `p in punkte?` (wie im Code, auch in Termin 13 und in der Klausur); (2) Beispielwelt für „nächster Nachbar“ ist die Playlist (Tempo und Lautstärke, Klassen „Lernen“ und „Sport“); (3) die Testhilfe `mit_liste` wird gebaut (gilt für Termin 12 und 13), mit der Regel „Die Zeile mit der Liste nicht ändern“.

# Offene Fragen an den Dozenten (beantwortet, siehe oben)

1. **Wie wird die Schleife über eine Liste im Plan beschriftet?** Der Plan-Editor zeigt die Raute heute als `p in punkte?` (unverändert, Technische Voraussetzung 3); die Zählschleife heißt `i von 1 bis 5?`. Empfehlung: `p in punkte?` (deckt sich mit dem Code, kein Umbau, gilt auch in Termin 13). Alternative: „für jedes p aus punkte?“ (nur Sprache, Editor-Zusatz ca. 1 Stunde, aber die Klausur müsste dieselbe Form verlangen).
2. **Ist die Playlist die richtige Beispielwelt für „nächster Nachbar“?** Tempo und Lautstärke (beide von 0 bis 10, Klassen „Lernen“ und „Sport“, ausgedachte Daten) sind aus dem Alltag und brauchen keine Skalen-Umrechnung. Alternative: Spielfiguren („Tank“ oder „Magier“ nach Lebenspunkten und Tempo); gleiche Technik, der Baustein ändert nur Texte und Daten (nach der Wahl muss die Datentabelle in Festlegung 4 neu gerechnet werden).
3. **Bauen wir `mit_liste` (ca. 0,5 Tag, gilt für Termin 12 und 13)?** Es ersetzt die feste Listenzeile in den Tests, damit keine Aufgabe mit einer fest eingetragenen Ausgabe besteht (Technische Voraussetzung 2), und bringt die neue Regel „Die Zeile mit der Liste nicht ändern“ für Studierende. Termin 13 setzt es voraus. Empfehlung: ja. Alternative: feste Liste ohne Ersatz; dann sind Station 3, 4, 7, Training 4 und die Knobelaufgaben mit fest eingetragener Ausgabe lösbar, und Termin 13 Station 2, 3, 7 ebenso.
