# Zuschnitt Termin 11 (Entwurf zur Bestätigung)

**Überholt seit 25.12.2026:** Für die Aufgaben auf „Programmieren“ gilt [aufgaben-konzept.md](aufgaben-konzept.md): eine Liste, 9 oder 10 Aufgaben. Die Theorieteile unten gelten weiter.

> Stand vor dem Umbau auf 22 Termine (`umbau-22-termine.md`): Termin 11 bis 13 (V11 bis V13) in diesem Text sind heute Termin 12 bis 14 (V12 bis V14). Die Videonamen `v11-*` bis `v13-*` gelten weiter.

Aufbau und Ton wie `briefing/termin-10-zuschnitt.md`. Grundlage sind `briefing/termin-12-14-konzept.md` mit den Entscheidungen des Dozenten vom 2026-11-28 (Entscheidung 2 für P6, Entscheidung 3 für T7, Entscheidung 4 und 5 für P7 Teil 1, dazu die verbindliche Aufteilung der Listen) und die Festlegungen aus Termin 02 bis 10. Termin 11 ist der **erste Termin des 2. Semesters**, nach rund drei Monaten Praxisphase. Das Training 10 war freiwillig; darum setzt dieser Termin nichts aus der Praxisphase voraus und beginnt ohne Druck. Alle Zahlen, Programme, Ausgaben, Fehlermeldungen und Testdaten sind mit Python 3.13 nachgerechnet (Pyodide 0.26.4 ist Python 3.12; die genannten Meldungen sind in beiden gleich). Die Lösung des Plans (Station 6) ist mit `pap-engine.js` (`toText`) in Python-Code umgesetzt und gegen die Tests von Station 7 ausgeführt. Die 6 offenen Fragen stehen am Ende.

## Aufteilung

| Einheit | Termin 11 |
|---|---|
| T7 Auffrischer Pflichttheorie, 1 von 1 | Block 1: Wahrheitstabelle, Zahlen umrechnen (binär, hex), XOR, Datentyp und Wertebereich, `0.1 + 0.2`; als gemischtes Quiz plus Papieraufgaben |
| P6 Auffrischer, Teil 1 von 2 | Block 2: Zahlenraten wieder starten (eigenes Spiel laden oder Musterlösung), lesen, erklären, begrenzte Versuche |
| P6 Auffrischer, Teil 2 von 2 | Block 3: „Noch einmal?“ und Bestwert, Plan zeichnen und in Code übertragen |
| P7 Listen, Teil 1 von 6 | Block 4: Liste anlegen, Index ab 0, `len`, ein Element lesen und ändern, `IndexError` lesen |

Die Reihenfolge der Blöcke ist die von Termin 10: Theorie zuerst (10 bis 40), dann drei Programmierblöcke. Die Pause liegt zwischen Block 2 und Block 3 (nur hier im Zuschnitt). So endet der Termin mit etwas Neuem, das schon läuft (die erste Liste), und nicht mit Wiederholung.

Das Zahlenraten über zwei Blöcke, mit abnehmender Führung (wie Termin 10):

| Schritt | Wo | Führung | Ergebnis |
|---|---|---|---|
| Laden | Block 2, Station 3 | Knopf „Meinen Code laden“, sonst Musterlösung in der Vorlage | das Spiel aus Termin 10 läuft wieder |
| Lesen | Block 2, Station 4 | Ablauf verfolgen (Tabelle), dazu ein Gespräch zu zweit: „Erkläre dein Spiel“ | du kannst jede Zeile erklären |
| Begrenzte Versuche | Block 2, Station 5 | Vorhersage, drei Tipps, Werkzeugkasten-Karte 4 | nach 7 Tipps ist Schluss: `Gewonnen! Versuche: 4` oder `Verloren, die Zahl war 57` |
| Noch einmal und Bestwert | Block 3, Station 6 und 7 | Plan zeichnen (Funktionen vorgegeben), Code mit Kommentargerüst | `Noch einmal? (ja/nein)` und `Bestwert: 2` nach jedem Spiel |

Beispielwelt: Spiele und Punktestände (Zahlenraten, Listen mit Punkten und Noten). Maschinenbau nur dort, wo es natürlich passt: nirgends erzwungen (in Termin 11 kommt keine Maschine vor, auch nicht im Training).

Abweichungen vom Konzept vorweg:

- **Bestwert ist die Vorstufe zu „Minimum selbst suchen“ (Termin 12, Teil 3).** Konzept-Entscheidung 2 verlangt den Bestwert im Auffrischer, die Aufteilung der Listen das Minimum erst in Termin 12. Beides geht zusammen: Hier ist es nur `if anzahl < bestwert:` mit einem Startwert, ohne Liste. In Termin 12 wird derselbe Gedanke auf einer Liste wiederverwendet (kein neues Konstrukt, nur neue Anwendung). Das steht in Festlegung 7 und im Ausblick.
- **`for` im Zahlenraten (Konzept-Entscheidung 2: „`if`, `while`, `for`, Funktionen und `random` kommen wieder vor“).** Das Zahlenraten selbst hat keine `for`-Schleife; `for` kommt über das Warm-up (Papier), eine Vorhersage in Abschnitt 3 und das Training 2 wieder vor, nicht als Pflichtstation im Termin. Frage 1.
- **Ein Auffrischer-Quiz zusätzlich zum Selbstcheck.** Der Selbstcheck prüft den Stoff dieses Termins (Spiel, Liste). Das gemischte Quiz zu T7 steht als eigener Quiz-Block in Abschnitt 1 (Technische Voraussetzung 7).

## Festlegungen für Termin 11

Es gelten alle Festlegungen aus Termin 02 bis 10 (Stationsreihenfolge von Termin 01, drei gestufte Tipps, Grenzfall in jeder Aufgabe, höchstens 28 Minuten je Block verplant und im letzten Block höchstens 24, Videos laufen nicht im Termin, Pausen stehen nicht in der App, Meldungstexte ohne Gedankenstrich, Testdaten mit letztem Eingabewert, der das Ergebnis ändert, Hinweistexte `Zu klein`, `Zu groß`, `Richtig!`, Zufall in den Tests über `mit_zufall`, Musterlösung erst nach allen Tipps). Dazu neu:

1. **Kennung V11**, Ordner `app/inhalte/v11/`, Adressen `v11-auffrischer-und-listen.html` und `v11-labor.html`, Bausteine in `explorables-v11.js` mit `v11.css`. Die Dateinamen sind alt belegt (Technische Voraussetzung 1). In `kurs.yaml` bekommt `termine` bei `nr: 11` (Zeile 69) den Zusatz `lektion: V11`, der Eintrag unter `lektionen` zunächst mit `aktiv: false`.
2. **Ankommen ohne Druck.** Das Warm-up (Abschnitt B) ist ein kurzes Papierprogramm aus dem 1. Semester, nicht bewertet, zu zweit lösbar. Die Lerneinheit sagt zu Beginn in einem Satz, dass nach drei Monaten vieles verschwunden ist und dass der Termin genau dafür da ist. Nichts im Termin setzt das Training 10 voraus.
3. **T7 Auffrischer: Umfang.** Genau vier Kerne, alle schon einmal gerechnet: (1) Wahrheitstabelle (UND, ODER, NICHT, Klammer, drei Variablen), (2) Zahlen umrechnen (binär, dezimal, hex; Byte), (3) XOR auf Papier, (4) Datentyp und Wertebereich eines Bytes ohne Vorzeichen, `7 / 2` ist `float`, Text mit `+`, `0.1 + 0.2 == 0.3` ist `False`, `round(x, 2)` davor. Keine neuen Wörter, keine neuen Regeln. Zweierkomplement, Oktal und binäres Rechnen bleiben draußen (Konzept: Zweierkomplement nur als Idee in Termin 07). Das Format ist **gemischtes Quiz (6 Fragen, mischbar) plus 8 Papieraufgaben**, jede Zahl mit Python 3.13 nachgerechnet, keine dieser Zahlen steht in `app/inhalte/v02` bis `v07` (gesucht).
4. **Zahlenraten, feste Namen und Ausgaben** (weiter gültig aus Termin 10: `geheim`, `geraten`, `versuche`, `hinweis(geraten, geheim)`, `spiel()`; Hinweistexte `Zu klein`, `Zu groß`, `Richtig!`). Neu in diesem Termin:
   - `spiel()` zeigt den Ausgang selbst: `Gewonnen! Versuche: 4` oder `Verloren, die Zahl war 57`, und **gibt `versuche` zurück** (auch nach einer verlorenen Runde, dann ist es 7).
   - Das Hauptprogramm hat die festen Namen `bestwert` (Startwert 1000, bewusst nicht 100: der Wert hat nichts mit der Spielgrenze zu tun), `weiter` (Startwert `"ja"`), `anzahl`; je Runde eine Zeile `Bestwert: 2`, danach die Frage `Noch einmal? (ja/nein) ` (die Eingabeaufforderung zählt in den Tests nicht).
   - Die Zufallszahl wird je Spiel einmal gezogen, **in** `spiel()` (Tests: `randint` genau einmal je Spiel, `[(1, 100)] * Spiele`).
5. **Laden aus Termin 10 (Konzept-Entscheidung 2).** Station 3 trägt `data-start-aus="V10:w-stufe4"`. Die Vorlage der Station ist die **Musterlösung von Stufe 4** aus Termin 10 (`app/inhalte/v10/labor/w-stufe4.solution.py`, mit `hinweis`, `spiel()` und `Versuche: n`). Wer sein Spiel hat, klickt „Meinen Code laden“ und ersetzt sie; wer keins hat (anderes Gerät, Browserdaten nach drei Monaten weg, Termin 10 gefehlt), lässt sie stehen und hat dasselbe. Das ist nötig, weil der Knopf die Musterlösung als Rückfall nur bei einer Vorstufe **derselben** Seite kennt (Technische Voraussetzung 3). Die Musterlösung von Stufe 4 ist damit ab Termin 11 offen sichtbar; das ist gewollt (Auffrischer, kein Wettbewerb). Station 5 und 7 laden aus der Station davor (`w-laden`, `w-grenze`).
6. **Bestwert und verlorene Runde.** Eine verlorene Runde zählt mit 7 Versuchen (`spiel()` gibt `versuche` zurück). Sie kann den Bestwert nur setzen, wenn es die erste Runde ist und `bestwert` noch 1000 ist. Das ist bewusst einfach (keine zweite Bedingung, kein Sonderwert); der Satz steht im Dozentenkasten, nicht im Text für Studierende. Frage 2.
7. **Bestwert: Startwert groß.** Der Startwert von `bestwert` ist 1000, größer als jede mögliche Versuchszahl (höchstens 7); er ist absichtlich nicht 100, damit er nicht wie die Obergrenze des Spiels aussieht, und derselbe wie in Training 2. Der Baustein „Bestwert merken“ zeigt, warum 0 nicht geht. Die Regel „beim Kleinsten startet man groß, beim Größten klein“ steht erst nach dem Baustein da. Das gilt auch für die Kernaussage von Abschnitt 3: Sie wird nicht als erster Satz der Lerneinheit übernommen (anders als in Termin 10, wo die Kernaussage oben steht). Das Beispiel am Beamer (Rekord, höchste Punktzahl, Startwert 0) zeigt die andere Richtung; die Studierenden bauen das Kleinste.
8. **Wörter (Programmieren):** Liste, Element, Index, `len`, `IndexError`, Bestwert, Startwert. „Element“ ist das Wort (Klausur und Hinweis `<Begriff>`: „Ein Wert in der Liste, auch Eintrag genannt.“). „Fach“ steht nur im Baustein und als Bild („Fächer mit Nummern, die bei 0 beginnen“), nicht in Aufgaben und im Selbstcheck.
9. **Listen, Teil 1: Umfang.** Genau: `punkte = [7, 3, 9]` anlegen, `print(punkte)` zeigt `[7, 3, 9]`, `punkte[0]` lesen, `punkte[nr]` mit einer Variablen als Index, `len(punkte)`, das letzte Element `punkte[len(punkte) - 1]`, `punkte[1] = 5` ändern (auch `punkte[1] = punkte[1] + 3`), `IndexError: list index out of range` lesen. Nur **ganze Zahlen in Listen** (Punkte, Noten 1 bis 6): `print` einer Textliste zeigt Anführungszeichen (`['Ada', 'Ben']`), Kommazahlen kommen mit den Messwerten (Termin 14). Keine leere Liste `[]` und kein `append` (Termin 12), keine Schleife über eine Liste (Termin 12), keine negativen Indizes, keine Liste in einer Liste (Termin 15), kein `sum`, `min`, `max` (Termin 13).
10. **Kein Plan für Listen, Teil 1.** Es entsteht kein neuer Ablauf, nur ein neuer Datentyp: PAP zuerst gilt hier nicht (Konzept, Regel 2). Das PAP des Termins ist der Bestwert in Block 3. Die drei Klausurformen: Plan zeichnen (Station 6), Plan in Code übertragen (Station 7), Code lesen (Station 4, Vorhersagen, Station 8).
11. **Training 11 ist Pflicht, 45 Minuten:** Werkzeugkasten (5), Selbstcheck (7), Training (33). Die Warm-up-Aufgabe für Termin 12 ist **Training 11, Aufgabe 3** (wird Warm-up von Termin 12) („Liste verfolgen“, sechs Fragen auf Papier). Das Labor trägt `zuhause="45"`.
12. **Nicht eingeführt und nicht erlaubt:** `//`, `+=`, `break`, `continue`, `while True`, `in`, `append`, `remove`, `pop`, Slices, `sort`, `sorted`, `sum`, `min`, `max`, `global`, `try`, Tupel, Dictionaries, List Comprehension. `for`, `while`, `if`, `def`, `return`, `random.randint`, `%`, `int()`, f-Strings und Text mit `+` sind erlaubt.

