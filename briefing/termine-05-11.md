# Feinentwurf: Termin 05 bis 11

**Überholt seit 25.12.2026:** Für die Aufgaben auf „Programmieren“ gilt [aufgaben-konzept.md](aufgaben-konzept.md). Die Theorieteile unten gelten weiter.

Gehört zu [umbau-22-termine.md](umbau-22-termine.md), dort stehen die Regeln. Hier steht, was in jedem Termin vorkommt, in dieser Reihenfolge. (H) heißt „zu Hause“, unter der Linie. Alles andere vor der Linie. Kennungen ohne Hinweis gibt es schon und bleiben unverändert. **neu** heißt: neue Aufgabe mit dieser Kennung.

## Für alle Termine

- **Lernstation** (`art="lernen"`): ein Konstrukt. Reihenfolge: ein lauffähiges Beispiel, dazu eine Vorhersage, dann Ausprobieren im Baustein, dann die Syntaxkarte. Höchstens 150 Wörter bis zum nächsten Bild, Baustein oder Editor, höchstens 350 insgesamt. Der Text kommt aus den bisherigen Programmierabschnitten der Theorieseite und wird gekürzt.
- **Titel nennen die Sache**, nicht die Form: „Pakete zählen“, nicht „Erste eigene Aufgabe: Pakete zählen“. Die Form zeigt ein Etikett.
- **Eigenes Programm:** Aufgabe ohne Plan. Zwei Sätze Auftrag, ein Beispiel mit Eingabe und Ausgabe, gestufte Tipps. Der dritte Tipp gibt das Gerüst.
- **Wahl:** drei Kontexte mit gleicher Ein- und Ausgabe, ein Satz Tests für alle.
- **Verweise** auf andere Stellen nur als Titel mit Link, nie mit Nummer.
- **Videos:** `vNN-theorie` bleibt beim passenden Theorieabschnitt. `vNN-python` steht in der ersten Lernstation, `vNN-beispiel` in der Lernstation, zu der das Beispiel gehört. Ein Video, dessen Inhalt nicht mehr vorkommt, fliegt raus.
- **Ablaufplan** (`<Dozent>`): vier Zeilen nach den Blöcken in `kurs.yaml`. Je Zeile höchstens 30 Wörter: was zeigen, welche Frage stellen, welche Aufgabe. Darunter „Wird es knapp“ mit höchstens zwei Streichungen. Keine Pausen.
- Bisherige Stationen, die unten nicht genannt sind, werden mit ihren Dateien gelöscht.

## 05 Zweiersystem, Bilder, Zählschleife

**Theorie**
1. Das Zweiersystem (`zweiersystem`), Baustein `byte`. Übung `tr-1` Umrechnen.
2. Bilder sind Bits (`bilder`), Baustein `byte` als Pixelzeile. Übung Pixelzeilen (bisherige Übung im Abschnitt) (H).
3. Prüf dich: Theorie (Fragen binaer-dezimal, dezimal-binaer, wie-viele-werte, bildspeicher).

**Programmieren**
1. Auftakt: Wert nach Neuzuweisung (`a = 5`, `b = a * 2`, `a = 1`, `print(b)`); „ab 16“ mit `>` oder `>=`; endet `while zahl != 0` bei 10 minus 4?; welche Zeile läuft bei `elif`.
2. Lernen: Genau so oft, `for` und `range`. Baustein `range`.
3. **neu `r-1` Der erste Auftrag.** Vorstellung des Roboters. In der Vorlage steht achtmal `vor()`, dann `nimm()`, viermal `vor()`, `ablegen()`; das läuft. Auftrag: dasselbe mit zwei Zählschleifen, höchstens 7 Zeilen.
4. **neu `n-1` Treppe in 3D.** Vorlage baut sechs Säulen aufwärts (Entwurf in lernkurve.md). Vorhersage: Wie viele, wie hoch? Auftrag: abwärts.
5. Lernen: Aufsummieren. Baustein `summe`, Video Pendelzeit.
6. `w-luecken` Wochenschritte.
7. Lernen: Auswählen im Rumpf, `if` ohne `else`. Baustein `summe` mit Zählen.
8. **neu `r-2` Pakete zählen.** Gang mit Paketen an wechselnden Stellen, der Roboter fährt durch und gibt die Anzahl aus. Zwei Welten gleicher Länge.
9. **neu `n-2` Zähl etwas aus deinem Leben.** Eigenes Programm mit Wahl (Bildschirmzeit über 3 Stunden, Läufe über 5 km, Spiele mit mehr als 7 Punkten): Anzahl, Grenze, Werte, dann zählen, wie viele darüber liegen.
10. Prüf dich: Programmieren (durchlaeufe, schleife, for-oder-while).

