# Zuschnitt Termin 13 (Entwurf zur Bestätigung)

**Überholt seit 25.12.2026:** Für die Aufgaben auf „Programmieren“ gilt [aufgaben-konzept.md](aufgaben-konzept.md): eine Liste, 9 oder 10 Aufgaben. Die Theorieteile unten gelten weiter.

> Stand vor dem Umbau auf 22 Termine (`umbau-22-termine.md`): Termin 11 bis 13 (V11 bis V13) in diesem Text sind heute Termin 12 bis 14 (V12 bis V14). Die Videonamen `v11-*` bis `v13-*` gelten weiter.

Aufbau und Ton wie `briefing/termin-10-zuschnitt.md`. Grundlage ist `briefing/termin-12-14-konzept.md` mit den Entscheidungen des Dozenten vom 2026-11-28 (Entscheidung 4 bis 6 und die verbindliche Aufteilung der Listen auf die drei Termine). Termin 13 schließt die Listen ab (Teil 4 bis 6) und die KI (Teil 3). Alle Zahlen, Programme, Ausgaben, Fehlermeldungen und Testdaten sind mit Python 3.13.1 nachgerechnet (Pyodide 0.26.4 ist Python 3.12; die genannten Meldungen sind in beiden gleich). Termin 12 steht in `briefing/termin-13-zuschnitt.md`; beide Papiere sind aufeinander abgestimmt (Datensätze, Namen, Muster).

## Aufteilung

| Einheit | Termin 13 |
|---|---|
| T8 Wie funktioniert KI?, Teil 3 von 3 | Block 1: KI verantwortlich nutzen: die Daten bestimmen das Ergebnis, Ergebnis prüfen (das Verfahren antwortet immer), der Tutor der App |
| P7 Listen, Teil 4 von 6 | Block 2: `for i in range(len(liste))`, Elemente ändern, Würfelstatistik mit einer Zählliste |
| P7 Listen, Teil 5 von 6 | Block 3: Liste als Parameter, dieselbe Liste in der Funktion, danach `sum`, `min`, `max` als Abkürzung (Liste als Rückgabewert nur in der Knobelaufgabe, Offene Frage 5) |
| P7 Listen, Teil 6 von 6 | Block 4: 3D: gestufte Welle aus einer Liste von Durchmessern |

Beispielwelt: Theorie dieselbe Playlist wie in Termin 12 (Testlieder) und der Tutor der App; Programmieren Würfelstatistik, Noten, Temperaturen und die gestufte Welle. Maschinenbau nur im letzten Block, wo es natürlich passt.

Reihenfolge: Die Theorie steht am Anfang (10 bis 40), die Listen füllen die drei folgenden Blöcke. So endet der Termin mit einem sichtbaren Ergebnis (der Welle) und nicht mit Theorie (wie Termin 10). Die Pause liegt zwischen Block 2 und Block 3 (nur hier im Zuschnitt). Der letzte Block hat 24 Minuten.

Abweichungen vom Konzept vorweg:

- **3D-Welle ohne Tupel** (Konzept, Teil 6): Nicht `welle()` (braucht Paare), sondern eine Schleife über die Liste der Durchmesser. Die Körper werden in einer **zweiten Liste `teile`** gesammelt (`append`, wie in Termin 12) und am Ende mit `vereinige(teile)` verbunden. Das ist eine Entscheidung dieses Zuschnitts (Offene Frage 2): Es reicht ohne Sonderfall für das erste Element, und die Stufen liegen mit `verschiebe(…, 0, 0, i * laenge)` übereinander. Mit Python 3.13 nachgerechnet: `vereinige(teile)` ergibt dieselben Maße und dasselbe Volumen wie `welle([(30, 20), (24, 20), (18, 20), (12, 20)])` (30 mal 30 mal 80 mm, 30 449,2 mm³).
- **Eine Falle gehört dazu:** Eine Funktion, die Elemente ändert, ändert die Liste des Aufrufers. Das steht in Block 3 als Baustein (Offene Frage 1).
- **Prüfen mit Testdaten steht im Baustein, nicht als eigener Abschnitt:** Der Baustein „Daten und Ergebnis“ prüft ein Verfahren mit Liedern, die es nicht gelernt hat.
- **Datenschutz-Hinweis zum Tutor** nennt die Datenweitergabe, die die Kontoseite der App beschreibt (Offene Frage 3).

## Festlegungen für Termin 13

Es gelten alle Festlegungen aus Termin 02 bis 12 (Stationsreihenfolge, drei gestufte Tipps, Grenzfall in jeder Aufgabe, höchstens 28 Minuten je Block verplant und im letzten Block höchstens 24, Videos laufen nicht im Termin, Pausen stehen nicht in der App, Meldungstexte ohne Gedankenstrich, Testdaten mit letztem Eingabewert, der das Ergebnis ändert, Zufall in den Tests über `mit_zufall`, Listenzeile durch den Test ersetzbar über `mit_liste`, Termin 12 Technische Voraussetzung 2). Dazu neu:

1. **Kennung V13**, Ordner `app/inhalte/v13/`, Adressen `v13-ki-pruefen-und-listen.html` und `v13-labor.html`, Bausteine in `explorables-v13.js` mit `v13.css`. Die Dateinamen sind alt belegt (Technische Voraussetzung 1). In `kurs.yaml` bekommt `termine` bei `nr: 13` den Zusatz `lektion: V13`, der Eintrag unter `lektionen` zunächst `aktiv: false`.
2. **KI Teil 3, Tiefe „verstehen“, nur Aussagen, die tragen:** Bei einem Verfahren, das aus Beispielen lernt, bestimmen die Beispiele das Ergebnis mit (auch das Verfahren zählt, drei Nachbarn gleichen einen Fehler teilweise aus: Termin 12). **Das Verfahren im Baustein** liefert eine Antwort, auch wenn kein Beispiel in der Nähe liegt, und zeigt nicht an, wie sicher es ist (keine Aussage über „die KI“ allgemein: Es gibt Systeme, die Sicherheit ausgeben oder ablehnen). Sprachmodelle **können** flüssige, aber falsche Texte erzeugen (Termin 12). Darum wird jedes Ergebnis geprüft, mit den Mitteln, die du schon hast: ausführen, Grenzfall, nachrechnen, eine zweite Quelle. Keine Zahlen zu Fehlerraten echter Systeme, keine Namen von Diensten, keine Werbung, keine Warnung vor „der KI“ als Ganzem. Die Antwort „einer KI“ in der Vorhersage ist **ausgedacht** und steht so im Text.
3. **Der Tutor der App** wird nur so beschrieben, wie die App ihn beschreibt (`app/src/pages/konto.astro`): Er gibt Hinweise statt fertiger Lösungen. Er ist ein Sprachmodell eines Anbieters; Fragen gehen samt bisherigem Gespräch und, wenn du es zulässt, deinem Code, der letzten Ausgabe und der Aufgabe an diesen Anbieter in den USA. Der Wortlaut wird vor dem Bau gegen die Kontoseite geprüft. Folgerungen, die der Termin zieht: erst selbst versuchen, die Antwort am eigenen Beispiel prüfen, keine Passwörter und keine persönlichen Daten schreiben, Code nicht nur kopieren (dann fehlt er in der Klausur im Kopf).
4. **Die Testlieder** (Baustein 1): ausgedachte Daten, dieselben Merkmale und Klassen wie in Termin 12 (Tempo und Lautstärke von 0 bis 10; „Lernen“, „Sport“), ein Nachbar. Drei Datensätze, acht Testlieder, die in keinem Datensatz vorkommen. Die Tabellen stehen in Abschnitt D, nachgerechnet.
5. **Listen, feste Namen und Muster** (gelten für Station 2 bis 7 und das Training): Die Schleife über die Indizes heißt `for i in range(len(liste)):` und liest `liste[i]`. Elemente ändert man nur über den Index (`punkte[i] = punkte[i] + 1`); `for p in punkte: p = p + 1` ändert die Liste nicht (Vorhersage). Die **Zählliste** für einen Würfel mit sechs Seiten ist immer eine Liste mit sechs Nullen, geschrieben als `[0, 0, 0, 0, 0, 0]` (kein `[0] * 6`, kein `append` zum Auffüllen); Karte 2, Selbstcheck 5 und Training 3 haben bewusst drei Plätze (`zaehler = [0, 0, 0]`, kleiner zum Rechnen von Hand, anderer Name); gezählt wird mit `haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1`, weil Würfel bei 1 beginnen und die Liste bei 0 (der Fehler `IndexError` für `haeufigkeit[6]` ist die Falle, Training 4). Ausgabe der Statistik: sechs Zeilen `1: 2 mal` (`f"{i + 1}: {haeufigkeit[i]} mal"`).
6. **Funktionen mit Listen:** Der Parameter heißt `werte`, die Funktion gibt zurück (`return`), nicht `print` (Rückgriff Termin 07 und 09); sie hat höchstens zwei Parameter (Termin 09). Eine Liste als Rückgabewert (`return liste`) kommt nur in der Knobelaufgabe kn-2 vor (Offene Frage 5). **Die Funktion bekommt dieselbe Liste, nicht eine Kopie:** Ändert sie Elemente, hat der Aufrufer die geänderte Liste (Baustein 3). Eine Zahl dagegen bleibt draußen unverändert (Termin 08, lokale Namen).
7. **Abkürzungen:** `sum(liste)`, `min(liste)`, `max(liste)` (Eingabe: eine Liste mit mindestens einem Element) kommen erst, nachdem Summe, Minimum und Maximum selbst gebaut sind (Termin 12). `sum(punkte) / len(punkte)` ist der Mittelwert. Die Meldung bei einer leeren Liste wird **nicht zitiert** (ihr Wortlaut ist nur für Python 3.13 geprüft, nicht für Pyodide); in der Lerneinheit steht nur das Wort „Fehler“.
8. **3D-Welle:** Ergebnis heißt `meine_welle` (nicht `welle`, das ist eine Funktion aus `bauteil3d`), die Länge jeder Stufe ist `laenge = 20` mm. `from bauteil3d import *` steht in der Vorlage, nicht erklärt (Termin 06). Die Liste `durchmesser` steht in der Vorlage; die Tests ersetzen sie.
9. **Warm-up aus Training 12, Aufgabe 1** („Liste durchgehen von Hand“, in Termin 12 Abschnitt G, Aufgabe 1). Training 13, Aufgabe 1 ist das Warm-up von Termin 14 und wird mit dem Autor von Termin 14 abgeglichen (Vorschlag in Abschnitt G).
10. **Training 13 ist Pflicht** (rund 47 Minuten zu Hause).
11. **Nicht eingeführt und nicht erlaubt:** Slices, `sort`, `sorted`, `in` (als Test auf Enthaltensein), `remove`, `pop`, List Comprehension, negative Indizes, Listen in Listen (Termin 15, P9), Tupel, Dictionaries, `+=`, `//`, `break`, `[0] * 6`.