---

# Termin 11

## A. Kopf

- Titel: **Wieder da: Auffrischer, dein Spiel und die erste Liste** (Arbeitsname: „Auffrischer“ trifft Block 1 bis 3, „die erste Liste“ Block 4)
- Vorspann: Nach drei Monaten ist vieles verschwunden, das ist normal. Heute holst du zurück, was für die Klausur zählt, packst dein Zahlenraten wieder aus und baust es aus. Zum Schluss lernst du etwas Neues: viele Werte in einer einzigen Variablen, die Liste.
- Lernziele:
  - Wahrheitstabelle, Zahlen umrechnen, XOR und Datentypen auf Papier wieder rechnen
  - dein Spiel lesen und erklären und es ausbauen: begrenzte Versuche, „Noch einmal?“, Bestwert
  - erklären, warum der Startwert eines Bestwerts groß sein muss
  - eine Liste anlegen, mit dem Index (ab 0) ein Element lesen und ändern, mit `len` die Länge bestimmen und die Meldung `IndexError` lesen
- kurz: „Auffrischer, Listen“
- hook: „Vier Punktestände, eine Variable“
- neu in Python (Feld `python` in `kurs.yaml`): `python: ["Liste: [7, 3, 9]", "Index ab 0: punkte[i]", "len(punkte)", "Element ändern: punkte[i] = x", "IndexError (nur lesen)", "Bestwert merken (Auffrischer)"]`. Dazu die Meldungen `IndexError: list index out of range` (Abschnitt 4 und Selbstcheck), `NameError: name 'weiter' is not defined` und `NameError: name 'bestwert' is not defined` (Station 7, nur in Tipps gelesen), `ValueError: invalid literal for int() with base 10: …` (Station 7, wenn `weiter` mit `int` eingelesen wird; der Wert am Ende ist `'ja'` oder `'nein'`, je nach Test; nur gelesen).

## B. Warm-up (0–10)

Papier, kein Rechner, nicht bewertet, zu zweit erlaubt. Der Stoff stammt aus dem 1. Semester (Funktion mit `elif` und `%`, `for` mit `range`, Aufsummieren); das Training 10 wird nicht vorausgesetzt. Auf dem Beamer steht das Programm (5 Minuten Papier, 2 Minuten Auflösung, 3 Minuten Ankommen: „Wer hat in den drei Monaten etwas programmiert? Wer gar nicht? Beides ist in Ordnung.“):

```python
def wertung(zahl):
    if zahl == 6:
        return 10
    elif zahl % 2 == 0:
        return 2
    else:
        return 0

summe = 0
for wurf in range(1, 7):
    summe = summe + wertung(wurf)
print(summe)
```

Auflösung (mit Python 3.13 nachgerechnet):

| Zeile | Frage | Ergebnis |
|---|---|---|
| 1 | Was gibt `wertung(4)` zurück? | 2 |
| 2 | Was gibt `wertung(5)` zurück? | 0 |
| 3 | Was gibt `wertung(6)` zurück? | 10 |
| 4 | Wie oft läuft der Rumpf der Schleife? | 6 |
| 5 | Was gibt das Programm aus? | 14 |

Die 14 sind 0 + 2 + 0 + 2 + 0 + 10. Der Zusammenhang zum Termin: Die Schleife kennt man aus Termin 05, die Funktion aus Termin 07 und 08, beides kommt gleich in deinem Spiel wieder vor.

## C. Lerneinheit

Die Lerneinheit hat fünf Abschnitte: vier für die Blöcke, der fünfte ist der Selbstcheck.

### Abschnitt 1 · Auffrischer Theorie (T7 · 10–40)

Kernaussage: Was in der Klausur gerechnet wird, hast du schon einmal gerechnet. Vier Dinge frischen wir auf: Wahrheitstabelle, Zahlen umrechnen, XOR und Datentypen. Block 1 hat vier Kerne, alle ohne neue Regel.

- Einstieg (2 Minuten, Dozent): „Das Quiz zeigt dir, was noch sitzt. Es zählt nirgends. Danach rechnest du auf Papier, wo es hakt.“ Die Lerneinheit verweist je Kern auf den Termin, in dem er steht (Wahrheitstabelle Termin 03 und 04, Zahlensysteme Termin 05 und 06, XOR Termin 06, Datentypen Termin 07 und 08) und auf die Theorie-Videos dort. Ein eigenes Video zu T7 gibt es nicht (Frage 4).
- **Auffrischer-Quiz** (`<Quiz id="v11-auffrischer">`, 6 Fragen, mischbar, 20 Punkte; Abschnitt E). Es steht am Anfang des Abschnitts, damit es den Block eröffnet.
- Merkzettel **nach dem Baustein** (1 Minute, eine kompakte Tabelle, keine neue Regel): UND ist nur 1, wenn beide 1 sind; ODER ist 1, wenn mindestens einer 1 ist; NICHT dreht um; XOR ist 1, wenn beide verschieden sind. Stellenwerte 128, 64, 32, 16, 8, 4, 2, 1; eine Hexziffer sind vier Bit; ein Byte hat 8 Bit, also 256 Werte von 0 bis 255; `/` ergibt immer `float`; Kommazahlen vor dem Vergleich mit `round(x, 2)` runden. Alles steht schon in Termin 03 bis 08.
- Baustein „Byte-Werkstatt“ (Beobachtung nach der Vermutung): XOR ist 1, wo die Bits verschieden sind; ein Byte mit sich selbst verknüpft ergibt 0000 0000; zweimal mit demselben Byte verknüpft gibt das Ausgangsbyte zurück (Rückgriff auf die Geheimschrift aus Termin 06).

Keine Vorhersage in diesem Abschnitt: Das Quiz ist die Vorhersage.

### Abschnitt 2 · Zahlenraten wieder auspacken (P6, Teil 1 · 40–70)

Kernaussage: Das Spiel aus Termin 10 besteht aus zwei Funktionen und einem kurzen Hauptprogramm. Wer jede Zeile erklären kann, kann es ändern. Die Zahl der Versuche lässt sich begrenzen.

- Rückgriff (2 Minuten, Beamer): Das Spiel aus Termin 10 steht als Programm da (Musterlösung, `w-stufe4`; es ist dieselbe wie die Vorlage von Station 3). Der Dozent zeigt in drei Sätzen den Ablauf: Wer ruft wen auf (`anzahl = spiel()`, `spiel()` ruft `hinweis` bei jedem Tipp), was gibt `spiel()` zurück (`versuche`), wann endet die Schleife (der Tipp stimmt). Dazu Hinweis: „Dein Code liegt nur in diesem Browser. Hast du ihn nicht, nimm die Vorlage.“
- Lesen und erklären (Station 4, dazu 2 Minuten Gespräch zu zweit am Tisch): „Erkläre deiner Nachbarin in drei Sätzen: Was tut `hinweis`? Was tut `spiel()`? Wann endet das Spiel?“ Kein Werkzeug, die Antwort steht in der Tabelle von Station 4.
- Die Idee der Grenze, an einem anderen Beispiel (Beamer, ohne das Spiel): `while geraten != geheim and versuche < 3:` mit `versuche = versuche + 1` im Rumpf. Zwei Gründe, aufzuhören. Das ist Karte 4 des Werkzeugkastens und steht in Abschnitt 2 nur als Vorhersage unten.
- Begriffs-Hinweis: Bedingung mit `and` „Die Schleife läuft nur weiter, solange beide Teile stimmen.“

Vorhersage „Schluss nach drei“ (vor Station 5): Das Programm bricht nach drei Tipps ab, auch wenn die Zahl nicht getroffen ist. Die Eingaben sind 10, 20 und 30. Was erscheint?

```python
geheim = 57
geraten = 0
versuche = 0
while geraten != geheim and versuche < 3:
    geraten = int(input("Tipp: "))
    versuche = versuche + 1
print(versuche)
```

- [x] `3`
- `57`
- `0`
- Eine Fehlermeldung: Der vierte Tipp fehlt

Auflösung: Nach dem dritten Tipp stimmt `versuche < 3` nicht mehr, die Schleife endet, `versuche` ist 3 (mit Python 3.13 nachgerechnet; mit den Eingaben 10 und 57 erscheint `2`). Die Schleife läuft nur weiter, wenn beide Teile von `and` stimmen: Es reicht, wenn einer nicht stimmt.

### Abschnitt 3 · Noch einmal und Bestwert (P6, Teil 2 · 80–110)

Kernaussage: Um das Spiel kommt eine zweite Schleife, die fragt, ob es weitergeht. In der Schleife merkt sich das Programm die beste Runde. Welcher Startwert dafür taugt, findest du im Baustein heraus (die Regel steht erst danach im Text).

- Das Muster an einem anderen Beispiel (Beamer, 2 Minuten, ohne das Spiel, nur Code und eine Frage; in der Lerneinheit zum Lesen): **Punkte eingeben, bis eine 0 kommt, und den Rekord merken.** Code (Eingaben 40, 75, 60 und 0 ergeben `Rekord: 75`, Eingabe 0 ergibt `Rekord: 0`; mit Python 3.13 nachgerechnet):

```python
rekord = 0
zahl = -1
while zahl != 0:
    zahl = int(input("Punkte (0 = Ende): "))
    if zahl > rekord:
        rekord = zahl
print("Rekord:", rekord)
```

  Eine Frage am Code: Warum startet `rekord` bei 0? (Jede Punktzahl ist größer.) Die Gegenfrage „Was wäre ein guter Startwert für die **kleinste** Zahl?“ stellt der Dozent nicht, sie ist die Vermutung des Bausteins.
- Baustein „Bestwert merken“ (Vermutung vorher, siehe D).
- Der Plan des Hauptprogramms (Station 6) und der Code (Station 7); die fertigen Programme stehen **nicht** in der Lerneinheit, sondern als aufklappbare Lösung zum Vergleich bei den Stationen 6 und 7.
- Wiederholung aus Termin 04: Die Eingabe wird als Text eingelesen, `==` vergleicht Text mit Text (Termin 08). Darum wird `weiter` **nicht** mit `int()` gelesen.

Vorhersage „Drei Runden“ (nach Station 7, 1 Minute): Wann `for`, wann `while`? Das Programm unten spielt das Spiel mehrmals. Wie oft?

```python
for runde in range(1, 4):
    print(f"Runde {runde}")
    anzahl = spiel()
```

- Einmal
- [x] Dreimal
- Viermal
- So oft, bis jemand `nein` sagt

Auflösung: `range(1, 4)` zählt 1, 2, 3: genau drei Runden, ohne zu fragen. Wer vorher weiß, wie oft, nimmt `for`; wer wartet, bis jemand aufhört, nimmt `while` (mit Python 3.13 nachgerechnet: Ausgabe `Runde 1`, `Runde 2`, `Runde 3`).

### Abschnitt 4 · Die erste Liste (P7, Teil 1 · 110–135)

