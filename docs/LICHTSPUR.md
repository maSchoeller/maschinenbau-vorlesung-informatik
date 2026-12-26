# Lichtspur

Die Challenge zu Termin 08: Zwei Fahrzeuge fahren gleichzeitig durch eine Halle, jedes zieht eine Mauer hinter sich her. Wer zuerst anstößt, verliert. Gelenkt wird mit einer Funktion `zug(vorn, links, rechts)`, die `"vor"`, `"links"` oder `"rechts"` zurückgibt. Freiwillig, zählt nicht im Fortschritt. Warum und wann: `briefing/wettbewerb-konzept.md`.

Seite: `site/werkzeuge/lichtspur.html`, Reiter „Lichtspur“ der Werkbank. `#turnier` öffnet gleich das Turnier.

| Datei | Aufgabe |
|---|---|
| `site/assets/py/lichtspur.py` | Regeln, Hallen, Hausprogramme, Prüfung auf Kursstoff, Fehlertexte |
| `site/assets/js/lichtspur-motor.js` | Rechenteil ohne Oberfläche: Python laden, Aufträge, Test gegen alle, Turnier, Plätze (`window.KursLichtspur`) |
| `site/assets/js/lichtspur.js` | Zeichnen und Bedienen: Üben, Turnier, Finale, Abgaben laden, Ergebnis speichern |
| `site/assets/css/lichtspur.css` | Gestaltung |

Die Wettbewerbsseite (`site/werkzeuge/wettbewerb.html`) benutzt denselben Rechenteil.

## Ablauf im Kurs

1. **Termin 08, am Ende:** Jemand fährt am Beamer von Hand gegen ein Hausprogramm („Selbst fahren“). Dann schreiben alle allein oder zu zweit ihr Programm.
2. **Bis Termin 09:** Abgeben über die Wettbewerbsseite (Konto und Kurscode). Zu zweit gibt eine Person ab.
3. **Rückfall ohne Konto:** Je Tischgruppe ein Programm, unter „Ohne Konto weitergeben“ mit „Programm kopieren“ oder „Link erstellen“ (Link braucht ein Konto). Beides wird vorher so geprüft wie im Turnier. Den Weg zum Dozenten legt der Kurs fest, die App hat dafür keine Funktion.
4. **Termin 09, am Anfang:** Der Dozent lädt die Abgaben (siehe „Wettbewerb“) oder nimmt Links und Programme unter „Turnier“ auf und drückt „Turnier starten“. Danach fahren zwei das Finale, der Kurs tippt vorher.

## Regeln

- Halle 20 mal 14 Felder, bis zu 14 Kisten, punktsymmetrisch: Beide Seiten haben dieselben Bedingungen. Die Nummer der Halle bestimmt sie vollständig.
- Beide ziehen gleichzeitig. Stoßen beide im selben Schritt an, ist es unentschieden und zählt halb.
- Eine ungültige Antwort heißt „vor“. Ein Programmabbruch verliert die Fahrt.
- Turnier: 2 bis 25 Programme, jeder gegen jeden, in Stufen von 5, 10, 10, 25 und 50 Fahrten je Paar (zusammen 100). Jedes Paar hat eigene neue Hallen, sonst entschieden nach der ersten Stufe fünf Hallen über alles. Vor jeder Stufe wird geschätzt, ob sie noch in 180 Sekunden passt. Läuft eine Stufe trotzdem über 225 Sekunden hinaus, wird sie verworfen. Nur vollständige Stufen zählen. Ist nach 360 Sekunden nicht einmal die erste fertig, bricht das Turnier ab und nennt die Nummer des langsamsten Programms in der Liste. Unter 25 Fahrten je Paar steht am Ergebnis, dass die Reihenfolge nur grob ist. Weniger als drei Prozentpunkte Abstand zum Ersten eines Platzes heißt gleicher Platz.
- Gerechnet wird in Blöcken von höchstens 10 Fahrten, Zeitgrenze je Block: 5 s und 2 s je Fahrt. Hängt ein Block, fährt jedes der beiden Programme allein in den Hallen dieses Blocks gegen „Weitblick“. Wer dort hängt, scheidet aus. Sonst geht das Paar zulasten dessen, der dort mehr als doppelt so lange gerechnet hat, bei weniger Unterschied zulasten beider. Wer so mit drei Gegnern belastet ist, die selbst noch dabei sind, scheidet auch aus. Ganz sicher ist diese Zuordnung nicht: Hängen mehrere Programme nur in manchen Paaren und sind sonst schnell, kann es einen Unbeteiligten treffen. Wer ausscheidet, verliert alle seine Fahrten, auch die schon gezählten (zwei Ausgeschiedene teilen ihr Paar). Hängt keins allein, zählt das Paar halb. Lässt sich Python nicht laden, bricht das Turnier ab.
- Bricht ein Programm unterwegs ab, steht das bei den Teilnehmern.
- Beim Üben läuft jeder Python-Code, mit Hinweis auf späteren Stoff. Im Turnier ist nur Stoff bis Termin 08 erlaubt, und `zug` darf nur einmal dastehen (sonst sind zwei Programme ohne Zeile `# Gruppe:` zusammengerutscht).
- Kursbefehle `weit(…)`, `gegner_vorn()` und `gegner_rechts()` gibt es nur hier. Die Seite sagt das dazu.

