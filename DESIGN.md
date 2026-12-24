# Seitenstruktur und Gestaltungsregeln

Gilt für alle 22 Termine und die Seiten der Lern-App. Ziel: ruhig, übersichtlich, DHBW-Stil. Erklärtext steht frei auf der Seite, alles zum Bedienen und Nachschlagen liegt in einer Karte (Umbau 2026-12-24, Regeln 1, 2, 6 und 20 bis 22). Geprüft gegen Apples Human Interface Guidelines (Review vom 01.12.2026); Regeln 4, 6, 9, 11 und 16 bis 19 stammen daraus.

## Seitenstruktur pro Termin

Jeder Termin hat zwei Seiten:

**Erklärvideos:** 2–3 pro Termin (je ca. 3 Min, mit Untertiteln): eines auf der Theorieseite, Python-Werkzeug und vorgerechnetes Beispiel auf der Programmieren-Seite (an der jeweiligen Station). Fehlt eine Datei, erscheint „Video folgt“.

**Namen (Umbau 2026-12, `briefing/umbau-22-termine.md`):** Die zwei Seiten heißen **Theorie** und **Programmieren**. Aufgaben sind **Im Termin**, **Zu Hause** oder **Extra** (freiwillig, am Ende). „Teil A“, „Teil B“, „Training“, „Knobelaufgabe“, „Labor“, „Lerneinheit“ und „Vertiefung“ stehen nicht in der Oberfläche (im Fließtext von Termin 01 bis 04 bleiben sie). Intern bleiben Dateinamen (`vXX-labor.html`), Bausteinnamen (`<Lerneinheit>`, `<Labor>`) und die Buchstaben A, B, K.

### 1. Theorie `lektionen/vXX-<thema>.html` – verstehen
Lineares Lesestück wie ein gutes Lehrbuchkapitel.
1. Warum? – Hook
2. Theorie – Video, Explorables, Lesetext
3. Ausprobieren – Vorhersagen und gezählte Übungen (`<Uebung>`) direkt im Text
4. Prüf dich – Quiz im Klausurformat
5. Deep Dive (freiwillig, eingeklappt)
Layout: eine Spalte, Kopfzeile wie beim Programmieren. Die Abschnittsliste steht hinter „2/6“ in der Kopfzeile, daneben Pfeile zum vorigen und nächsten Abschnitt; kein dauerhaftes Inhaltsverzeichnis. Text, Karten, Tabellen und Videos teilen sich eine Spalte von 48rem (768 px), zentriert auf hellgrauem Grund.
Am Ende ein kurzer Abschnitt mit allen Videos des Termins, dann „Weiter zum Programmieren →“. Ablaufpläne für Dozierende (`<Dozent>`) stehen **nicht** auf der Seite, sondern nur in `dozent.html`.

### 2. Programmieren `lektionen/vXX-labor.html` – selbst programmieren
Arbeitsumgebung wie eine IDE: immer **eine Aufgabe** im Blick statt einer langen Seite.
- Im Termin: Auftakt, Syntax-Karten, vorgerechnetes Beispiel, Lernen, Üben, Anwenden (`art` an der Station)
- Zu Hause: gestufte Aufgaben (1 bis 4 Sterne), alter Stoff, eine Klausur-Aufgabe
- Extra: freiwillig, zählt nirgends

