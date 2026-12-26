# Bauplan: Umbau auf 22 Termine (Weihnachten 2026)

Verbindlich für alle, die an diesem Umbau arbeiten. Für die Programmieraufgaben (Zahl, Mischung, Reihenfolge, Listen je Termin) gilt `briefing/aufgaben-konzept.md`; dieses Dokument beschreibt den Rest. Wo dieses Dokument KONZEPT.md, DESIGN.md oder einem Zuschnitt widerspricht, gilt dieses Dokument.

## 1. Was der Dozent will

1. **Spaß am Programmieren zuerst.** Sichtbare Ergebnisse, ein Spielfaden („Roboter im Lager“), ein gemeinsames Kursziel. Keine Ranglisten, keine Abzeichen, keine Serien. Ausnahme seit 26.12.2026: Beim Turnier einer Challenge stehen die ersten drei Plätze am Beamer (`briefing/wettbewerb-konzept.md`).
2. **Erst Theorie, dann Programmieren.** Theorie ist nur theoretische Informatik (Zahlen, Logik, Rechner, Verschlüsselung). Danach kommt nur noch Programmieren, samt Programmiertheorie (Schleife, Funktion, Plan). Kein Springen zurück.
3. **Eine Liste „Aufgaben“ ohne Gruppen** (seit 25.12.2026, `briefing/aufgaben-konzept.md`).
4. **9 bis 10 Programmieraufgaben je Termin**, Schwerpunkt Roboterwelt, 3D und echte Programme.
5. **Alter Stoff kommt ständig wieder** und wird weiterverwendet.
6. **Viel Platz auf dem iPad.** Geräte bunt gemischt: iPad mit und ohne Tastatur, Laptop. Kein Handy.
7. **Der Dozent sieht anonym je Konto, wer was wie löst und wie lange braucht.** Einfach zu bedienen, nicht überbaut.
8. **Termin 01 bis 04 sind gehalten:** Aufgaben dürfen gekürzt und umsortiert werden, sonst bleiben Inhalte und Kennungen. Gelöste Aufgaben müssen gelöst bleiben.

Dauerregeln: 3 bis 4 Kerninhalte je Termin. Keine Zeitangaben für Studierende. Pausen nicht erwähnen. Keine Layoutsprünge. Quizfragen in zufälliger Reihenfolge. In jedem Termin etwas zum Ausprobieren. Beispiele ohne Fachwissen. Du-Ansprache, kurze Sätze, keine Werbesprache.

## 2. Kursplan: 22 Termine

**1. Semester, 11 Termine.** 01 bis 10 wie bisher, neu **11 Geheimbotschaften** (Kennung V11).
**2. Semester, 11 Termine.** Bisherige 11 bis 20 werden 12 bis 21/22, dazwischen neu **Zustandsautomaten**:

| Termin | Theorie | Programmieren | Seiten |
|---|---|---|---|
| 11 | T12 Geheimbotschaften (2) | P12 Geheimbotschaften programmieren (2) | neu V11 |
| 12 | T7 Auffrischer (1) | P6 (2), P7 (1) | bisher V11 → V12 |
| 13 | T8 KI (2) | P7 (2) | bisher V12 → V13 |
| 14 | T8 KI (1) | P7 (3) | bisher V13 → V14 |
| 15 | T9 Datenbanken (2) | P8 (2) | – |
| 16 | T9 (1) | P8 (1), P9 (2) | – |
| 17 | T13 Zustandsautomaten (2) | P13 Automaten programmieren (2) | – |
| 18 | T10 (2) | P10 (2) | – |
| 19 | T10 (1) | P10 (3) | – |
| 20 | T10 (2) | P10 (2) | – |
| 21 | Puffer (2) | P10 (2) | – |
| 22 | T11 (2) | P11 (2) | – |

Einheiten neu: `T12` Geheimbotschaften, `T13` Zustandsautomaten, `P12` Geheimbotschaften programmieren, `P13` Zustandsautomaten programmieren. Bestehende Kennungen bleiben.

