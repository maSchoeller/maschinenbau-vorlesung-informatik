# Konzept: Schritt für Schritt, Roboterwelt, Kursbefehle

Stand 24.12.2026. Auftrag des Dozenten: „Schritt für Schritt“ verbessern (Roboter und CAD darin sehen, Speicher nicht aufblähen), je Termin mindestens zwei anspruchsvolle Roboteraufgaben im Stil von JavaKara, Hilfsfunktionen sichtbar erklären und als Nicht-Python kennzeichnen.

## 1. Was heute stört

| Befund | Ursache |
|---|---|
| Der Speicher quillt über, sobald ein Bauteil entsteht | Ein Zylinder ist ein Dictionary aus 98 Ecken und 192 Dreiecken. Der Visualisierer klappt es auf, rund 50 Kästen je Körper |
| In „Namen“ stehen elf fremde Einträge, sogar `json` und `math` | `from bauteil3d import *` holt alles, was im Modul steht |
| Beim Roboter fehlt „Schritt für Schritt“ | Der Visualisierer bekommt weder Lager noch Zusatzdateien |
| Bei CAD geht es nur, wenn man vorher „Ausführen“ gedrückt hat | derselbe Grund |
| Niemand sagt, dass `vor()` oder `zylinder()` kein Python ist | Die Befehle stehen verstreut in Aufgabentexten, einige nirgends. Editor und Befehls-Bibliothek kennen sie nicht |

## 2. Schritt für Schritt

Leitgedanke: Gezeigt wird, was das Programm des Studenten tut. Was die Lernplattform intern tut, bleibt zu, bis jemand es öffnet.

**Bühne.** Programme mit Roboter oder Bauteil bekommen unter dem Code eine Bühne, die mit jedem Schritt mitgeht, vor und zurück.
- Roboter: das Lager im Zustand genau dieses Schritts, dazu die Antwort des Sensors (`frei()` → False).
- Bauteil: der Körper, der gerade entstanden ist, zum Drehen. Solange `zeige()` nicht gelaufen ist, steht dabei „nur im Speicher“. Danach „ausgegeben“. Das neu hinzugekommene Teil ist farbig.

**Speicher.** Ein Bauteil ist ein Kasten mit Bild, Maßen und Herkunft („Zylinder, Durchmesser 20, Länge 10“), nicht hundert Listen. Bei `vereinige` stehen die Teile als kleine Bilder darin. In „Experte“ steht eine Zeile dazu, was wirklich gespeichert ist (Ecken, Dreiecke). Die importierten Befehle sind ein einziger Eintrag.

**Zwischenergebnisse.** In `reihe = vereinige(reihe, verschiebe(zylinder(10, 30), x))` passieren drei Dinge. Die Erklärung zeigt sie der Reihe nach, von innen nach außen, mit Bild.

**Werte am Code.** Rechts neben der Zeile steht, was sie zuletzt bewirkt hat: `anzahl = 2`, `wahr`, `Durchlauf 3`.

**Mitraten.** Einschaltbar: Vor jeder Bedingung fragt die Ansicht „wahr oder falsch?“ und zeigt erst dann, wie es weitergeht. Zuschauen allein bringt laut Forschung wenig, eine eigene Vorhersage mehr (Naps u. a. 2002; Hundhausen u. a. 2002, beides nur aus Zusammenfassungen).

**Bedienung.** Antippen einer Codezeile springt zum nächsten Mal, wenn sie drankommt. Erklärung und Bühne haben feste Höhe, beim Weiterklicken springt nichts. Die drei Ansichten Einfach, Speicher, Experte bleiben.

## 3. Kursbefehle

Name überall gleich: **Kursbefehle**. Satz dazu: „Diese Befehle gibt es nur auf dieser Lernplattform, nicht im normalen Python.“

- Eine Quelle für alles: `site/assets/data/kursbefehle.json` (Name, Aufruf, Wirkung, Antwort, Beispiel, ab welchem Termin).
- **Leiste an der Aufgabe**, offen sichtbar über dem Editor: eine Zeile mit den Befehlen, die etwas tun, eine mit denen, die eine Frage beantworten. Antippen setzt den Befehl in den Editor.
- **Editor:** eigene Farbe, Vorschläge beim Tippen, Erklärung beim Antippen, jeweils mit dem Hinweis „Kursbefehl“.
- **Befehls-Bibliothek:** ein Eintrag je Befehl, mit Kennzeichen und Filter.
- **Schritt für Schritt** benutzt dieselben Texte.

## 4. Roboterwelt