---

# Termin 13

## A. Kopf

- Titel: **Wem glaubst du? KI prüfen, Listen zählen, eine Welle bauen**
- Vorspann: Ein lernendes Verfahren liefert eine Antwort, auch wenn kein Beispiel in der Nähe liegt, und ein Sprachmodell kann flüssig antworten und trotzdem falsch liegen. Du siehst, warum die Daten das Ergebnis mitbestimmen und wie du ein Ergebnis prüfst. Danach lernst du die Liste von innen kennen: Elemente ändern, Würfe zählen, Listen an Funktionen geben. Zum Schluss baust du aus einer Liste von Durchmessern eine gestufte Welle in 3D.
- Lernziele:
  - erklären, warum die Beispiele das Ergebnis eines lernenden Verfahrens mitbestimmen und warum das Verfahren im Baustein auch dort antwortet, wo es kein Beispiel hat
  - ein Ergebnis einer KI prüfen und sagen, was nicht in eine Anfrage an einen KI-Dienst gehört
  - eine Liste mit `for i in range(len(liste))` durchgehen, Elemente ändern und Würfe in einer Zählliste zählen
  - eine Funktion schreiben, die eine Liste bekommt, und vorhersagen, was mit der Liste draußen passiert, wenn die Funktion sie ändert
  - `sum`, `min` und `max` anwenden und eine gestufte Welle aus einer Liste bauen
- kurz: „KI prüfen, Listen, Welle“
- hook: „Eine Welle aus einer Liste“
- neu in Python (Feld `python` in `kurs.yaml`): `python: ["for i in range(len(liste)):", "Zählliste", "Liste als Parameter einer Funktion", "sum, min, max"]`. Dazu `IndexError: list index out of range` (Training 4, nur gelesen).

## B. Warm-up (0–10)

Training 12, Aufgabe 1 „Liste durchgehen von Hand“ (`tr-1`, wie dort gestellt): sechs Fragen auf Papier (5 Minuten), Auflösung an der Tafel (2 Minuten). Programm: `werte = [5, 8, 2, 6]`, `summe = 0`, `for w in werte: summe = summe + w`. Auflösung (mit Python 3.13 nachgerechnet):

| Zeile | Frage | Ergebnis |
|---|---|---|
| 1 | Welchen Wert hat `w` im 3. Durchlauf? | 2 |
| 2 | Wie groß ist `summe` nach dem 2. Durchlauf? | 13 |
| 3 | Wie groß ist `summe` am Ende? | 21 |
| 4 | Wie oft läuft der Rumpf der Schleife? | 4 |
| 5 | Wie groß ist der Mittelwert, mit zwei Nachkommastellen? | 5.25 |
| 6 | Was ist `werte[3]`? | 6 |

Brücke in die Theorie (3 Minuten, Frage in die Runde): Letztes Mal hat der Mini-Rechner den Satz „Rom ist die Hauptstadt von Deutschland“ gebildet. Woran hättest du gemerkt, dass er falsch ist? Und wenn du die Antwort nicht gewusst hättest? Auflösung in Abschnitt 1: Man prüft, und man kennt die Grenzen.

## C. Lerneinheit

### Abschnitt 1 · Wie funktioniert KI? Teil 3: Verantwortlich nutzen (T8, Teil 3 · 10–40)

Kernaussage: Das Verfahren im Baustein antwortet immer und zeigt nicht, wie sicher es ist. Ein Sprachmodell kann flüssig antworten und trotzdem falsch liegen. Wie sicher eine Antwort klingt, sagt nichts darüber, ob sie stimmt. Darum prüfst du jedes Ergebnis, mit dem, was du schon kannst. Block 1 hat drei Kerne: (1) die Daten bestimmen das Ergebnis mit, (2) Ergebnis prüfen, mit „das Verfahren antwortet immer, ohne Sicherheit“ als Begründung darin, (3) der Tutor der App und was nicht in eine Anfrage gehört. Neue Fachwörter: nur „Testdaten“; „Trefferquote“ kommt nicht vor, es heißt „n von 8 richtig“.

- **Rückgriff Termin 12 (2 Minuten).** Playlist, nächster Nachbar, ein falsch einsortiertes Beispiel zieht seine Nachbarschaft mit. Heute die Frage: Wie gut ist ein solches Verfahren überhaupt, und woher weißt du das?
- **Die Daten bestimmen das Ergebnis (Baustein 1, 10 Minuten).** Man prüft ein Verfahren mit Beispielen, die es **nicht** gelernt hat (Testdaten): Wie viele richtig? Der Baustein vergleicht drei Datensätze mit denselben acht Testliedern; das Ergebnis heißt „n von 8 richtig“. Nach dem Baustein (Beobachtung): Mehr Beispiele helfen nur, wenn sie das ganze Feld abdecken und richtig eingeordnet sind. Ein Datensatz, der eine Klasse kaum und nur an einer Stelle zeigt, schlägt fast immer die andere Klasse vor; wo kein Beispiel der seltenen Klasse liegt, ist das nächste immer eines der häufigen (nachgerechnet: die Testlieder a, e, f liegen in einem Bereich ohne Sport-Beispiel). Ein falsch eingeordnetes Beispiel kostet Treffer in seiner Nachbarschaft. Die Daten sind ausgedacht; bei echten Systemen heißt das: Wer die Beispiele auswählt und einordnet, bestimmt mit.
- **Das Verfahren antwortet immer (3 Minuten, Beamer).** Mit Datensatz 1: Ein Lied mit Tempo 10 und Lautstärke 0 liegt in keiner Nähe eines Beispiels (der nächste Nachbar ist 5,63 entfernt, bei den Testliedern höchstens 3,42; mit Datensatz 2 wären es 5,69 und 3,58, nachgerechnet). Das Verfahren antwortet trotzdem: „Lernen“. Kein Warnhinweis. Ob „Lernen“ hier stimmt, kann niemand sagen: Das Verfahren hat in dieser Ecke kein Beispiel, es antwortet trotzdem genauso bestimmt. (Nach der verborgenen Regel stimmt es übrigens: 10 plus 0 ist unter 11. Es geht um die fehlende Sicherheit, nicht um einen Fehler.) Ebenso kann das Sprachmodell aus Termin 12 flüssig formulieren, auch wenn die Antwort nicht stimmt. Wie sicher ein Ergebnis klingt, sagt nichts darüber, ob es stimmt. Das ist keine Eigenschaft „böser“ Systeme, sondern dieses Verfahrens.
- **Ergebnis prüfen (6 Minuten, Vorhersage und Beamer; Kern 2, mit dem Absatz davor als Begründung).** Drei Wege, die du schon kennst: (1) selbst ausführen, mit einem eigenen Beispiel; (2) den Grenzfall probieren (wie in jeder Aufgabe hier); (3) von Hand nachrechnen oder eine zweite Quelle fragen. Vorhersage unten.
- **Der Tutor der App (5 Minuten).** Der Tutor in dieser App ist ein Sprachmodell: Er erklärt und gibt Hinweise, aber keine fertigen Lösungen. Er kann sich irren wie jedes Sprachmodell. Wie du ihn gut nutzt: erst selbst versuchen, dann eine Frage stellen („warum?“, nicht „gib mir den Code“), die Antwort mit einem eigenen Beispiel ausführen, in eigenen Worten wiedergeben. Was nicht in eine Anfrage gehört: Passwörter und persönliche Daten, fremde Daten, alles, was nicht an einen Dienst im Ausland gehen soll. Die Kontoseite sagt, wohin die Fragen gehen (Festlegung 3); den Tutor nutzt du mit einem Konto (Kontoseite). Code, den du nur kopierst, fehlt dir in der Klausur im Kopf.
- Begriffs-Hinweise: Trainingsdaten (wie Termin 12) · Testdaten „Beispiele, mit denen man prüft, wie gut ein Verfahren ist. Es hat sie nicht gelernt.“

Vorhersage „Stimmt die Antwort?“ (nach dem Baustein, vor dem Ausführen am Beamer; die Antwort einer KI ist **ausgedacht**): Mit `punkte = [7, 3, 9, 4]` fragt jemand eine KI: „Welcher Wert steht in `punkte[3]`?“ Die Antwort lautet: „`punkte[3]` ist das dritte Element, also 9.“ Stimmt das?

- Ja, `punkte[3]` ist 9
- [x] Nein, `punkte[3]` ist 4, das vierte Element
- Nein, es gibt einen `IndexError`
- Das hängt von der Python-Version ab

Auflösung: Der Index beginnt bei 0, `punkte[3]` ist das vierte Element, also 4 (mit Python 3.13 nachgerechnet). Die Antwort klang sicher und war falsch. Du hättest es gemerkt, wenn du `print(punkte[3])` ausgeführt hättest: Das ist Weg 1.

### Abschnitt 2 · Listen, Teil 4: Index-Schleife und Zählliste (P7, Teil 4 · 40–70)

Kernaussage: Mit `for i in range(len(liste))` gehst du die Indizes durch und kannst Elemente lesen und ändern. Eine Zählliste zählt mit einem Platz je Möglichkeit. Block 2 hat drei Kerne: Index-Schleife, Elemente ändern, Zählliste für die Würfelstatistik.

- **Index-Schleife (4 Minuten, Beamer).** Rückgriff Termin 12: `for p in punkte` gibt dir die Werte. Manchmal brauchst du den Index. Dann läuft `i` durch die Indizes: `range(len(noten))` liefert 0 bis zur Länge minus 1 (Termin 05: der Stoppwert gehört nicht dazu). Mit Python 3.13 nachgerechnet, Ausgabe `0 2`, `1 4`, `2 1`, `3 3` (hier wird nur gelesen; das Ändern steht erst in der Auflösung der Vorhersage):