Zustandsautomaten stehen vor dem großen Spiel, weil „Schiffe versenken“ selbst ein Automat ist (aufstellen, spielen, fertig) und das Konzept dort gleich gebraucht wird.

Geheimbotschaften im 1. Semester bringen die Idee (Zeichen sind Zahlen, verschieben, knacken, Schlüssel). T10 „Netzwerke und IT-Sicherheit“ im 2. Semester baut darauf auf (Schlüssel übergeben, Hash und Passwörter, HTTPS) und wiederholt Cäsar nicht.

Datum: Termin 11 bis 22 tragen **kein** Datum. Der Dozent setzt sie in den Einstellungen.

Klausurformen (Plan zeichnen, Plan in Code, Ablauf verfolgen oder Code lesen, Fehler finden): je Termin mindestens eine, jede mindestens einmal **in drei aufeinanderfolgenden Terminen**.

## 3. Datenmodell (Vertrag zwischen den Teilarbeiten)

- `data-lesson`, alle `data-id`, Stations-, Quiz- und Abschnittskennungen und die Dateinamen von V01 bis V10 bleiben. Schlüssel `inf-mb/<Lektion>/<Eimer>` unverändert.
- Alle Programmieraufgaben tragen intern `P`. Sichtbar ist nur die Überschrift „Aufgaben“. Die Wörter „Im Termin“, „Zu Hause“, „Extra“, „Teil A“, „Teil B“, „Training“, „Knobelaufgabe“, „Labor“, „Lerneinheit“ und „Vertiefung“ erscheinen in der Oberfläche nicht mehr. Die zwei Seiten eines Termins heißen **„Theorie“** und **„Programmieren“**. Im Fließtext von V01 bis V04 bleiben alte Wörter stehen.
- `kurs.json`, je Lektion:
  - `aufgaben[]`: Einträge **beider** Seiten in Lesereihenfolge, Theorie zuerst: `{ id, titel, seite: 'theorie'|'programmieren', teil: 'P' (Theorieseite: 'A'|'B'), sterne, pruefbar: [ids] }`.
  - `quizze[]`: `{ id, seite, titel }`; `quiz` bleibt als erste Kennung erhalten.
- Übungen auf der Theorieseite zählen nur, wenn sie in `<Uebung>` stehen. V01 bis V04 haben keine `<Uebung>`; ihre Zahlen ändern sich nicht.
- Fortschritt: Alle Aufgaben zählen gleich („6 von 10 gelöst“). Ein Termin ist geschafft, wenn die Theorie fertig ist und 6 Programmieraufgaben gelöst sind, egal welche. `done` (Abschnitte) bleibt für die Theorieseite.

### Neue MDX-Bausteine

| Baustein | Zweck |
|---|---|
| `<Uebung id="u-…" titel="…" teil="A\|B" sterne="…">` | gezählte Übung auf der Theorieseite, enthält genau eine `<Aufgabe>` |
| `<Station id titel sterne>` | eine Aufgabe der Liste; Sterne sind Pflicht, genau eine zählende `<Aufgabe>` je Station, ohne `teil`, `art`, `min`, `extra` |
| `<Kurz titel="…">` | Erklärung, die die Aufgabe braucht: aufklappbar in ihrer Station, höchstens eine |
| `<Roboter welt="labor/….welt.txt" />` | in einer `<Aufgabe art="code">`, siehe Abschnitt 5 |

Die alten Formen (`<Knobel>`, `<Extra>`, `<Roboterauftrag>`, `<Werkzeugkasten>`, `teil="A|B"` an Stationen) gibt es auf den Programmierseiten nicht mehr.

`<Dozent>` wird beim Bauen **nicht** mehr in die Seite geschrieben. Der Inhalt landet als HTML in `api/daten/ablauf.json` (`{ "V05": { titel, html } }`) und kommt nur über `GET /api/dozent/ablauf?termin=V05` zum Dozenten.

## 4. Arbeitsfläche

Auf Terminseiten (Theorie und Programmieren) verschwinden linke App-Leiste und feste Randspalten.