Kernaussage: Eine Liste hält mehrere Werte in einer Variablen. Jedes Element hat eine Nummer, den Index. Greift man auf eine Nummer zu, die es nicht gibt, meldet Python `IndexError`. Dass der Index bei 0 beginnt, steht nicht im Einstiegstext, sondern erst nach dem Baustein (Beobachtung). Block 4 hat sechs Teile: anlegen, Index ab 0, `len`, das letzte Element über `len(punkte) - 1`, ändern, Fehlermeldung (Frage 5).

- Brücke (2 Minuten, Dozent): „Dein Spiel merkt sich den Bestwert. Wie merkt es sich die Versuche aller Runden? Mit `versuche1`, `versuche2`, `versuche3`, … ? Bei 100 Runden nicht. Eine Liste schafft das mit einem Namen.“
- Anlegen (Beamer, 2 Minuten, **ohne** Index und ohne `len`, damit die Vermutung des Bausteins offen bleibt): `punkte = [7, 3, 9]`. Drei Zahlen in eckigen Klammern, mit Komma getrennt, eine Variable. `print(punkte)` zeigt `[7, 3, 9]`. Index und `len` (2 Minuten) kommen erst nach dem Baustein: `len(punkte)` ergibt `3` (alle mit Python 3.13 nachgerechnet).
- Index ab 0: `punkte[0]` ist die erste Zahl (7), `punkte[1]` die zweite (3), `punkte[2]` die dritte (9). Das letzte Element hat immer die Nummer `len(punkte) - 1`, also `punkte[len(punkte) - 1]` (9). Die Zahlen stehen erst **nach** dem Baustein „Liste mit Fächern“ im Text (Beobachtung).
- Ändern: `punkte[1] = 5` ersetzt das zweite Element; danach zeigt `print(punkte)` `[7, 5, 9]`. Auch `punkte[1] = punkte[1] + 3` geht (aus 3 wird 6).
- Der Fehler: Eine Liste mit 3 Elementen hat die Nummern 0, 1 und 2. `punkte[3]` meldet `IndexError: list index out of range` (so lautet die Meldung wörtlich, mit Python 3.13 ausgegeben). Die Meldung wird gelesen, nicht erklärt.
- Begriffs-Hinweise (`<Begriff e="…">`): Liste „Eine Variable mit mehreren Werten, in eckigen Klammern.“ · Element „Ein Wert in der Liste, auch Eintrag genannt.“ · Index „Die Nummer eines Elements. Sie beginnt bei 0.“

Vorhersage „Liste ändern“ (vor Station 9, andere Zahlen als die Tests von Station 9):

```python
punkte = [7, 3, 9]
punkte[1] = punkte[0] + punkte[2]
print(punkte)
```

- `[7, 3, 9]`
- [x] `[7, 16, 9]`
- `[16, 3, 9]`
- `[10, 3, 9]`

Auflösung: `punkte[0]` ist 7, `punkte[2]` ist 9, die Summe 16 landet im zweiten Element: `[7, 16, 9]` (mit Python 3.13 nachgerechnet). Die rechte Seite wird zuerst gerechnet, dann kommt das Ergebnis in das Element links.

Für den letzten Block gilt: höchstens eine kurze Vorhersage (1 Minute, im Ablaufplan). Der Abschnitt endet mit dem **Ausblick** (Dozent, im Auftrag zu Hause): Nächste Woche geht eine Schleife durch die Liste, dann lassen sich 100 Werte summieren und das Minimum finden, so wie du es heute für den Bestwert gemacht hast.

## D. Interaktive Bausteine (3)

1. **`bytewerk` – „Byte-Werkstatt“** (Abschnitt 1). Einstellen: zwei Bytes A und B als je acht Kippschalter (Stellenwerte 128 bis 1, Vorbelegung A gleich 0101 1100 und B gleich 0011 0110), Knöpfe UND, ODER, XOR, ein Knopf „B wie A“. Sehen: nach einem Klick auf eine Verknüpfung die Ergebnisbits, darunter dezimal und hexadezimal (UND ergibt 0001 0100, 20, 14; ODER 0111 1110, 126, 7E; XOR 0110 1010, 106, 6A; alle mit Python 3.13 nachgerechnet). Im Ausgangszustand zeigt die Ergebniszeile „?“, es steht keine Verknüpfung und kein Ergebnis da. Vermutung vorher (Auswahl): Welche Hexzahl ergibt A UND B? (`14` / `7E` / `6A` / `36`; richtig `14`, also 0001 0100 und 20; die Vermutung übt das Umrechnen und wiederholt nicht die Auflösung von V06 „A XOR A“.) Beobachtung danach (der Merkzettel steht erst nach dem Baustein): XOR ist 1, wo die Bits verschieden sind; mit sich selbst ergibt es 0000 0000; zweimal XOR mit demselben Byte bringt das Ausgangsbyte zurück. Der Rechenkern kennt UND, ODER, XOR für 0 bis 255 und die Umwandlung in Dezimal und Hex.
2. **`bestwert` – „Bestwert merken“** (Abschnitt 3). Einstellen: für drei Runden die Zahl der Versuche (je 1 bis 7 mit Plus und Minus, Vorbelegung 6, 4 und 7), ein Schalter für die Zeile `bestwert = 1000` oder `bestwert = 0`, Knöpfe „Eine Runde“ und „Von vorn“. Sehen: das Hauptprogramm (`bestwert = …`, `weiter = "ja"`, `while weiter == "ja":`, `anzahl = spiel()`, `if anzahl < bestwert:`, `bestwert = anzahl`, `print("Bestwert:", bestwert)`, genau wie der Ausgabeknoten des Plans in Station 6 und die Musterlösung in Station 7) mit aktiver Zeile, eine Tabelle für `anzahl` und `bestwert`, die Ausgabe `Bestwert: …` je Runde. Im Ausgangszustand steht der Schalter auf 1000, nichts ist gelaufen, die Tabelle ist leer; die Schalterstellung 0 zeigt erst nach dem Klick, was passiert. Vermutung vorher (Auswahl): Das Programm startet mit `bestwert = 0`. Die drei Runden brauchen 6, 4 und 7 Versuche. Was steht danach in `bestwert`? (0 / 4 / 6 / 7; richtig 0.) Beobachtung danach: Mit Startwert 1000 steht nach den Runden 6, 4 und 4 da, mit Startwert 0 immer 0, weil nie etwas kleiner als 0 ist. Der Startwert muss größer sein als alles, was vorkommen kann (alle Werte mit Python 3.13 nachgerechnet). Der Baustein rechnet nicht mit Python, die Schrittliste ist fest.
3. **`fach` – „Liste mit Fächern“** (Abschnitt 4). Einstellen: die feste Liste `punkte = [7, 3, 9, 4]` als vier Fächer, ein Eingabefeld für eine Nummer (0 bis 9), Knöpfe „Lesen“ (`punkte[nr]`), „Ändern“ (`punkte[nr] = …` mit einem Zahlfeld) und „len“. Sehen: das gewählte Fach leuchtet, die gelesene Zahl steht da; „Ändern“ ersetzt die Zahl; bei einer Nummer ab 4 steht die Meldung `IndexError: list index out of range` (wörtlich wie Python). Im Ausgangszustand tragen die Fächer **keine Nummern** und „len“ zeigt „?“; erst nach dem ersten Lesen erscheinen die Nummern 0 bis 3 an den Fächern. Negative Nummern nimmt das Feld nicht an („Hier zählt der Baustein von 0 an.“). Vermutung vorher (Auswahl): Welche Zahl liefert `punkte[1]` bei `[7, 3, 9, 4]`? (7 / 3 / 9 / 4; richtig 3.) Beobachtung danach: Die Nummern beginnen bei 0; `punkte[0]` ist 7, das letzte Fach hat die Nummer 3, also `len(punkte) - 1`; die Nummer 4 gibt es nicht und ergibt `IndexError`.

Abschnitt 2 hat keinen Baustein (es sind genau drei): Block 2 ist für die eigene Arbeit am Spiel. Der Dozentenkasten zählt, dass Block 1 und Block 4 je einen Baustein haben und Block 3 einen.

## E. Quiz und Selbstcheck

Titel ohne Nummern, Antworten ohne Bezug auf die Reihenfolge, damit sich Fragen und Antworten mischen lassen (`mische`, `kurs.js:157`).

### Auffrischer-Quiz (Abschnitt 1, 6 Fragen, 20 Punkte, zählt nirgends)

1. **Zeilen der Tabelle**, Zahl, 3 Punkte, Antwort `1`. Zwei Aussagen A und B können je 0 oder 1 sein, die Tabelle hat vier Zeilen. In wie vielen Zeilen ist `NICHT (A ODER B)` gleich 1? Erklärung: Nur wenn A und B beide 0 sind, ist `A ODER B` gleich 0, und `NICHT` macht daraus 1. Das ist genau eine Zeile.
2. **Binär in dezimal**, Zahl, 3 Punkte, Antwort `214`. Wie viel ist `1101 0110` im Zehnersystem? Erklärung: 128 plus 64 plus 16 plus 4 plus 2 ergibt 214.
3. **Dezimal in hex**, Auswahl, 3 Punkte. Welche Hexzahl ist 201? [x] `C9` · `9C` · `C1` · `91`. Erklärung: 201 sind 12 mal 16 plus 9, also C und 9: `C9` (`9C` wäre 156).
4. **XOR rechnen**, Auswahl, 3 Punkte. Was ergibt `1110 0101` XOR `0101 0011`? [x] `1011 0110` · `0100 0001` · `1111 0111` · `0100 1001`. Erklärung: XOR ist 1, wo die Bits verschieden sind. `0100 0001` wäre UND, `1111 0111` ODER (alle mit Python 3.13 nachgerechnet).
5. **Zähler am Ende**, Auswahl, 4 Punkte. Ein Zähler hat 8 Bit ohne Vorzeichen und steht auf 255. Was zeigt er nach einem weiteren `+1`? [x] 0 · 256 · 128 · −1. Erklärung: Mit 8 Bit gibt es 256 Werte, 0 bis 255. Nach 255 geht es bei 0 weiter. Python rechnet mit `255 + 1` dagegen bis 256, weil Python-Ganzzahlen mitwachsen (Termin 07).
6. **Kommazahl vergleichen**, Auswahl, 4 Punkte. Welche Zeile gibt `True` aus? [x] `print(round(0.1 + 0.2, 2) == 0.3)` · `print(0.1 + 0.2 == 0.3)` · `print(0.1 + 0.2 == 0.30)` · `print(0.2 + 0.1 == 0.3)`. Erklärung: `0.1 + 0.2` ist `0.30000000000000004`, also nicht gleich 0.3. Nach `round(…, 2)` ist es 0.3 (die anderen drei Zeilen ergeben `False`, mit Python 3.13 nachgerechnet).

### Selbstcheck (Abschnitt 5, 6 Fragen, 20 Punkte)

1. **Element lesen**, Zahl, 3 Punkte, Antwort `15`. `werte = [4, 8, 15, 16]`. Was gibt `print(werte[2])` aus? Erklärung: Der Index beginnt bei 0: `werte[0]` ist 4, `werte[1]` ist 8, `werte[2]` ist 15.
2. **Letztes Element**, Auswahl, 3 Punkte. Welche Zeile liefert bei jeder Liste `werte` das letzte Element? [x] `werte[len(werte) - 1]` · `werte[len(werte)]` · `werte[len(werte) + 1]` · `werte[1]`. Erklärung: Eine Liste mit n Elementen hat die Nummern 0 bis n − 1. `werte[len(werte)]` gibt es nicht.
3. **Element ändern**, Ausgabe, 4 Punkte, Antwort `[9, 8, 15, 16]|[9,8,15,16]` (`normOut` entfernt Leerraum nicht, darum beide Schreibweisen, wie V03 „spalte“). `werte = [4, 8, 15, 16]`, dann `werte[0] = werte[1] + 1`, dann `print(werte)`. Was erscheint? Erklärung: Erst wird `8 + 1` gerechnet, dann kommt 9 an die Stelle 0.
4. **Fehlermeldung**, Auswahl, 3 Punkte. `werte` hat vier Elemente. Welche Meldung gibt `print(werte[4])`? [x] `IndexError` · `NameError` · `SyntaxError` · `ValueError`. Erklärung: Die Nummern gehen nur von 0 bis 3. `IndexError: list index out of range` heißt: Diese Nummer gibt es nicht.
5. **Startwert des Bestwerts**, Auswahl, 4 Punkte. Warum startet `bestwert` bei 1000 und nicht bei 0? [x] Weil jede Versuchszahl kleiner ist, also den Startwert ersetzen kann · Weil man in Python Zahlen unter 1000 nicht vergleichen kann · Weil Python 0 nicht speichern kann · Weil sonst die Schleife nicht startet (die Antworten etwa gleich lang). Erklärung: `if anzahl < bestwert` ersetzt den Bestwert nur durch etwas Kleineres. Bei 0 gäbe es nie etwas Kleineres. Jeder Startwert über 7 ginge, Hauptsache größer als jede mögliche Versuchszahl.
6. **Zwei Gründe zum Aufhören**, Zahl, 3 Punkte, Antwort `5`. Die Schleife heißt `while geraten != geheim and versuche < 5:`. Wie viele Tipps verlangt das Spiel höchstens? Erklärung: Nach dem fünften Tipp stimmt `versuche < 5` nicht mehr, die Schleife endet.