```python
noten = [2, 4, 1, 3]
for i in range(len(noten)):
    print(i, noten[i])
```

  Im Plan ist die Raute `i von 0 bis len(punkte) − 1?` (so zeigt sie der Plan-Editor, nachgerechnet).

Vorhersage „Ändern ohne Index“ (2 Minuten, vor dem Baustein; vorher steht im Beamer-Teil nichts zum Ändern):

```python
punkte = [7, 3, 9, 4]
for p in punkte:
    p = p + 1
print(punkte)
```

- `[8, 4, 10, 5]`
- [x] `[7, 3, 9, 4]`
- `[8, 3, 9, 4]`
- eine Fehlermeldung

Auflösung: `p` ist ein eigener Name für den Wert, `p = p + 1` ändert nur `p`, nicht die Liste (mit Python 3.13 nachgerechnet: `[7, 3, 9, 4]`). Ändern geht über den Index: `punkte[i] = punkte[i] + 1` (Ausgabe `[8, 4, 10, 5]` für `[7, 3, 9, 4]`, nachgerechnet); erst hier steht die Lösung da.

- **Zählliste (Baustein 2, 6 Minuten).** Frage: Wie oft fällt jede Augenzahl bei vielen Würfen? Man braucht sechs Zähler, einen je Augenzahl. Statt `zaehler1` bis `zaehler6`: eine Liste mit sechs Nullen, `haeufigkeit = [0, 0, 0, 0, 0, 0]`, ein Platz je Augenzahl. **Vor dem Baustein steht nur das**; der Satz „Platz 0 zählt die Einsen, Platz 5 die Sechsen, ein Wurf `w` erhöht den Platz `w - 1`“ steht erst nach dem Baustein. Dann steht das Muster da (mit Python 3.13 nachgerechnet; die Ausgabe ist `1: 1 mal`, `2: 0 mal`, `3: 3 mal`, `4: 0 mal`, `5: 0 mal`, `6: 2 mal`):

```python
wuerfe = [3, 6, 3, 1, 3, 6]
haeufigkeit = [0, 0, 0, 0, 0, 0]
for w in wuerfe:
    haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1
for i in range(len(haeufigkeit)):
    print(f"{i + 1}: {haeufigkeit[i]} mal")
```

  Die Falle: Mit `haeufigkeit[w]` gäbe eine 6 den Platz 6, den es nicht gibt: `IndexError` (Training 4). Zwei Schleifen: erst zählen, dann ausgeben. Der Plan der Station 2 zeichnet dasselbe.
- Begriffs-Hinweise: Index „Die Nummer eines Elements. Sie beginnt bei 0.“ · Zählliste „Eine Liste, in der jeder Platz zählt, wie oft etwas vorgekommen ist.“

### Abschnitt 3 · Listen, Teil 5: Listen in Funktionen (P7, Teil 5 · 80–110)

Kernaussage: Eine Funktion kann eine Liste bekommen. Sie arbeitet mit **derselben** Liste: Ändert sie Elemente, ändert sich die Liste draußen. Für Summe, Minimum und Maximum gibt es fertige Befehle. Block 3 hat drei Kerne: Liste als Parameter, die Liste in der Funktion ist dieselbe, `sum`, `min`, `max`. (Liste als Rückgabewert: gestrichen, Weniger ist mehr; nur kn-2, Offene Frage 5.)

- **Liste als Parameter (4 Minuten, Beamer).** Das Aufsummieren aus Termin 12 wird eine Funktion (mit Python 3.13 nachgerechnet, Ausgabe `Durchschnitt: 2.40`):

```python
def mittelwert(werte):
    summe = 0
    for w in werte:
        summe = summe + w
    return summe / len(werte)

noten = [2, 1, 3, 2, 4]
schnitt = mittelwert(noten)
print(f"Durchschnitt: {schnitt:.2f}")
```

  Plan: ein kleiner Plan für die Funktion, im Hauptplan das Unterprogramm `schnitt = mittelwert(noten)` (Termin 09). `return`, nicht `print` (Termin 07).
- **Dieselbe Liste (Baustein 3, 7 Minuten).** Was passiert mit einer Liste, die eine Funktion ändert? Erst nach dem Baustein steht der Satz da: Die Funktion bekommt **dieselbe Liste**, keine Kopie. Mit Python 3.13 nachgerechnet: `verdopple(punkte)` mit `punkte = [5, 1, 4]` ergibt `[10, 2, 8]`; `erhoehe(zahl)` mit `x = x + 1` lässt `zahl = 5` unverändert. Das gilt für Listen, nicht für Zahlen.
- **Abkürzung (3 Minuten, Beamer).** Summe, Minimum und Maximum hast du selbst gebaut. Es gibt sie fertig (mit Python 3.13 nachgerechnet, `punkte = [7, 3, 9, 4]` ergibt 23, 3, 9 und 5.75):

```python
punkte = [7, 3, 9, 4]
print(sum(punkte))
print(min(punkte))
print(max(punkte))
print(sum(punkte) / len(punkte))
```

  Wenn du weißt, wie es geht, ist die Abkürzung kein Zauber. Bei einer leeren Liste melden `min` und `max` einen Fehler; `sum([])` ist 0, und der Mittelwert teilt dann durch 0 (nachgerechnet, Festlegung 7).

Vorhersage entfällt: Der Baustein hat die Vermutung.

### Abschnitt 4 · Listen, Teil 6: Eine Welle aus einer Liste (P7, Teil 6 · 110–135)

Kernaussage: Aus einer Liste von Durchmessern wird mit einer Schleife eine Welle: je Stufe ein Zylinder, nach oben geschoben, alle in einer zweiten Liste gesammelt und am Ende verbunden. Der Block hat 24 Minuten und keinen Baustein.

- **Rückgriff (4 Minuten, Beamer).** Die Säulenreihe aus Termin 06 war eine Schleife mit `verschiebe`; jetzt kommen die Maße aus einer Liste. Zwei Listen: `durchmesser = [30, 24, 18, 12]` (der Wert je Stufe) und `teile = []` (die fertigen Stufen). Jede Stufe ist 20 mm lang (`laenge = 20`). Stufe `i` ist ein `zylinder(durchmesser[i], laenge)`, um `i * laenge` nach oben geschoben (`verschiebe(stufe, 0, 0, i * laenge)`) und an `teile` angehängt. Zum Schluss verbindet `vereinige(teile)` alle (Festlegung 8). Die Welle ist 30 mal 30 mal 80 mm groß (mit `bauteil3d` nachgerechnet, 30 449,2 mm³).
- **Das Gerüst lesen (3 Minuten).** Die Vorlage der Station 7 ist ein Gerüst aus Kommentaren; zuerst wird gelesen, was jede Zeile tut, dann geschrieben.
- **Ausprobieren (2 Minuten).** Die Liste ändern ([20] eine Stufe; [40, 10, 40] breit, schmal, breit), die Welle drehen. Die Länge 20 und der Abstand sind fest.
- Ausblick (1 Minute): Listen sind das Werkzeug für alles, was kommt. In Termin 14 stehen Messwerte in einer Datei; du liest sie in eine Liste und wertest sie mit dem aus, was du heute gelernt hast.

Vorhersage entfällt in diesem Abschnitt: Der letzte Block hat 24 Minuten.

## D. Interaktive Bausteine (3)

1. **`daten` – „Daten und Ergebnis“** (Abschnitt 1). Einstellen: Auswahl eines von drei Datensätzen (Beschriftung nur „Datensatz 1: 10 Lieder“, „Datensatz 2: 18 Lieder“, „Datensatz 3: 10 Lieder“), Knopf „Testlieder prüfen“. Sehen: das Feld von 0 bis 10 mal 0 bis 10 mit den Beispielen des Datensatzes (Kreis „Lernen“, Quadrat „Sport“), daneben die Tabelle der acht Testlieder (Tempo, Lautstärke, „richtig“ = so hat ein Mensch sie eingeordnet); nach dem Prüfen je Testlied der Vorschlag mit Haken oder Kreuz (ein Nachbar, Abstand wie in Termin 12) und „Treffer: n von 8“. Im Ausgangszustand ist **kein Datensatz gewählt**, es steht nur die Tabelle der acht Testlieder mit der richtigen Playlist; keine Vorschläge, keine Zahl. Rechenkern `treffer(beispiele, tests)` mit `Math.hypot` (Daten unten, Test: 8, 5, 7). Vermutung vorher, vor dem ersten Klick (Auswahl): Datensatz 2 hat fast doppelt so viele Beispiele wie Datensatz 1. Wie viele der 8 Testlieder ordnet er im Vergleich richtig ein? (Mehr / Gleich viele / Weniger, alle drei ohne Begründung; richtig **Weniger**.) Beobachtung danach: Datensatz 1 trifft 8 von 8. Datensatz 2 trifft 5 von 8: 16 seiner 18 Beispiele sind „Lernen“, die zwei „Sport“-Beispiele liegen ganz oben rechts, alle drei Fehler sind Sport-Lieder, die als „Lernen“ eingeordnet wurden. Es sind zwei Ursachen: Sport ist selten, und die zwei Sport-Beispiele liegen nur in einer Ecke; wo kein Sport-Beispiel liegt, ist das nächste immer ein Lernen-Beispiel. Datensatz 3 trifft 7 von 8: Es ist der Datensatz aus Termin 12 mit dem falsch eingeordneten Lied (Nr 10), und der eine Fehler liegt in dessen Nähe. Mehr Beispiele sind nicht besser, wenn sie einseitig sind. Hinweis im Baustein: ausgedachte Daten, ein Nachbar, nur zwei Merkmale.

   Die Daten (alle mit Python 3.13 gerechnet; Abstand `math.hypot`):

   | Datensatz | Beispiele (Tempo, Lautstärke, Klasse) | Treffer |
   |---|---|---|
   | 1 (10 Lieder, 6 Lernen, 4 Sport) | wie Termin 12 Festlegung 4, aber Nr 10 (2,6; 5,9) als **Lernen** | 8 von 8 |
   | 2 (18 Lieder, 16 Lernen, 2 Sport) | Lernen: (3,8; 4,3) (2,3; 2,8) (1,1; 5,4) (4,8; 2,3) (1,6; 5,2) (1,5; 1,9) (0,8; 0,9) (2,0; 0,8) (3,7; 1,0) (1,4; 3,5) (2,6; 1,7) (0,8; 4,8) (2,8; 4,5) (4,4; 1,3) (0,7; 1,2) (6,1; 4,5); Sport: (8,2; 9,2) (8,4; 9,0) | 5 von 8 |
   | 3 (10 Lieder, 5 Lernen, 5 Sport) | wie Termin 12 Festlegung 4, Nr 10 als **Sport** | 7 von 8 |

   | Testlied | Tempo | Lautstärke | richtig | Datensatz 1 | Datensatz 2 | Datensatz 3 |
   |---|---|---|---|---|---|---|
   | a | 8,9 | 5,1 | Sport | Sport | Lernen | Sport |
   | b | 3,2 | 3,0 | Lernen | Lernen | Lernen | Lernen |
   | c | 3,9 | 2,2 | Lernen | Lernen | Lernen | Lernen |
   | d | 7,1 | 8,3 | Sport | Sport | Sport | Sport |
   | e | 8,1 | 4,4 | Sport | Sport | Lernen | Sport |
   | f | 9,4 | 3,1 | Sport | Sport | Lernen | Sport |
   | g | 4,9 | 0,8 | Lernen | Lernen | Lernen | Lernen |
   | h | 1,0 | 6,3 | Lernen | Lernen | Lernen | Sport |

   Bei keinem Testlied und keinem Datensatz liegen die zwei nächsten Beispiele weniger als 0,05 auseinander (nachgerechnet): Es gibt keinen Gleichstand. Die „richtig“-Spalte folgt einer Regel (Sport, wenn Tempo plus Lautstärke mindestens 11 ist), die der Baustein **nicht** zeigt.