Vorbild ist Kara (SwissEduc, ETH): kleine Welt, wenige Befehle, Aufgaben, die in mehreren Welten funktionieren müssen. Übernommen werden Ideen, keine Texte und keine Welten.

Neu:
- `frei_links()`, `frei_rechts()`: für Tunnel, Wandfolge, Labyrinth.
- `bodenfarbe()`: Farbe des eigenen Feldes, "" ohne Farbe. Damit kann der Roboter lesen, was er gemalt hat.
- Rollcontainer: `vor()` schiebt ihn, wenn dahinter frei ist. `container_da()` fragt danach.
- **Lager umbauen:** Jede Aufgabe lässt sich in einem selbst gebauten Lager ausprobieren. Der Knopf dafür steht unter dem Lager und nimmt den eigenen Code mit. Geprüft wird weiter in den vorgegebenen.
- **Fernsteuerung** auf der Seite „Roboterwelt“: von Hand fahren und dabei sehen, welcher Befehl das ist und was alle Fragen gerade antworten. Die Fahrt lässt sich als Programm übernehmen, ein Lager als Link weitergeben.

## 5. Zwei Roboteraufträge je Termin

Freiwillig, 3 bis 4 Sterne, nur mit dem Stoff bis zu diesem Termin, eigener Abschnitt „Roboterwelt“ nach den Aufgaben für zu Hause. Sie zählen nicht im Fortschritt. Jeder Auftrag wird in mindestens zwei Lagern geprüft (Ausnahme Termin 01: ohne Verzweigung gibt es dort nur eines).

| Termin | Auftrag 1 | Auftrag 2 | Neuer Kursbefehl |
|---|---|---|---|
| 01 Ablauf | Lieferung um die Ecke | Zwei Pakete, ein Greifer: Plätze tauschen | vor, links, rechts, nimm, ablegen |
| 02 if/else | Liegt da was? Nehmen oder abstellen | Umleitung, wenn der Weg versperrt ist | frei, paket_da |
| 03 and/or | Die richtige Abzweigung | Die enge Stelle: abstellen, wo beide Seiten zu sind | frei_links, frei_rechts |
| 04 while | Ende des Tunnels | Der kurvige Gang | am_ziel |
| 05 for | Slalom | Die größte Lücke finden | – |
| 06 Schleife in Schleife | Negativ malen | Treppe aus Farbfeldern | male, bodenfarbe |
| 07 Funktionen | Hindernisse umfahren | Spirale | sage |
| 08 Text und Zahl | Wegweiser: Schilder sagen, wohin | Kachelmuster mit Rest | lies |
| 09 Zufall | Irrfahrt mit Schrittzähler | Zufallsmuster ohne gleiche Nachbarn | – |
| 10 Spiel | Labyrinth mit der rechten Hand | Container an den Platz schieben | container_da |
| 11 Text durchgehen | Fahrplan als Text: „VVLV“ | Geheimer Fahrplan (verschoben) | – |
| 12 Listen | Farbtabelle: Die Nummer auf dem Schild ist der Index | Bestand je Gang in eine Liste | – |
| 13 Liste durchgehen | Der vollste Gang | Weg merken und zurückfahren | – |
| 14 Liste und Funktion | Balkendiagramm malen | Paketstapel sortieren | – |

Termine 15 bis 22 sind noch nicht geschrieben. Dort passen: Lagerplan aus Datei (15), Raster als Liste von Listen (16), Roboter als Zustandsautomat (17).

**Termine 01 bis 04** sind gehalten. Vorhandene Aufgaben, Texte und Fortschritt bleiben dort unverändert, die Aufträge kommen nur dazu.

## 6. Grenzen

- Schrittweite bleibt die Zeile. Teilausdrücke gibt es nur für Kursbefehle, nicht für jede Rechnung.
- Höchstens 1000 Schritte je Aufzeichnung.
- `vereinige` hängt Körper aneinander, es verschmilzt sie nicht. Bohrungen gehen nur mit `ring` und `flansch`.
- Zwei Aufträge mehr je Termin sind mehr Auswahl, nicht mehr Pflicht. Termine 05 bis 11 hatten schon vier bis fünf freiwillige Aufgaben. Wenn die Liste zu lang wirkt, sollten zuerst die alten Zusatzaufgaben gehen.

Quellen: JavaKara-Aufgabensammlung und -Unterlagen (swisseduc.ch), Reeborg’s World (reeborg.ca), Python Tutor (pythontutor.com), Bret Victor, Learnable Programming (worrydream.com).