## Technik

- Der erste Aufruf lädt `lichtspur.py` über `KursPy.run` und meldet `_kc_lichtspur` im Worker an. Danach geht alles über `KursPy.rpcRaw`: JSON hinein, JSON heraus. Die Auftragsarten stehen im Kopf von `lichtspur.py`.
- Aufträge laufen nacheinander. Nach `KursPy.reset()` gibt es einen neuen Worker, die Seite lädt das Modul dann von selbst neu und wiederholt den Auftrag einmal. „Abbrechen“ startet Python neu, wenn der laufende Block nach zwei Sekunden noch rechnet. Überholte Aufträge (`gilt`) überspringt die Schlange, sonst wartet jeder ungeduldige Klick auf ein hängendes Programm die volle Zeitgrenze ab.
- Zeilen unter der Funktion laufen beim Start jeder Fahrt, Kursbefehle sehen dort schon die Startstellung. Ihre Ausgabe steht als „Beim Start“ da. Je Zug werden höchstens 20 Zeilen gezeigt.
- Endlosschleifen beendet `lichtspur.py` nach einer festen Zahl von Schritten. Rechnet Python trotzdem zu lange, startet die Seite den Worker neu.
**Speicherung.** Das eigene Programm liegt als Bearbeitungsstand `code:lichtspur` in der Lektion `demo` und folgt dem Konto. Turnierliste und Gruppenname bleiben im Browser (`kurs-lichtspur-turnier`, `kurs-lichtspur-gruppe`). Geladene Abgaben bleiben nur im Speicher der Seite und kommen nie in den Browserspeicher. Nach dem Laden wird auch die Liste nicht mehr gemerkt, ein Neuladen bringt die alte zurück.

**Das Repo ist öffentlich.** Der Code der Hausprogramme steht in `lichtspur.py` und ist damit auffindbar. Die Seite zeigt nur Name und Stil. Stärkere Gegner und Lösungswege gehören nicht ins Repo.

## Wettbewerb

Seite `werkzeuge/wettbewerb.html`, Reiter „Wettbewerb“ der Werkbank. Freiwillig. Abgeben braucht Konto, Kurscode und eine eigene Zustimmung.

| Route | wer | Zweck |
|---|---|---|
| `GET /api/wettbewerb` | angemeldet | eigener Stand: Fassungen, Name, eigenes Ergebnis |
| `POST /api/wettbewerb` | freigeschaltet | neue Fassung abgeben |
| `PUT /api/wettbewerb` | angemeldet | gewählte Fassung oder Name ändern |
| `DELETE /api/wettbewerb` | angemeldet | aufhören, alles löschen |
| `GET /api/dozent/wettbewerb` | Dozent | alle Abgaben mit Programm |
| `PUT /api/dozent/wettbewerb` | Dozent | öffnen, schließen, Name sperren, Ergebnis speichern |

**Wer sieht was.** Studierende sehen nur Eigenes, nie Namen, Programme oder Ergebnisse anderer. Der Dozent sieht Fantasiename, Programm und, falls das Konto beim Mitmachen ist, den Kursnamen. Der Kurs sieht am Beamer die Fantasienamen in der Teilnehmerliste und auf Platz 1 bis 3, Fahrten nur von Platz 1 bis 3. Fortschritt ohne Namen („Paar 12 von 300“), kein „Alle Plätze zeigen“.

**Ablauf für den Dozenten.**

1. Auf der Wettbewerbsseite unter „Turnier (Dozent)“ die Abgabe schließen.
2. „Zum Turnier“ öffnet `lichtspur.html?abgaben#turnier` und lädt die Abgaben. Sonst „Abgaben laden“ neben „Aufnehmen“. Was nicht antreten kann, wird nur gezählt. Mehr als 25: Die ersten 25 nach Zeit der Abgabe treten an.
3. „Turnier starten“. Bei geschlossener Abgabe wird das Ergebnis gespeichert, wer nicht angetreten ist, bekommt das so angezeigt. Ist die Abgabe am Ende noch offen, ist es ein Probelauf. Nach dem Schließen lässt er sich mit „Ergebnis speichern“ nachträglich speichern, außer seit dem Laden kam eine neue Fassung dazu.
4. Nach einem Neuladen zeigt „Ergebnis zeigen“ das gespeicherte Ergebnis wieder (Programme ohne Konto oder von Ausgestiegenen fehlen dort, die Seite sagt wie viele), solange die Abgabe geschlossen ist und die Fassungen dieselben sind. Ein neues Turnier ersetzt es.

## Prüfen

`app/skripte/tests/lichtspur.test.mjs` prüft Regeln, Fehlertexte, Einwurf und Plätze (mit System-Python) und die Turnierlogik mit nachgestelltem `auftrag` (ohne Python). `node skripte/pruefe-lichtspur.mjs <Adresse>` spielt die Seite im Browser durch, Konto, Teilen und Abgaben sind nachgestellt.
