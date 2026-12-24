# Roboter im Lager

Ein Lagerfahrzeug, von oben gesehen, das ein Python-Programm steuert. Modul: `site/assets/py/roboter.py`, Ansicht: `site/assets/js/roboter.js` und `site/assets/css/roboter.css`, Baustein `<Roboter>` in `app/src/lib/mdx/bausteine.mjs`. Demoseite: `werkzeuge/roboter.html`.

## Befehle

Erste Zeile jeder Aufgabe: `from roboter import *`.

| Befehl | Wirkung | ab Termin |
|---|---|---|
| `vor()` | ein Feld vorwärts | 05 |
| `links()`, `rechts()` | Vierteldrehung | 05 |
| `nimm()`, `ablegen()` | Paket aufnehmen, abstellen | 05 |
| `frei()` | `True`, wenn das Feld vor ihm frei ist | 05 |
| `paket_da()`, `am_ziel()` | `True` oder `False` für das eigene Feld | 05 |
| `male("rot")` | färbt das Feld unter ihm (`rot`, `blau`, `gelb`, `gruen`, `grau`, `weiss`) | 06 |
| `sage(text)` | Sprechblase | 07 |
| `lies()` | Text auf dem Schild des Feldes, `""` ohne Schild | 08 |
| `halle(spalten, zeilen)` | leere Halle zum freien Spielen (Werkbank); in Aufgaben gesperrt | |

Regeln, die man beim Stellen von Aufgaben kennen muss:

- Der Roboter trägt höchstens **ein** Paket. Auf einem Feld steht höchstens ein Paket.
- Pakete versperren den Weg nicht, Regale und Wände schon.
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

Schilder stehen unter einer Leerzeile, eines je Zeile. In der Zeichnung passen etwa neun Zeichen; beim Überfahren steht der ganze Text unter dem Lager.

```text
>..#
..P.

1,2 = Tor 3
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
- „Ausführen“ fährt im gerade gewählten Lager, „Prüfen“ in allen und zeigt das, an dem es scheitert. „Schritt für Schritt“ entfällt, die Ansicht hat eigene Schrittknöpfe.
- Ab Termin 06 prüft jede Roboteraufgabe mindestens zwei Lager.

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
| `pruefe_zeilen(hoechstens)` | höchstens so viele Befehlszeilen; jede Anweisung zählt, `import`, Kommentare und Leerzeilen nicht |

Wo die Lösung vom Lager abhängt, steht statt eines Werts eine Funktion des Lagers **vor** dem Lauf. Das Lager hat `spalten`, `zeilen`, `regale`, `pakete`, `ziele` (Mengen von `(spalte, zeile)`) und `schilder` (Wörterbuch):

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

`app/skripte/tests/roboter.test.mjs` lässt das Beispiel oben (und die Demoseite) mit System-Python laufen; `node skripte/pruefe-roboter.mjs <Adresse>` spielt die Demoseite im Browser durch.