```
┌──────────────────────────────────────────────────────────────────────┐
│ ☰  05 Zweiersystem, for ▾   Theorie | Programmieren   5/8 ▾   ‹  ›   Befehle │ 48 px
├───────────────────────┬──────────────────────────────────────────────┤
│ Titel, Sterne         │ Prüfen · Ausführen · Tipp · …   (fester Platz) │
│ Aufgabe, Plan,        │ Editor (füllt den Rest)                        │
│ Roboterwelt           │                                                │
│ (rollt für sich)      │ Ausgabe / Ergebnis (feste Höhe, eigener Rollbalken) │
└───────────────────────┴──────────────────────────────────────────────┘
```

- `☰` öffnet die App-Leiste als Überlagerung, `5/8` die Aufgabenliste, „Befehle“ die Bibliothek von rechts.
- Die Aufgabenliste: eine Liste, grob von leicht nach schwer, ohne Gruppen.
- Zwei Spalten für **alle** Aufgabenarten mit Arbeitsfeld (Code, Klausur, Plan zeichnen, Zeilen ordnen, Lücken, Verfolgen), ab 700 px nutzbarer Breite. Darunter: Aufgabe oben, Arbeitsfeld unten.
- Teiler zwischen den Spalten ziehbar, rastet bei 0, 40, 60 %, je Gerät gemerkt. Auch per Tastatur bedienbar.
- Bildschirmtastatur offen (`visualViewport.height` unter 75 % der Fensterhöhe): Kopf, Titel und Ausgabe klappen weg, über der Tastatur eine Zeile `Einzug : ( ) " = < > ← →`.
- Berührziele mindestens 44 px, Schrift in Editor und Feldern mindestens 16 px, `viewport-fit=cover` und `safe-area-inset`.
- Prüfen, Ausführen und Meldungen verschieben nichts.
- Heute, Lernpfad, Werkbank behalten die Leiste.

Messlatte auf 1180 × 748 und 1024 × 696 (Touch): Bei einer Code-Aufgabe sind Aufgabe, Editor (mindestens 8 Zeilen), „Prüfen“ und Ausgabe gleichzeitig sichtbar, ohne Scrollen. Auf 820 × 1106 ebenso.

Bewegung nur, wo sie etwas erklärt; `prefers-reduced-motion` beachten.

## 5. Roboter im Lager

Eine kleine Figur in einem Lager aus Feldern, von oben gesehen. Ein Python-Programm steuert sie, danach läuft die Fahrt sichtbar ab.

**Python-Modul `roboter`** (`site/assets/py/roboter.py`, nur Standardbibliothek, läuft auch in normalem Python). Erste Zeile jeder Aufgabe: `from roboter import *`.

| Befehl | Wirkung | ab Termin |
|---|---|---|
| `vor()` | ein Feld vorwärts | 05 |
| `links()`, `rechts()` | Vierteldrehung | 05 |
| `nimm()`, `ablegen()` | Paket aufnehmen, abstellen | 05 |
| `frei()` | `True`, wenn das Feld vor ihm frei ist | 05 |
| `paket_da()`, `am_ziel()` | `True` oder `False` für das eigene Feld | 05 |
| `male("rot")` | färbt das Feld unter ihm (rot, blau, gelb, gruen, grau, weiss) | 06 |
| `lies()` | Text auf dem Schild des Feldes, `""` ohne Schild | 08 |
| `sage(text)` | Sprechblase | 07 |
| `messen()` (Arbeitsname) | Temperatur des eigenen Feldes als Zahl | 15, noch zu bauen |
| `zeile()`, `spalte()` | eigene Position als Zahl | 16, noch zu bauen |

Fehler halten die Fahrt an und melden in einem deutschen Satz, was war und wo: „Vor dem Roboter steht ein Regal (Spalte 4, Zeile 2).“ Endlosschleifen werden nach einer festen Zahl von Schritten mit einem verständlichen Satz beendet.

**Welt als Textdatei:** `#` Regal, `.` frei, `>` `<` `^` `v` Start mit Blickrichtung, `P` Paket, `Z` Ziel, `*` Paket auf Ziel; Schilder unter einer Leerzeile als `Spalte,Zeile = Text`. Zählung ab 1, links oben.

