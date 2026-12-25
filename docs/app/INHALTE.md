# Lektionen als MDX schreiben

Stand: 2026-12-24. Gilt für alle Seiten, deren Quelle MDX ist: die neuen Terminseiten (Referenz: Termin 01 unter `app/inhalte/v01/`) Alte Lektionen gibt es nicht mehr. Vertrag: `docs/app/ARCHITEKTUR.md`, Abschnitt 15.

Der Kurs wird auf 22 Termine umgestellt (`KONZEPT.md`, Architektur Abschnitt 16). Neue Terminseiten entstehen direkt als MDX. Die Lektionen des alten Kurses sind ersatzlos entfernt.

## Wo was liegt

```
app/inhalte/v01/lerneinheit.mdx        Theorie       -> lektionen/v01-ablauf-und-erste-programme.html
app/inhalte/v01/labor.mdx              Programmieren -> lektionen/v01-labor.html
app/inhalte/v01/labor/*.py|json        Python und JSON der Aufgaben (Startcode, Tests, Lösung, Daten)
```

Die Adressen der Seiten bleiben, wie sie in `app/kurs.yaml` stehen. Die MDX-Datei ist die Quelle; unter `site/lektionen/` liegt nichts mehr.

Namen der Code-Dateien: `<Kennung der Aufgabe>.<Rolle>.py`, zum Beispiel `tr-1.tests.py`, `tr-1.solution.py`, `tr-1.vorlage.py` (Startcode im Editor), `w-trace.daten.json`.

## Kopf der Datei

```yaml
---
titel: Termin 01 · Erst der Ablauf, dann der Code · Theorie · Informatik Maschinenbau
beschreibung: "Wellen-Rechner aus Bausteinen: …"
body:                       # Attribute von <body>
  data-lesson: V01
  data-page: lerneinheit
stile:                      # Stylesheets in dieser Reihenfolge
  - ../assets/css/dhbw-base.css
  - ../assets/css/kurs.css
skripte:                    # Skripte in dieser Reihenfolge
  - ../assets/js/speicher.js
  - src: ../assets/js/editor.js
    defer: true
---
```

## Markdown

| Du schreibst | Es entsteht |
|---|---|
| Absatz, `### Überschrift`, `- Liste`, `1. Liste`, `**fett**`, `*betont*`, `[Text](ziel.html)` | das übliche HTML ohne Klassen |
| `` `def` `` | `<code class="k-i">def</code>` (Code im Fließtext) |
| ```` ```python ```` … ```` ``` ```` | `<pre><code>…</code></pre>`, also ein ausführbarer Codeblock |
| ```` ```python data-timeout="5000" ```` | dasselbe mit Attributen am `<pre>` (auch `class="k-code"`, `data-run="nach-antwort"`) |
| ```` ```text data-run="no" ```` | `<pre data-run="no">…</pre>` ohne `<code>`: Ausgaben, Tracebacks, Lückentext |

Schlichtes `<code>` ohne Klasse (in Quiz-Erklärungen üblich) schreibst du als HTML: `<code>None</code>`, bei Sonderzeichen `<code>{"a < b"}</code>`.

HTML darf überall stehen, in JSX-Schreibweise: leere Elemente mit Schrägstrich (`<br />`, `<img … />`), Attribute ohne Wert einfach als Name (`hidden`). Ein Element mit Fließtext steht auf einer Zeile (`<p class="k-small k-muted">Text mit *Betonung*</p>`); ein Element um Blöcke bekommt Leerzeilen innen:

```mdx
<div class="k-try">

### Überschrift

Absatz.

</div>
```

Diese Zeichen brauchen im Fließtext einen Rückstrich: `\{ \} \< \* \_ \[ \]`. Ein Absatz darf nicht mit `import` oder `export` beginnen (MDX hält das für Code); dann schreibt man `&#105;mport`.

## Bausteine