2. **`zaehlliste` – „Die Zählliste“** (Abschnitt 2). Einstellen: sechs Knöpfe 1 bis 6 („Wurf eingeben“) und „Von vorn“. Sehen: die Wurfliste (die bisher eingegebenen Würfe), darunter die Zählliste mit den Plätzen 0 bis 5 (Index über jedem Kästchen, Inhalt darin) und die Zeile `haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1` mit dem eingesetzten Wert, der Platz wird hervorgehoben. Im Ausgangszustand stehen nur sechs Nullen mit den Plätzen 0 bis 5, keine Wurfliste, keine hervorgehobene Zeile. Vermutung vorher (Auswahl, bevor ein Knopf gedrückt wird; im Text davor steht nur „ein Platz je Augenzahl“): Du gibst die Würfe 4, 4 und 1 ein. Was steht danach an Platz 3? (0 / 1 / 2 / 3; richtig **2**; die 0 steht für den Denkfehler „Platz 3 zählt die Dreien“.) Beobachtung danach: Die Augenzahl 4 zählt an Platz 3, weil die Liste bei 0 beginnt; Platz 0 zählt die Einsen. Nach 4, 4, 1 ist die Liste `[1, 0, 0, 2, 0, 0]` (nachgerechnet). Der Baustein rechnet nichts anderes.
3. **`listefunktion` – „Dieselbe Liste“** (Abschnitt 3). Einstellen: Auswahl „Funktion mit einer Zahl“ oder „Funktion mit einer Liste“, Knöpfe „Aufrufen“ und „Von vorn“. Sehen: links das Hauptprogramm (`zahl = 5` mit `erhoehe(zahl)` bzw. `punkte = [5, 1, 4]` mit `verdopple(punkte)`), rechts die Funktion mit ihrem Parameter, in der Mitte ein Strich vom Namen draußen zum Namen drinnen. Nach „Aufrufen“ läuft die Funktion Zeile für Zeile, danach zeigt `print` im Hauptprogramm den Wert. Im Ausgangszustand ist die Zahl-Variante gewählt und **nicht aufgerufen**; kein Ergebnis ist sichtbar. Vermutung vorher (Auswahl, vor dem ersten „Aufrufen“): Nach `verdopple(punkte)` mit `punkte = [5, 1, 4]`: Was zeigt `print(punkte)`? (`[5, 1, 4]` / `[10, 2, 8]` / `[10, 1, 4]` / eine Fehlermeldung; richtig **`[10, 2, 8]`**.) Beobachtung danach: Bei der Zahl bleibt `zahl` 5, bei der Liste ist die Liste draußen geändert: Die Funktion arbeitet mit **derselben** Liste. Der Baustein rechnet nichts anderes als die zwei Programme in Abschnitt 3.

## E. Selbstcheck (6 Fragen, 20 Punkte)

Titel ohne Nummern, Antworten ohne Bezug auf die Reihenfolge, damit sich Fragen und Antworten mischen lassen.

1. **Einseitige Beispiele**, Auswahl, 3 Punkte. Ein lernendes Verfahren hat fast nur Beispiele einer Klasse gesehen, und die andere Klasse nur an einer Stelle. Was ist zu erwarten? [x] Es schlägt bei neuen Beispielen oft diese Klasse vor, auch wenn sie falsch ist · Es schlägt immer die seltene Klasse vor · Es sagt, dass es sich nicht auskennt · Es wird mit mehr Beispielen automatisch richtig. Erklärung: Das Verfahren kennt nur seine Beispiele. Es liefert trotzdem eine Antwort.
2. **Ein Ergebnis prüfen**, Auswahl, 3 Punkte. Der Tutor erklärt dir, was ein Stück deines Programms tut. Wie gehst du vor? [x] Ich führe das Programm mit einem eigenen Beispiel aus und vergleiche · Ich glaube es, weil die Erklärung flüssig klingt · Ich frage denselben Tutor noch einmal und glaube die zweite Antwort · Ich kopiere seinen Code in mein Programm. Erklärung: Ein Sprachmodell kann sich irren. Das Ausführen zeigt, was wirklich passiert.
3. **Was nicht in eine Anfrage gehört**, Auswahl, 3 Punkte. Was schreibst du nicht in eine Anfrage an einen KI-Dienst im Internet? [x] Passwörter und persönliche Daten · eine Fehlermeldung deines Programms · eine Frage zu einem Begriff aus der Vorlesung · ein Beispiel aus dem Lernstoff. Erklärung: Was du schreibst, geht an einen Anbieter. Passwörter und persönliche Daten bleiben bei dir.
4. **Elemente ändern**, Zahl, 4 Punkte, Antwort `14`. Was gibt das Programm aus?
   ```python
   werte = [3, 1, 4]
   for i in range(len(werte)):
       werte[i] = werte[i] * 2
   print(werte[0] + werte[2])
   ```
   Erklärung: Danach ist die Liste `[6, 2, 8]`, und 6 plus 8 ergibt 14 (mit Python 3.13 ausgegeben).
5. **Zählliste**, Zahl, 4 Punkte, Antwort `3`. Was gibt das Programm aus?
   ```python
   wuerfe = [2, 3, 3, 1, 3]
   zaehler = [0, 0, 0]
   for w in wuerfe:
       zaehler[w - 1] = zaehler[w - 1] + 1
   print(zaehler[2])
   ```
   Erklärung: Platz 2 zählt die Dreien, und es sind drei (mit Python 3.13 ausgegeben).
6. **Liste in einer Funktion**, Auswahl, 3 Punkte. Was zeigt das Programm?
   ```python
   def erhoehe_alle(werte):
       for i in range(len(werte)):
           werte[i] = werte[i] + 10

   punkte = [1, 2, 3]
   erhoehe_alle(punkte)
   print(punkte)
   ```
   [x] `[11, 12, 13]` · `[1, 2, 3]` · `[10, 10, 10]` · eine Fehlermeldung. Erklärung: Die Funktion arbeitet mit derselben Liste, also ist `punkte` danach geändert (mit Python 3.13 ausgegeben).

## F. Labor Teil A (7 Stationen, auf der Seite 51 Minuten: 5 + 7 + 8 + 9 + 5 + 5 + 12; im Termin laufen Station 2, 3, 4 und 7, zu Hause Station 5 und 6)

Pflicht zu Hause sind Station 5 und 6 (10 Minuten) mit Selbstcheck und Training (Abschnitt G).

**1 · Werkzeugkasten (5 Min; Karte 1 und 2 am Beamer in Block 2, Karte 3 und 4 in Block 3, der Rest zum Nachlesen; zählt nicht zur Hausaufgabe).** Vier Karten, Video „Python-Werkzeugkasten“. Alles aus Termin 02 bis 12 gilt weiter.
- Karte 1 „Index-Schleife“
  ```python
  temperaturen = [12, 15, 9]
  for i in range(len(temperaturen)):
      print(i, temperaturen[i])
  ```
  Ausgabe `0 12`, `1 15`, `2 9`. `i` ist der Index, `temperaturen[i]` der Wert.
- Karte 2 „Zählliste“ (steht erst **nach** dem Baustein „Die Zählliste“ auf der Seite)
  ```python
  zaehler = [0, 0, 0]
  zaehler[1] = zaehler[1] + 1
  print(zaehler)
  ```
  Ausgabe `[0, 1, 0]`. Ein Platz zählt, die anderen bleiben.
- Karte 3 „Funktion mit einer Liste“
  ```python
  def summe_liste(werte):
      summe = 0
      for w in werte:
          summe = summe + w
      return summe

  print(summe_liste([4, 6, 2]))
  ```
  Ausgabe `12`. Die Funktion bekommt die Liste und gibt eine Zahl zurück.
- Karte 4 „sum, min, max“ (steht erst **nach** der Abkürzung im Termin auf der Seite)
  ```python
  print(sum([4, 6, 2]), min([4, 6, 2]), max([4, 6, 2]))
  ```
  Ausgabe `12 2 6`. Die Liste muss mindestens ein Element haben.

