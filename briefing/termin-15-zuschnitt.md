# Zuschnitt Termin 15 (Entwurf zur Bestätigung)

Gilt für die Theorieseite. Die zehn Aufgaben auf „Programmieren“ stehen in [aufgaben-konzept.md](aufgaben-konzept.md). Zahlen und Fehlermeldungen sind mit Python nachgerechnet.

**Titel:** Wo Daten wohnen: Tabellen befragen, Messwerte aus Dateien lesen
**Einheiten:** T9 Datenbanken (2 von 3), P8 Messwerte auswerten (2 von 3)

## Die vier Kerninhalte

### 1. Tabellen statt einer langen Liste (T9)
Beispielwelt: ein Rollerverleih. Tabelle, Zeile, Spalte, Datentyp je Spalte, Schlüssel.

Tabelle `kunden`: 1 Lena Horb, 2 Ben Nagold, 3 Mia Horb, 4 Tom Stuttgart.

| fahrt | kunde | minuten | preis |
|---|---|---|---|
| 101 | 2 | 12 | 3.40 |
| 102 | 1 | 25 | 6.00 |
| 103 | 2 | 8 | 2.60 |
| 104 | 3 | 41 | 9.20 |
| 105 | 1 | 15 | 4.00 |
| 106 | 2 | 30 | 7.00 |

**Vorhersage:** Ben zieht um. Wie viele Zeilen änderst du, wenn der Wohnort bei jeder Fahrt steht (3), und wie viele bei zwei Tabellen (1)? Wer eine Zeile vergisst, hat zwei Wohnorte für Ben: ein Widerspruch.

### 2. Eine Tabelle befragen (T9)
Eine Frage besteht aus Tabelle, Bedingung und gewünschten Spalten. Der Schlüssel verbindet zwei Tabellen.

**Baustein „Frag die Tabelle“:** Spalte, Vergleich und Wert wählen. Zeilen, die passen, bleiben hell, die anderen werden blass. Beispiel `minuten > 20`: 3 Treffer (102, 104, 106). Schalter „Namen dazuholen“: Lena, Mia, Ben. Tom fehlt, er ist nie gefahren.

Kein SQL, kein `sqlite3`. Was eine Datenbank einer Datei voraushat (viele gleichzeitig, Rechte, Datenschutz), folgt in Termin 16.

### 3. Eine Datei lesen (P8)
Neu sind nur drei Zeilen:

```python
werte = []
with open("kuehlschrank.txt") as datei:
    for zeile in datei:
        werte.append(float(zeile))
```

Eine Zeile aus der Datei ist Text, auch wenn sie wie eine Zahl aussieht.

**Vorhersage:** Was gibt `max` aus, wenn man `float` vergisst? Bei 9.5, 21.0 und 18.5 kommt 9.5 heraus, denn Text wird Zeichen für Zeichen verglichen.

**Baustein „Zeile für Zeile“:** links die Datei, rechts die Liste. Jeder Klick liest eine Zeile. Mit einem Schalter lässt man `float` weg und sieht Text in der Liste.

### 4. Messwerte auswerten (P8)
Kühlschrank: 5.1, 4.8, 5.3, 4.9, 48.0, 5.0, 4.7, 5.2. Mittelwert 10.375, obwohl fast alle Werte um 5 liegen. Der eine Ausreißer (48.0 statt 4.8) verdirbt ihn. Ohne ihn: Mittelwert 5.0, Maximum 5.3.

Ablauf als Plan: lesen, prüfen (Grenze 20), dann rechnen. Ausreißer melden, nicht still weglassen. Danach das Diagramm als fertige Vorlage, in der man nur den Namen der Liste und die Beschriftung ändert.

**Selbstcheck:** 6 Fragen, dazu eine Aufgabe in Klausurform.

## Bewusst nicht dabei
In eine Datei schreiben, mehrere Werte je Zeile (`split`), Dezimalkomma, leere Zeilen, SQL. Schreiben und `split` passen zu Termin 16.

## Annahmen, falls nichts anderes gesagt wird
1. Freigabe wie Termin 11 bis 14: kein Datum in `kurs.yaml`, der Dozent setzt es in den Einstellungen.
2. Keine Videos und keine Platzhalter „Video folgt“ auf der Seite. Die alten V15-Videos (pandas) passen nicht.
3. Der neue Roboterbefehl heißt `messen()` und gibt die Temperatur des eigenen Feldes als Zahl zurück.
4. Das Diagramm entsteht mit matplotlib nach fertiger Vorlage. Beim ersten Ausführen lädt der Browser dafür rund 30 MB.