```mdx
<Begriff e="Ein Bit ist die kleinste Informationseinheit: 0 oder 1.">Bit</Begriff>

<Icon n="head" />

<Hinweis art="merke">        merke · achtung · warum (anderer Titel: titel="…")

Text des Hinweises.

</Hinweis>

<Abschnitt id="warum" nr="1" titel="Warum?">     Abschnitt der Theorieseite; zusatz="(freiwillig)", kopf="h-aus"
…
</Abschnitt>

<Uebung id="u-nummer" titel="…" teil="A" sterne="1">     gezählte Übung im Abschnitt (teil A im Termin, B zu Hause), genau eine <Aufgabe>
…
</Uebung>

<Station id="a-treppe" titel="Treppe in 3D" sterne="2">     eine Aufgabe auf „Programmieren“ (eine Liste, höchstens 10 je Termin); genau eine <Aufgabe>, höchstens ein <Kurz>, Videos stehen zugeklappt am Ende
<Kurz titel="for i in range"> … </Kurz>                   „Kurz erklärt“: Code, höchstens vier Punkte, bei Bedarf ein <Explorable>; aufklappbar über dem Auftrag
<Zielbild datei="v05-d-1" titel="So soll es aussehen" alt="…" />   Bild des fertigen Bauteils (jede 3D-Aufgabe); erzeugt mit node skripte/zielbilder.mjs v05-d-1 aus der Musterlösung
…
</Station>

Bis alle Termine umgestellt sind, gelten daneben die alten Gruppen: <Station … teil="A|B" art="lernen|ueben|anwenden">, <Roboterauftrag> und <Extra>. Beide Formen auf einer Seite brechen den Build ab. Vorbild für die eine Liste: app/inhalte/v05/labor.mdx.

<Roboterauftrag id="roboter-1" titel="…" sterne="3">   freiwilliger Auftrag in der Roboterwelt, nach den <Station>, vor <Extra>; genau eine <Aufgabe art="code" id="rw-1">, mindestens zwei je Termin (docs/ROBOTER.md)
…
</Roboterauftrag>

<Extra id="x-1" titel="…" sterne="3">     freiwillig, ganz am Ende, genau eine <Aufgabe>, höchstens 5; zählt nirgends
…
</Extra>

<Vorhersage>

Welchen Wert hat `y` in der letzten Zeile?

- 10
- [x] None
- Fehlermeldung

<code>None</code>. Die Funktion zeigt 10 an, gibt aber nichts zurück.

</Vorhersage>

Eine `<Vorhersage>` ohne Codeblock im selben Kasten (`.k-try`), etwa vor einem `<Plan>`, löst beim Klick sofort auf und speichert den Stand. Mit Codeblock wird erst nach dem Ausführen aufgelöst.

<Quiz id="v01">

<Frage id="t4" typ="mc" punkte="2" titel="T4 · Welche Regel ist verletzt?">

Text der Frage, auch mit Codeblock.

- DRY: Die Formel steht zweimal im Code.
- [x] SRP: Die Funktion hat mehrere Aufgaben.

<Erklaerung>

Rechnen, Ausgeben und Bewerten sind drei Aufgaben.

</Erklaerung>

</Frage>

</Quiz>

<Explorable name="baum" titel="Vom Problem zu den Bausteinen">

Einleitung in einem Absatz.

<Ohne>

Text für Browser ohne JavaScript.

</Ohne>

</Explorable>

<Python rolle="tests" datei="labor/tr-1.tests.py" />
<Editor datei="labor/tr-1.vorlage.py" data-lesson="V01" aria-label="Python-Code Aufgabe 1" />
<Daten datei="labor/w-trace.daten.json" />
```

Ein Quiz kann auf beiden Seiten stehen. `titel="…"` am `<Quiz>` benennt es für die Dozentenansicht (ohne Angabe: „Prüf dich: Theorie“ bzw. „Prüf dich: Programmieren“, bei einer Kennung auf `-auftakt` „Auftakt“).

Bei `<Frage>` stehen `antwort="4"` und `tol="0.1"` für Zahlen- und Ausgabefragen. Die Punktzahl rechts oben („2 Punkte“) entsteht aus `punkte`.

### Seitenrahmen, Pläne, Aufgaben (seit Termin 01)

```mdx
<Lerneinheit nr="V01" name="Termin 01" labor="v01-labor.html">     Theorieseite: Inhaltsverzeichnis, Fortschritt und <main> entstehen aus den Abschnitten
<Kopf marke="Termin 01 · 1. Semester · Theorie" titel="…">              erster Absatz = Vorspann, Liste = Lernziele, weitere Absätze = kleiner Hinweis
<Video name="v01-theorie" id="video-theorie" titel="…" fehlt="Video folgt. …">   Dateien: assets/video/<name>.mp4, .vtt, -poster.png; fehlt die .mp4 beim Build, steht nur der Platzhalter da (kein <video>, keine Anfragen)
<Weiter ziel="v01-labor.html"> … </Weiter>                          „Wie geht es weiter?“ mit Knopf zum Programmieren
<Dozent titel="Ablauf Termin 01"> … </Dozent>                        Ablaufplan; steht nicht auf der Seite, nur in api/daten/ablauf.json

<Plan titel="Pendelstrecke">          Programmablaufplan als Bild, beim Build gezeichnet; die Seite braucht v05.css

```text
Eingabe: strecke
woche = strecke * 2 * tage
Ausgabe: woche
```

</Plan>

<Labor nr="V01" name="Termin 01" lerneinheit="v01-….html">          Programmieren-Seite: Aufgabenliste, Auswahl, Blättern (zuhause="45" nur noch als Daten)
<Syntaxkarte id="sk-print" nr="1" titel="…"> … </Syntaxkarte>       in jeder Station; <Werkzeugkasten> darum ist freiwillig (dann gibt es den Kasten-Knopf)
<Aufgabe art="code" id="tr-1" titel="…" data-mode="code"> … </Aufgabe>   art: trace, parsons, gap, code, run, klausur, pap-zeichnen
<Tipps>      nummerierte Liste der gestuften Hinweise
<Schritte>   nummerierte Liste, die ein vorgerechnetes Beispiel erklärt
<Fehlersuche titel="Pizza teilen" fehler="3 4">   Beschreibung, Programm als ```text, danach die Auflösung
<Knobel id="kn-1" titel="…">   ältere Form von <Extra> mit festen Kennungen (siehe „Knobelaufgaben“ unten); neue Termine nehmen <Extra>
```

Eine Zeile je Symbol im `<Plan>`: „Eingabe: …“ und „Ausgabe: …“ werden Parallelogramme, alles andere ein Rechteck; Start und Ende kommen von selbst. Eine Verzweigung schreibst du als `Entscheidung: bedingung?` und darunter eingerückt (zwei Leerzeichen je Ebene) die Zweige `ja:` und `nein:` mit ihren Schritten; ein Zweig darf fehlen, und in einem Zweig darf wieder eine Entscheidung stehen. Eine kopfgesteuerte Schleife schreibst du als `Schleife: bedingung?` (zum Beispiel `Schleife: preis != 0?`); der Rumpf steht darunter eingerückt, danach geht es auf der Ebene der Schleife weiter. Rücksprung und „nein“ zeichnet die Engine. Die Bedingung darf in Python-Schreibweise stehen und erscheint wie im PAP-Editor als ≠, ≤, ≥, „und“, „oder“, „nicht“. Beispiel Entscheidung:

````mdx
<Plan titel="Bestanden?">

```text
Eingabe: punkte
Entscheidung: punkte >= 50?
  ja:
    Ausgabe: "bestanden"
  nein:
    Ausgabe: "nicht bestanden"