(H) `tr-2` Sparplan (Plan in Code). (H) **neu `n-3` Papier falten:** `while` aus Termin 04, wie oft falten bis 100 m; erst schätzen.

**Extra:** `tr-5` Wärmster Tag, `tr-7` Klausurauswertung, **neu `r-3`** Bis zur Wand (`while frei()`, Länge unbekannt, zwei Welten), `k-1` Bits einlesen, `k-2` Reiskörner.

Gezählt: 9.

## 06 Hexadezimal, XOR, Schleife in Schleife

**Theorie**
1. Hexadezimal (`hexadezimal`), Baustein `hexfarbe`. Übung Hexzahlen (bisherige Übung).
2. Eine Nachricht verschlüsseln (`xor`): Einstieg mit dem Wunsch, etwas geheim zu schicken, dann XOR als Mittel. Baustein `xorschrift`. Zwei Sätze zur Sicherheit: 5 Bit Schlüssel sind 32 Möglichkeiten, echte Verfahren nehmen 128 Bit und mehr. Ausblick auf Termin 11. Übung `w-bits`.
3. Fehler finden mit dem Prüfbit (`paritaet`). Übung Fehler im Feld (bisherige Übung) (H).
4. Prüf dich: Theorie (binaer-hex, hex-dezimal, farbe, fehler-im-feld, xor-verstehen).

**Programmieren**
1. Auftakt: Summe mit `for` lesen; `range(2, 5)` zählen; Zahl binär; Reihenfolge `elif`.
2. Lernen: Sprünge und rückwärts, die Schrittweite. Text zu Plan und Stoppwert nach texte.md, Neufassung 5.
3. `tr-3` Countdown (Fehler beheben).
4. Lernen: Schleife in Schleife. Baustein `doppelschleife`, Video Kino.
5. **neu `r-1` Halle fegen.** Drei Reihen, hin und zurück, dann eine Reihe weiter; jedes Feld wird blau. Reihen mit `for`, Weg mit `while frei()`. Zwei Welten mit verschiedener Breite.
6. `w-3d` Säulenreihe in 3D.
7. **neu `r-2` Deine Flagge.** Eigenes Programm mit Wahl: eine Flagge mit drei Streifen, waagrecht oder senkrecht, auf 6 mal 3 Feldern. Geprüft wird: alle Felder bemalt, drei Streifen, benachbarte Streifen verschieden.
8. Prüf dich: Programmieren (durchlaeufe, doppelschleife, abhaengige-schleife).

(H) `w-plan` Einmaleins-Tafel (Plan zeichnen). (H) `tr-5` Dosenpyramide.

**Extra:** `w-aufwand` Durchläufe zählen, `tr-7` Ausflugsbudget, **neu `r-3`** Schachbrett malen, `k-1`, `k-2`.

Gezählt: 9.

## 07 Ganze Zahlen, Kommazahlen, Funktionen

**Theorie**
1. Ganze Zahlen im Speicher (`ganze-zahlen`), Baustein Zahlenkreis. Übung `tr-1` Wertebereich und Überlauf.
2. Kommazahlen und ihre Genauigkeit (`kommazahlen`), Baustein `lupe`. Der Abschnitt `aufsummieren` geht gekürzt hier auf. **Fachlich korrigieren nach texte.md, Neufassung 1:** Python rundet, es schneidet nicht ab; der Fehler entsteht beim Runden jeder Zwischensumme. **neu `u-komma`** Übung: Welche Zahl passt genau, welche nicht (0.5, 0.1, 0.25, 0.3), was ergibt der Vergleich.
3. Prüf dich: Theorie (groesste-zahl, zaehler-ueberlauf, byte-vorzeichen, reste-summieren nach Neufassung).

