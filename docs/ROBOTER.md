# Roboter im Lager

Ein Lagerfahrzeug, von oben gesehen, das ein Python-Programm steuert. Modul: `site/assets/py/roboter.py`, Ansicht: `site/assets/js/roboter.js` und `site/assets/css/roboter.css`, Baustein `<Roboter>` in `app/src/lib/mdx/bausteine.mjs`. Seite zum Selbstbauen: `werkzeuge/roboterwelt.html` („Roboterwelt“ in der Werkbank). Demoseite für die Prüfungen, nicht verlinkt: `werkzeuge/roboter.html`.

Alle Befehle sind **Kursbefehle**: Es gibt sie nur auf dieser Plattform. Beschreibung, Kurzform und Termin stehen an einer Stelle, `site/assets/data/kursbefehle.json`. Daraus entstehen die Leiste über dem Editor, die Einträge der Befehls-Bibliothek, die Farbe im Editor und die Erklärungen in „Schritt für Schritt“. Ein neuer Befehl kommt in `roboter.py` **und** in diese Datei, sonst scheitert `kursbefehle.test.mjs`.

## Befehle

Erste Zeile jeder Aufgabe: `from roboter import *`.

| Befehl | Wirkung | ab Termin |
|---|---|---|
| `vor()` | ein Feld vorwärts; schiebt einen Rollcontainer weiter, wenn dahinter frei ist | 01 |
| `links()`, `rechts()` | Vierteldrehung | 01 |
| `nimm()`, `ablegen()` | Paket aufnehmen, abstellen | 01 |
| `frei()` | `True`, wenn das Feld vor ihm frei ist | 02 |
| `paket_da()` | `True`, wenn auf seinem Feld ein Paket liegt | 02 |
| `frei_links()`, `frei_rechts()` | wie `frei()`, für das Feld neben ihm | 03 |
| `am_ziel()` | `True`, wenn er auf einem Ziel steht | 04 |
| `male("rot")` | färbt das Feld unter ihm (`rot`, `blau`, `gelb`, `gruen`, `grau`, `weiss`) | 06 |
| `bodenfarbe()` | Farbe seines Felds als Text, `""` ohne Farbe | 06 |
| `sage(text)` | Sprechblase | 07 |
| `lies()` | Text auf dem Schild des Feldes, `""` ohne Schild | 08 |
| `container_da()` | `True`, wenn direkt vor ihm ein Rollcontainer steht | 10 |
| `messen()` | Temperatur seines Felds als Kommazahl, ohne Angabe im Lager 20.0 | 15 |
| `halle(spalten, zeilen)` | leere Halle zum freien Spielen (Werkbank); in Aufgaben gesperrt | |

Regeln, die man beim Stellen von Aufgaben kennen muss:

- Der Roboter trägt höchstens **ein** Paket. Auf einem Feld steht höchstens ein Paket.
- Pakete versperren den Weg nicht, Regale und Wände schon. Ein Rollcontainer lässt sich schieben, aber nicht auf ein Paket, ein Regal, einen zweiten Container oder aus dem Lager hinaus.
- Jeder Fehler (anstoßen, ins Leere greifen) hält die Fahrt an. Nach 1000 Schritten oder 5000 Fragen ohne Ende bricht sie mit einer Erklärung ab.
- Steht ein Befehl ohne `()` da (`vor`, `if frei:`), weist die Ansicht darauf hin.
- Jeder Lauf beginnt wieder am Start.
- Außerhalb des Kurses läuft das Modul auch (ohne Zeichnung), in einer leeren Halle mit 6 mal 4 Feldern.

## Die Welt

Eine Textdatei, höchstens 12 Spalten und 10 Zeilen, alle Zeilen gleich lang. Gezählt wird ab 1, links oben.

| Zeichen | Bedeutung |
|---|---|
| `#` | Regal |
| `.` | frei |
| `>` `<` `^` `v` | Start mit Blickrichtung (genau einer) |
| `P` | Paket |
| `Z` | Ziel |
| `*` | Paket auf einem Ziel |
| `C` | Rollcontainer |
| `r` `b` `y` `g` `a` `w` | Feld ist schon gefärbt: rot, blau, gelb, grün, grau, weiß |

Jedes Feld hat ein Zeichen. Ein Paket auf einem gefärbten Feld geht darum nicht.

Schilder stehen unter einer Leerzeile, eines je Zeile. In der Zeichnung passen etwa neun Zeichen; beim Überfahren steht der ganze Text unter dem Lager.

```text
>..#
..P.

1,2 = Tor 3
```