```

</Plan>
````
 `<Station … data-seen="manual">` zählt erst als angesehen, wenn die Fehlersuche aufgelöst wurde. Vorbelegte Eingaben eines Codeblocks mit mehreren Zeilen: ```` ```python data-stdin="40\n10" ```` (bei Aufgaben `data-inputs="40|10"`). Sie gelten nur im Modus „vorab eintragen“; in der Voreinstellung „im Terminal“ tippen die Studierenden die Eingaben beim Lauf selbst. Texte auf den Seiten beschreiben deshalb das Tippen im Terminal, nicht das Feld.

Regeln für neue Terminseiten (Vorgaben vom 2026-11-23):

- **Keine Zeitangaben für Studierende (2026-12-01):** Die Oberfläche zeigt keine Minuten (Stationszeile, Überschrift des Trainings, Startseite), und Texte für Studierende nennen keine Bearbeitungsdauer, auch keine Videolänge (Entscheidung vom 2026-12-01). `min` an `<Station>` und `zuhause` an `<Labor>` dürfen als Daten stehen bleiben. Nur der Fortschritt zählt; Maßstab ist eine vergleichbare Stoffmenge je Termin. Der Dozentenplan darf Minuten als grobe Orientierung nennen.
- **Sterne 1 bis 4:** `sterne` geht bis 4 und darf ausgeschöpft werden; Vertiefungen (`extra="Vertiefung"`) tragen in der Regel 3, die anspruchsvollsten 4.

- **Interaktive Bausteine:** Jeder Termin bekommt wenige, einfache Bausteine zum Ausprobieren (Regler, Schritt-Knopf, Schalter), je Kerninhalt höchstens einen. Sie liegen als `site/assets/js/explorables-vNN.js` mit `site/assets/css/vNN.css` und werden mit `<Explorable name="…">` eingebunden. Der Rechenkern steht oben in der Datei und wird ohne Browser getestet (`app/skripte/tests/termin01.test.mjs` als Muster).
- **Fragen werden gemischt:** `kurs.js` ordnet Quizfragen, ihre Antworten und die Antworten einer `<Vorhersage>` bei jedem Aufruf zufällig an. Deshalb keine Nummern im Titel einer Frage und keine Formulierungen wie „die erste Antwort“ oder „keine der oben genannten“.
- **Plan zuerst, wenn der Ablauf neu ist:** Ein neuer Ablauf wird zuerst als Plan gezeichnet oder gezeigt, dann programmiert. Nicht jede Programmieraufgabe muss mit einem Plan beginnen (Festlegung des Dozenten, 2026-11-24). Die drei Klausurformen (Plan zeichnen, Plan in Code übertragen, Code lesen) kommen mindestens einmal in drei aufeinanderfolgenden Terminen vor.
- **Jede Musterlösung besteht ihre Tests:** `node skripte/pruefe-loesungen.mjs <Ausgabeordner>` lässt die Lösungen aller Aufgaben der neuen Terminseiten im Browser gegen ihre Tests laufen (auch Lückentexte und gezeichnete Pläne) und ist Teil von `npm run pruefen:alles`.

`<Html>{`…`}</Html>` gibt HTML unverändert aus. Das braucht man nur im Ausnahmefall; neu schreibt man so nichts.

Die genaue Ausgabe jedes Bausteins steht in `app/src/lib/mdx/bausteine.mjs` (kurz, ein Baustein je Funktion). Ein neuer Baustein ist eine Funktion dort, die Knoten mit `h('div', {class: '…'}, kinder)` zurückgibt.

### Ablauf verfolgen (`art="trace"`): Daten und Schalter

Die Daten stehen in einer JSON-Datei (`<Daten datei="labor/w-trace.daten.json" />`): `code` (Zeilen des Programms), `vars` (Spalten der Tabelle) und `steps`. Je Schritt: `line` (Zeile, die ausgeführt wird), `set` (Variable und neuer Wert, die Studierende eintragen), `out` (Ausgabe der Zeile), `hint` (Hinweis nach einem Fehlversuch). Verglichen wird als Text; Leerraum am Rand und doppelte Leerzeichen zählen nicht, Groß- und Kleinschreibung schon (`True`, nicht `true`). Zwei Schalter (seit Termin 02), beide optional; ohne sie verhält sich die Aufgabe wie in Termin 01:

| Schalter | Wo | Wirkung |
|---|---|---|
| `frage` | an einem Schritt | Text, der statt des festen Starttextes („Zeile N wird ausgeführt. Was steht danach … Typen beachten: Text steht in Anführungszeichen.“) über der Tabelle steht, solange der Schritt offen ist. Ohne eigenen `hint` lautet der Hinweis nach einem Fehlversuch dann „Geh die Zeile nochmal durch.“ (ohne den Satz zu den Typen). |
| `sprache: "plan"` oder `"tabelle"` | an der ganzen Aufgabe | Die Zeilen sind ein Plan oder eine Tabelle, kein Python: Der Block heißt „Plan“ bzw. „Tabelle“ statt „Python“, hat keinen Kopieren-Knopf, und der Satz „Typen beachten …“ entfällt. |
| `typhinweis: false` | an der ganzen Aufgabe | Lässt den festen Satz „Typen beachten: Text steht in Anführungszeichen.“ weg, wenn die Werte keinen Text enthalten (Zahlen, True, False). Ohne diesen Schalter und ohne `frage` bleibt er (Termin 01). |
| `ausgabe: false` | an der ganzen Aufgabe | Die Spalte „Ausgabe“ und das Ausgabefeld entfallen; `out` in den Schritten wird nicht gefragt. Gedacht für Entscheidungen (Weg oder Wert der Bedingung) und für Wahrheitstabellen. |
| `leerzeichen: false` | an der ganzen Aufgabe | Vor dem Vergleich wird aller Leerraum aus Eingabe und Lösung entfernt, sodass `0010 1101`, `00101101` und `0010  1101` gleich zählen (Binärzahlen im Zweiersystem, Termin 05). Der Schalter gehört in den Fingerabdruck des gespeicherten Standes. Ohne ihn bleibt der Vergleich wie bisher (mehrere Leerzeichen zählen als eines). |
| `gross: false` | an der ganzen Aufgabe | Vor dem Vergleich werden beide Seiten in Großbuchstaben gebracht, sodass `E2` und `e2` gleich zählen (Hexzahlen, Termin 06; Python schreibt `0xe2` klein). Lässt sich mit `leerzeichen: false` kombinieren und gehört ebenfalls in den Fingerabdruck. Die Klausur verlangt weiter Großbuchstaben. Geprüft in `app/skripte/pruefe-stand.mjs` (Teil „schalter“). |

Anführungszeichen: Der Vergleich entfernt sie nicht. Wer `"nein"` statt `nein` tippt, bekommt „Noch nicht richtig“. Deshalb sagt jede Aufgabe, die Wörter oder Wahrheitswerte abfragt, in der Aufgabenstellung und im `hint` jedes solchen Schritts „ohne Anführungszeichen“, und die `frage` nennt es, weil sie den festen Text mit dem Typ-Hinweis ersetzt. Beispiel (Entscheidung abfragen, ohne Ausgabe):

```json
{
 "code": ["geld = 2.0", "if geld >= 1.5:", "    print(\"Cola\")"],
 "vars": ["geld", "Bedingung", "Weg"],
 "ausgabe": false,
 "steps": [
  { "line": 1, "set": { "geld": "2.0" }, "frage": "Zeile 1 wird ausgeführt. Trag den Wert von geld ein." },
  { "line": 2, "set": { "Bedingung": "True" }, "frage": "Zeile 2: Wie lautet die Bedingung? Trag True oder False ein, ohne Anführungszeichen.", "hint": "Ohne Anführungszeichen, und True mit großem T." },
  { "line": 3, "set": { "Weg": "ja" }, "frage": "Welchen Weg nimmt der Plan? Trag ja oder nein ein, ohne Anführungszeichen." }
 ]
}
```

Wahrheitstabelle als Ablauf: eine Zeile der Tabelle je Schritt, `vars` sind die Hilfsspalte und das Ergebnis, `ausgabe: false`, und jeder Schritt hat eine `frage` („Zeile A = 0, B = 1: Trag in beide Felder 0 oder 1 ein, ohne Anführungszeichen.“); die Spalte „Zeile“ zeigt dann 1 bis 4. Der Stand (`ablauf:<aufgabe>`) wird mit beiden Schaltern wie sonst gespeichert; der Fingerabdruck `f` enthält `frage` und `ausgabe`. Geprüft in `app/skripte/pruefe-stand.mjs` (Teil „schalter“, mit einer Probeaufgabe).

Im Plan-Zeichner (`art="pap-zeichnen"`) darf in der Raute ein Fragezeichen stehen („alter >= 16?“); der erzeugte Code lässt es weg (Test: `app/skripte/tests/pap-engine.test.mjs`).

### Knobelaufgaben (freiwillig)

Wunsch des Dozenten (2026-11-24): Je Termin gibt es 1 bis 2 sehr anspruchsvolle, freiwillige Aufgaben für alle, die mit dem Labor schneller fertig sind. Sie dürfen für die Schwächeren kein Nachteil sein und nichts nach Pflicht aussehen lassen; die Zielgruppe hat Angst vor dem Fach.

**Schreibweise:** ein `<Knobel>` je Aufgabe, ganz am Ende von `<Labor>` (nach allen `<Station>`). Darin genau eine `<Aufgabe>`. Station `kn-1`, Aufgabe `k-1`; die zweite `kn-2` und `k-2`. Der Baustein schreibt Kennzeichnung, Einleitungssatz und alle Merkmale selbst; du setzt nichts davon von Hand.

````mdx
<Knobel id="kn-1" titel="Münzen wechseln">

<Aufgabe art="code" id="k-1" data-mode="programm" data-inputs="87">

<div class="a-task__text">