## F. Labor Teil A (9 Stationen, auf der Seite 60 Minuten: 5 + 8 + 4 + 7 + 9 + 8 + 9 + 5 + 5; alles Pflicht, Station 1 zu Hause)

**1 · Werkzeugkasten (5 Min, zu Hause).** Vier Karten, Video „Python-Werkzeugkasten: Listen“. Alles aus Termin 02 bis 10 gilt weiter.
- Karte 1 „Liste anlegen und ausgeben“
  ```python
  punkte = [7, 3, 9]
  print(punkte)
  print(len(punkte))
  ```
  Ausgabe `[7, 3, 9]` und `3`. Eckige Klammern, Komma zwischen den Elementen; `len` zählt die Elemente.
- Karte 2 „Element lesen und ändern“
  ```python
  punkte = [7, 3, 9]
  print(punkte[0])
  punkte[1] = 5
  print(punkte)
  ```
  Ausgabe `7` und `[7, 5, 9]`. Der Index beginnt bei 0. Links vom `=` steht, wohin der Wert kommt.
- Karte 3 „Das letzte Element und der Fehler“
  ```python
  punkte = [7, 3, 9]
  print(punkte[len(punkte) - 1])
  print(punkte[3])
  ```
  Ausgabe `9`, dann die Meldung `IndexError: list index out of range`. Das letzte Element hat die Nummer `len(punkte) - 1`. Die Meldung bedeutet: Diese Nummer gibt es nicht. Der zweite Aufruf ist der Fehler, er steht auf der Karte, um die Meldung zu lesen.
- Karte 4 „while mit and und der Bestwert“
  ```python
  versuche = 0
  geraten = 0
  while geraten != 57 and versuche < 3:
      geraten = int(input("Tipp: "))
      versuche = versuche + 1
  bestwert = 1000
  if versuche < bestwert:
      bestwert = versuche
  print(bestwert)
  ```
  Eingaben 10, 20, 30 ergeben `3` (die Schleife endet nach 3 Tipps), Eingaben 10 und 57 ergeben `2` (mit Python 3.13 nachgerechnet). `and`: Beide Teile müssen stimmen, damit die Schleife weiterläuft. Der Bestwert startet größer als alles, was vorkommt.

**2 · Auffrischer auf Papier (★, 8 Min; Block 1).** Art `trace` als Tabelle (`sprache: "tabelle"`, 8 Zeilen, eine Spalte „Antwort“, `ausgabe: false`, `typhinweis: false`, `leerzeichen: false`, `gross: false`), id `w-papier`. Erst auf Papier, dann hier prüfen. Text: „Rechne auf Papier. Trag die Antwort ein, ohne Anführungszeichen. Bei Bytes mit oder ohne Leerzeichen in der Mitte.“ Die Fragen ohne Komma (Technische Voraussetzung 5); alle nachgerechnet:

| Zeile | Frage | Lösung |
|---|---|---|
| 1 | Wie viel ist 0011 0101 binär im Zehnersystem? | 53 |
| 2 | Wie lautet 86 dezimal binär mit 8 Stellen? | 0101 0110 |
| 3 | Wie lautet 5E hexadezimal binär mit 8 Stellen? | 0101 1110 |
| 4 | Was ergibt 1001 0111 XOR 0110 1100? | 1111 1011 |
| 5 | Wie ist NICHT A ODER (B UND C) bei A gleich 1 und B gleich 1 und C gleich 0? | 0 |
| 6 | Welchen Datentyp hat 7 / 2? int float str oder bool | float |
| 7 | Was gibt print('4' + '5') aus? | 45 |
| 8 | Was gibt print(0.1 + 0.2 == 0.3) aus? | False |

Hinweise: Zeile 1 „Die Stellenwerte von rechts: 1, 2, 4, 8, 16, 32 …“ · Zeile 2 „Welche Stellenwerte passen in 86? 64 passt, dann 16, 4, 2.“ · Zeile 3 „Eine Hexziffer sind vier Bit: 5 ist 0101, E ist 1110.“ · Zeile 4 „XOR ist 1, wo die Bits verschieden sind. Geh Spalte für Spalte.“ · Zeile 5 „Rechne zuerst die Klammer: B UND C ist 0. NICHT A ist 0. 0 ODER 0 ist 0.“ · Zeile 6 „`/` ergibt immer eine Kommazahl, auch bei 6 / 2.“ · Zeile 7 „Text mit `+` wird aneinandergehängt.“ · Zeile 8 „0.1 + 0.2 ist 0.30000000000000004.“ Der Grenzfall dieser Aufgabe ist die Zeile 5 mit einem Ergebnis 0 aus zwei Nullen, nicht aus einer Eins, sowie Zeile 8 mit dem Ergebnis `False`.

**3 · Spiel laden (★, 4 Min; Block 2).** Art `code`, `data-mode="programm"`, `data-start-aus="V10:w-stufe4"`, id `w-laden`. Vorlage: die Musterlösung von Stufe 4 aus Termin 10 (Festlegung 5), darüber der Kommentar „# Hast du dein Spiel aus Termin 10 gespeichert? Dann lade es mit ‚Meinen Code laden‘. Sonst nimm diese Vorlage.“ Text: Hol dein Spiel und starte es. Spiel eine Runde und lies dabei die Zeilen mit: Wer ruft hier wen auf? Wenn alle Tests grün sind, läuft es wie in Termin 10.
Tests (Zufall fest, die Zeilen `Zu klein`, `Zu groß`, `Richtig!` und die letzte Zeile `Versuche: n`; `aufrufe == [(1, 100)]`; alle nachgerechnet): Zahl 58, Eingaben 70, 40, 58 ergibt `Zu groß`, `Zu klein`, `Richtig!`, `Versuche: 3` · Zahl 30, Eingabe 30 ergibt `Richtig!`, `Versuche: 1` (Grenzfall) · Zahl 1, Eingaben 100, 1 ergibt `Zu groß`, `Richtig!`, `Versuche: 2` (Grenzfall unten) · Zahl 100, Eingaben 1, 99, 100 ergibt `Zu klein`, `Zu klein`, `Richtig!`, `Versuche: 3` (Grenzfall oben, der letzte Wert entscheidet) · Zahl 50, Eingaben 100, 100, 1, 50 ergibt `Zu groß`, `Zu groß`, `Zu klein`, `Richtig!`, `Versuche: 4`. Die Meldungen sind die von Termin 10 (Zufallszahl nur einmal, `Versuche` als letzte Zeile). Tipps: (1) Klick auf „Meinen Code laden“. Kein Code da? Dann steht die Vorlage schon im Editor. (2) Starte mit „Ausführen“ und tipp eine Zahl. (3) Fehlt etwas im geladenen Code? „Zurücksetzen“ stellt die Vorlage wieder her.

**4 · Ablauf verfolgen: Dein Spiel (★★, 7 Min; Block 2).** Art `trace` als Tabelle (`sprache: "tabelle"`, 4 Zeilen `Runde = 1` bis `Runde = 4`, zwei Spalten `geraten` und `versuche`, dazu je Runde das Feld `out`), id `w-ablauf`. Das Programm steht im Aufgabentext, es ist Stufe 4 (`hinweis`, `spiel()`, `anzahl = spiel()` und `print(f"Versuche: {anzahl}")`). Text: „Angenommen, `random.randint(1, 100)` liefert 37. Du tippst nacheinander 50, 25, 40 und 37. Trag nach jeder Runde `geraten` und `versuche` ein und trag die Ausgabe dieser Runde ein.“ Ausgangszustand: Tabelle leer. Nachgerechnet (nach jeder Runde):

| Runde | geraten | versuche | Ausgabe |
|---|---|---|---|
| 1 | 50 | 1 | Zu groß |
| 2 | 25 | 2 | Zu klein |
| 3 | 40 | 3 | Zu groß |
| 4 | 37 | 4 | Richtig! |

Die Schlusszeile `Versuche: 4` steht im Programmtext und wird nicht eingetragen (keine fünfte Zeile, sonst bricht die Spaltenstruktur). Hinweise: bei Runde 1 „50 ist größer als 37: `hinweis` gibt `Zu groß` zurück, `versuche` wächst von 0 auf 1.“; bei Runde 4 „Der Tipp stimmt, die Schleife endet. `spiel()` gibt 4 zurück, das Hauptprogramm zeigt `Versuche: 4`.“ Die Folge 50, 25, 40, 37 mit der Zahl 37 kommt in Termin 10 nicht vor (Training 3 dort: 64 mit 80, 50, 70, 64). Das ist die Klausurform „Code lesen“.