**Programmieren**
1. Auftakt: Schleife in Schleife zählen; `range` rückwärts; `while` mit Zähler; XOR zweier Bits.
2. Lernen: Eigene Befehle, `def` und Aufruf ohne Parameter, gezeigt an `umdrehen()`.
3. **neu `r-1` Dreh dich um.** `umdrehen()` selbst schreiben, Paket holen und zurückbringen. Zwei Welten.
4. Lernen: Parameter. Baustein Funktionsmaschine.
5. **neu `r-2` Geh so weit.** `gehe(schritte)` schreiben und mit verschiedenen Werten benutzen, um drei Pakete einzusammeln. Programm läuft in zwei Welten.
6. Lernen: Etwas zurückgeben, `return`. Video Fahrenheit. Der Unterschied zu `print` an einem Beispiel.
7. `w-luecken` Spielstand.
8. **neu `n-1` Was kostet der Ausflug?** Eigenes Programm mit Wahl (Bowling, Kletterhalle, Fahrradverleih): Funktion `preis(grund, stueck, anzahl)`, ab 10 Stück ein Zehntel weniger auf alles. Hauptprogramm liest ein und gibt aus.
9. Prüf dich: Programmieren (print-oder-return, datentyp-bestimmen, hin-und-zurueck).

(H) `w-trace` Funktionsaufruf verfolgen (Code lesen). (H) `zeit` (bisherige Code-Übung der Theorieseite, zieht hierher). (H) `tr-3` Passt die Summe (Fehler beheben).

**Extra:** `w-hin-zurueck`, `tr-6` Stromtarif, `tr-7` Museumskasse, `k-1`, `k-2`.

Gezählt: 9.

## 08 Datentypen, Prüfziffer, Zahl oder Text

Einstieg und Ziele nach texte.md, Neufassung 3. 3D nur noch beim Programmieren.

**Theorie**
1. **neu gefasst `lesarten`:** Der Datentyp sagt, wie Bits gelesen werden. Dasselbe Byte als Zahl, als Zahl mit Vorzeichen, als Grauwert, als Buchstabe. **Neuer Baustein `lesarten`:** acht Schalter, vier Lesarten nebeneinander. Buchstaben nur als Ausblick auf Termin 11. **neu `u-lesarten`** Übung zum Zuordnen.
2. Prüfziffern (`pruefziffer`). „Rest beim Teilen“ in zwei Sätzen ohne Python einführen. Übung Zahlendreher (bisherige Übung) (H).
3. Prüf dich: Theorie (pruefziffer-rechnen, dazu drei neue Fragen zu Lesarten und Rest).

**Programmieren**
1. Auftakt: Aufruf mit Parameter lesen; `return` oder `print`; Bedingung mit `and`; `while` zählen.
2. Lernen: Zahl oder Text. Baustein `umwandler`, Video „Zahl oder Text?“ (`v08-theorie`) und `v08-python`.
3. `tr-3` Bonus zu den Punkten (Fehler beheben).
4. Lernen: Namen, die nur in der Funktion gelten. Baustein `raeume`.
5. `w-trace` Zwei Plätze für einen Namen.
6. Lernen: Rest, `True` und `False`. Baustein `kette`, Video Fingerspiel.
7. **neu `r-1` Schilder sortieren.** Auf Schildern stehen Zahlen als Text. Bei gerader Zahl nimmt der Roboter das Paket mit, sonst lässt er es stehen. Eigene Funktion `ist_gerade(zahl)`. Zwei Welten.
8. `w-3d` Schraube in 3D (`w-bezeichnung` bleibt ungezählt dabei).
9. `tr-5` Gerecht teilen. Eigenes Programm.
10. Prüf dich: Programmieren (typ-vergleich, eingabe-ist-text, gleicher-name, funktion-ruft-funktion).

(H) `tr-2` Gerade Zahlen zählen (Plan in Code). (H) `tr-4` Schaltjahr (`and`, `or` aus Termin 03).

**Extra:** Prüfziffer als Funktion (`w-pruefziffer`, `w-ist-gueltig`), `tr-6` Bonuskarte, `tr-7` Wecker, `k-1`, `k-2`.

Gezählt: 9.

## 09 Rechner, Befehle, Zufall

**Theorie**
1. Die Bauteile eines Rechners (`bauteile`), Baustein `bauteile`. Übung `w-bauteile`.
2. Wie ein Prozessor einen Befehl abarbeitet (`befehle`), Baustein `spielzeug`. Übung `w-spielzeug`.
3. Eine Schleife im Prozessor (`sprung`). Bisherige Übung (H).
4. Prüf dich: Theorie (wo-laeuft, strom-aus, befehl-schritte, spielzeug-rechnen, sprung-wozu).