Ein Automat zahlt Wechselgeld nur in Münzen zu 50, 20, 10, 5, 2 und 1 Cent aus. Das Programm liest einen Betrag in Cent ein und gibt aus, wie viele Münzen mindestens nötig sind. Beispiel: 87 Cent sind 50 + 20 + 10 + 5 + 2, also 5 Münzen.

</div>

<Editor datei="labor/k-1.vorlage.py" aria-label="Python-Code: Münzen wechseln" />

<Python rolle="tests" datei="labor/k-1.tests.py" />

<Python rolle="solution" datei="labor/k-1.solution.py" />

<Tipps>

1. Fang bei der größten Münze an: Wie oft passt sie in den Betrag?
2. Mit `//` und `%` bekommst du Anzahl und Rest.

</Tipps>

</Aufgabe>

</Knobel>
````

**Dateien** (neben `labor.mdx`, im Ordner `labor/`): `k-1.vorlage.py`, `k-1.tests.py`, `k-1.solution.py`, bei Bedarf `k-1.daten.json`; für die zweite `k-2.…`. Aufbau wie bei jeder Code-Aufgabe (Vorbild `w-eigene`). Die Aufgabe bekommt kein `titel`: Die Station zeigt ihn schon, sonst steht er zweimal untereinander.

**Regeln für Autorinnen und Autoren:**

- **Nur bekannter Stoff:** nur Sprachmittel, die bis einschließlich dieses Termins eingeführt sind (`python:` in `kurs.yaml`, Termine davor mitgezählt). Keine Bibliotheken, nichts aus späteren Terminen. Wer vorgreifen muss, nimmt eine andere Aufgabe.
- **Nichts baut darauf auf:** Keine Pflichtaufgabe, Lerneinheit, kein Quiz, keine Probeklausur und kein späterer Termin setzt eine Knobelaufgabe voraus oder verweist darauf. Sie ist nie klausurrelevant.
- **Ton:** Du-Form, ruhig, ohne Ausrufezeichen. Keine Wertung („für Profis“, „für die Besten“, „schwer“), keine Sterne, keine Minutenangabe (`<Knobel>` lässt sie bewusst nicht zu). Der feste Satz oben auf der Aufgabe („Diese Aufgaben sind eine Zugabe …“) kommt vom Baustein; wiederhole ihn nicht.
- **Anspruchsvoll, aber fair:** Der Aufgabentext sagt klar, was herauskommen soll, mit einem Beispiel. Tipps dürfen stufenweise helfen. Die Tests nennen bei einem Fehler, was erwartet wurde (wie bei den anderen Aufgaben). Die Musterlösung besteht alle Tests, die Vorlage besteht sie noch nicht (`pruefe-loesungen.mjs` prüft beides).
- **Höchstens 2 je Termin**, Kennungen nur `kn-1`/`kn-2` und `k-1`/`k-2`. Die Kennungen `k-1`, `k-2` sind für Knobelaufgaben reserviert; in einer `<Station>` brechen sie den Build ab. Bleibt eine Kennung stabil, bleibt auch der gespeicherte Stand erhalten.
- Der Build bricht mit Meldung ab, wenn `<Knobel>` nicht ganz am Ende steht, mehr als 2 sind, die Kennungen nicht passen, `teil`, `sterne`, `min` oder `extra` gesetzt sind oder `data-count` an der Aufgabe steht.

**Was die Plattform daraus macht** (alles vom Baustein und den Skripten, nichts davon schreibst du): eigene Gruppe „Knobelaufgaben (freiwillig)“ am Ende der Aufgabenliste, auf der Station die Kennzeichnung „Knobelaufgabe · freiwillig“ und der feste Einleitungssatz. Bearbeitung (`code:k-1` …) und Lernstand werden gespeichert wie bei jeder Aufgabe (`aufg`, `begonnen`, kein neues Format); in der Aufgabenliste zeigt eine Knobelaufgabe aber **keinen Status**, solange sie nicht gelöst ist (kein „offen“, kein „begonnen“, Symbolplatz leer, Vorlesetext „freiwillig“), erst die gelöste bekommt den Haken. Gezählt werden sie **nirgends**: nicht in „x von y gelöst“ und „x/11“, nicht im Abschluss von Labor und Termin, nicht in Fortschritt, Heute und Lernpfad, nicht in der Kursübersicht der Dozierenden, nicht in der Zeitangabe des Labors. „Weiter“ nach der letzten Pflichtaufgabe führt nicht in die Knobelaufgaben, sondern nennt sie in einem Satz mit Verweis. Technik: `docs/app/ARCHITEKTUR.md`, 4.4b.

### Tests für Programmausgaben: Ergebnis und Aussage, nicht Wortlaut

Tests für Programme, die etwas ausgeben, prüfen **was** herauskommt, nicht **wie** es formuliert ist. „Die große Pizza ist 1.28-mal so viel“ und „Mehr Pizza: die große, Faktor 1.2766“ sind beide richtig. Wer nur einen anderen Satz schreibt, soll keinen Fehler sehen.

**Werkzeug:** `pruefe_ausgabe(eingaben, …)` (im Test immer verfügbar, Code in `site/assets/js/aufgaben.js`, PY_PRELUDE):