**2 · Plan zeichnen: Würfelstatistik (★★, 7 Min; Block 2).** Art `pap-zeichnen`, `data-erlaubt="op,out,for"`. Die erste Operation `wuerfe = [2, 5, 2, 6, 1, 2, 5]` steht vorgegeben im Editor. Der Bereich „Erzeugten Python-Code ansehen und ausführen“ ist abgeschaltet (`data-ohne-code`). Text: Das Programm zählt, wie oft jede Augenzahl in der Liste vorkommt, und zeigt sechs Zeilen, zum Beispiel `2: 3 mal`. Zeichne den Plan.
Lösung: vorgegeben `wuerfe = [2, 5, 2, 6, 1, 2, 5]` · Operation `haeufigkeit = [0, 0, 0, 0, 0, 0]` · Schleife `w in wuerfe` mit Operation `haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1` im Rumpf · Schleife `i in range(len(haeufigkeit))` (der Editor zeigt `i von 0 bis len(haeufigkeit) − 1`) mit Ausgabe `f"{i + 1}: {haeufigkeit[i]} mal"` im Rumpf.
Tests (Listenzeile ersetzt, die sechs Ausgabezeilen, nachgerechnet): `[2, 5, 2, 6, 1, 2, 5]` ergibt `1: 1 mal`, `2: 3 mal`, `3: 0 mal`, `4: 0 mal`, `5: 2 mal`, `6: 1 mal` · `[4]` ergibt sechs Zeilen mit `4: 1 mal` (Grenzfall, ein Wurf) · `[6, 6, 6]` ergibt `6: 3 mal` (Grenzfall, der letzte Platz) · `[1, 1, 1, 1]` ergibt `1: 4 mal` (Grenzfall, der erste Platz) · `[3, 3, 3, 5]` ergibt `3: 3 mal` und `5: 1 mal` (der letzte Wert ändert das Ergebnis).
Tipps: (1) Zwei Schleifen: erst zählen, dann ausgeben. (2) Die Zählliste hat sechs Plätze, der Wurf `w` zählt an Platz `w - 1`. (3) Die zweite Schleife läuft über die Indizes, `i + 1` ist die Augenzahl.

**3 · Code zum Plan: Würfelstatistik (★★, 8 Min; Block 2).** Art `code`, `data-mode="programm"`, Klausurform „Plan in Code übertragen“ mit Ausführen. Text: Übertrag deinen Plan in Code. Zeile 1 bleibt, wie sie ist: Die Tests setzen eigene Listen ein. Vorlage: Zeile 1 und ein Kommentar, kein Gerüst.
Lösung zum Vergleich (aufklappbar, erst nach allen Tipps und einem Versuch, `data-loesung-nach-tipps="ja"`):
```python
wuerfe = [2, 5, 2, 6, 1, 2, 5]
haeufigkeit = [0, 0, 0, 0, 0, 0]
for w in wuerfe:
    haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1
for i in range(len(haeufigkeit)):
    print(f"{i + 1}: {haeufigkeit[i]} mal")
```
Tests wie Station 2 (Listenzeile ersetzt). Typische Fehler (nachgerechnet): `haeufigkeit[w]` statt `haeufigkeit[w - 1]` meldet bei einer 6 `IndexError: list index out of range` (Meldung der Aufgabe: „Eine 6 braucht den Platz 5: Die Liste beginnt bei 0.“); `{i}` statt `{i + 1}` gibt `0: 1 mal` bis `5: 1 mal` (Meldung: „Die Zeilen sollen mit 1 beginnen.“).
Tipps: (1) Der Plan von Station 2, Zeile für Zeile. (2) Die Zählliste ist `[0, 0, 0, 0, 0, 0]`; der Zähler für `w` ist `haeufigkeit[w - 1]`. (3) Das Muster im Beispiel „Würfelstatistik“ in Abschnitt 2.

**4 · Funktion mit einer Liste: Mittelwert (★★, 9 Min; Block 3).** Art `code`, **`data-mode="code"`** (die Tests rufen die Funktion auf; ohne das Attribut gilt der Programm-Modus: `mode = root.getAttribute('data-mode') || 'programm'` in `initCode`, wie in Termin 10 Knobel). Text: Schreib die Funktion `mittelwert(werte)`. Sie bekommt eine Liste von Zahlen mit mindestens einem Element und gibt den Mittelwert zurück (nicht `print`). Die Liste darf sich dabei nicht ändern. Vorlage: **nur Kommentare**, kein `def` ohne Rumpf (ein `def` mit nur einem Kommentar ist `IndentationError: expected an indented block after function definition on line 1`, mit Python 3.13 nachgerechnet; der Code-Modus führt die Vorlage sofort aus und würde einen Fehler zeigen, den man nicht verursacht hat). Wie v10 `k-1.vorlage.py`: `# Schreib die Funktion mittelwert(werte). Sie gibt den Mittelwert zurück.`, dazu die auskommentierte Probezeile `# print(mittelwert([2, 1, 3, 2, 4]))` mit dem Satz „Nimm das # weg, um sie auszuprobieren. Die Tests rufen deine Funktion selbst auf.“ (sonst zeigt „Ausführen“ nichts, und das wirkt wie kaputt). Kein Hauptprogramm mit `input`.
Lösung (aufklappbar erst nach allen Tipps und einem Versuch, `data-loesung-nach-tipps="ja"` wie in Termin 10 und 11):
```python
def mittelwert(werte):
    summe = 0
    for w in werte:
        summe = summe + w
    return summe / len(werte)
```
Tests (Funktion wird direkt aufgerufen, nachgerechnet): `mittelwert([2, 1, 3, 2, 4])` ergibt 2.4 · `mittelwert([5])` ergibt 5 (Grenzfall, ein Element) · `mittelwert([-2, 2])` ergibt 0 · `mittelwert([7, 3, 9, 4])` ergibt 5.75 · `mittelwert([3, 1, 4, 1, 5, 2])` ergibt auf zwei Stellen gerundet 2.67 (der letzte Wert ändert das Ergebnis); danach ist jede Testliste **unverändert** (Prüfung laut Technische Voraussetzung 3); gibt die Funktion `None` zurück: Meldung „Deine Funktion gibt nichts zurück. `print` zeigt nur an, `return` gibt zurück.“ Alle nachgerechnet.
Tipps: (1) Die Schleife kennst du aus Termin 12, nur steht sie jetzt in einer Funktion. (2) Die Liste kommt als Parameter `werte`; am Ende steht `return`. (3) Karte 3 und das Beispiel in Abschnitt 3.

**5 · Ablauf verfolgen: Liste in der Funktion (★★, 5 Min, zu Hause).** Art `trace` als Tabelle, `sprache: "tabelle"`, 3 Zeilen `Durchlauf 1` bis `Durchlauf 3`, drei Spalten `punkte[0]`, `punkte[1]`, `punkte[2]` (der Stand der Liste nach dem Durchlauf), `ausgabe: false`. Programm im Aufgabentext:
```python
def verdopple(werte):
    for i in range(len(werte)):
        werte[i] = werte[i] * 2

punkte = [2, 5, 3]
verdopple(punkte)
print(punkte)
```
Nachgerechnet (nach jedem Durchlauf):

| Durchlauf | punkte[0] | punkte[1] | punkte[2] |
|---|---|---|---|
| 1 | 4 | 5 | 3 |
| 2 | 4 | 10 | 3 |
| 3 | 4 | 10 | 6 |

Die letzte Zeile des Programms zeigt `[4, 10, 6]` (steht im Hinweis, nicht in der Tabelle). Hinweise: bei Durchlauf 1 „`i` ist 0: Nur der Platz 0 ändert sich, 2 mal 2 ergibt 4.“; bei Durchlauf 3 „Die Funktion hat die Liste `punkte` geändert, nicht eine Kopie. `print(punkte)` zeigt sie so.“

**6 · Abkürzung: Schwankung (★, 5 Min, zu Hause).** Art `code`, `data-mode="code"`. Text: Schreib die Funktion `schwankung(werte)`: Sie gibt den Unterschied zwischen dem größten und dem kleinsten Wert zurück. Nimm `max` und `min`. Die Liste hat mindestens ein Element. Vorlage: nur Kommentare (`# Schreib die Funktion schwankung(werte).`, `# print(schwankung([4, -3, 8, 0, 2]))` zum Ausprobieren), kein `def` ohne Rumpf (Station 4).
Lösung: `return max(werte) - min(werte)`. Tests (nachgerechnet): `[4, -3, 8, 0, 2]` ergibt 11 · `[5]` ergibt 0 (Grenzfall) · `[-5, -2, -8]` ergibt 6 · `[3, 9, 1]` ergibt 8 (das Maximum steht in der Mitte). Tipps: (1) Zwei Werte aus der Liste, ein Unterschied. (2) `max(werte)` und `min(werte)`. (3) Abschnitt 3, Abkürzung.

**7 · 3D: Eine gestufte Welle aus einer Liste (★★, 12 Min; Block 4).** Art `code` mit 3D-Vorschau (`data-files="../assets/py/bauteil3d.py"`), `data-mode="code"`. Text: Die Welle hat vier Stufen mit den Durchmessern 30, 24, 18 und 12 mm, jede 20 mm lang, von unten nach oben. Die Durchmesser stehen in der Liste `durchmesser`. Baue mit einer Schleife aus jeder Stufe einen Zylinder, schiebe ihn nach oben (Stufe `i` um `i * laenge`), sammle alle in `teile` und verbinde sie mit `vereinige(teile)` zu `meine_welle`. Mit „Ausführen“ erscheint die Welle in der 3D-Vorschau (drehbar). Zeile `durchmesser = …` bleibt in Form einer Liste, die Tests setzen eigene ein.
Vorlage (Gerüst):
```python
from bauteil3d import *

durchmesser = [30, 24, 18, 12]
laenge = 20
teile = []
# Für jede Stufe i:
#     baue einen Zylinder mit durchmesser[i] und der Länge laenge
#     schiebe ihn um i * laenge nach oben
#     hänge ihn an teile an
# Verbinde alle Teile mit vereinige und nenne das Ergebnis meine_welle.
# Zeig meine_welle.
```
Lösung zum Vergleich (aufklappbar erst nach allen Tipps und einem Versuch, `data-loesung-nach-tipps="ja"`; mit `bauteil3d` ausgeführt):
```python
from bauteil3d import *

durchmesser = [30, 24, 18, 12]
laenge = 20
teile = []
for i in range(len(durchmesser)):
    stufe = zylinder(durchmesser[i], laenge)
    stufe = verschiebe(stufe, 0, 0, i * laenge)
    teile.append(stufe)
meine_welle = vereinige(teile)
zeige(meine_welle)
```
Tests (Namensraum nach dem Ersetzen der Liste, `meine_welle` mit `abmessungen` und `volumen` aus `bauteil3d` gegen die facettierten Sollwerte, nachgerechnet; Volumen ist die Summe der Zylinder `volumen(zylinder(d, 20))`, Toleranz 1 %, Maße ±0,5 mm): `[30, 24, 18, 12]` misst 30 mal 30 mal 80 mm, 30 449 mm³ · `[20]` misst 20 mal 20 mal 20 mm, 6 265 mm³ (Grenzfall, eine Stufe) · `[40, 10, 40]` misst 40 mal 40 mal 60 mm, 51 688 mm³ (Durchmesser nicht der Größe nach) · `[36, 28, 20, 16, 10]` misst 36 mal 36 mal 100 mm, 44 421 mm³ (fünf Stufen: die Höhe hängt von der Länge der Liste ab). Meldungen: Höhe 20 bei vier Stufen „Die Stufen stehen alle auf gleicher Höhe. Stufe i muss um i * laenge nach oben.“ (nachgerechnet: ohne `verschiebe` misst die Welle 30 mal 30 mal 20 mm) · nur der Durchmesser der letzten Stufe, 2 256 mm³, „Es fehlen Stufen. Hast du alle an `teile` angehängt?“ · fehlt `meine_welle`: „Das Ergebnis heißt `meine_welle`.“
Tipps: (1) Eine Stufe: Zylinder, schieben, anhängen. Die Schleife macht das für jede Zahl der Liste. (2) Die Schleife läuft über die Indizes: `for i in range(len(durchmesser)):`. (3) Drei Zeilen: `stufe = zylinder(durchmesser[i], laenge)`, `stufe = verschiebe(stufe, 0, 0, i * laenge)`, `teile.append(stufe)` (nicht geschachtelt, Termin 12 Festlegung 8).