Layout (Desktop und Tablet): eine Kopfzeile (48 px: Menü ☰, Termin, Theorie | Programmieren, „5/8“ Aufgabenliste, Pfeile, „Befehle“), darunter eine Arbeitsfläche in fester Höhe. Die Seite selbst rollt nicht.
- Stationen mit Arbeitsfeld (Code, Klausur, Plan, Ordnen, Lücken, Verfolgen): zwei Spalten mit ziehbarem Teiler (0, 40, 60 %, je Gerät gemerkt), links Auftrag, rechts Knopfleiste (Prüfen zuerst), Editor und Ausgabe; jede Spalte rollt für sich. Unter 700 px nutzbarer Breite untereinander.
- Lernstationen, Videos, Merken-Karten: eine Spalte von 48rem auf hellgrauem Grund, wie auf der Theorieseite.
- Aufgabenliste, App-Leiste und Befehls-Bibliothek öffnen als Überlagerung. Gruppen der Liste: Im Termin · Zu Hause weiter · Extra, mit Status (Symbole) und Sternen, ohne Minutenangaben.
- Offene Bildschirmtastatur: Kopf, Titel und Ausgabe weichen, über der Tastatur eine Zeichenzeile.
- Eingaben für `input()`: Nur wenn der Code `input()` enthält, steht unter der Knopfleiste die Zeile „Eingaben“ mit der Segment-Steuerung (Terminal · Vorab) ; bei „Vorab“ darunter das Feld (eine Eingabe pro Zeile). Im Terminal tippt man direkt hinter der Aufforderung in der Ausgabe.
- Knopfleiste: Prüfen · Ausführen · Schritt für Schritt · Tipp · Zurücksetzen (nur wenn der Code vom Ausgangsstand abweicht); „Musterlösung ansehen“ bleibt ein ruhiger Link. „Prüfen“ ist der rote Hauptknopf, bis die Aufgabe gelöst ist. Das Kurzergebnis steht in der Leiste (role="status"). Prüfen, Ausführen und Meldungen verschieben nichts.
Das Tutor-Panel öffnet aus dem Menü und liegt über der Fläche; seine linke Kante ist ziehbar.
Jede Aufgabe hat einen Anker (`#a-werkzeugkasten`, `#t-3` …) – Deep-Links und Zurück-Taste funktionieren.

**Beamer-Modus** (beide Seiten): `?beamer=1` oder „Beamer“ im Menü; ein Abschnitt bzw. eine Station je Ansicht, Schrift 27 px auf 1920 × 1080, Pfeiltasten oder Tippen am Rand, Esc beendet. Keine Namen, kein persönlicher Fortschritt.

## Gestaltungsregeln