```python
def _pruefe(gross, klein, anzahl, faktor, gewinner):
    verlierer = "klein" if gewinner == "groß" else "groß"
    pruefe_ausgabe([gross, klein, anzahl],
                   zahlen=[faktor],                 # Ergebnis: steht in einer Zeile, ± toleranz (Standard 0.01)
                   zuerst=[gewinner, verlierer],    # Aussage: wer zuerst genannt wird
                   tipps={gross / (anzahl * klein): "Du vergleichst die Durchmesser …"},   # typischer Rechenfehler → Tipp
                   bei="Bei einer großen Pizza mit %s cm …" % gross,
                   beispiel="Die große Pizza ist 1.28-mal so viel wie die 2 kleinen")
```

| Angabe | Bedeutung |
|---|---|
| `zahlen=[…]` | Erwartete Zahlen, in dieser Reihenfolge in **einer** Zeile; weitere Zahlen dazwischen sind erlaubt. `1,28` zählt wie `1.28`. Mit `ungeordnet=True` ist die Reihenfolge egal (z. B. Minimum und Maximum in beliebiger Reihenfolge). `3,2,1` bleibt drei Zahlen. |
| `woerter=[…]` | Müssen in derselben Zeile stehen. Groß/klein, Umlaute (ä/ae, ß/ss) und Satzzeichen egal. Wörter über 3 Buchstaben dürfen weitergehen („groß“ trifft „große“), kurze nur als ganzes Wort („ja“ trifft nicht „Jacke“). Alternativen als Tupel: `("gewinnt", "sieger")`. |
| `zuerst=[a, b, …]` | `a` steht in der Zeile, und zwar vor `b` usw. Für „wer gewinnt“, „welches ist mehr“. Nennt eine andere Zeile `b` vor `a`, scheitert der Test (fehlendes `else`: beide Sätze erscheinen); Zeilen mit „:“ oder „=“ (Zwischenausgaben) zählen dabei nicht. |
| `nicht=[…]` | Darf nirgends im geprüften Bereich stehen, meist das Gegenteil (bei „Treffer“: `nicht=["zu hoch", "zu niedrig"]`). Damit besteht kein Programm, das einfach alle Fälle ausgibt. Verneint zählt nicht: „kein Treffer“, „keine Jacke nötig“ verstoßen nicht gegen `nicht=["Treffer"]` bzw. `["Jacke"]`. |
| `zeile_mit="…"` | Nur Zeilen mit diesem Wort kommen in Frage (z. B. die Zeile mit „Gesamt“). |
| `zusammen=True` | Ergebnis darf über mehrere Zeilen verteilt sein. |
| `bereich="alles"` | Auch Ausgaben vor der letzten Eingabe zählen. Standard: nur was nach der letzten Eingabe kommt, damit Text der Eingabeaufforderung nicht mitzählt. |
| `zufall=[…]`, `liste=(name, werte)` | wie `mit_zufall` und `mit_liste`. |
| `tipps={wert: text}` | Typische falsche Werte mit Tipp. Greift bei jeder Zahl der Zeile, also keine Werte als Schlüssel nehmen, die immer dastehen (z. B. die eingegebene Anzahl). |
| `none_erlaubt=True` | Standard ist: Steht „None“ im geprüften Bereich, scheitert der Test mit dem Hinweis auf ein fehlendes `return` (print statt return in der Funktion). |

**Meldungen: kurz und gegliedert.** Eine Meldung hat höchstens drei beschriftete Zeilen, die Oberfläche zeigt sie als kleine Tabelle; nur die erste Meldung steht offen, weitere sind eingeklappt.

| Zeile | Inhalt | Beispiel |
|---|---|---|
| Deine Ausgabe | die betroffene Zeile des Programms (gekürzt) | `Die 2 kleinen sind 1.25-mal so viel …` |
| Fehler | ein Stichwort, kein Satz | `1.25 statt 1.28`, `„Treffer“ fehlt`, `„Falsch“ 1-mal statt 2-mal`, `f(3) gibt 5 statt 6` |
| Tipp | ein Satz, nur wenn er wirklich weiterhilft | `Du vergleichst die Durchmesser.` |

Was erwartet wird, steht im **Testtitel** (Docstring, z. B. „40 cm gegen 2 mal 25 cm: die große Pizza ist 1.28-mal so viel“) und wird in der Meldung nicht wiederholt. `pruefe_ausgabe` baut die Meldung selbst. Eigene Prüfungen melden mit `fehler(problem, ausgabe=…, tipp=…)` statt mit `assert … , "Text"` oder `raise AssertionError("Text")`; Funktionstests lassen `ausgabe` weg. Programmabbrüche zeigt die Plattform von selbst als Abbruch (Zeile und Code), Fehler und Tipp. Ein Test darf einer abgefangenen Meldung eine eigene Erklärung voranstellen (`raise AssertionError("Wird die Zahl nur einmal gezogen?" + t)`); sie ersetzt dann den Tipp. Für eigene Prüfungen gibt es außerdem `normal(text)` und `enthaelt(text, wort)`; Vorbild für Hinweisfolgen beim Zahlenraten: `v10/labor/w-stufe3.tests.py`. Auch dort gilt: Zeilen über `enthaelt` erkennen, nie über `zeile.lower() == …` oder `zeile.lower() in ("zu klein", …)`.

**Regeln:**