**Programmieren**
1. Auftakt: `%` und gerade; lokaler Name; Funktion mit Rückgabe; `int` und Text.
2. Lernen: Zufall mit `random`.
3. **neu `r-1` Saugroboter.** In jedem Schritt würfelt er: 1 dreht nach links, 2 nach rechts, sonst fährt er vor, wenn frei ist (`elif frei()`). Jedes Feld wird gefärbt. 200 Schritte mit `for`, Halle 6 mal 4. (Dreht er nur an der Wand, fährt er immer nur am Rand entlang. Das ist eine gute Vorhersagefrage.) Geprüft mit festen Startwerten: stößt nie an, färbt genug Felder, dreht in beide Richtungen.
4. Lernen: Ein Programm in Funktionen zerlegen. Baustein `zerlegen`, Video Getränkeautomat.
5. `tr-4` Einkauf zerlegen.
6. Lernen: Zahlenraten, Teil 1. `w-luecken` Ein Tipp in eigener Station danach.
7. **neu `n-1` Der Zufall entscheidet.** Eigenes Programm mit Wahl (Essen, Film, Ausrede): `antwort(zahl)` gibt einen von drei eigenen Texten zurück, das Hauptprogramm würfelt so oft wie gewünscht.
8. Prüf dich: Programmieren (zerlegen-preis, tipp-bewerten, anteil-sechsen).

(H) `w-hauptplan` Schere, Stein, Papier (Plan zeichnen). (H) `tr-5` Münzwurf-Duell.

**Extra:** `w-fair` Ist der Würfel fair?, `w-wuerfel` Würfelraten, `tr-6` Tombola, `tr-7` Pasch, `k-1` Hoch ohne Mal.

Gezählt: 9.

## 10 Speicher, Komprimieren, Zahlenraten fertig

„Zeichen sind Zahlen“, Baustein `zeichen`, Karte `ord`/`chr` und die Fragen code-eines-buchstabens, wie-viele-zeichen gehen nach Termin 11.

**Theorie**
1. Schnell oder groß: der Speicher (`speicher`), Baustein `treppe`. **neu `u-groessen`** Übung (Größenteil von `tr-1`).
2. Komprimieren hat Grenzen (`komprimieren`). Übung Lauflänge (bisherige Übung) (H).
3. Prüf dich: Theorie (schnell-und-klein, fotos-auf-dem-stick, kuerzere-dateien, eine neue Frage zu Hex oder Bits).

**Programmieren**
1. Auftakt: Zufallszahl zwischen; Funktion mit Rückgabe; `while` Abbruch; Rest.
2. Lernen: Raten, bis es stimmt. Mit dem typischen Fehler „Zufallszahl in der Schleife“ als Vorhersage.
3. `w-stufe2`.
4. Lernen: Versuche zählen, Baustein `halbieren`.
5. `w-stufe3`.
6. **neu `r-1` Wärmer, kälter.** Auf jedem Feld steht ein Schild mit der Entfernung zum Paket. Wird die Zahl nach einem Schritt größer, dreht der Roboter um. `while` mit `int(lies())`. Drei Welten: Paket vorn, hinten, direkt daneben.
7. Lernen: `while` mit zwei Gründen zum Aufhören, „Noch einmal?“. Video „Dein Spiel“.
8. `w-stufe4` Dein Spiel. Eigenes Programm mit Wahl der Ausgestaltung.
9. Prüf dich: Programmieren (zufallszahl-im-spiel, halbieren, zweiter-tipp).

(H) `tr-3` Dein Spiel verfolgen (Code lesen, zählt jetzt). (H) `tr-5` Kopfrechentrainer (zählt jetzt).

**Extra:** `w-raet` Der Rechner rät, `w-ausbau-a`, `w-ausbau-b`, `tr-6` Würfeln bis zur Gefahr, `tr-7` Bankautomat.

Gezählt: 8.

## 11 Geheimbotschaften (neu, Kennung V11)

Alle Kennungen beginnen mit `g-`, auch Stationen, Abschnitte und Quizze (`v11-g-theorie`, `v11-g-auftakt`, `v11-g-praxis`), weil V11 früher anderen Inhalt hatte. Nur Großbuchstaben A bis Z, Leerzeichen bleiben stehen, keine Umlaute.