Temperaturen für `messen()` stehen im selben unteren Teil, eine Zeile je Reihe: `~Reihe = Werte`, ein Wert je Spalte, `-` für keine Angabe. Die Zahl steht in der Zeichnung rechts oben im Feld. Reihen ohne Temperaturen lässt man weg.

```text
>...
#...

~1 = 21.5 22.0 34.8 21.0
~2 = - 23.5 22.0 21.5
```

## Eine Aufgabe schreiben

```mdx
<Aufgabe art="code" id="r-1" titel="Paket im Gang">

<div class="a-task__text">

Bring das Paket auf das Ziel. Wie weit es ist, steht nicht fest: Lass den Roboter nachsehen.

</div>

<Roboter welt="labor/r-1.a.welt.txt labor/r-1.b.welt.txt" />

<Editor datei="labor/r-1.vorlage.py" aria-label="Python-Code: Paket im Gang" />

<Python rolle="tests" datei="labor/r-1.tests.py" />

<Python rolle="solution" datei="labor/r-1.solution.py" />

</Aufgabe>
```

- `<Roboter>` steht **vor** dem `<Editor>`, damit die Ansicht links neben dem Editor landet.
- Stylesheet, Skript und Modul bindet der Baustein selbst ein. Kein `data-files`, nichts im Kopf der Seite.
- „Ausführen“ fährt im gerade gewählten Lager, „Prüfen“ in allen und zeigt das, an dem es scheitert. „Schritt für Schritt“ zeigt das Lager unter dem Code und geht Zeile für Zeile mit, samt Antwort der Fragen.
- Ab Termin 06 prüft jede Roboteraufgabe mindestens zwei Lager.

## Roboteraufträge je Termin

Jeder Termin hat zwei Roboteraufträge in der einen Aufgabenliste, einer davon steht zuletzt:

```mdx
<Station id="roboter-1" titel="Slalom" sterne="3">

<Aufgabe art="code" id="rw-1" titel="Slalom">
…
</Aufgabe>

</Station>
```

- Kennungen fest: `roboter-1` bis `roboter-3`, darin genau eine Aufgabe `rw-1` bis `rw-3`. Sterne 3 oder 4. Sie zählen wie jede andere Aufgabe.
- Dateien: `labor/rw-1.{vorlage,solution,tests}.py`, Lager `rw-1.a.welt.txt`, `.b`, … (mindestens zwei, in Termin 01 genügt eines, weil es dort noch keine Verzweigung gibt).
- Zum Prüfen gehören mindestens zwei falsche Fassungen (`falsch-1.py` …) und eine andere richtige (`variante-1.py`).
- Erlaubt ist nur der Stoff bis zu diesem Termin. `node --test skripte/tests/roboterauftraege.test.mjs` prüft Aufbau, Stoff und alle Fassungen; mit `ROBOTER_TERMIN=05` davor nur einen Termin.

## Seite „Roboterwelt“

`site/werkzeuge/roboterwelt.html` mit `roboterwelt.js` und `roboterwelt.css`. Links das Lager mit zwei Bedienfeldern, rechts Editor und Ausgabe.

- **Fahren:** Fernsteuerung mit denselben Regeln wie in Python (`KursRoboter.fahre`). Die Antworten aller Fragen stehen live darunter. „Ins Programm“ macht aus der Fahrt Code; nach einer Programmfahrt hängt der Knopf die Befehle an. Tasten auf der Bühne: Pfeil hoch, links, rechts, N, A.
- **Umbauen:** Baustein wählen, Felder antippen oder überstreichen, noch einmal tippen nimmt weg. Größe, Rückgängig und „Link kopieren“ stehen darunter. Der Link trägt das ganze Lager in `#lager=…`.
- Das Lager bleibt im Browser gespeichert, nicht auf dem Server.
- In jeder Roboteraufgabe öffnet „Lager umbauen“ diese Seite in einem neuen Tab mit dem gezeigten Lager und dem eigenen Code. Geprüft wird weiter nur in der Aufgabe.

## Vollständiges Beispiel

`labor/r-1.a.welt.txt`

```text
#########
>..P...Z.
#########
```

`labor/r-1.b.welt.txt`

```text
#########
>P...Z###
#########
```

`labor/r-1.vorlage.py`

```python
from roboter import *

# Fahr zum Paket, nimm es und stell es auf dem Ziel ab.
vor()
```

`labor/r-1.solution.py`

```python
from roboter import *

while not paket_da():
    vor()
nimm()
while not am_ziel():
    vor()
ablegen()
```

`labor/r-1.tests.py`

```python
def test_paket():
    """Das Paket steht auf dem Ziel"""
    pruefe_pakete()

def test_stand():
    """Der Roboter steht am Ende auf dem Ziel"""
    pruefe_position(am_ziel=True)

def test_kurz():
    """Höchstens 8 Befehlszeilen"""
    pruefe_zeilen(8)
```