- Der Aufgabentext schreibt eine Beispielausgabe vor, aber nicht „genau so“: „zum Beispiel so“. Was zählt, steht im Text (Zahl, Wort, Entscheidung).
- Prüfen, was die Aufgabe lehrt: das Ergebnis, die Entscheidung, die Anzahl. Eine fest verlangte Form (zwei Nachkommastellen, Großbuchstaben) wird nur geprüft, wenn sie selbst der Lernstoff ist.
- **Wörtlich** nur, wo der Text selbst das Ergebnis ist (Bezeichnung „M10 x 40“, Hexzahl, erzeugter Code). Dann steht im Test ein Kommentar `# wortlaut: <Grund>`.
- **Robustheit belegen:** neben `<id>.tests.py` mindestens eine `<id>.variante-1.py` (richtig, aber anders formuliert: muss bestehen) und eine `<id>.falsch-1.py` (typischer Denkfehler: muss scheitern). Die Dateien werden nicht in die Seite eingebunden. Bei `data-vorlage-fertig` entfällt die Prüfung, dass die Vorlage scheitert.
- Geprüft in `app/skripte/tests/ausgabe-pruefung.test.mjs` (`npm run selbsttest`): Helfer, Varianten und Fehlerbilder jeder Aufgabe, ein Wächter, der wörtliche Zeilenvergleiche ohne `# wortlaut:` meldet, und ein zweiter, der `assert` und eigene `raise AssertionError("…")` in Testdateien meldet. Er arbeitet mit Mustern (`.lower() ==`, `== soll`, `.lower() in (…)`): Vergleicht ein Test etwas anderes als Ausgabezeilen, die Variable passend benennen oder `# wortlaut:` mit Grund setzen.

### Bearbeitungen werden von selbst gespeichert

Alle Aufgaben mit Kennung (`<Aufgabe id="…">`, `<Frage id="…">` in einem `<Quiz id="…">`), Fehlersuchen und Vorhersagen speichern, was Studierende bearbeitet haben, und stellen es beim Öffnen wieder her (bei Konto auch auf anderen Geräten). Für neue Termine ist nichts zu tun. Zwei Regeln: Die Kennung einer Aufgabe oder Frage bleibt stabil (ändert sie sich, ist der Stand weg). Wer den Text einer Lückenaufgabe, der Zeilen oder des Ablaufs ändert, macht gespeicherte Stände damit unbrauchbar; sie werden verworfen und die Aufgabe beginnt von vorn. Fehlersuche und Vorhersage haben keine Kennung und werden an ihrem Inhalt erkannt. Schlüssel und Formate: `docs/app/ARCHITEKTUR.md`, 4.4a.

## Muster: ein neuer Termin

Zwei Dateien unter `app/inhalte/v11/`, dazu je Aufgabe die Code-Dateien, und ein Eintrag in `app/kurs.yaml` (`lektionen:` mit `nr`, `titel`, `kurz`, `hook`, `python`, `semester`, `lerneinheit`, `labor`; beim Termin `lektion: V11`). Gekürztes Gerüst; ein echter Termin hat ab Termin 05 rund 8 Pflichtaufgaben (7 bis 9, beide Seiten zusammen).

`lerneinheit.mdx` (Theorie). `aufgaben.js` und `editor.js` nicht vergessen, sonst laufen die Übungen nicht.

````mdx
---
titel: Termin 11 · Geheimbotschaften · Theorie · Informatik Maschinenbau
beschreibung: "Zeichen sind Zahlen: verschieben und knacken."
body:
  data-lesson: V11
  data-page: lerneinheit
stile:
  - ../assets/css/dhbw-base.css
  - ../assets/css/kurs.css
  - ../assets/css/aufgaben.css
  - ../assets/css/editor.css
skripte:
  - ../assets/js/speicher.js
  - ../assets/js/icons.js
  - src: ../assets/js/editor.js
    defer: true
  - ../assets/js/kurs.js
  - ../assets/js/aufgaben.js
---

<Lerneinheit nr="V11" name="Termin 11" labor="v11-labor.html">

<Kopf marke="Termin 11 · 1. Semester · Theorie" titel="Geheimbotschaften">

Ein Rechner kennt nur Zahlen. Auch ein Buchstabe ist eine Zahl.

- eine Nachricht verschlüsseln

</Kopf>

<Abschnitt id="zeichen" nr="1" titel="Zeichen sind Zahlen">

Jedes Zeichen hat eine Nummer. A ist 65, B ist 66.

<Uebung id="u-nummer" titel="Die Nummer von C" teil="A" sterne="1">

<Aufgabe art="gap" id="g-u-nummer" data-mode="programm">

```text class="a-gap__src" data-run="no"
nummer = 65 + @@2@@
print(nummer)
```

<Python rolle="tests" datei="theorie/g-u-nummer.tests.py" />

</Aufgabe>

</Uebung>

</Abschnitt>

<Abschnitt id="selbstcheck" nr="2" titel="Prüf dich: Theorie">

<Quiz id="v11">

<Frage id="nummer-b" typ="mc" punkte="1" titel="Nummer von B">

Welche Nummer hat B?

- 65
- [x] 66

<Erklaerung>

B folgt auf A.

</Erklaerung>

</Frage>

</Quiz>

</Abschnitt>

<Dozent titel="Ablauf Termin 11">