1. **Höchstens eine Rahmen-Ebene.** Keine Karte in einer Karte, keine Box in einer Box. Abschnitte trennt Weißraum und eine Überschrift, nicht ein Rahmen. Felder, Knöpfe, Tabellen und der Code-Block innerhalb einer Karte sind keine zweite Ebene.
2. **Karte = etwas zum Bedienen oder Nachschlagen.** Auf den Terminseiten gibt es sechs Arten: Vorhersage, Ausprobieren, Übung, Frage (rotes Symbol: hier tust du etwas) und Merken, Video (graues Symbol: hier schlägst du nach). Erklärtext, Hinweise, Tabellen und Schaubilder stehen frei auf der Seite. Auf den übrigen Seiten bleiben Karten anklickbaren Dingen vorbehalten (Warm-up-Aufgaben, Programme der Werkbank); Listen mit Knöpfen darin (Lernpfad) sind Zeilen mit Trennlinie.
3. **Genau drei Hinweis-Typen**: Merke · Achtung · Warum muss ich das wissen? – jeweils linke Linie (3 px) + sehr heller Hintergrund, kein umlaufender Rahmen, kein Schatten.
4. **Eine Farbe, eine Bedeutung.** Rot = Marke, aktiver Zustand, ein primärer Knopf pro Bereich, Akzentlinien, „Jetzt dran“. Links stehen in Textfarbe mit roter Unterstreichung, Abschnittsnummern grau. Erfolg = Grün, Fehler = `--k-bad` immer mit Symbol (nie nur Farbe). Zerstörende Knöpfe (Löschen) tragen die Fehlerfarbe als Text (`k-btn--gefahr`), nie gefüllt.
5. **Keine Emojis; Icons nur als SVG aus dem zentralen Sprite** (`assets/img/icons.svg`, Nutzung per `<use href=…#i-…>` oder `KIcon()` aus `assets/js/icons.js`; Raster 24, Strich 1.75, `currentColor`, `aria-hidden`, Text daneben bleibt). Keine Deko-Icons.
6. **Typografie: sechs Rollen**, nur über die Variablen in `dhbw-base.css`: Seitentitel `--fs-xl` (32 px), Abschnitt `--fs-lg` (24), Unterabschnitt `--fs-md` (18), Fließtext `--fs-text` (17), Bedienung `--fs-sm` (15), Fußnote `--fs-xs` (13). **Kleinste Textgröße 13 px**; feste Größen nur für Beschriftungen in SVG-Grafiken. Großbuchstaben mit Sperrung nur für Gruppenköpfe von Listen und das Termin-Label über dem Titel. Zeilenlänge: eine Spalte von 48rem, rund 90 Zeichen. Nichts auf der Seite ist breiter als der Text, auch Video, Code und Bausteine nicht.
7. **Abstände**: zwischen Abschnitten 64 px, zwischen Blöcken 24 px. Kein Abschnitt beginnt mit einer Liste von Badges.
8. **Code** ist der einzige dunkle Block. Jeder Codeblock und jeder Editor hat oben rechts einen **Kopieren-Knopf** (Symbol + „Kopieren“ → „Kopiert“ mit Haken-Icon, per aria-live angesagt). Optional Sprach-Label „Python“.
9. **Knöpfe**: primär (rot gefüllt) höchstens einer pro Bereich, sonst sekundär (`k-btn--ghost`: neutrale Kontur in Textfarbe) oder Textlink.
10. **Nummerierung**: Abschnitte ja (1, 2, 3), Unter-Nummern (3.1, 3.2) nein.
11. **Desktop und Tablet prüfen** (1440 × 900 und 1024 × 768, kein Handy): ohne horizontales Scrollen; bei Touch und unter 1100 px Bedienelemente ≥ 44 px, sonst ≥ 32 px.
16. **Farben nur als Rollen.** Alle Farbwerte stehen in `site/assets/css/dhbw-base.css` (Abschnitt Farben) als Rollen mit heller und dunkler Variante: `--text`, `--k-muted`, `--text-sec`, `--surface`, `--grund` (Seite der Termine), `--karte`, `--karte-fuss`, `--flaeche-hoch` (Menüs, Dialoge, Popover), `--flaeche-leise`, `--k-line`, `--border`, `--red`, `--akzent-text`, `--k-ok`/`--k-bad`/`--k-warn`/`--k-info` mit `-bg`, `--code-*`. Andere Dateien benutzen nur diese Variablen; eigene Farbvariablen (z. B. Zuordnungsfarben in `v05.css`) brauchen einen Block für die dunkle Darstellung. Prüft `app/skripte/tests/design.test.mjs`.
17. **Dunkle Darstellung: Automatisch, Hell oder Dunkel.** Standard ist „Automatisch“ (folgt `prefers-color-scheme`). Der Knopf „Darstellung“ rechts in der Kopfzeile übersteuert das je Gerät (`<html data-theme="light|dark">`, `app/public/app/darstellung.js`); die dunklen Werte stehen in `dhbw-base.css` zweimal gleich (automatisch und per Schalter, der Selbsttest prüft das). Druck bleibt hell. Code bleibt in beiden Darstellungen dunkel. Grafiken (`<img>`, außer Fotos) stehen im Dunkeln auf weißem Papier; wer das nicht will, setzt `class="k-ohne-papier"`. Neue Grafiken mit festen Farben deshalb mit weißem oder transparentem Grund anlegen.
18. **Systemeinstellungen beachten**: „Bewegung reduzieren“ (Animationen auf Endzustand, Ladeanzeige ausgenommen), „Kontrast erhöhen“ (`prefers-contrast: more`: kräftigere Linien und Sekundärtext), Windows-Kontrastdesigns (`forced-colors`: Masken-Symbole in `CanvasText`, Balken mit Rahmen). Neue Masken-Symbole in die Liste am Ende von `kurs.css` aufnehmen.
19. **Rückmeldung in der Oberfläche**, nicht in Browser-Dialogen (`alert`, `confirm`): Meldung unten links (`melde()` in `app/public/app/kern.js`), bei Rückgängig-fähigen Aktionen mit „Rückgängig“.
20. **Aufbau einer Karte** (`.k-karte` in `kurs.css`, Markup aus `app/src/lib/mdx/bausteine.mjs`): Kopf mit Symbol, Art und Titel, rechts Nebeninfo (Sterne, Status, Punkte). Darunter der Inhalt. Unten der Fuß: links die Rückmeldung, rechts die Knöpfe. Der Fuß hat seinen Platz von Anfang an, damit beim Antworten nichts springt.
21. **Tabellen sind so breit wie ihr Inhalt**, nicht wie die Seite: weißer Grund, eine dünne Kontur, helle Kopfzeile. Bits stehen in gleich breiten Spalten, Einsen sind hell getönt, eine Linie trennt die Vierergruppen.
22. **Übungen in freier Reihenfolge.** Alle Felder sind sofort sichtbar, ein Knopf „Prüfen“ (auch Enter) bewertet, was ausgefüllt ist. „Tipp“ hilft beim aktuellen Feld und wird nach zwei Fehlversuchen zu „Lösung“; sind die Lösungen gesperrt, bleibt es beim Tipp. „Von vorn“ ist da, sobald etwas eingetragen ist. Ändert man ein Feld, verliert es seine Bewertung. Ergebnisse, die etwas verraten, stehen erst nach der richtigen Antwort da.
23. **Bausteine zum Ausprobieren** bestehen aus denselben Bedienteilen (`.b-…` in `kurs.css`), in `vNN.css` steht nur, was es nur dort gibt. Reihenfolge in der Karte: Einstellungen in einer Zeile, darunter Schaubild oder Programm, im Fuß links die Rückmeldung (ein Satz, zugleich die Ansage) und rechts die Knöpfe. Ein dunkler Hauptknopf je Baustein, Rot nur für das, was gerade an oder dran ist. Rahmen sind 1 px stark. Platz für alles, was erst später erscheint, ist von Anfang an da. Der Startzustand verrät nie die Antwort auf die Vermutungsfrage.