Roter Faden: Eine verschlüsselte Nachricht hängt am Anfang des Termins. Am Ende kann sie jede und jeder selbst lesen. Sie lautet `HPC OLD WTPDE VLYY ACZRCLXXTPCPY` (Schlüssel 11: WER DAS LIEST KANN PROGRAMMIEREN). Klartext und Schlüssel stehen nirgends auf der Seite, auch nicht in Tipps. Die Videos benutzen eine andere Nachricht (GUT GEMACHT, Schlüssel 7), Beispiele auf den Seiten also auch nicht die 11.

**Theorie**
1. Zeichen sind Zahlen (`g-zeichen`), Baustein `zeichen` aus Termin 10. Wiederholt: ein Byte, Lesarten, Hex. **`g-codes`** Übung.
2. Verschieben: die Cäsar-Verschlüsselung (`g-caesar`). **Neuer Baustein `scheibe`:** zwei Alphabete auf einer drehbaren Scheibe, ziehbar und mit Tasten bedienbar, dazu ein Text, der sich mitändert. **`g-scheibe`** Übung: von Hand ver- und entschlüsseln.
3. Knacken und Schlüssel (`g-schluessel`): 25 Schlüssel sind schnell probiert; der häufigste Buchstabe verrät viel. Rückgriff auf XOR aus Termin 06: Mit einem zufälligen Schlüssel, der so lang ist wie die Nachricht und nur einmal benutzt wird, hilft Durchprobieren nicht mehr. (Bleiben die Leerzeichen stehen, sieht man weiterhin die Wortlängen. Das ist eine gute Frage an die Gruppe.) Offene Frage: Wie kommt der Schlüssel zum Empfänger? (2. Semester.)
4. Prüf dich: Theorie (5 Fragen).

**Programmieren**
1. Auftakt: `26 % 26` und `28 % 26`; Funktion mit Rückgabe; `for` zählen; XOR.
2. Lernen: Text Zeichen für Zeichen, `for zeichen in text`, Text anhängen mit `+`.
3. **`g-r1` Botschaft einsammeln.** Auf jedem Schild ein Zeichen; der Roboter fährt den Gang ab, hängt an und gibt die ganze Nachricht aus. Zwei Welten.
4. Lernen: `ord()` und `chr()`.
5. **`g-1` Ein Buchstabe weiter.** Funktion `verschiebe(zeichen, schluessel)`, Lücken. Am Z geht es bei A weiter (`%`).
6. **`g-2` Verschlüsseln.** Ganzer Text, Leerzeichen bleiben. Nutzt `verschiebe`, das in der Vorlage steht.
7. **`g-3` Geknackt.** Alle Schlüssel von 1 bis 25 durchprobieren und ausgeben; die Nachricht vom Anfang lesen; Schlüssel eintragen.
8. **`g-4` Deine Botschaft.** Eigenes Programm: fragt nach v oder e, Text und Schlüssel, ver- oder entschlüsselt. Danach Nachrichten mit dem Nachbarn tauschen.
9. Prüf dich: Programmieren (3 Fragen).

(H) **`g-5`** Buchstaben zählen (Plan in Code): Wie oft kommt ein Buchstabe im Text vor. (H) **`g-6`** Löffelsprache: aus jedem Selbstlaut wird Selbstlaut, „lew“, Selbstlaut; ohne Plan.

**Extra:** **`g-r2`** Verschlüsselte Schilder (sammeln und entschlüsseln), **`g-7`** Bits mit XOR verschlüsseln (Text aus 0 und 1, gleich lang), **`g-8`** Schlüssel automatisch finden (der Text mit den meisten E gewinnt), **`g-9`** Schlüsselwort statt Schlüsselzahl.

Gezählt: 9.

## Neue Videos

| Datei | Inhalt | Länge |
|---|---|---|
| `v11-geheim-theorie` | Zeichen als Zahlen, Verschieben, warum es knackbar ist | rund 3 Minuten |
| `v11-geheim-python` | Text durchgehen, `ord`, `chr`, Funktion `verschiebe` | rund 3 Minuten |
| `v05-roboter` | Roboter kennenlernen: Befehle, Welt, Schleife statt Abschreiben | rund 2 Minuten |

Bis sie da sind, steht dort kein Platzhalter.

`v11-geheim-python` zeigt die fertige Funktion `verschiebe` und die Schleife zum Verschlüsseln, also die Lösung von `g-1` und `g-2`. Es steht deshalb nicht in der ersten Lernstation, sondern hinter `g-4` als „Zum Nachschauen“.