Erst [das Beispiel](v11-labor.html#g-lernen), dann üben lassen.

</Dozent>

</Lerneinheit>
````

`labor.mdx` (Programmieren). Zusätzlich `labor.css` und `labor.js`.

````mdx
---
titel: Termin 11 · Geheimbotschaften · Programmieren · Informatik Maschinenbau
beschreibung: "Text Zeichen für Zeichen bearbeiten."
body:
  data-lesson: V11
  data-page: labor
stile:
  - ../assets/css/dhbw-base.css
  - ../assets/css/kurs.css
  - ../assets/css/aufgaben.css
  - ../assets/css/editor.css
  - ../assets/css/labor.css
skripte:
  - ../assets/js/speicher.js
  - ../assets/js/icons.js
  - src: ../assets/js/editor.js
    defer: true
  - ../assets/js/kurs.js
  - ../assets/js/aufgaben.js
  - ../assets/js/labor.js
---

<Labor nr="V11" name="Termin 11" lerneinheit="v11-geheimbotschaften.html">

<Station id="g-auftakt" titel="Auftakt" teil="A" art="ueben">

<Quiz id="v11-auftakt">

<Frage id="rest" typ="mc" punkte="1" titel="Rest">

Was ist `7 % 3`?

- 2
- [x] 1

<Erklaerung>

7 ist 2 mal 3, Rest 1.

</Erklaerung>

</Frage>

</Quiz>

</Station>

<Station id="g-lernen" titel="Zeichen für Zeichen" teil="A" art="lernen" sterne="1">

<Vorhersage>

Wie oft läuft die Schleife bei `"ABC"`?

- einmal
- [x] dreimal

Einmal je Zeichen.

</Vorhersage>

<Syntaxkarte id="sk-ord" nr="1" titel="for über einen Text">

```python
for zeichen in "ABC":
    print(zeichen, ord(zeichen))
```

- `ord` nennt die Nummer eines Zeichens.

</Syntaxkarte>

</Station>

<Station id="g-zuhause" titel="Nummern ausgeben" teil="B" art="anwenden" sterne="2">

<Aufgabe art="code" id="g-nummer" data-mode="programm">

<div class="a-task__text">

Gib die Nummer von `"Z"` aus.

</div>

<Editor datei="labor/g-nummer.vorlage.py" aria-label="Python-Code: Nummer" />

<Python rolle="tests" datei="labor/g-nummer.tests.py" />

<Python rolle="solution" datei="labor/g-nummer.solution.py" />

<Tipps>

1. `ord` liefert die Nummer.

</Tipps>

</Aufgabe>

</Station>

<Extra id="g-extra" titel="Rückwärts" sterne="3">

<Aufgabe art="code" id="g-zeichen" data-mode="programm">

<div class="a-task__text">

Gib das Zeichen mit der Nummer 90 aus.

</div>

<Editor datei="labor/g-zeichen.vorlage.py" aria-label="Python-Code: Zeichen" />

<Python rolle="tests" datei="labor/g-zeichen.tests.py" />

<Python rolle="solution" datei="labor/g-zeichen.solution.py" />

</Aufgabe>

</Extra>

</Labor>
````

Dazu `theorie/g-u-nummer.tests.py`, `labor/g-nummer.{vorlage,tests,solution}.py` (plus `.variante-1.py` und `.falsch-1.py`, siehe oben) und `labor/g-zeichen.{vorlage,tests,solution}.py`. Ein Test sieht so aus:

```python
def test_nummer():
    """Ausgabe: die Nummer von Z, also 90"""
    z = zeilen(run_program([]))
    if not z or zahlen(z[-1]) != [90]:
        fehler("90 fehlt", ausgabe=z[-1] if z else "")
```

Kennungen (`data-lesson`, Stationen, Aufgaben, Fragen, Quiz, Abschnitte) sind je Termin eindeutig und bleiben nach der Veröffentlichung unverändert.

## Kennung intern, Termin sichtbar

Die Kennung einer Lektion (`V01`, Ordner `inhalte/v01/`, `data-lesson`, `<Lerneinheit nr="V01">`) ist nur ein Schlüssel für Adressen, Speicher und Daten. In Texten, die Studierende sehen oder hören (Überschriften, Titel, Absätze, Alternativtexte), steht sie nie: Schreib „Termin 01“ (im Fließtext) oder „T01“ (wo der Platz knapp ist), zum Beispiel in `titel` und `beschreibung` im Kopf der Datei. Die Plattform setzt Kennungen in Kopfzeile, Lektionswähler, Suche, Bibliothek, Heute, Lernpfad und Titel selbst in „Termin NN“ um (siehe ARCHITEKTUR 4.4); `npm run pruefen` schlägt an, wenn auf einer Seite doch eine Kennung sichtbar ist.

## Eine Lektion umziehen

Entfällt. Der Konverter `html-nach-mdx.mjs` und das Umziehen alter Lektionen gibt es nicht mehr; jeder Termin wird neu als MDX geschrieben (Vorbild: `app/inhalte/v01/`).

## Prüfen

- `npm run selbsttest`: jede MDX-Lektion lässt sich übersetzen; mit gebautem Stand steht ihr Inhalt genau einmal in der Seite und die Skripte in der richtigen Reihenfolge.
- `npm run pruefen:alles`: wie bisher. Die Browser-Prüfungen unterscheiden nicht, ob eine Seite aus MDX oder aus `site/` kommt.
- Ein Tippfehler in einem Bausteinnamen, eine fehlende Code-Datei oder eine `<Vorhersage>` ohne richtige Antwort bricht den Build mit Dateiname und Zeile ab.

## Noch nicht umgesetzt

- Prüfung, dass kein Konstrukt vor seiner Einführung vorkommt.
- Vorschau beim Schreiben (`astro dev`) lädt MDX-Änderungen nicht von selbst neu; geprüft wird der gebaute Stand.