## Didaktische Regeln für Code

12. **Jeder angezeigte Python-Code ist ausführbar** – auch Syntax-Karten, Beispiele im Lesetext und Bibliothekseinträge: Editor mit Highlighting und Autovervollständigung, „Ausführen“, „Zurücksetzen“, „Schritt für Schritt“, Kopieren. Einzelne Ausdrücke zeigen ihr Ergebnis wie in der Python-Konsole (`int("42")` → `42`). Enthält der Code `input()`, fragt das Programm wie in einem Terminal: Die Frage erscheint in der Ausgabe, die Antwort wird direkt dahinter getippt (Enter). Ein Umschalter bietet stattdessen „vorab eintragen“ (Feld für die Eingaben, je Gerät gemerkt). Aufbau (Lerneinheit, Labor, Werkbank gleich): alle Bedienelemente in einer Leiste über dem Code, darunter Code und Ausgabe je zur Hälfte nebeneinander (schmaler als 720 px: Ausgabe mit fester Höhe darunter). Die Ausgabe hat ihren Platz von Anfang an, die Hinweiszeile unter dem Code ist immer gleich hoch: Beim Klicken, Markieren und Ausführen verschiebt sich nichts. Kein Menü „Mehr“ für einen einzelnen Befehl. Erklärungen beim Überfahren mit der Maus sind standardmäßig aus (Konto → Code-Editor), Signaturhilfe erscheint nur beim Tippen. Nicht ausführbar sind nur Ausgaben, Tracebacks und Pseudocode/Programmablaufpläne – sie tragen `data-run="no"`.
13. **Kein Code vor seiner Einführung.** Eine Lerneinheit zeigt nur Python-Konstrukte, die laut Python-Strang (KONZEPT.md) bis zu diesem Termin eingeführt sind. Braucht die Theorie trotzdem ein neues Konstrukt, gilt eins von dreien: (a) abstrakt bleiben (Worte, Grafik, Animation statt Code), (b) das Konstrukt in ein, zwei Sätzen kurz einführen, (c) auf die Labor-Station verlinken, an der es eingeführt wird („Das schauen wir uns im Labor genauer an →“). Fremde Module und noch nicht eingeführte Konstrukte (z. B. `def`, `struct`, Schleifen vor V06) gehören höchstens in den Deep Dive, dort mit Hinweis.
14. **Mechanismen sichtbar machen.** Wo ein Ablauf im Rechner passiert (Speicher, Zuweisung, Verzweigung, Schleife, Funktionsaufruf und Aufrufstapel, Listen und Referenzen), zeigt eine kleine schrittweise Animation oder der Schritt-für-Schritt-Visualisierer, was passiert. Lieber eine anschauliche Animation als ein weiterer Absatz Text.
15. **Kein Vorwissen voraussetzen.** Zielgruppe sind Maschinenbau-Studierende ohne jeden Informatik-Unterricht. Jeder Fachbegriff (Bit, Byte, Binär, Speicher, Prozessor, Interpreter, Datentyp, Variable, Syntax, Bibliothek/Modul …) wird bei seinem ersten Auftreten in einer Lerneinheit bzw. einem Labor erklärt – entweder im Satz selbst oder als Begriffs-Hinweis: `<abbr class="k-begriff" data-erklaerung="Ein Bit ist die kleinste Informationseinheit: 0 oder 1, wie ein Schalter aus oder an.">Bit</abbr>`. Der Hinweis erscheint per Klick/Fokus/Hover als kleines Popover (1–2 Sätze, Alltagsvergleich aus der Technik), auch auf dem Tablet. Begriffe aus früheren Lektionen dürfen erneut einen Hinweis bekommen – lieber einmal zu oft als einmal zu wenig.