**Prüfung:** Tests laufen gegen eine oder mehrere Welten und sehen Endstand und Verlauf. Ab Termin 06 prüft jede Roboteraufgabe mindestens zwei Welten, damit abgezähltes Hinschreiben nicht reicht.

**Ansicht:** Lager, Figur, Pakete, Spur; Abspielen, Pause, Schritt vor und zurück, drei Tempi. Während der Fahrt ist die Programmzeile markiert, die gerade läuft. Bei Fehlern zeigt die Figur die Stelle. Ohne Bewegung (`prefers-reduced-motion`) Einzelschritte. Textfassung für Vorlesen.

**Einstieg jederzeit:** Jede Roboteraufgabe nennt in einem Satz den Auftrag und bringt mit, was der Roboter schon kann. Niemand braucht Code aus einem früheren Termin.

## 6. Kurs-Challenge

„Unser Lager“: Jede gelöste Aufgabe des laufenden Termins stellt ein Paket ins gemeinsame Regal. Ziel je Termin: Aufgaben mal beteiligte Konten, Marke bei 70 %. Anzeige auf „Heute“ und groß am Beamer. Nur Summen, nie Namen, nie Einzelne; unter 5 beteiligten Konten nur die Summe ohne Anteil. `GET /api/kurs/lager` (angemeldete Konten).

## 7. Name und Mitmachen

Einmaliger Startdialog nach der Anmeldung, wenn noch nicht zugestimmt: „Wie heißt du im Kurs?“, vorbelegt mit dem GitHub-Namen, falls bekannt. Ein Satz: „Dein Dozent sieht damit, was du gelöst hast und wie lange du gebraucht hast.“ Knopf „Los geht’s“, daneben klein „Ohne Mitmachen weiter“. Sonst nichts. Wer ablehnt, wird erst zum nächsten Termin wieder gefragt. Kontoseite entsprechend anpassen, auch die Aussage, dass kein GitHub-Name übernommen wird.

## 8. Dozentenansicht

Vier Bereiche statt acht Reiter, Eintrag „Kurs“ in der App-Leiste nur für den Dozenten:

1. **Vorbereiten:** nächster Termin, Ablaufplan, drei Aufgaben mit den meisten Schwierigkeiten, Startcheck.
2. **Unterricht:** wer hängt (neueste zuerst, mit Wartezeit, „Erledigt“), Stand der laufenden Aufgaben heute, Lager-Challenge, Beamer-Knopf.
3. **Kurs:** eine Zeile je Konto, eine Spalte je Termin; Programmieraufgaben x von y, Theorieübungen getrennt, letzte Aktivität, aktive Zeit, Versuche. Oben steht, wem am meisten bis 6 Aufgaben fehlt. Klick zeigt je Aufgabe: gelöst, Prüfläufe, aktive Zeit, Tipps, häufigster Fehler. Zweite Ansicht nach Aufgaben: Lösungsquote, Median Zeit, Median Prüfläufe. Konten heißen „Konto 07“ (fest je Konto); Namen nur auf Knopfdruck.
4. **Einstellungen:** Termine (Verschieben zieht auf Wunsch alle folgenden mit), Lösungsfreigabe, Kursgröße, Export.

Kopfzahlen: aktiv seit dem letzten Termin (x von Kursgröße), seit zwei Terminen nichts gelöst, noch nicht dabei.

Lösungen: ab Termin 05 alle ab dem nächsten Termin, spätestens eine Woche nach dem eigenen; 01 bis 04 bleiben offen. Ein Schalter je Termin gibt sie sofort frei.

Beamer-Modus auf Theorie und Programmieren: Leisten weg, große Schrift, ein Abschnitt je Ansicht, Pfeiltasten, keine Namen.

## 9. Termine 05 bis 11

Aufbau jeder Seite „Programmieren“: eine Liste mit 9 oder 10 Aufgaben. Mischung, Regeln und die Aufgaben selbst stehen in `briefing/aufgaben-konzept.md`. Kein Auftakt, kein „Prüf dich“, keine Lernstationen: Was erklärt werden muss, steht als „Kurz erklärt“ in der Aufgabe, die es braucht.