## G. Labor Teil B (Training, 4 Aufgaben, 30 Minuten) und Knobelaufgaben

Zu Hause zusammen **47 Minuten**: Ablauf verfolgen (5), Abkürzung (5), Selbstcheck (7), Training (30). Der Werkzeugkasten zählt wie bisher nicht mit. **Aufgabe 1 ist das Warm-up von Termin 14** (Platzhalter: wird mit dem Autor von Termin 14 abgeglichen).

1. **Funktion mit einer Liste von Hand** (★, 6 Min, `trace` als Tabelle, `sprache: "tabelle"`, 6 Zeilen, eine Spalte „Antwort“, `ausgabe: false`, `typhinweis: false`). **Wird Warm-up von Termin 14 (Vorschlag).** Erst auf Papier, dann hier prüfen. Programm im Text:
   ```python
   def groesste(werte):
       g = werte[0]
       for w in werte:
           if w > g:
               g = w
       return g

   zahlen = [4, 9, 2, 7, 5]
   ```
   Nachgerechnet:

   | Zeile | Frage | Lösung |
   |---|---|---|
   | 1 | Was gibt `groesste(zahlen)` zurück? | 9 |
   | 2 | Was gibt `groesste([3])` zurück? | 3 |
   | 3 | Was gibt `groesste([-4, -1, -9])` zurück? | -1 |
   | 4 | Was gibt `groesste(zahlen)` zurück, nachdem `zahlen[1] = 1` gesetzt wurde? | 7 |
   | 5 | Was ist `len(zahlen)`? | 5 |
   | 6 | Wie oft wird `g` in der Funktion neu gesetzt bei `groesste([2, 7, 7, 9])`? | 2 |

   Hinweis bei Zeile 6: „`g` beginnt bei 2. Die erste 7 ist größer (neu gesetzt), die zweite 7 nicht, die 9 ist größer (neu gesetzt).“
2. **Plan in Code: Werte über der Grenze** (★★, 8 Min, `klausur`, `data-mode="code"`). Text: Schreib die Funktion `anzahl_ueber(werte, grenze)`: Sie gibt zurück, wie viele Werte der Liste **größer** als `grenze` sind. Plan:
   ```text
   Funktion: anzahl_ueber(werte, grenze)
   anzahl = 0
   Schleife: w in werte?
     Entscheidung: w > grenze?
       ja: anzahl = anzahl + 1
   Rückgabe: anzahl
   ```
   Lösung (mit Python 3.13 nachgerechnet):
   ```python
   def anzahl_ueber(werte, grenze):
       anzahl = 0
       for w in werte:
           if w > grenze:
               anzahl = anzahl + 1
       return anzahl
   ```
   Tests (Funktion direkt aufgerufen, nachgerechnet): `([3, 8, 5, 9], 5)` ergibt 2 · `([1, 2], 5)` ergibt 0 · `([6], 5)` ergibt 1 · `([5, 5], 5)` ergibt 0 (Grenzfall: gleich zählt nicht) · `([2, 9, 1, 7], 5)` ergibt 2 (der letzte Wert ändert das Ergebnis). Schema (je 1 Punkt): Zähler vor der Schleife auf 0 · Schleife über `werte` · Vergleich mit `>` · `return` am Ende, nicht `print`. Tipps: (1) Lies im Plan, wann der Zähler wächst. (2) Der Vergleich heißt „größer“, nicht „größer oder gleich“. (3) Training 2 „Sechsen zählen“ aus Termin 12: Dort wächst der Zähler, wenn eine Bedingung stimmt.
3. **Zählliste verfolgen** (★★, 6 Min, `trace` als Tabelle, `sprache: "tabelle"`, 4 Zeilen `Wurf 1` bis `Wurf 4`, drei Spalten `zaehler[0]`, `zaehler[1]`, `zaehler[2]`, `ausgabe: false`). Programm im Text: `wuerfe = [3, 1, 3, 3]`, `zaehler = [0, 0, 0]`, `for w in wuerfe: zaehler[w - 1] = zaehler[w - 1] + 1`. Nachgerechnet (nach jedem Wurf):

   | Wurf | zaehler[0] | zaehler[1] | zaehler[2] |
   |---|---|---|---|
   | 1 | 0 | 0 | 1 |
   | 2 | 1 | 0 | 1 |
   | 3 | 1 | 0 | 2 |
   | 4 | 1 | 0 | 3 |

   Hinweise: bei Wurf 1 „Die 3 zählt an Platz 2: Platz = Wurf minus 1.“; bei Wurf 2 „Die 1 zählt an Platz 0.“
4. **Fehler finden: Würfelstatistik** (★★, 10 Min, `code`, `data-mode="programm"`). Zwei Fehler: einer, den Python meldet, einer, den du nur an der Ausgabe findest. Vorlage (Zeile 1 bleibt):
   ```python
   wuerfe = [4, 6, 2, 6, 1]
   haeufigkeit = [0, 0, 0, 0, 0, 0]
   for w in wuerfe:
       haeufigkeit[w] = haeufigkeit[w] + 1
   for i in range(len(haeufigkeit)):
       print(f"{i}: {haeufigkeit[i]} mal")
   ```
   Lösung: Python meldet `IndexError: list index out of range` in Zeile 4 (nachgerechnet): Die 6 will den Platz 6, die Liste hat Plätze 0 bis 5. Behoben mit `haeufigkeit[w - 1]` an beiden Stellen der Zeile. Danach läuft das Programm und zeigt `0: 1 mal` bis `5: 2 mal`: Die Zeilen beginnen bei 0, es soll `1: 1 mal` bis `6: 2 mal` stehen. Behoben mit `{i + 1}`. Tests (Listenzeile ersetzt, die sechs Zeilen, nachgerechnet): `[4, 6, 2, 6, 1]` ergibt `1: 1 mal`, `2: 1 mal`, `3: 0 mal`, `4: 1 mal`, `5: 0 mal`, `6: 2 mal` · `[1]` ergibt `1: 1 mal` und fünfmal `0 mal` (Grenzfall) · `[6]` ergibt `6: 1 mal` (Grenzfall) · `[3, 3, 3, 3]` ergibt `3: 4 mal`. Tipps: (1) Führ das Programm aus und lies die Meldung von unten: Welcher Platz fehlt? (2) Läuft es: Beginnen die Zeilen mit der Augenzahl 1? (3) Abschnitt 2: Platz = Wurf minus 1.

**Knobelaufgaben (freiwillig, zählen nicht im Fortschritt; je `<Knobel>` mit `<Aufgabe>` ohne `data-count`).** Nur Stoff bis Termin 13, beide `data-mode="code"`. Ausgearbeitet und nachgerechnet.

- **`kn-1` · „Die Liste umdrehen“** (`k-1`). Text: Schreib die Funktion `umkehren(werte)`: Sie dreht die Liste **an Ort und Stelle** um (das erste Element wird das letzte und so weiter) und gibt nichts zurück. Eine neue Liste bauen gilt nicht: Die Liste draußen soll sich ändern.
  Musterlösung (nachgerechnet):
  ```python
  def umkehren(werte):
      n = len(werte)
      for i in range(int(n / 2)):
          merk = werte[i]
          werte[i] = werte[n - 1 - i]
          werte[n - 1 - i] = merk
  ```
  Tests (vor dem Aufruf wird `soll = list(liste)` gesichert, die Funktion bekommt die Liste selbst, danach muss `liste` gleich der umgekehrten Kopie von `soll` sein; die Rückgabe muss `None` sein, kn-1 ist von der allgemeinen Prüfung „nicht `None`“ ausgenommen): `[1, 2, 3, 4, 5]` ergibt `[5, 4, 3, 2, 1]` · `[1, 2, 3, 4]` ergibt `[4, 3, 2, 1]` · `[7]` bleibt `[7]` (Grenzfall) · `[4, 4, 9]` ergibt `[9, 4, 4]` · `[]` bleibt `[]` (Grenzfall, kein Fehler). Tipps: (1) Das erste und das letzte Element tauschen Plätze, dann das zweite und das vorletzte. (2) Das Gegenstück zu Platz `i` ist `n - 1 - i`. (3) Zum Tauschen brauchst du eine Hilfsvariable; und die Schleife läuft nur bis zur Hälfte (die Hälfte von `n` als ganze Zahl ist `int(n / 2)`, Termin 08).