**5 · Begrenzte Versuche (★★, 9 Min; Block 2).** Art `code`, `data-mode="programm"`, `data-start-aus="w-laden"`, `data-loesung-nach-tipps="ja"`, id `w-grenze`. Vorlage: ein Kommentar („# Lade mit ‚Meinen Code laden‘ dein Spiel aus Station 3 und ergänze es.“). Text: Nach 7 Versuchen ist Schluss. Hat der Spieler die Zahl gefunden, zeigt `spiel()` als letzte Zeile `Gewonnen! Versuche: 4`, sonst `Verloren, die Zahl war 57`. `spiel()` gibt weiter `versuche` zurück. Das Hauptprogramm ruft nur noch `spiel()` auf; die Zeile `Versuche: …` darunter entfällt.
Lösung zum Vergleich (aufklappbar, erst nach allen Tipps und einem Versuch; mit Python 3.13 nachgerechnet; mit `import random` und `hinweis` darüber):
```python
def spiel():
    geheim = random.randint(1, 100)
    geraten = 0
    versuche = 0
    while geraten != geheim and versuche < 7:
        geraten = int(input("Dein Tipp (1 bis 100): "))
        versuche = versuche + 1
        print(hinweis(geraten, geheim))
    if geraten == geheim:
        print(f"Gewonnen! Versuche: {versuche}")
    else:
        print(f"Verloren, die Zahl war {geheim}")
    return versuche

spiel()
```
Tests (Zufall fest, letzte Zeile; `aufrufe == [(1, 100)]`; Meldung bei `EOFError`: „Endet die Schleife nach 7 Versuchen?“; alle nachgerechnet): Zahl 83, Eingaben 50, 75, 90, 80, 85, 82, 83 ergibt `Gewonnen! Versuche: 7` (genau der letzte erlaubte Versuch, Grenzfall) · Zahl 83, Eingaben 50, 75, 90, 80, 85, 82, 1 ergibt `Verloren, die Zahl war 83` (der letzte Wert wechselt das Ergebnis) · Zahl 61, Eingaben 50, 75, 62, 56, 59, 60, 61 ergibt `Gewonnen! Versuche: 7` · Zahl 42, Eingabe 42 ergibt `Gewonnen! Versuche: 1` (Grenzfall). Zahlen und Folgen kommen in Termin 10 (Ausbau A, Zahl 57) nicht vor.
Tipps: (1) Die Schleife soll in zwei Fällen enden: Der Tipp stimmt, oder 7 Versuche sind vorbei. (2) Karte 4 und die Vorhersage „Schluss nach drei“. (3) Nach der Schleife entscheidet ein `if`, ob der letzte Tipp stimmte. Dahinter steht `return versuche`.

**6 · Plan zeichnen: Noch einmal und Bestwert (★★, 8 Min; Block 3).** Art `pap-zeichnen`, `data-erlaubt="in,out,op,while,if,call"`, `data-ohne-code`, id `w-plan`. Die Funktionen `hinweis(geraten, geheim)` und `spiel()` stehen als zwei `def`-Knoten schon im Editor (Startdaten, Technische Voraussetzung 4), dazu als erster Knoten des Hauptplans die vorgegebene Operation `import random`. Text: Das Spiel ist die Funktion `spiel()`. Es zeigt selbst `Gewonnen!` oder `Verloren` und gibt die Zahl der Versuche zurück. Das Hauptprogramm soll das Spiel so oft wiederholen, wie der Spieler `ja` sagt, und nach jedem Spiel `Bestwert: 2` zeigen, die wenigsten Versuche in einer Runde. Die Zeile `import random` steht schon da. Zeichne den übrigen Hauptplan. Bei der Eingabe von `weiter` wählst du den Datentyp **Text**.
Lösung: vorgegeben `import random` · Operation `bestwert = 1000` · Operation `weiter = "ja"` · Schleife `weiter == "ja"` · im Rumpf Unterprogramm `anzahl = spiel()` · Entscheidung `anzahl < bestwert`, bei ja Operation `bestwert = anzahl`, bei nein nichts · Ausgabe `"Bestwert:", bestwert` · Eingabe `weiter` (Datentyp Text, Eingabetext `Noch einmal? (ja/nein) `). Erzeugter Code (Hauptprogramm; mit den Funktionen zusammen mit Python 3.13 ausgeführt und gegen die Tests von Station 7 geprüft: gleiche Ausgaben):
```python
import random
bestwert = 1000
weiter = "ja"
while weiter == "ja":
    anzahl = spiel()
    if anzahl < bestwert:
        bestwert = anzahl
    print("Bestwert:", bestwert)
    weiter = input("Noch einmal? (ja/nein) ")
```
Tests: dieselben wie Station 7 (Zeilen `Zu klein`, `Zu groß`, `Richtig!`, `Gewonnen…`, `Verloren…`, `Bestwert…`; `randint` einmal je Spiel mit `(1, 100)`); sie prüfen die Ausgabe, nicht die Form des Plans. Der Bereich „Erzeugten Python-Code ansehen und ausführen“ ist abgeschaltet (`data-ohne-code`), sonst ließe sich der Code für Station 7 kopieren.
Tipps: (1) Was passiert einmal vorher, was in jeder Runde? (2) Der Bestwert wird nur ersetzt, wenn die neue Zahl kleiner ist: Das ist eine Entscheidung mit nur einem Weg. (3) `weiter` ist ein Text, keine Zahl: Wähle bei der Eingabe den Datentyp Text, sonst bricht der Test bei `ja` ab. Testmeldung bei `could not convert string to float`: „weiter ist ein Text: Wähle bei der Eingabe den Datentyp Text.“

**7 · Code zum Plan (★★, 9 Min; Block 3).** Art `code`, Klausurform „Plan in Code übertragen“ mit Ausführen, `data-mode="programm"`, `data-start-aus="w-grenze"`, `data-loesung-nach-tipps="ja"`, `data-erfolg="Dein Spiel hat jetzt Grenze, Noch einmal und Bestwert."`, id `w-haupt`. Text: Übertrag deinen Plan in Code. Lade zuerst dein Spiel aus Station 5. Das Gerüst steht **im Aufgabentext** (ein sichtbarer Kasten über dem Editor), nicht in der Vorlage: „Meinen Code laden“ ersetzt den ganzen Editorinhalt (`aufgaben.js:798–822` hängt nichts an), ein Gerüst in der Vorlage wäre danach weg. Die Vorlage ist wie in Termin 10 `w-stufe4` ein einzeiliger Kommentar „# Lade mit ‚Meinen Code laden‘ dein Spiel aus Station 5 und ersetze die letzte Zeile spiel() durch das Hauptprogramm.“
Gerüst im Aufgabentext (Kasten):
```text
# bestwert startet bei 1000, weiter startet bei "ja".
# Solange weiter gleich "ja" ist:
#     spiel() aufrufen, die Zahl der Versuche in anzahl speichern
#     ist anzahl kleiner als bestwert, wird anzahl der neue bestwert
#     zeig den Bestwert
#     frag "Noch einmal? (ja/nein) " und speichere die Antwort in weiter
```
Lösung zum Vergleich: die Funktionen aus Station 5 und darunter das Hauptprogramm von oben (Plan, Station 6).
Tests (fünf Tests; Zufall fest über `mit_zufall` mit mehreren Werten; die Zeilen `Zu klein`, `Zu groß`, `Richtig!`, die mit `Gewonnen` oder `Verloren` beginnen, und `Bestwert: n`; `randint` einmal je Spiel mit `(1, 100)`; alle nachgerechnet): Zahlen 30, 77 und 12, Eingaben 50, 30, `ja`, 80, 70, 77, `ja`, 12, `nein` ergibt `Zu groß`, `Richtig!`, `Gewonnen! Versuche: 2`, `Bestwert: 2`, `Zu groß`, `Zu klein`, `Richtig!`, `Gewonnen! Versuche: 3`, `Bestwert: 2`, `Richtig!`, `Gewonnen! Versuche: 1`, `Bestwert: 1` (der letzte Wert verbessert den Bestwert) · Zahl 57, Eingaben 50, 57, `nein` ergibt `Zu klein`, `Richtig!`, `Gewonnen! Versuche: 2`, `Bestwert: 2` (Grenzfall, ein Spiel, fängt `bestwert = 0`) · Zahl 83, Eingaben 50, 75, 90, 80, 85, 82, 83, `nein` ergibt sieben Hinweise, `Gewonnen! Versuche: 7`, `Bestwert: 7` (Grenzfall, der letzte erlaubte Versuch) · Zahlen 30 und 77, Eingaben 50, 40, 30, `ja`, 90, 77, `nein` ergibt `Bestwert: 3`, dann `Bestwert: 2` · Zahlen 83 und 40, Eingaben 50, 75, 90, 80, 85, 82, 1, `ja`, 40, `nein` ergibt sechs Hinweise, `Verloren, die Zahl war 83`, `Bestwert: 7`, `Richtig!`, `Gewonnen! Versuche: 1`, `Bestwert: 1` (verlorene Runde zuerst, mit der Python-Lösung nachgerechnet; gilt mit der Empfehlung zu Frage 2; fängt ein `return versuche` nur im Gewinnfall). Dazu der Test `test_gliederung` aus V10 `w-stufe4.tests.py` (über `sys._getframe`: `randint` wird in `spiel()` aufgerufen, `orte == ["spiel"]` je Spiel, gleiche Meldung); er gilt auch in Station 3 und 5. Dazu Meldungen für die häufigen Fehler (nachgerechnet): `weiter = "ja"` fehlt: `NameError: name 'weiter' is not defined`, Meldung „weiter braucht vor der Schleife einen Wert.“ · `bestwert = 1000` fehlt: `NameError: name 'bestwert' is not defined` · `weiter` mit `int(input(…))` gelesen: `ValueError: invalid literal for int() with base 10: …` (in Test 1 und 4 steht `'ja'`, in Test 2 und 3 `'nein'`; die Testmeldung reagiert nur auf `invalid literal for int()`), Meldung „weiter ist ein Text. Lies es ohne int() ein.“ · `spiel()` ohne `return versuche`: `TypeError: '<' not supported between instances of 'NoneType' and 'int'`, Meldung „Gibt spiel() mit return versuche die Zahl der Versuche zurück?“ (die Meldung reagiert auf `NoneType`) · der Startwert 0 liefert `Bestwert: 0`, Meldung „Der Bestwert steht auf 0. Ist 0 ein guter Startwert für den kleinsten Wert?“.
Tipps: (1) Plan lesen: Erst zwei Startwerte, dann die Schleife. (2) Der Plan zeigt die Reihenfolge im Rumpf: Spiel, Vergleich, Ausgabe, Frage. (3) `if anzahl < bestwert:` hat keinen `else`-Zweig.

**8 · Liste lesen (★, 5 Min; Block 4).** Art `code`, `data-mode="programm"`, `data-inputs="2"`, id `w-lesen`. Text: Die Liste `punkte = [8, 5, 12, 6]` steht schon im Editor. Zeig zuerst mit `len`, wie viele Punktzahlen darin stehen (`Anzahl: 4`). Lies dann einen Index ein und zeig die Punktzahl dort (`Punkte: 12`).
Vorlage:
```python
punkte = [8, 5, 12, 6]
# Zeig mit len die Zahl der Elemente: Anzahl: 4
# Lies einen Index ein.
# Zeig die Punktzahl an diesem Index: Punkte: 12
```
Lösung (mit Python 3.13 nachgerechnet):
```python
punkte = [8, 5, 12, 6]
print(f"Anzahl: {len(punkte)}")
nr = int(input("Index: "))
print(f"Punkte: {punkte[nr]}")
```
Tests (Eingabe, Ausgabe): 0 ergibt `Anzahl: 4`, `Punkte: 8` (Grenzfall, das erste Element) · 2 ergibt `Anzahl: 4`, `Punkte: 12` · 3 ergibt `Anzahl: 4`, `Punkte: 6` (Grenzfall, das letzte Element, der letzte Index ist `len(punkte) - 1`) · 1 ergibt `Anzahl: 4`, `Punkte: 5`. Alle nachgerechnet. Mit der Eingabe 4 meldet die Lösung `IndexError: list index out of range` (kein Test, kommt in den Tipps). Bekannte Lücke wie bei Training 4: Die Liste steht fest im Programm, darum besteht auch `print("Anzahl: 4")` alle Tests, `len` wird nicht geprüft; hingenommen (die Pflichtliste prüft keinen Code, die Tipps führen zu `len`).
Tipps: (1) Ein Index ist eine ganze Zahl: `int(input(…))`. (2) In eckigen Klammern steht der Index: `punkte[nr]`. (3) Wie viele Elemente hat die Liste? Dafür gibt es `len`. Der letzte Index ist eins weniger.

**9 · Liste ändern (★★, 5 Min; Block 4).** Art `code`, `data-mode="programm"`, `data-inputs="1|3"`, id `w-aendern`. Text: Die Liste `punkte = [8, 5, 12, 6]` steht im Editor. Das Programm liest zwei Zahlen ein: den Index eines Spielers und die Punkte, die er dazubekommt. Danach zeigt es die ganze Liste.
Lösung (nachgerechnet):
```python
punkte = [8, 5, 12, 6]
nr = int(input("Index: "))
plus = int(input("Dazu: "))
punkte[nr] = punkte[nr] + plus
print(punkte)
```
Tests (Eingaben, Ausgabe): 1 und 3 ergibt `[8, 8, 12, 6]` · 3 und 4 ergibt `[8, 5, 12, 10]` (Grenzfall, das letzte Element) · 0 und 1 ergibt `[9, 5, 12, 6]` (Grenzfall, das erste Element) · 2 und 10 ergibt `[8, 5, 22, 6]` (der letzte Wert ändert das Ergebnis). Alle nachgerechnet. Die Tests vergleichen die Zeile nach Entfernen der Leerzeichen.
Tipps: (1) Zwei Eingaben: erst der Index, dann die Punkte. (2) Rechts vom `=` steht der alte Wert plus die Punkte: `punkte[nr] + plus`. (3) Links vom `=` steht, wohin das Ergebnis kommt: `punkte[nr] = …`.

## G. Labor Teil B (Training, Pflicht, 4 Aufgaben, 33 Minuten) und Knobelaufgaben

Zu Hause **Pflicht 45 Minuten**: Werkzeugkasten (5), Selbstcheck (7), Training (33). `zuhause="45"` im Labor. Das **Warm-up zu Beginn von Termin 12** ist Aufgabe 3 („Liste verfolgen“).

1. **Wahrheitstabelle ausfüllen** (★, 9 Min, `trace` als Tabelle, `sprache: "tabelle"`, 8 Zeilen `A = 0, B = 0, C = 0` bis `A = 1, B = 1, C = 1`, Spalten `A UND B`, `NICHT C`, `Y`, `ausgabe: false`). Erst auf Papier, dann hier prüfen. Text: „Das Y ist `(A UND B) ODER NICHT C`. Trag die Spalten ein: je Zeile 0 oder 1.“ Nachgerechnet:

   | A | B | C | A UND B | NICHT C | Y |
   |---|---|---|---|---|---|
   | 0 | 0 | 0 | 0 | 1 | 1 |
   | 0 | 0 | 1 | 0 | 0 | 0 |
   | 0 | 1 | 0 | 0 | 1 | 1 |
   | 0 | 1 | 1 | 0 | 0 | 0 |
   | 1 | 0 | 0 | 0 | 1 | 1 |
   | 1 | 0 | 1 | 0 | 0 | 0 |
   | 1 | 1 | 0 | 1 | 1 | 1 |
   | 1 | 1 | 1 | 1 | 0 | 1 |

   Hinweis bei der letzten Zeile (Grenzfall): „A UND B ist 1: Dann ist Y schon 1, egal was NICHT C ist.“ Der Ausdruck stammt nicht aus Termin 03 und 04 (dort `(A ODER B) UND NICHT C` und `A ODER B` mit `C ODER D`).
2. **Plan in Code übertragen: Bestzeit mit `for`** (★★, 10 Min, `klausur`). Text: Drei Läufe, nach jedem wird die Zeit in ganzen Sekunden eingelesen. Am Ende zeigt das Programm `Bestzeit: 52`, die kleinste Zeit. Plan:
   ```text
   bestzeit = 1000
   Schleife: lauf in range(1, 4)
     Eingabe: zeit
     Entscheidung: zeit < bestzeit?
       ja:
         bestzeit = zeit
   Ausgabe: "Bestzeit:", bestzeit
   ```
   ```python
   bestzeit = 1000
   for lauf in range(1, 4):
       zeit = int(input("Zeit in Sekunden: "))
       if zeit < bestzeit:
           bestzeit = zeit
   print("Bestzeit:", bestzeit)
   ```
   Tests (letzte Zeile, nachgerechnet): Eingaben 54, 52, 57 ergibt `Bestzeit: 52` · 60, 59, 58 ergibt `Bestzeit: 58` (Grenzfall, der letzte Lauf ist der beste) · 50, 70, 80 ergibt `Bestzeit: 50` (Grenzfall, der erste Lauf ist der beste) · 55, 55, 55 ergibt `Bestzeit: 55` · 999, 1000, 1001 ergibt `Bestzeit: 999`. Schema (je 1 Punkt): `bestzeit` vor der Schleife auf einen großen Wert · `for` mit `range(1, 4)` · `if zeit < bestzeit` im Rumpf · die Ausgabe nach der Schleife. Tipps: (1) Zeichne die Schleife zuerst: Wie oft läuft sie? (2) Werkzeugkasten Karte 4 und der Bestwert in Abschnitt 3. (3) Die Ausgabe steht nach der Schleife.
3. **Code lesen: Liste verfolgen** (★, 7 Min, `trace` als Tabelle, `sprache: "tabelle"`, 6 Zeilen `Frage = …`, eine Spalte „Antwort“, `ausgabe: false`, `typhinweis: false`; **wird Warm-up von Termin 12**, Termin 12 Abschnitt B übernimmt sie unverändert). Das Programm steht im Aufgabentext:
   ```python
   punkte = [4, 9, 2, 6]
   punkte[0] = punkte[1] + 1
   punkte[3] = punkte[2] * 4
   print(punkte)
   print(len(punkte))
   print(punkte[len(punkte) - 1])
   ```
   Fragen und Lösungen (nachgerechnet; Endstand `[10, 9, 2, 8]`, so sind `len` (4) und das letzte Element (8) verschieden): Was steht danach in `punkte[0]`? 10 · Was steht danach in `punkte[1]`? 9 · Was steht danach in `punkte[2]`? 2 · Was gibt `print(len(punkte))` aus? 4 · Was gibt die letzte Zeile aus? 8 · Wie viel ist die Summe aller vier Elemente am Ende? 29 (10 + 9 + 2 + 8). Der Aufruf `print(punkte)` selbst zeigt `[10, 9, 2, 8]` und wird nicht abgefragt (Antworten mit Klammern sind in der Tabelle unpraktisch; die Frage steht hinter der Aufgabe als Selbstkontrolle). Hinweis bei der letzten Zeile: „Zuerst wird `punkte[2] * 4` gerechnet, 2 mal 4. Das Ergebnis ersetzt das alte Element 6, und das ist das letzte.“
4. **Fehler finden: erste und letzte Note** (★★, 7 Min, `code`, `data-mode="programm"`). Zwei Fehler: einer, den Python meldet, einer, den du nur an der Ausgabe findest. Text: „Das Programm soll die erste und die letzte Note zeigen: `Erste Note: 2`, `Letzte Note: 4`.“
   Vorlage:
   ```python
   noten = [2, 1, 3, 4]
   print("Erste Note:", noten[1])
   print("Letzte Note:", noten[len(noten)])
   ```
   Lösung: Der Lauf zeigt `Erste Note: 1` und meldet dann `IndexError: list index out of range` in Zeile 3 (nachgerechnet): `noten[len(noten)]` ist das Element mit der Nummer 4, die es nicht gibt. Danach läuft das Programm, aber die erste Note ist falsch: Die erste Note hat die Nummer 0. Behoben:
   ```python
   noten = [2, 1, 3, 4]
   print("Erste Note:", noten[0])
   print("Letzte Note:", noten[len(noten) - 1])
   ```
   Test (ohne Eingaben, nachgerechnet): Ausgabe `Erste Note: 2`, `Letzte Note: 4`. Weil die Liste fest im Programm steht, prüft der Test nur die Ausgabe; ein Programm, das die Zeilen fest ausgibt, besteht ihn auch. Das ist hier hinnehmbar: Die Tipps führen zur Ursache, und wer die Zeilen fest einträgt, übt nichts, was später gefragt wird. Tipps: (1) Führ das Programm aus und lies die Meldung von unten: In welcher Zeile? (2) Läuft es, vergleiche `Erste Note: 1` mit der Liste: Welche Note steht an erster Stelle, und welche Nummer hat sie? (3) Abschnitt 4: Die Nummern beginnen bei 0 und enden bei `len(noten) - 1`.

**Knobelaufgaben (freiwillig, zählen nicht im Fortschritt; je `<Knobel id="kn-1">` mit `<Aufgabe id="k-1" ...>` ohne `data-count`).** Nur Stoff bis Termin 11 (mit Listen Teil 1 nur lesen, die Aufgaben brauchen keine Liste).

- **`kn-1` · „Einsen zählen“** (`k-1`, `code`, ausdrücklich `data-mode="code"`; die Vorlage hat kein Hauptprogramm). Text: Schreib die Funktion `einsen(n)`: Sie gibt zurück, wie viele Einsen die Zahl `n` (0 bis 255) im Zweiersystem hat. Zum Beispiel hat 13, also `1101`, drei Einsen. Die Stellen holst du dir mit `%` und `int`. Musterlösung (mit Python 3.13 nachgerechnet, gegen `bin(n).count("1")` für alle Zahlen von 0 bis 255 geprüft):
  ```python
  def einsen(n):
      anzahl = 0
      while n > 0:
          if n % 2 == 1:
              anzahl = anzahl + 1
          n = int(n / 2)
      return anzahl
  ```
  Tests (Funktion wird direkt aufgerufen): `einsen(0)` ist 0 (Grenzfall) · `einsen(1)` ist 1 · `einsen(128)` ist 1 · `einsen(170)` ist 4 · `einsen(214)` ist 5 · `einsen(255)` ist 8 (Grenzfall oben); dazu alle Zahlen von 0 bis 255 gegen die Zählung mit `format(n, "b")` im Test. Tipps: (1) Wie bekommst du bei 13 die letzte Stelle? Bei 13 ist es 1. (2) `n % 2` ist die letzte Stelle, `int(n / 2)` schneidet sie ab. (3) Die Schleife läuft, solange `n` größer als 0 ist.
- **`kn-2` · „Der Schnitt des Computers“** (`k-2`, `code`, ausdrücklich `data-mode="code"`). Die Vorlage enthält `hinweis` und `computer_raet(geheim)` (aus der Knobelaufgabe in Termin 10, fertig; sie gibt die Zahl der Versuche zurück, mit der der Computer die Zahl von 1 bis 100 durch die Mitte findet). Text: Schreib die Funktion `schnitt()`: Sie probiert `computer_raet` für alle Zahlen von 1 bis 100 aus und gibt zurück, wie viele Versuche der Computer im Schnitt braucht, auf zwei Stellen gerundet. Zusätzlich die Funktion `anzahl_sieben()`: Sie gibt zurück, wie viele der Zahlen von 1 bis 100 genau 7 Versuche brauchen. Musterlösung (nachgerechnet: 580 Versuche für 100 Zahlen, 37 Zahlen mit 7 Versuchen, höchstens 7):
  ```python
  def schnitt():
      summe = 0
      for n in range(1, 101):
          summe = summe + computer_raet(n)
      return round(summe / 100, 2)

  def anzahl_sieben():
      anzahl = 0
      for n in range(1, 101):
          if computer_raet(n) == 7:
              anzahl = anzahl + 1
      return anzahl
  ```
  Ergebnis `5.8` und `37`. Die Vorlage zeigt die Lösung der V10-Knobelaufgabe `computer_raet`; wer sie dort nicht gelöst hat, sieht sie hier (freiwillig, hingenommen). Tests: `schnitt()` ergibt 5.8 (Toleranz 0,005) · mit einer ersetzten `computer_raet`, die immer `n` zurückgibt, ergibt `schnitt()` den Wert 50.5; mit einer, die immer 3 zurückgibt, den Wert 3.0 (so fällt ein fest eingetragenes `return 5.8` durch; Technische Voraussetzung 6). Tipps: (1) Du brauchst eine Schleife über die Zahlen von 1 bis 100. (2) Summe aller Versuche, dann geteilt durch 100. (3) `range(1, 101)` zählt bis 100. `anzahl_sieben()` ergibt 37; mit einer ersetzten `computer_raet`, die immer 7 zurückgibt, 100 (Test).

## H. Videos (je etwa 2 bis 2,5 Minuten; hier nur der Inhalt, kein Sprechertext)

**Python-Werkzeugkasten (Labor, Station 1): „Eine Variable, viele Werte“.** Karte 1 zeigt die Liste mit `print` und `len`, Karte 2 das Lesen und Ändern mit dem Index (der bei 0 beginnt), Karte 3 das letzte Element und die Meldung `IndexError`. Karte 4 (while mit and, Bestwert) kommt im Video nicht vor.

**Beispiel (Labor, Station 6 und 7): „Noch einmal und Bestwert“.** Der Plan des Hauptprogramms Schritt für Schritt, daraus der Code; ein Lauf mit drei Spielen und dem Bestwert; die Falle: `bestwert = 0`.

Theorie (T7) hat kein eigenes Video (Frage 4); Abschnitt 2 bis 4 haben sonst kein eigenes Video, sie leben von den Bausteinen und von „Schritt für Schritt“. Die Videos werden erst geplant, dann erzeugt (Sprechertext zuerst, Vertonung später).

## I. Ablaufplan für den Dozenten

Jeder 30-Minuten-Block verplant höchstens 28 Minuten, der letzte höchstens 24. Hier im Zuschnitt mit der Pause; in der App laufen die Minuten wie in Termin 05 ohne sie durch (0–10, 10–40, 40–70, 70–100, 100–125, Titel „Ablauf des Termins (125 Minuten)“), und die Pause wird nicht erwähnt.

| Minuten | Wo | Was |
|---|---|---|
| 0–10 | Papier, Beamer | **Warm-up.** Das Papierprogramm mit `wertung` und `for` (5), Auflösung (2). Ankommen: Wer hat in drei Monaten programmiert, wer nicht? Das ist in Ordnung (3). |
| 10–40 | Lerneinheit 1, Labor 2 | **Theorie: Auffrischer.** Einstieg (2). Auffrischer-Quiz, 6 Fragen allein (8). Auflösung der meistverfehlten Fragen am Beamer (3). Papier: Station 2 (8). Baustein „Byte-Werkstatt“ mit Vermutung (5). Merkzettel (1). Verplant: 27. |
| 40–70 | Lerneinheit 2, Labor 3, 4, 5 | **Programmieren 1: Zahlenraten wieder auspacken.** Das Spiel am Beamer in drei Sätzen (2). Spiel laden und starten, Station 3 (4). Ablauf verfolgen, Station 4 (7). Erkläre deinem Nachbarn dein Spiel (2). Vorhersage „Schluss nach drei“ (3). Begrenzte Versuche, Station 5 (9). Verplant: 27. |
| 70–80 | – | **Pause** (nur im Zuschnitt). |
| 80–110 | Lerneinheit 3, Labor 6, 7 | **Programmieren 2: Noch einmal und Bestwert.** Das Beispiel „Rekord“ am Beamer, nur Code, eine Frage (2). Baustein „Bestwert merken“ mit Vermutung (6). Plan zeichnen, Station 6 (8). Code zum Plan mit Gerüst, Station 7 (9). Vorhersage „Drei Runden“ und Läufe am Beamer (2). Verplant: 27. |
| 110–135 | Lerneinheit 4, Labor 8, 9 | **Programmieren 3: die erste Liste.** Brücke „viele Werte, ein Name“ (2). Anlegen am Beamer ohne Index (2). Baustein „Liste mit Fächern“ mit Vermutung (5). Index und `len` am Beamer (2). Liste lesen, Station 8 (5). Vorhersage „Liste ändern“ (1). Liste ändern, Station 9 (5). Auftrag zu Hause, 45 Minuten Pflicht, und Ausblick auf Termin 12 (2). Verplant: 24. |

Wenn die Zeit knapp wird: Im Block 10–40 wird zuerst der Baustein „Byte-Werkstatt“ nur vorgeführt (5 auf 2), dann entfällt der Merkzettel (1, er steht in der Lerneinheit), dann werden Zeile 5 bis 8 der Papieraufgabe zu Hause gemacht. Im Block 40–70 entfällt zuerst das Gespräch zu zweit, dann die Vorhersage; Station 5 hat Vorrang, weil Station 7 auf ihr aufbaut. Im Block 80–110 wird das Beispiel „Rekord“ gelesen statt vorgeführt, dann entfällt die Vorhersage „Drei Runden“; der Baustein und die Stationen 6 und 7 bleiben. Wer Station 7 nicht schafft, bekommt nach dem dritten Tipp die Musterlösung zum Nachbauen zu Hause (die Pflicht zu Hause wächst dann auf 55 Minuten, das wird ausdrücklich gesagt). Im letzten Block gilt: Station 8 hat Vorrang vor Station 9, der Baustein vor beiden nur, wenn die Zeit für alles reicht. Die Vermutung zum Baustein „Liste mit Fächern“ bleibt immer, weil sie den Index ab 0 erklärt. Ausblick und Auftrag bleiben immer im Termin. Im Dozentenkasten steht außerdem: Die Bestwert-Falle der verlorenen Runde (Festlegung 6) nur auf Nachfrage erklären.

Die drei Klausurformen im Termin: Plan zeichnen (Station 6), Plan in Code übertragen (Station 7), Code lesen (Station 4, Vorhersagen in Block 2 bis 4, Station 8). Zu Hause dazu: Plan in Code im Klausurmodus (Training 2), Liste verfolgen (Training 3), Fehler finden (Training 4).

---

# Bewusst weggelassen

**Auffrischer Theorie**
- Zweierkomplement und Zahlen mit Vorzeichen (Wertebereich −128 bis 127), binäres Rechnen, Oktal, Rechnen mit Bit und Byte gemischt: nein. Der Auffrischer prüft nur Stoff mit „rechnen“ aus T2 bis T5 (Frage 3).
- Gleichwertige Ausdrücke und die Regel von De Morgan als eigene Aufgabe (Termin 04): Die Wahrheitstabelle mit Klammern deckt sie ab; De Morgan kommt im Auffrischer nicht vor.
- Speicher, Rechneraufbau, Zeichen als Zahlen (T6): kein Rechenstoff, im Auffrischer nicht dabei.
- Ein Selbstcheck über das ganze 1. Semester und ein Einstufungstest mit Ergebnis für den Dozenten: nein, das Quiz zählt nirgends.
- Ein eigenes Erklärvideo zu T7: Frage 4.

**Zahlenraten**
- Eingaben prüfen (Zahl außerhalb von 1 bis 100, Buchstaben statt Zahl): geht nur mit `try` oder umständlich mit `if`; kein Thema, weder im Spiel noch im Auffrischer.
- `break`, `continue`, `while True:`: bleiben draußen; die Schleife endet über die Bedingung (auch bei `and`).
- Bestenliste, mehrere Spieler, Punkte nach Versuchen: braucht Listen (Termin 12 und 13); der Bestwert in Termin 11 ist die eine Zahl, die es dafür vorbereitet.
- Nur Siege zählen für den Bestwert: braucht eine zweite Bedingung oder einen Sonderwert für eine verlorene Runde (Festlegung 6, Frage 2).
- `spiel(grenze)` mit einstellbarem Bereich oder einstellbarer Zahl der Versuche: Parameter und Standardwerte bleiben, wie sie in Termin 08 festgelegt sind; keine neue Funktion mit Parametern in diesem Termin.
- Eine Aufgabe zum Halbieren oder zur Zahl 7 der Versuche: steht in Termin 10 (Baustein, Knobelaufgabe) und kehrt nur als Knobelaufgabe `kn-2` zurück.

**Listen (Teil 1)**
- `append` und die leere Liste `[]` (Termin 12), `for x in liste` und Summe und Mittelwert (Termin 12), Minimum und Maximum selbst suchen (Termin 12), `for i in range(len(liste))` und die Zählliste (Termin 13), Liste als Parameter und Rückgabe, `sum`, `min`, `max`, die gestufte Welle in 3D (Termin 13): jeweils laut Aufteilung im Konzept.
- Negative Indizes (`punkte[-1]`), Slices, `in`, `remove`, `pop`, `sort`, `sorted`, List Comprehension: nein (Konzept-Entscheidung 4).
- Listen mit Text, mit Kommazahlen, mit `True` und `False`, gemischte Listen: nein. Grund: `print` einer Textliste zeigt Anführungszeichen, Kommazahlen kommen mit den Messwerten (Termin 14).
- Liste in einer Liste (Raster): Termin 15.
- Listen im Plan (PAP): Es gibt keinen neuen Ablauf, kein Symbol und keine Aufgabe dazu; die Raute `p in punkte?` folgt in Termin 12 mit der Schleife über eine Liste, `punkte[i]` im Plan in Termin 13 mit der Index-Schleife.
- Listen in 3D (`bauteil3d`): erst im Termin 13; hier kommt `bauteil3d` nicht vor.

**Aufbau**
- Ein Aufgabentyp „Meinen Stand sichern“ (T10-3, kein Knopf): bleibt, wie er in Termin 10 beschlossen wurde.
- Ein zweites Spiel (Würfelstatistik, Schere-Stein-Papier-Auswertung) als Beispiel für Listen: Würfe sammeln ab Termin 12, die Würfelstatistik in Termin 13, sonst ist Block 4 zu voll.
- Maschinenbau-Beispiele: In diesem Termin nirgends; die Listen kommen mit Punkten und Noten (Konzept-Entscheidung 5, Messwerte erst in Termin 14).

---

# Technische Voraussetzungen

Belegt heißt: im Code gelesen oder gerechnet. Nicht ausprobiert ist ausdrücklich gesagt. Grundlage ist die Technikprüfung am 2026-11-28 (Dateien `site/assets/js/aufgaben.js`, `pap-engine.js`, `pap-editor.js`, `kurs.js`, `speicher.js`, `app/src/lib/mdx/bausteine.mjs`) und die Zuschnitte der Termine 08 bis 10.

1. **Dateinamen alt belegt (Pflicht, ca. 1 Stunde).** `site/assets/js/explorables-v11.js` (308 Zeilen) ist der Baukasten der alten V11 „Programmieren mit Copilot“ (import-Schreibweisen, `pip`, Prompt-Bewerter), `site/assets/css/v11.css` (127 Zeilen) trägt die `.v11-…`-Regeln. Keine Seite unter `app/inhalte`, `app/src`, `app/skripte`, `site` und `docs` lädt eine der beiden Dateien (gesucht, nur die Dateien selbst treffen); ein Test `explorables-v11.test.mjs` gibt es nicht. Vorschlag wie bei V10: beide Dateien durch die neuen ersetzen. Ebenso alt belegt: `site/assets/data/v11/passungen.py`, `site/assets/img/v11-hook.png` und `v11-hook.webp` (alte Hook-Bilder, vom MDX nicht benutzt), `site/assets/video/v11-theorie.mp4` mit Poster und Untertitel, `video-src/v11-beispiel`, `v11-common`, `v11-python`, `v11-theorie` und `briefing/v11-beispiel.py` (Passungsart, Copilot). Das Thema „Programmieren mit Copilot“ kommt im neuen Kurs nicht mehr vor (Konzept, Abschnitt „Seiten und Material“). Die Videoquellen sind nicht anzufassen, solange parallel vertont wird (v08 bis v10); sie werden erst beim Bau von Termin 11 ersetzt oder nach `video-src/alt` verschoben.
2. **Zahlenraten-Tests mit festem Zufall (Pflicht, wie Termin 09 und 10).** `mit_zufall(werte, eingaben)` steht in `aufgaben.js:309` bereit und liefert mit mehreren Werten nacheinander mehrere Zufallszahlen (Station 7 braucht bis zu drei). Alle Aufgaben mit Zufall (Station 3, 5, 6, 7) prüfen `aufrufe == [(1, 100)] * Spiele`, damit ein `randint` im Rumpf der Schleife auffällt, und Station 3, 5 und 7 dazu `test_gliederung` aus V10 `w-stufe4.tests.py` (`randint` in `spiel()`), sonst bestünde ein `geheim` im Hauptprogramm.
3. **Laden aus der anderen Lektion (vorhanden, nicht im Browser ausprobiert).** Das Attribut `data-start-aus="V10:w-stufe4"` liest `aufgaben.js:412–430` (`Startcode.parse`, Wert mit `V10:` ist eine andere Lektion) und `:805` (`KS.sofort.lesen(KS.pfad(startSpec.lektion, 'code:' + startSpec.id))`). Die Musterlösung als Rückfall gibt es nur, wenn die Vorstufe auf derselben Seite steht (`:808`). Darum ist die Vorlage von Station 3 selbst die Musterlösung von Stufe 4 (Festlegung 5). Es ist **kein Werkzeugbau nötig**. Offen ist nur, ob der Stand einer anderen Lektion im Cache liegt, sobald die Seite öffnet (`speicher.js:121` ff., `alleSync`); wer sein Spiel hat und den Knopf drückt, sieht es sonst nicht. Test: auf einer Seite von V11 `KursSpeicher.sofort.lesen('inf-mb/v10/code:w-stufe4')` (ca. 0,5 Stunden mit Browser). Ist V10 noch `aktiv: false`, bleibt der gespeicherte Stand erhalten; der Stand von Termin 10 muss also nur beim Bau von Termin 11 im Browser vorliegen.
4. **Plan-Editor (nur Startdaten, ca. 1 Stunde).** Station 6 braucht zwei `def`-Knoten (`hinweis(geraten, geheim)` und `spiel()`) und `import random` als ersten Knoten des Hauptplans in `w-plan.start.json` (wie `app/inhalte/v10/labor/w-plan.start.json`, dort ein `def`). `toText` setzt alle `def`-Blöcke vor den Hauptplan (`pap-engine.js:379`), mehrere sind möglich. Die Eingabe von `weiter` braucht den Datentyp **Text** (`typ: "str"`, `pap-engine.js:329–335`; der Editor bietet die Auswahl, `pap-editor.js:205`); die Standardeinstellung erzeugt `float(input(…))`, und der Lauf bricht bei der Antwort `ja` mit `ValueError: could not convert string to float: 'ja'` ab (nachgerechnet; nicht „immer falsch“). Station 6 und 7 brauchen darum eine Testmeldung, die bei `could not convert string to float` auf den Datentyp Text verweist. Nachgerechnet: Die Lösung `w-plan.solution.json` (Baum mit `hinweis`, `spiel`, Hauptplan) ergibt mit `toText` den Code aus Station 6; mit festem Zufall liefert er dieselben Ausgaben wie die Lösung von Station 7 (die ersten vier Tests im Scratchpad ausgeführt, den fünften, die verlorene Runde, mit der Python-Lösung nachgerechnet). Der Knoten `while` mit `geraten != geheim and versuche < 7` und der Knoten `if` ohne `no`-Zweig erzeugen die erwarteten Zeilen. `data-ohne-code` ist vorhanden (`pap-editor.js:677`, `:700`). Nicht im Browser ausprobiert, ob der Editor die zwei `def`-Knoten nebeneinander zeigt.
5. **Papier-Tabelle ohne Komma in der Frage (Pflicht, in den Daten).** Die Fragen von `w-papier` und Training 3 stehen als `Frage = …` (wie `app/inhalte/v10/labor/tr-1.daten.json`); Kommas in der Frage sind zu vermeiden (die Parser der Tabellenspalten lesen `Name = Wert` getrennt durch Kommas, `aufgaben.js:1083` ff.). Darum fehlt `round(0.1 + 0.2, 2)` in der Papieraufgabe und steht im Quiz (dort ohne Parser). Antworten mit Zahl, Wort oder Byte werden mit `normVal` verglichen (Leerzeichen zusammengefasst, Anführungszeichen ersetzt, `aufgaben.js:1054`); `leerzeichen: false` macht die Lücke in der Mitte eines Bytes egal.
6. **Test der Knobelaufgaben (Pflicht, ca. 2 Stunden).** Beide Aufgaben brauchen `data-mode="code"` (wie V10 `k-1`, `aufgaben.js:488`: Ohne das Attribut läuft der Studierendencode im Programm-Modus nicht vorab, und die Funktionen fehlen im Namensraum der Tests). `kn-2` ersetzt `computer_raet` im Test für die Prüfung mit `n` und 3 (der Test stellt sie wieder her); nachgebildet mit drei Lösungen und ausgeführt (Muster: 5.8; fest eingetragen `return 5.8`: fällt bei 50.5 durch). Zeilenzahl der Tests weit unter `_MAX_ZEILEN` (`aufgaben.js:154–158`). Nicht im Browser ausprobiert.
7. **Zwei Quiz-Blöcke auf einer Seite (ca. 0,5 Stunden, Test).** `kurs.js:1709` initialisiert jedes `.k-quiz`; der Stand liegt je Quiz unter `quiz-<id>` (`kurs.js:191`), die Fragen unter `frage:<quizId>.<id>`. Zwei Quiz mit verschiedenen Ids (`v11-auffrischer`, `v11`) kollidieren nicht. Ein Test mit zwei Quiz auf einer Seite existiert nicht; er gehört in `termin11.test.mjs`. `sec._markDone()` markiert jeden Abschnitt, der sein Quiz beendet hat. Wird das Auffrischer-Quiz nicht gewünscht, fällt Abschnitt 1 auf eine Tabelle und die Papierstation zurück.
8. **Bausteine `bytewerk`, `bestwert`, `fach` (zusammen ca. 1,5 Tage).** `bytewerk` etwa 0,5 Tag: zwei Reihen mit acht Kippschaltern (wie `byte` in `explorables-v05.js`), Verknüpfungen UND, ODER, XOR, Rechenkern ohne DOM für Bits, Dezimal und Hex (nachgerechnet: A gleich 0101 1100 ist 92 gleich 5C, B gleich 0011 0110 ist 54 gleich 36; UND 20 gleich 14, ODER 126 gleich 7E, XOR 106 gleich 6A, A XOR A gleich 0). `bestwert` etwa 0,5 Tag: feste Schrittliste (keine Python-Ausführung), Schalter für den Startwert 1000 oder 0; der Rechenkern liefert für 6, 4 und 7 den Verlauf 6, 4, 4 (Start 1000) und 0, 0, 0 (Start 0), nachgerechnet. `fach` etwa 0,5 Tag: Rechenkern `lesen(liste, nr)` und `aendern(liste, nr, wert)` mit der Meldung `IndexError: list index out of range` für `nr` ab 4 (gleich der Meldung von Python, ausgegeben), negative Nummern abgelehnt; Test `app/skripte/tests/explorables-v11.test.mjs` nach dem Muster von `explorables-v10.test.mjs`. Im Ausgangszustand zeigt keiner der drei Bausteine die Antwort der Vermutung (Test in `pruefe-v11.mjs`, nach dem Muster von `pruefe-v10.mjs`).
9. **`kurs.yaml` (nach dem Bau, ca. 0,5 Stunden).** `lektion: V11` bei Termin 11 (Zeile 69), Eintrag V11 hinter V10 (Zeile 175 ff.) mit `titel` „Wieder da: Auffrischer, dein Spiel und die erste Liste“, `kurz` „Auffrischer, Listen“, `hook` „Vier Punktestände, eine Variable“, `python` laut Abschnitt A, `semester: 2`, `lerneinheit: v11-auffrischer-und-listen.html`, `labor: v11-labor.html`, `aktiv: false`. Das Feld `semester` steht bei V01 bis V10 auf 1; Termin 11 ist der erste des 2. Semesters (`kurs.yaml` Abschnitt `semester`, Bereich „Termin 11 bis 20“).
10. **Meldungen und Testdaten.** Alle Meldungen sind mit Python 3.13 ausgegeben: `IndexError: list index out of range` (Zeile 3 des Programms in Training 4 und `punkte[3]` bei drei Elementen), `NameError: name 'weiter' is not defined`, `NameError: name 'bestwert' is not defined`, `ValueError: invalid literal for int() with base 10: 'ja'` (und `'nein'`), `ValueError: could not convert string to float: 'ja'`, `EOFError` beim Aufbrauchen der Eingaben. Alle Zufallswerte stammen aus `mit_zufall`; kein Test hängt von einem echten Zufall ab. Die Zahlen im Quiz und in der Papieraufgabe sind gegen `app/inhalte/v03` bis `v07` auf Wiederholung geprüft (gesucht für die Bytes `1110 0101`, `0101 0011`, `1001 0111`, `0110 1100`, `0011 0101`, `1101 0110`, `0101 0110`, das Hex `5E` und das Ergebnis `1111 1011`: kein Treffer).
11. **Training zu Hause (Pflicht, 45 Minuten).** `zuhause="45"` am `<Labor>` (`bausteine.mjs:15`, `:272`); `training` bleibt auf dem Standard (Pflicht). Nach `labor.js:75` lautet die Überschrift von Teil B dann „Teil B · Training zu Hause (45 Min, Pflicht)“. Die Summe der Stationen von Teil B ist 33, die zusätzlichen 12 Minuten sind Werkzeugkasten und Selbstcheck.
12. **Gebaut werden danach:** `kurs.yaml` (Punkt 9), `app/inhalte/v11/lerneinheit.mdx` (fünf Abschnitte, zwei Quiz, drei Bausteine), `app/inhalte/v11/labor.mdx` (`zuhause="45"`, neun Stationen in Teil A, vier in Teil B, `kn-1`, `kn-2`) mit den Aufgaben `w-papier`, `w-laden`, `w-ablauf`, `w-grenze`, `w-plan`, `w-haupt`, `w-lesen`, `w-aendern`, `tr-1` bis `tr-4`, `k-1`, `k-2` (je `.vorlage.py`, `.tests.py`, `.solution.py`, Pläne und Daten als `.json`, `tr-2.scheme.json`), `explorables-v11.js`, `v11.css`, `termin11.test.mjs`, `explorables-v11.test.mjs`, `pruefe-v11.mjs`. Der Aufwand der Werkzeug-Punkte 1, 4, 6, 7 und 8 liegt bei etwa 3 Tagen; der größte Posten sind die Bausteine. Voraussetzung: Termin 10 ist gebaut (ist er) und V10 trägt `w-stufe4` mit dieser Id.

---

# Entscheidungen des Dozenten (2026-11-28)

Alle sechs Fragen unten sind mit der Empfehlung beantwortet: (1) `for` kommt über Warm-up, Vorhersage „Drei Runden“ und Training 2 wieder, nicht als Pflichtstation; (2) eine verlorene Runde zählt mit 7 Versuchen, eine Bedingung `if anzahl < bestwert:`; (3) Wertebereich nur Byte ohne Vorzeichen; (4) kein eigenes T7-Video; (5) `punkte[len(punkte) - 1]` bleibt auf Karte 3 und im Selbstcheck, im Termin nur kurz gezeigt; (6) Station 2 Zeile 4 wird „Wie ist NICHT A UND B bei A gleich 1 und B gleich 0?“ (Lösung 1), die ganze Tabelle bleibt in Training 1. Die Überschrift oben („Entwurf zur Bestätigung“) und alle „zu bestätigen“ gelten damit als erledigt.

# Offene Fragen an den Dozenten (beantwortet, siehe oben)

1. **Soll `for` im Zahlenraten selbst vorkommen?** Konzept-Entscheidung 2 nennt `for` unter dem, was im Auffrischer wiederkommt. Das Zahlenraten hat von sich aus keine `for`-Schleife. **Empfehlung:** `for` kommt über das Warm-up (Papier), die Vorhersage „Drei Runden“ in Abschnitt 3 und Training 2 (Bestzeit mit `for`) wieder vor, aber nicht als Pflichtstation im Termin. Das hält Block 3 bei 28 Minuten. **Alternative:** Station 7 bekommt eine zweite Hälfte „Drei Runden statt Noch einmal“ mit `for runde in range(1, 4):`; das kostet etwa 6 Minuten, und Block 3 läuft dann über 28 Minuten, wenn nicht das Beispiel „Rekord“ oder der Baustein „Bestwert merken“ entfällt.
2. **Verlorene Runde und Bestwert.** Mit dem Limit von 7 Versuchen kann eine Runde verloren gehen. **Empfehlung:** Eine verlorene Runde zählt mit 7 Versuchen (`spiel()` gibt `versuche` zurück, `if anzahl < bestwert:` bleibt eine einzige Bedingung); in der ersten Runde kann sie den Bestwert setzen, bei später gewonnenen Runden wird er ersetzt (Festlegung 6). **Alternative:** Nur gewonnene Runden zählen; dafür gibt `spiel()` bei einer Niederlage 100 oder 0 zurück und das Hauptprogramm braucht eine zweite Bedingung (`anzahl > 0 and anzahl < bestwert`), was im Auffrischer-Block 3 nicht mehr zu schaffen ist.
3. **Wertebereich im Auffrischer.** Entscheidung 3 nennt „Datentyp und Wertebereich“. **Empfehlung:** Nur das Byte ohne Vorzeichen (0 bis 255, Überlauf 255 nach 0, Python rechnet weiter); das Zweierkomplement bleibt eine Idee aus Termin 07, nie eine Klausurrechnung. **Alternative:** Eine Frage im Quiz zum Byte mit Vorzeichen („nach 127 kommt −128“), etwa als Ersatz für die Frage „Dezimal in hex“; das nimmt dem Hexrechnen eine Frage, und der Stoff ist nach Konzept „nur als Idee“ eingeführt.
4. **Eigenes Video zu T7?** Die Theorie-Videos von Termin 03 bis 07 sind verlinkt und bleiben gültig. **Empfehlung:** Kein neues Theorie-Video für den Auffrischer (Quiz, Papier und Baustein tragen den Block; zwei Videos in diesem Termin genügen: Werkzeugkasten Listen, Beispiel „Noch einmal und Bestwert“). **Alternative:** Ein kurzes Video „Vier Dinge für die Klausur“ (2 Minuten) mit Wahrheitstabelle, Umrechnen, XOR und Datentyp, das nach dem Quiz für die Verfehlten zur Wiederholung dient; es kostet Produktionszeit, die Videos erst zu planen und später zu vertonen.
5. **Letztes Element über `len(punkte) - 1` schon in Termin 11?** Block 4 hat damit sechs Teile in 24 Minuten, und der verschachtelte Ausdruck ist für Anfänger der schwerste Teil; richtig gebraucht wird er erst mit `range(len(liste))` in Termin 13. **Empfehlung:** Bleibt in Termin 11 auf Karte 3 und im Selbstcheck (Frage 2), wird im Termin aber nur kurz gezeigt (in „Index und `len`“, 2 Minuten). **Alternative:** Ganz nach Termin 12 oder 13 verschieben; dann entfallen Karte 3 (zweite Zeile), Selbstcheck Frage 2, Training 3 (letzte Zeile) und Training 4 (zweite Note mit festem Index 3).
6. **Wahrheitstabelle im Hörsaal.** Konzept-Entscheidung 3 verlangt „klausurnah: Wahrheitstabelle“, im Termin wird aber keine Tabelle ausgefüllt (Quiz Frage 1 zählt Zeilen, Station 2 Zeile 5 wertet eine Zeile aus, die Tabelle steht nur in Training 1 zu Hause). **Empfehlung:** Station 2 Zeile 4 (XOR; kommt auch in Quiz und Baustein vor) durch die Zeile „Wie ist NICHT A UND B bei A gleich 1 und B gleich 0?“ ersetzen (Lösung 1, nachgerechnet) und die Tabelle als Training 1 lassen. **Alternative:** Eine 4-zeilige Tabelle (`NICHT A UND B`) als eigene Station im Termin; das kostet etwa 4 Minuten in Block 1 (31 Minuten, über dem Maß), dann müsste der Baustein „Byte-Werkstatt“ auf 2 Minuten schrumpfen.