„Prüf dich: Theorie“ steht am Ende der Theorieseite.

| T | Theorie | Programmieren | Roboter | Wiederholt |
|---|---|---|---|---|
| 05 | Zweiersystem; Bilder sind Bits | `for`/`range`; aufsummieren; `if` im Rumpf | Pakete im Gang: zählen statt abschreiben | `while`, Vergleiche, `and` |
| 06 | Hexadezimal; eine Nachricht mit XOR verschlüsseln; Prüfbit | `range` mit Schritt; Schleife in Schleife | Halle Reihe für Reihe fegen, Muster malen | `for` mit Summe, `while`, `elif` |
| 07 | Ganze Zahlen und Überlauf; Kommazahlen | Funktionen mit Parametern; `return` | dem Roboter Wörter beibringen: `umdrehen()`, `reihe(n)` | Schleife in Schleife, `if` |
| 08 | Der Datentyp sagt, wie Bits gelesen werden; Prüfziffer | Zahl oder Text; lokale Namen; Rest mit `%` | Schilder lesen und sortieren | Funktionen, `while`, `elif` |
| 09 | Bauteile; Befehle; Sprung | Programm in Funktionen zerlegen; Zufall; Zahlenraten Start | Halle mit zufälligen Paketen | `while`, `return`, `%` |
| 10 | Speicher; Komprimieren | Zahlenraten in Stufen bis zum fertigen Spiel | Paket suchen mit „wärmer, kälter“ | alles aus 02 bis 09 |
| 11 | Zeichen sind Zahlen; Cäsar und warum er knackbar ist; Schlüssel | Text Zeichen für Zeichen; `ord`, `chr`; ver- und entschlüsseln; alle 26 Schlüssel probieren | Nachricht auf Schildern einsammeln und entschlüsseln | XOR, `%`, Funktionen, Schleifen, `if` |

Python neu in 11: `for zeichen in text`, `ord()`, `chr()`, Text anhängen mit `+`. In der Klausur nur zu lesen. Die Lesekarte `ord`/`chr` und „Zeichen sind Zahlen“ verlassen Termin 10.

**Kennungen:** unveränderte Aufgabe behält ihre `data-id`. Inhaltlich geänderte oder neue Aufgaben bekommen eine neue, in diesem Termin nie benutzte Kennung (`r-1` Roboter, `n-1` … neu, `u-…` Theorie). In V11 beginnen alle Kennungen mit `g-`, weil es V11 mit anderem Inhalt schon gab. Was nicht mehr gebraucht wird, wird gelöscht, nicht versteckt.

**Jede Code-Aufgabe** hat Vorlage, Lösung, Tests und mindestens zwei falsche Fassungen (`.falsch-n`), die die Tests ablehnen. Lösungen nur mit eingeführten Befehlen.

## 10. Termine 15 bis 22

Rahmentabellen mit 10 Aufgaben je Termin: `briefing/aufgaben-konzept.md`, Abschnitt „Zuschnitt für Termin 15 bis 22“. Beim Bau zusätzlich:

- **15:** neuer Roboterbefehl zum Messen (Hilfekarte in `kursbefehle.json`, als Kursbefehl gekennzeichnet).
- **16:** `zeile()` und `spalte()`; die 3D-Höhenkarte liegt als Lösung in `briefing/3d-proben/16.py`.
- **18 bis 21:** Schiffe versenken ist eine Kette. Jeder Termin bietet einen fertigen Zwischenstand zum Laden an. Roboteraufträge dürfen dasselbe Lager wiederverwenden.
- **21:** Testen, Erklären und eigener Ausbau werden selbst abgehakt; der Haken zählt.
- **22:** Klausurformen aus dem Vorrat im Aufgabenkonzept, auf der Theorieseite die Wahrheitstabelle mit 16 Zeilen.
- Theorieseiten bekommen Fragen, aber keine Programmieraufgaben.

## 11. Was nicht gebaut wird

Seiten für Termin 15 bis 22 (nur Plan), Ranglisten, Abzeichen, Chat, Vorgaben für Handys, ein Verlauf früherer Kurse.