- **`kn-2` · „Glätten“** (`k-2`). Text: Messwerte schwanken. Schreib die Funktion `glatt(werte)`: Sie gibt eine **neue** Liste zurück, in der jeder Wert der Mittelwert von drei Nachbarn ist (Platz `i`, `i + 1` und `i + 2` der alten Liste), auf zwei Stellen gerundet. Die neue Liste ist zwei Elemente kürzer. Bei weniger als drei Werten ist sie leer.
  Musterlösung (nachgerechnet):
  ```python
  def glatt(werte):
      ergebnis = []
      for i in range(len(werte) - 2):
          mittel = (werte[i] + werte[i + 1] + werte[i + 2]) / 3
          ergebnis.append(round(mittel, 2))
      return ergebnis
  ```
  Tests: `[3, 6, 9, 12]` ergibt `[6.0, 9.0]` · `[4, 4, 4]` ergibt `[4.0]` · `[1, 2]` ergibt `[]` (Grenzfall, `range(0)` läuft nicht) · `[2, 8, 5, 1, 9, 3]` ergibt `[5.0, 4.67, 5.0, 4.33]` · `[10, 0, 10, 0, 10]` ergibt `[6.67, 3.33, 6.67]`; die Eingabeliste bleibt unverändert. Tipps: (1) Wie viele Plätze hat die neue Liste? (2) Der Stoppwert von `range` ist `len(werte) - 2`. (3) `round(mittel, 2)` kennst du aus Termin 07.

## H. Videos (je etwa 2 bis 2,5 Minuten; hier nur der Inhalt, kein Sprechertext)

**Theorie (Lerneinheit, Abschnitt 1): „Wem glaubst du?“.** Drei Datensätze, dieselben Testlieder, 8, 5 und 7 Treffer; das Lied weit weg von allen Beispielen und die Antwort ohne Warnung; die ausgedachte falsche Antwort zu `punkte[3]` und das Ausführen als Prüfung; der Tutor der App: erst selbst versuchen, dann prüfen, keine Passwörter. Keine Produktnamen.

**Python-Werkzeugkasten (Labor, Station 1): „Listen im Griff“.** Karte 1 zeigt die Index-Schleife, Karte 2 die Zählliste, Karte 3 die Funktion mit einer Liste, Karte 4 `sum`, `min` und `max`.

**Beispiel (Labor, Station 2 und 3): „Würfelstatistik Schritt für Schritt“.** Aus der Liste der Würfe wird der Plan, dann die Zählliste, dann der Code; die Falle `haeufigkeit[w]` mit der Meldung `IndexError`; die Ausgabe mit `i + 1`.

Abschnitt 3 und 4 haben sonst kein eigenes Video. Die Videos werden erst geplant, dann erzeugt (Sprechertext zuerst, Vertonung später).

## I. Ablaufplan für den Dozenten

Jeder 30-Minuten-Block verplant höchstens 28 Minuten, der letzte höchstens 24. Hier im Zuschnitt mit der Pause; in der App laufen die Minuten ohne sie durch (0–10, 10–40, 40–70, 70–100, 100–125, Titel „Ablauf des Termins (125 Minuten)“), und die Pause wird nicht erwähnt.

| Minuten | Wo | Was |
|---|---|---|
| 0–10 | Papier, Beamer | **Warm-up.** Training 12, Aufgabe 1 „Liste durchgehen von Hand“ auf Papier (5), Auflösung (2). Brücke: Woran hättest du gemerkt, dass der Satz falsch ist? (3) |
| 10–40 | Lerneinheit 1 | **Theorie: verantwortlich nutzen.** Rückgriff Termin 12 (2). Baustein „Daten und Ergebnis“ mit Vermutung und Beobachtung (10). Das Verfahren antwortet immer, Beamer (3). Vorhersage „Stimmt die Antwort?“ und Ausführen am Beamer (6). Der Tutor der App und was nicht in eine Anfrage gehört (5). Verplant: 26 (der frühere „Auftrag in einem Satz (2)“ ist gestrichen, er war nirgends erklärt; die Luft bleibt für den Baustein). |
| 40–70 | Lerneinheit 2, Labor 1 (Karte 1 und 2), 2, 3 | **Programmieren 1: Index-Schleife und Zählliste.** Index-Schleife am Beamer, nur lesen (3). Vorhersage „Ändern ohne Index“ mit Auflösung, dort steht das Ändern (3). Baustein „Die Zählliste“ mit Vermutung (6). Plan zeichnen, Station 2 (7). Code zum Plan, Station 3 (8). Verplant: 27. |
| 70–80 | – | **Pause** (nur im Zuschnitt). |
| 80–110 | Lerneinheit 3, Labor 1 (Karte 3 und 4), 4 | **Programmieren 2: Listen in Funktionen.** Liste als Parameter, `mittelwert` am Beamer (4). Baustein „Dieselbe Liste“ mit Vermutung (7). Abkürzung `sum`, `min`, `max` (3). Station 4 selbst (9). Läufe und Grenzfälle am Beamer (4). Verplant: 27. |
| 110–135 | Lerneinheit 4, Labor 7 | **Programmieren 3: eine Welle aus einer Liste.** Rückgriff und Aufbau am Beamer (4). Gerüst lesen (3). Station 7 selbst (12). Liste ändern, Grenzfall am Beamer (2). Rückblick Listen, Ausblick Termin 14, Auftrag für zu Hause, Pflicht, zusammen 47 Minuten (3). Termin 14 beginnt mit Training 1 „Funktion mit einer Liste von Hand“ auf Papier. Verplant: 24. |

Wenn die Zeit knapp wird: Im Block 10–40 entfällt zuerst „Das Verfahren antwortet immer“ am Beamer (es steht in der Lerneinheit), dann die Vorhersage am Beamer (sie läuft in der Lerneinheit); der Baustein und der Tutor-Abschnitt bleiben. Im Block 40–70 hat der Code zum Plan Vorrang vor dem Plan: Der Plan wird dann nur gelesen. Im Block 80–110 entfällt zuerst die Abkürzung (sie kommt in Station 6 zu Hause); Station 4 hat Vorrang. Im letzten Block gilt: Wer Station 7 nicht schafft, baut sie zu Hause nach (Musterlösung erst nach allen Tipps und einem Versuch, wie in Termin 10 und 11). Die Pflicht wächst dann von 47 auf 59 Minuten; deshalb entfällt in diesem Fall Station 6 (Schwankung, 5 Minuten) als Pflicht, es bleiben rund 54 Minuten. Das wird ausdrücklich gesagt. Der Ausblick bleibt immer im Termin.

Die drei Klausurformen im Termin: Plan zeichnen (Station 2), Plan in Code übertragen (Station 3; Station 4 schreibt die Funktion aus dem Text, ohne Plan), Code lesen (Vorhersagen in Block 1 und 2, Vermutung in Baustein 3, Station 5 zu Hause, Selbstcheck 4 bis 6). Zu Hause dazu: Plan in Code im Klausurmodus (Training 2), Ablauf verfolgen (Training 3), Fehler finden (Training 4).

---

# Bewusst weggelassen

**KI**
- Trainings- und Testdaten im Detail, Genauigkeit, Verwechslungsmatrix, Verzerrung (Bias) als eigener Begriff, Urheberrecht, Recht, Arbeitsmarkt, Energieverbrauch: nicht in diesem Termin. Der Baustein zeigt nur: Daten bestimmen das Ergebnis.
- Warnungen vor oder Werbung für einzelne Systeme: nein. Zahlen zu Fehlerraten echter Systeme: nein (nicht belegt).
- Bild- und Spracherkennung als eigene Themen: nur Beispiele in einem Satz.
- Klausur: nur Verständnisfragen (Selbstcheck 1 bis 3 üben sie).

**Listen**
- `sort`, `sorted`, `in`, `remove`, `pop`, Slices, negative Indizes, `[0] * 6`, `+=`, Listen in Listen (Termin 15), `min` und `max` mit leerer Liste, Mittelwert einer leeren Liste (nur gelesen, `ZeroDivisionError`).
- Kopieren einer Liste (`liste[:]`, `list(liste)`), Vergleich zweier Listen mit `is`: nicht jetzt. Der Baustein zeigt nur, dass die Funktion dieselbe Liste bekommt.
- Mehrere Rückgabewerte, Standardwerte, Listen als Standardwert: nicht.
- `welle()` mit Paaren aus `bauteil3d`: braucht Tupel, bleibt außerhalb des Kurses.
- Die 3D-Funktionen von `bauteil3d` sind in der Klausur nicht vorausgesetzt (`KONZEPT.md`).

**Aufbau**
- Ein Selbstcheck über das ganze Semester: nein. Keine Pausen in der App.
- Videos zu Abschnitt 3 und 4: nein; Bausteine und „Schritt für Schritt“ genügen.

---

# Technische Voraussetzungen

Belegt heißt: im Code gelesen oder gerechnet. Nicht ausprobiert ist ausdrücklich gesagt.