`labor/r-1.falsch-1.py`

```python
from roboter import *

# abgezählt statt gefragt: passt nur im ersten Lager
vor()
vor()
vor()
nimm()
vor()
vor()
vor()
vor()
ablegen()
```

`labor/r-1.falsch-2.py`

```python
from roboter import *

while not paket_da():
    vor()
nimm()
while not am_ziel():
    vor()
```

## Prüf-Helfer für tests.py

Sie stehen nur bei Roboteraufgaben bereit. Jeder lässt das Programm in **allen** Lagern laufen (je Lager einmal) und scheitert mit einer deutschen Meldung, die Lager und Stelle nennt, aber nicht die Lösung. Bricht ein Lauf ab, scheitern alle Helfer außer `pruefe_zeilen` mit der Fehlermeldung und der Programmzeile.

| Aufruf | prüft |
|---|---|
| `pruefe_ohne_abbruch()` | das Programm läuft zu Ende, ohne anzustoßen |
| `pruefe_pakete()` | alle Pakete stehen auf Zielen (bei weniger Zielen: alle Ziele belegt), er trägt keines mehr |
| `pruefe_position(spalte=None, zeile=None, am_ziel=False, blick=None)` | wo er am Ende steht; `blick` ist `"Norden"`, `"Osten"`, `"Süden"` oder `"Westen"` |
| `pruefe_farben(soll)` | genau diese Felder sind so gefärbt: `{(spalte, zeile): "rot"}` |
| `pruefe_besucht(felder)` | er war auf allen diesen Feldern: `[(spalte, zeile), …]` |
| `pruefe_gesagt(soll)` | das zuletzt mit `sage` Gesagte (Zahlen zählen als Zahlen) |
| `pruefe_zeilen(hoechstens, tipp="…")` | höchstens so viele Befehlszeilen; der Tipp ersetzt den Hinweis auf Schleifen; jede Anweisung zählt, `import`, Kommentare und Leerzeilen nicht |

Wo die Lösung vom Lager abhängt, steht statt eines Werts eine Funktion des Lagers **vor** dem Lauf. Das Lager hat `spalten`, `zeilen`, `regale`, `pakete`, `ziele`, `container` (Mengen von `(spalte, zeile)`) sowie `schilder` und `temperaturen` (Wörterbücher mit `(spalte, zeile)` als Schlüssel):

```python
def test_anzahl():
    """Er sagt, wie viele Pakete im Lager stehen"""
    pruefe_gesagt(lambda lager: len(lager.pakete))

def test_reihe():
    """Die ganze oberste Reihe ist gelb"""
    pruefe_farben(lambda lager: {(s, 1): "gelb" for s in range(1, lager.spalten + 1)})
```

Für eigene Prüfungen gibt `fahrten()` je Lager einen Lauf mit `start`, `spalte`, `zeile`, `blick`, `pakete`, `ziele`, `farben`, `gesagt`, `besucht`, `traegt`, `spur`, `abbruch`. `lauf.fehler("…", tipp="…")` lässt den Test an genau diesem Lager scheitern:

```python
def test_nicht_zu_oft():
    """Er dreht sich höchstens zweimal"""
    for lauf in fahrten():
        if sum(1 for s in lauf.spur if s["a"] in ("links", "rechts")) > 2:
            lauf.fehler("Der Roboter dreht sich öfter als nötig.")
```

`pruefe_ausgabe` und die übrigen Helfer für `print` gehen weiter; sie laufen im ersten Lager.

## Ansicht

`KursRoboter.ansicht(element, textarea)` baut die Ansicht; auf Terminseiten passiert das von selbst. In der Werkbank und in Codeblöcken erscheint sie unter der Ausgabe, sobald ein Lauf das Modul benutzt. Abspielen, Pause, Schritt vor und zurück, Anfang und Ende, drei Tempi; auf der Bühne gehen auch Pfeiltasten, Pos1, Ende und Leertaste. Die laufende Programmzeile ist im Editor markiert. Bei „Bewegung reduzieren“ gibt es nur Einzelschritte. Zum Vorlesen steht das Lager als Text dabei.

## Prüfen

`app/skripte/tests/roboter.test.mjs` lässt das Beispiel oben (und die Demoseite) mit System-Python laufen; `node skripte/pruefe-roboter.mjs <Adresse>` spielt die Demoseite und die Roboterwelt im Browser durch. `roboterwelt.test.mjs` prüft die fertigen Lager, `roboterauftraege.test.mjs` die Aufträge der Termine.
