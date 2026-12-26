# Lichtspur

Die Challenge zu Termin 08: Zwei Fahrzeuge fahren gleichzeitig durch eine Halle, jedes zieht eine Mauer hinter sich her. Wer zuerst anstößt, verliert. Gelenkt wird mit einer Funktion `zug(vorn, links, rechts)`, die `"vor"`, `"links"` oder `"rechts"` zurückgibt. Freiwillig, zählt nicht im Fortschritt. Warum und wann: `briefing/wettbewerb-konzept.md`.

Seite: `site/werkzeuge/lichtspur.html`, Reiter „Lichtspur“ der Werkbank. `#turnier` öffnet gleich das Turnier.

| Datei | Aufgabe |
|---|---|
| `site/assets/py/lichtspur.py` | Regeln, Hallen, Hausprogramme, Prüfung auf Kursstoff, Fehlertexte |
| `site/assets/js/lichtspur.js` | Zeichnen und Bedienen: Üben, Turnier, Finale |
| `site/assets/css/lichtspur.css` | Gestaltung |

## Ablauf im Kurs

1. **Termin 08, am Ende:** Jemand fährt am Beamer von Hand gegen ein Hausprogramm („Selbst fahren“). Dann schreiben alle allein oder zu zweit ihr Programm.
2. **Bis Termin 09:** Je Tischgruppe ein Programm. „Programm kopieren“ geht ohne Konto, „Link erstellen“ mit. Beides wird vorher so geprüft wie im Turnier. Den Weg zum Dozenten (Mail, Moodle, Chat) legt der Kurs fest, die App hat dafür keine Funktion.
3. **Termin 09, am Anfang:** Der Dozent nimmt vorher am selben Gerät alle Links und Programme unter „Turnier“ auf einmal auf (die Liste bleibt dort gespeichert, was nicht klappt, bleibt im Feld stehen). Im Raum drückt er „Turnier starten“. Danach fahren die zwei Besten das Finale, der Kurs tippt vorher.

## Regeln

- Halle 20 mal 14 Felder, bis zu 14 Kisten, punktsymmetrisch: Beide Seiten haben dieselben Bedingungen. Die Nummer der Halle bestimmt sie vollständig.
- Beide ziehen gleichzeitig. Stoßen beide im selben Schritt an, ist es unentschieden und zählt halb.
- Eine ungültige Antwort heißt „vor“. Ein Programmabbruch verliert die Fahrt.
- Turnier: 2 bis 8 Programme, jeder gegen jeden in denselben neuen Hallen, 25 bis 100 Fahrten je Paar (so viele, wie in etwa 90 Sekunden passen). Weniger als drei Prozentpunkte Abstand zum Ersten eines Platzes heißt gleicher Platz. Bricht ein Programm unterwegs ab, steht das bei den Teilnehmern.
- Beim Üben läuft jeder Python-Code, mit Hinweis auf späteren Stoff. Im Turnier ist nur Stoff bis Termin 08 erlaubt, und `zug` darf nur einmal dastehen (sonst sind zwei Programme ohne Zeile `# Gruppe:` zusammengerutscht).
- Kursbefehle `weit(…)`, `gegner_vorn()` und `gegner_rechts()` gibt es nur hier. Die Seite sagt das dazu.

## Technik

- Der erste Aufruf lädt `lichtspur.py` über `KursPy.run` und meldet `_kc_lichtspur` im Worker an. Danach geht alles über `KursPy.rpcRaw`: JSON hinein, JSON heraus. Die Auftragsarten stehen im Kopf von `lichtspur.py`.
- Aufträge laufen nacheinander. Nach `KursPy.reset()` gibt es einen neuen Worker, die Seite lädt das Modul dann von selbst neu und wiederholt den Auftrag einmal. Überholte Aufträge (`gilt`) überspringt die Schlange, sonst wartet jeder ungeduldige Klick auf ein hängendes Programm die volle Zeitgrenze ab.
- Zeilen unter der Funktion laufen beim Start jeder Fahrt, Kursbefehle sehen dort schon die Startstellung. Ihre Ausgabe steht als „Beim Start“ da. Je Zug werden höchstens 20 Zeilen gezeigt.
- Endlosschleifen beendet `lichtspur.py` nach einer festen Zahl von Schritten. Rechnet Python trotzdem zu lange, startet die Seite den Worker neu.
- Das eigene Programm liegt als Bearbeitungsstand `code:lichtspur` in der Lektion `demo` und folgt dem Konto. Turnierliste und Gruppenname bleiben im Browser (`kurs-lichtspur-turnier`, `kurs-lichtspur-gruppe`).

**Das Repo ist öffentlich.** Der Code der Hausprogramme steht in `lichtspur.py` und ist damit auffindbar. Die Seite zeigt nur Name und Stil. Stärkere Gegner und Lösungswege gehören nicht ins Repo.

## Prüfen

`app/skripte/tests/lichtspur.test.mjs` prüft Regeln, Fehlertexte, Einwurf und Plätze (mit System-Python). `node skripte/pruefe-lichtspur.mjs <Adresse>` spielt die Seite im Browser durch, ohne API.