1. **Dateinamen alt belegt (Pflicht, ca. 1 Stunde).** `site/assets/js/explorables-v13.js` (334 Zeilen, „Laufzeit-Intuition“) und `site/assets/css/v13.css` (81 Zeilen); ebenso `video-src/v13-beispiel`, `v13-common` (`h13.py`, `tts_run.py`), `v13-python`, `v13-theorie`, `site/assets/img/v13-hook.png` und `.webp`, `briefing/v13-beispiel.py`, `briefing/berichte/v13.md`. Treffer nur in `app/dist` und `app/dist-frei` (Build-Ausgabe) und in `app/skripte/pruefe-abgleich.mjs` (der Pfad `inf-mb/v13/…` ist dort ein Schlüssel für Testdaten, vor dem Bau gegen die neue Lektion V13 prüfen). Videos unter `site/assets/video/` gibt es für V13 nicht. Vorschlag wie bei V05 und V10: die Dateien durch die neuen ersetzen. `video-src/v13-*` wird erst beim Bau von V13 angefasst (der Vertonungsagent arbeitet an `video-src/v08` bis `v10`).
2. **`mit_liste` mit Namensraum (Pflicht, ca. 0,5 Tag zusammen mit Termin 12, Technische Voraussetzung 2 und Offene Frage 3 dort).** Station 2 und 3, Training 4 und die Knobel prüfen die Ausgabe nach dem Ersetzen der Listenzeile; Station 7 braucht den **Namensraum** nach dem Lauf (`meine_welle`). Gemeinsame Signatur für beide Termine: `mit_liste(name, werte, eingaben=())` gibt `(ausgabe, ns)` zurück (`ns` des ersetzten Laufs, wie `_run_user(src, [], True, False)` im Zweig `if mode == "programm"` von `aufgaben.js`, gelesen). Der Name ist nötig, weil Station 7 zwei Listenzeilen hat (`durchmesser = [30, 24, 18, 12]` und `teile = []`): `mit_liste("durchmesser", [20])` ersetzt genau die Zeile `durchmesser = [`; ebenso Station 3 und Training 4 (`haeufigkeit = [0, …]`). Fehlt die Zeile, steht eine eigene Meldung da („Die Zeile durchmesser = [...] fehlt“). Nicht ausprobiert.
3. **Funktionstests mit Listen (Station 4, 6, Training 2, Knobel; ca. 0,5 Tag).** `data-mode="code"` (sonst scheitert alles: `mode = root.getAttribute('data-mode') || 'programm'` in `initCode`; Vorbild Termin 10, Knobel). **Prüfung der Liste (korrigiert):** Der Test sichert vorher eine Kopie als Sollwert (`soll = list(liste)`), ruft die Funktion mit der **Liste selbst** auf und prüft danach `liste == soll` (bei `mittelwert`, `schwankung`, `anzahl_ueber`, `glatt`). Bei `umkehren` prüft er, dass `liste` gleich der umgedrehten Kopie ist. (Wer eine Kopie übergibt und das Original prüft, findet nie eine Änderung.) **Rückgabe:** Der Rückgabewert darf nicht `None` sein, außer bei `umkehren` (kn-1): Dort muss er `None` sein. Nachzubilden und mit den Musterlösungen und den falschen Lösungen auszuführen (`print` statt `return` fällt bei „gibt nichts zurück“ durch); nicht ausprobiert.
4. **3D-Aufgabe (wie Termin 06, Technische Voraussetzung 8, ca. 1 Stunde mehr).** `data-files="../assets/py/bauteil3d.py"`; die Tests importieren `bauteil3d` und vergleichen mit `abmessungen` und `volumen`. `vereinige(teile)` mit einer Liste ist im Quelltext vorgesehen (`bauteil3d.py:252–253`, gelesen) und mit Python 3.13 ausgeführt (Maße und Volumen gleich wie `welle([(30, 20), (24, 20), (18, 20), (12, 20)])`, nachgerechnet); die Doku (`docs/3D-VORSCHAU.md`, der Docstring von `vereinige`) nennt nur „mehrere Meshes“: ergänzen. Der Aufruf mit mehreren Argumenten (`vereinige(a, b)`) bleibt unverändert. Die 3D-Vorschau im Browser ist wie in Termin 06 nicht ausprobiert. Meldungen mit den Werten: Höhe 20 bei vier Stufen (ohne `verschiebe`: 30 mal 30 mal 20 mm), Volumen der letzten Stufe 2 255,5 mm³ (nachgerechnet).
5. **Plan-Editor (kein Umbau).** `forText` zeigt `i in range(len(haeufigkeit))` als `i von 0 bis len(haeufigkeit) − 1` und `w in wuerfe` als `w in wuerfe` (nachgerechnet mit `PapEngine.forText`). Eine Raute `w in wuerfe?` ist in beiden Papieren so festgelegt (Termin 12, Offene Frage 1). `data-ohne-code` für Station 2 (Termin 10 Technische Voraussetzung 4). Nicht im Browser ausprobiert.
6. **Bausteine `daten`, `zaehlliste`, `listefunktion` (zusammen ca. 1,5 Tage).** `daten` etwa 0,5 Tag: SVG-Feld, drei Datensätze und acht Testlieder als Daten (Abschnitt D), Rechenkern `treffer(beispiele, tests)` ohne DOM; Test: 8, 5, 7 und die Fehllieder (a, e, f bei Datensatz 2; h bei Datensatz 3), dazu „kein Gleichstand“ für jedes Testlied. `zaehlliste` etwa 0,5 Tag: Rechenkern `zaehle(wuerfe)` und `schritt(liste, wurf)` mit dem Platz `wurf - 1`; Test: 4, 4, 1 ergibt `[1, 0, 0, 2, 0, 0]`. `listefunktion` etwa 0,5 Tag: zwei feste Programme (Zahl und Liste) als Daten, zeilenweises Abspielen ohne Interpreter (die Zustände sind vorgerechnet: Zahl 5 bleibt 5, Liste `[5, 1, 4]` wird `[10, 2, 8]`). Test `app/skripte/tests/explorables-v13.test.mjs` nach dem Muster von `explorables-v10.test.mjs`. Nicht im Browser ausprobiert.
7. **Meldungen und Testdaten.** Mit Python 3.13 ausgegeben: `IndexError: list index out of range` (Station 3 als Fehlerfall, Training 4 Zeile 4); die Meldung von `min([])` ist in Python 3.13 `ValueError: min() iterable argument is empty` und wird **nicht** zitiert (Festlegung 7; sie ist versionsabhängig, in Pyodide 0.26.4 nicht geprüft). Alle Zufallswerte stammen aus `mit_zufall`; kein Test hängt von einem echten Zufall ab. Antworten mit Zahlen (Training 1 und 3) werden wörtlich verglichen (Funktion `normVal` in `aufgaben.js`); Training 1 Zeile 3 hat die Antwort `-1`.
8. **`kurs.yaml` (nach dem Bau, ca. 0,5 Stunden).** `lektion: V13` bei Termin 13, Eintrag V13 mit `titel` „Wem glaubst du? KI prüfen, Listen zählen, eine Welle bauen“, `kurz` „KI prüfen, Listen, Welle“, `hook` „Eine Welle aus einer Liste“, `python` laut Abschnitt A, `lerneinheit: v13-ki-pruefen-und-listen.html`, `labor: v13-labor.html`, `aktiv: false`. Termin 12 (V12) muss vorher gebaut sein.
9. **Gebaut werden danach:** `kurs.yaml` (Punkt 8), `app/inhalte/v13/lerneinheit.mdx`, `app/inhalte/v13/labor.mdx` (`zuhause="47"`) mit den Aufgaben `w-plan`, `w-code`, `w-mittelwert`, `w-trace`, `w-schwankung`, `w-welle`, `tr-1` bis `tr-4`, Knobel `k-1`, `k-2` (je `.vorlage.py`, `.tests.py`, `.solution.py`, Pläne und Daten als `.json`, `tr-2.scheme.json`), `explorables-v13.js`, `v13.css`. Der Aufwand der Werkzeug-Punkte 2, 3, 4 und 6 liegt bei rund 3 Tagen.

---

# Entscheidungen des Dozenten (2026-11-28)

Alle fünf Fragen unten sind mit der Empfehlung beantwortet: (1) die Falle „die Funktion ändert die Liste des Aufrufers“ kommt als Baustein und Selbstcheck-Frage; (2) die Welle wird mit `teile = []`, `teile.append(…)` und `meine_welle = vereinige(teile)` verbunden; (3) der Text sagt „ein Anbieter in den USA“ und verweist auf die Kontoseite, dazu der Satz „Den Tutor nutzt du mit einem Konto“; (4) `mittelwert` bei leerer Liste bleibt unbehandelt, Aufgaben haben mindestens ein Element; (5) eine Liste als Rückgabewert nur in der freiwilligen Knobelaufgabe kn-2.

# Offene Fragen an den Dozenten (beantwortet, siehe oben)

1. **Soll die Falle „die Funktion ändert die Liste des Aufrufers“ in den Termin?** Sie steht als Baustein 3 und in Selbstcheck 6 (Festlegung 6). Empfehlung: ja, weil sie jede und jeden trifft, der in einer Funktion Elemente ändert, und das Thema „Liste als Parameter“ sonst ohne diese Erklärung bleibt. Alternative: Funktionen lesen Listen nur (kein Ändern in Funktionen); der Baustein wird dann ein anderer (zum Beispiel „Die Welle ändert sich mit der Liste“ als Drehvorschau), Selbstcheck 6 und Station 5 entfallen oder ändern sich, die Falle bleibt im Raum.
2. **Wie wird die Welle verbunden?** Empfehlung: `teile = []`, `teile.append(…)`, `meine_welle = vereinige(teile)` (Festlegung 8: ein Muster für alle Stufen, nutzt `append` aus Termin 12). Alternative wie in der Säulenreihe von Termin 06: Die erste Stufe als Startkörper, dann `for i in range(1, len(durchmesser)):` mit `welle = vereinige(welle, verschiebe(…))` (kein neues Wort, aber ein Sonderfall für das erste Element und `range(1, …)` in einem 24-Minuten-Block).
3. **Soll die Lerneinheit die Datenweitergabe an den Anbieter des Tutors nennen, und wie?** Die Kontoseite (`app/src/pages/konto.astro`) beschreibt sie und nennt den Anbieter mit Namen („an Anthropic in den USA“). Festlegung 2 verbietet Namen von Diensten. (a) Empfehlung: Der Text sagt „ein Anbieter in den USA“ und verweist auf die Kontoseite; dort steht der Name. Alternative: den Namen wie die Kontoseite nennen. (b) Der Tutor braucht ein Konto über GitHub (Kontoseite: „Ein Konto brauchst du nur für drei Dinge“, darunter Tutor). Haben alle Studierenden im 2. Semester ein Konto, oder wird der Tutor für alle freigeschaltet? Empfehlung: den Satz „Den Tutor nutzt du mit einem Konto“ in den Text aufnehmen. Wer die Kontoseite ändert, ändert auch diesen Satz.
4. **Soll `mittelwert` bei einer leeren Liste etwas tun?** Heute nicht: Aufgaben haben mindestens ein Element, der Grenzfall ist die Liste mit einem Element (`ZeroDivisionError` nur gelesen, Termin 05). Empfehlung: so lassen. Alternative: in Station 4 ein `if len(werte) == 0:` mit `return 0`; das bringt eine Entscheidung („kein Wert, kein Mittelwert“), für die es keine klare Antwort gibt, und kostet Minuten im Block 80–110.
5. **Ist mit „Rückgabe“ im Konzept („Liste als Parameter und Rückgabe (`def mittelwert(werte)`)“) eine Liste als Rückgabewert gemeint, oder ein Rückgabewert aus einer Liste?** Das Beispiel `mittelwert` gibt eine Zahl zurück. Dieser Zuschnitt hat eine zurückgegebene Liste aus Block 3 gestrichen (vier Kerne waren zu viel); sie steht nur in der freiwilligen Knobelaufgabe kn-2. Empfehlung: so lassen. Alternative: `wuerfe_sammeln(n)` mit `return liste` als Beispiel in Block 3 (2 Minuten) und eine Pflichtaufgabe dazu, auf Kosten von Training oder Abkürzung.
