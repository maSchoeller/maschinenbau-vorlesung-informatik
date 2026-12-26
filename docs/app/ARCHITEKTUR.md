# Lern-App: Architektur-Vertrag

Stand: 2026-11-23. Verbindlich für alle, die an `app/`, `api/`, `infra/` und `tests/` arbeiten. Abschnitt 11 („`site/` ist tabu“) gilt nicht mehr für die Inhalte: Die alten Lektionen werden durch neue Terminseiten ersetzt (Abschnitt 16), und `site/assets/js/kurs.js`, `labor.js` sowie die Explorables dürfen dafür geändert werden.
Ergänzend lesen: `KONZEPT.md`, `DESIGN.md`, `docs/ARCHITEKTUR-BACKEND.md` (älterer Entwurf; wo er diesem Dokument widerspricht, gilt dieses), `docs/app/recherche/*.md` (belegte Fakten zu Azure, Pyodide, Claude-API, Astro).

## 1. Ziel und Grundsätze

Aus der statischen Vorlesungs-Website wird eine installierbare Lern-App (PWA) für Studierende des Moduls Informatik (Maschinenbau, DHBW). Sie läuft auf Azure, funktioniert offline, kennt ein Konto (GitHub-Login) mit Abgleich über Geräte, eine Werkbank für eigene Programme mit Teilen per Link und einen Tutor-Chat, der beim Lösen hilft, aber keine Lösungen verrät.

Grundsätze:

1. **`site/` bleibt die Quelle der Inhalte.** Die Werkzeugseiten und Altseiten werden weiter dort gepflegt (Lektions-Sessions und Videoproduktion arbeiten unverändert; `site/` bleibt auch für sich allein über einen einfachen Dateiserver lauffähig). Die App ist eine Build-Schicht darüber: Sie nimmt den Inhalt jeder Seite unverändert und setzt ihn in die gemeinsame Hülle. **Nachtrag 2026-11-23:** Lektionen sind MDX (`app/inhalte/`, Abschnitt 15); `site/lektionen/` ist leer, die Lektionen des alten Kurses sind entfernt. Bisher gibt es nur Termin 01 (V01).
2. **Ohne Login bleibt alles nutzbar** (Lernen, Python, Fortschritt lokal, Werkbank lokal). Konto braucht nur: Abgleich, Teilen, Tutor und im Wettbewerb antreten (dafür zusätzlich der Kurscode).
3. **Offline zuerst.** Lesen und Schreiben gehen immer zuerst lokal; das Netz gleicht im Hintergrund ab.
4. **Weniger ist mehr.** Keine Funktion, die nicht in diesem Dokument steht. Keine Punkte, Ranglisten, Abzeichen. Einzige Ausnahme sind die Challenges (`docs/LICHTSPUR.md`): Abgegebene Fassungen und Ergebnisse werden je Challenge gespeichert und spätestens am 30.09.2027 gelöscht; beim Turnier stehen die ersten drei Plätze am Beamer. Weiterhin keine Gesamtwertung, keine Punkte, keine Abzeichen. Details gehören hinter „Mehr“.
5. **Nur Desktop (ab 1100 px) und Tablet (768 bis 1099 px, quer und hoch).** Nicht für Handys optimieren oder testen. DESIGN.md Regel 11 („Mobil zuerst“) ist überholt; Regeln 1 bis 10 und 12 bis 15 gelten.
6. **Kein Framework im Browser.** Client-Code ist klassisches JavaScript (IIFE, globale Objekte), wie der Bestand. Astro erzeugt nur statisches HTML.
7. **Datensparsam.** Server speichert nur pseudonyme IDs, Lernstand, Programme, Anzeigenamen und, mit eigener Zustimmung, Abgaben zum Wettbewerb samt Fantasiename und Ergebnis. Keine Namen, E-Mails, Matrikelnummern. Keine fremden Dienste im Browser (Schriften und Pyodide werden selbst gehostet).
8. Sprache der Oberfläche: Deutsch, Du-Ansprache, ohne Emojis. Icons nur als SVG aus dem Sprite `site/assets/img/icons.svg`.
9. Kosten: Azure höchstens 30 USD im Monat (Ziel: unter 5). Free-Tarif von Static Web Apps, Cosmos DB Serverless, ein kleines Storage-Konto.

## 2. Ordner und Zuständigkeiten

```
site/                    Inhalte (Bestand). Nur die in Abschnitt 11 genannten Dateien dürfen geändert werden.
app/                     Astro-Projekt (Hülle, neue Seiten, Build)
  kurs.yaml              eine Quelle für den Kurs: Semester, Einheiten, 22 Termine, Lektionen mit Seiten (Abschnitt 16)
  inhalte/vNN/           Lektionen: lerneinheit.mdx, labor.mdx und ihre Python-/JSON-Dateien (Abschnitt 15)
  astro.config.mjs       output static, build.format 'file', outDir dist
  src/layouts/App.astro  die Hülle (Leiste, Kopfzeile, Panel, Skript-Reihenfolge)
  src/components/        Bausteine der Hülle und der neuen Seiten
  src/lib/               Build-Logik: kurs.mjs (kurs.yaml lesen), quelle.mjs (site/-HTML zerlegen), navigation.mjs,
                         mdx/ (MDX übersetzen, Bausteine, Vergleich)
  src/pages/             neue Seiten und Durchreich-Routen für site/-Seiten
  public/app/            Client-Skripte und CSS der App (nicht gebündelt, per <script is:inline src>)
  skripte/               Node-Skripte: nach-build.mjs (ruft die folgenden), assets-kopieren, index-bauen, sw-bauen, pyodide-holen
  .cache/                heruntergeladene Fremddateien (Pyodide); nicht in Git
  dist/                  Build-Ausgabe; nicht in Git
api/                     Azure Functions (Node, Programmiermodell v4, CommonJS oder ESM laut Recherche)
  src/functions/         je Endpunktgruppe eine Datei
  src/lib/               auth.js, ablage.js (Cosmos + Datei/Speicher für lokal), pruefen.js, limits.js, antwort.js
  daten/                 beim Build erzeugt: aufgaben.json (Aufgabentexte und Musterlösungen für den Tutor); nicht in Git, nicht öffentlich
  tests/                 node:test
infra/                   main.bicep, Parameter, bereitstellen.ps1, README.md
tests/e2e/               entfällt: die Playwright-Prüfungen liegen in app/skripte/pruefe-*.mjs (Abschnitt 12)
docs/app/                dieses Dokument, recherche/, BETRIEB.md, uebergaben/
```

Dateizuständigkeit ist strikt. Wer etwas außerhalb seines Bereichs braucht, ändert es nicht selbst, sondern schreibt den Wunsch nach `docs/app/uebergaben/<rolle>.md` und meldet ihn im Abschlussbericht. Niemand committet, pusht oder wechselt den Branch; das macht die Koordination.

| Rolle | besitzt |
|---|---|
| Fundament | `app/` Grundgerüst: package.json, astro.config.mjs, `kurs.yaml`, `src/layouts/`, `src/lib/`, Durchreich-Routen, `public/app/kern.js`, `public/app/shell.js`, `public/app/shell.css`, `skripte/nach-build.mjs`, `assets-kopieren.mjs`, `index-bauen.mjs`, `staticwebapp.config.json`, neue Icons im Sprite |
| Navigation | `src/pages/index.astro` (Heute), `lernpfad.astro`, `kurs.astro` (Über den Kurs), `glossar.astro`, `src/components/` für diese Seiten, `public/app/heute.js`, `lernpfad.js`, `suche.js`, `suche.css`, `seiten.css` |
| PWA | `skripte/sw-bauen.mjs`, `sw-vorlage.js`, `pyodide-holen.mjs`, `public/app/pwa.js`, `pwa.css`, `public/manifest.webmanifest`, `public/app/icons/`, `src/pages/offline.astro`, Schriften in `site/assets/fonts/`, die in Abschnitt 11 genannten Änderungen an `site/assets/css/dhbw-base.css` und `site/assets/js/kurs.js` |
| API und Infrastruktur | `api/` (außer Tutor-Dateien), `infra/`, `docs/app/BETRIEB.md` |
| Konto und Abgleich | `public/app/speicher-azure.js`, `konto.js`, `konto.css`, `src/pages/konto.astro` |
| Werkbank | `src/pages/werkbank.astro`, `geteilt.astro`, `public/app/werkbank.js`, `geteilt.js`, `werkbank.css` |
| Tutor | `api/src/functions/tutor.js`, `api/src/lib/tutor/`, `api/tests/tutor*.js` (Tests, Angriffs- und Oberflächenlauf), `api/tests/tutor-angriffe.json`, `public/app/tutor.js`, `tutor.css` |
| Dozent | `api/src/functions/dozent.js`, `api/src/lib/dozent.js`, `gruppenbild.js`, `kursstruktur.js`, `api/tests/dozent.test.js`, `src/pages/dozent.astro`, `public/app/dozent*.js`, `dozent.css`, `lager.js`, `startdialog.js`, `skripte/pruefe-dozent.mjs` (`FORTSCHRITT.md`, Abschnitt 7) |
| Wettbewerb | Wettbewerbs-Routen unter `api/src/`, `site/werkzeuge/wettbewerb.html`, `site/assets/js/wettbewerb.js`, `site/assets/js/lichtspur-motor.js` (Rechenteil, den auch die Lichtspur-Seite benutzt), `site/assets/css/wettbewerb.css`, `app/src/pages/werkzeuge/wettbewerb.astro` |
| Inhalte (MDX) | `app/inhalte/`, `app/src/lib/mdx/`, `app/skripte/tests/mdx.test.mjs`, `docs/app/INHALTE.md` (Abschnitt 15) |
| Integration | Zusammenspiel über alle Bereiche: `app/skripte/pruefe-alles.mjs`, `pruefe-zusammenspiel.mjs`, `skripte/tests/kern.test.mjs`, `docs/app/uebergaben/integration.md`; darf für das Zusammenspiel in `app/`, `api/`, `infra/`, `docs/app/` ändern |
| Tests | `tests/e2e/`, `playwright.config.*`, Wurzel-`package.json` (nur Test-Skripte) |

## 3. Build

`npm run build` in `app/` erzeugt `app/dist/`:

1. **Astro** baut die neuen Seiten und die Durchreich-Routen. URLs bleiben wie im Bestand: `index.html`, `lektionen/v01-ablauf-und-erste-programme.html`, `bibliothek.html` usw. (build.format `file`). Dadurch bleiben alle relativen Verweise in Inhalten und Skripten (`../assets/...`) gültig.
2. **Durchreichen einer `site/`-Seite** (`src/lib/quelle.mjs`): HTML lesen, zerlegen in
   - `<title>`, `<meta name="description">`, die `<link rel="stylesheet">` des Kopfs (Reihenfolge erhalten),
   - Attribute von `<body>` (`data-page`, `data-lesson`, `data-assist` …),
   - Inhalt von `<body>` **ohne** `<header class="dhbw-header …">`, ohne `<footer class="dhbw-footer …">`, ohne Sprunglink `.k-skip` (die Hülle bringt eigene mit),
   - die `<script src>`-Tags am Ende (Reihenfolge und `defer` erhalten).
   Der Inhalt wird byte-genau übernommen (Leerzeichen in `<pre>`, `<textarea>`, `<script type="text/x-python">` und `application/json` dürfen sich nicht ändern). Nur diese Umschreibungen sind erlaubt: Verweise auf `index.html#lernpfad` → `lernpfad.html`; `<source src="…/assets/video/X.mp4">` → `${VIDEO_BASIS}/X.mp4`, wenn die Umgebungsvariable `VIDEO_BASIS` gesetzt ist.
   `werkzeuge/labor-test.html` wird nicht veröffentlicht.
   Hat eine Lektionsseite eine MDX-Quelle (`app/inhalte/vNN/lerneinheit.mdx` bzw. `labor.mdx`), liefert `quelle.mjs` dieselben Felder aus dem übersetzten MDX (Abschnitt 15); die Umschreibungen gelten unverändert.
3. **`skripte/nach-build.mjs`** (läuft nach Astro, ruft der Reihe nach):
   - `assets-kopieren.mjs`: `site/assets/**` → `dist/assets/**`, `site/notebooks/**` → `dist/notebooks/**`. Mit gesetztem `VIDEO_BASIS` werden `*.mp4` ausgelassen.
   - `index-bauen.mjs`: erzeugt aus `kurs.yaml` und den `site/`-Seiten
     - `dist/app/daten/kurs.json` (Termine; je Lektion `abschnitte`, `aufgaben` **beider** Seiten in Lesereihenfolge, Theorie zuerst, je `{id, titel, seite: 'theorie'|'programmieren', teil: 'A'|'B'|'P', sterne, pruefbar: [ids]}` (`P` = Aufgabe der Programmieren-Seite, `A`/`B` = Übung der Theorie), `quizze: [{id, seite, titel}]`, `quiz` = erste Kennung),
     - `dist/app/daten/suche.json` (Lektionen, Abschnitte, Aufgaben, Bibliothekseinträge, Glossarbegriffe),
     - `dist/app/daten/glossar.json` (aus allen `abbr.k-begriff[data-erklaerung]`, je Begriff die erste Lektion),
     - `api/daten/aufgaben.json` (je Aufgabe: Lektion, id, Titel, Aufgabentext als Klartext, Musterlösung aus `script[data-role="solution"]`, erlaubte Konstrukte bis zu dieser Lektion) und im Feld `kurs` die Kursstruktur für das Gruppenbild (je Lektion Abschnitte, `quiz`, `quizze`, Stationen mit `seite` und prüfbaren Teilen; Abschnitt 14). Diese Datei wird nicht nach `dist/` geschrieben,
     - `api/daten/ablauf.json` (`{"V05": {titel, html}}`: die `<Dozent>`-Ablaufpläne; sie stehen auf keiner Seite, die API gibt sie nur Dozierenden). `api/daten/` steht nicht in Git und wird mit dem API-Paket ausgeliefert.
   - `pyodide-holen.mjs` (PWA): lädt die in `docs/app/recherche/03-pyodide-dateien.json` gelisteten Dateien einmalig nach `app/.cache/pyodide/` und kopiert sie nach `dist/pyodide/`.
   - `sw-bauen.mjs` (PWA): schreibt `dist/sw.js` mit Precache-Liste und Versions-Hash.
   Solange ein Skript der PWA-Rolle fehlt, überspringt `nach-build.mjs` es mit einem Hinweis.
4. Build-Version: Hash über die Ausgabe, verfügbar als `KursApp.seite.version` und im Service Worker.

`npm run dev` darf es geben, getestet wird aber immer der gebaute Stand über den SWA-Emulator: `npx @azure/static-web-apps-cli start app/dist --api-location api --port <port> --api-port <port>`.

## 4. Navigation und Hülle

### 4.1 Aufbau

```
┌──────┬───────────────────────────────────────────────────────────────┐
│ Rail │ Kopfzeile: Kontext (Lektionswähler / Reiter)   Status  Suche  │
│      ├───────────────────────────────────────────────────┬───────────┤
│      │ Inhalt (Bestandsseite oder neue Seite)            │ Panel     │
│      │                                                   │ (Tutor)   │
└──────┴───────────────────────────────────────────────────┴───────────┘
```

- **Leiste links** (`.app-rail`, 76 px, immer sichtbar, Symbol mit Text darunter): Heute · Kurs · Werkbank · Bibliothek. Unten: Tutor · Konto. Das aktive Ziel trägt `aria-current="page"`.
- **Kopfzeile** (`.app-bar`, 56 px, klebt oben): links der Kontext des Bereichs, rechts Statusanzeige (offline, Abgleich) und die Suche (Schaltfläche „Suchen“, Tastenkürzel Strg+K).
- **Bereiche und ihre Reiter** (eine Quelle: `src/lib/navigation.mjs`):

| Bereich | Reiter in der Kopfzeile | Seiten |
|---|---|---|
| Heute | keine | `index.html` |
| Kurs | Lernpfad · Glossar · Über den Kurs | `lernpfad.html`, `glossar.html`, `kurs.html` |
| Kurs, in einer Lektion | Lektionswähler „V01 · Erst der Ablauf, dann der Code“ (öffnet Liste aller Lektionen mit Fortschritt, nach Semester) · Umschalter Theorie / Programmieren · „Notebook“ als Link | `lektionen/vXX-*.html` |
| Werkbank | Programme · PAP-Editor · Roboterwelt · Lichtspur · Wettbewerb · 3D-Vorschau | `werkbank.html`, `pap-editor.html`, `werkzeuge/roboterwelt.html`, `werkzeuge/lichtspur.html`, `werkzeuge/wettbewerb.html`, `werkzeuge/3d-vorschau.html` |
| Bibliothek | keine | `bibliothek.html` |
| Klausur | entfernt (2026-11-25): Klausurtrainer und Probeklausur des alten Kurses | Stand im Tag `altbestand-alter-kurs` |
| Konto | keine | `konto.html`, `dozent.html` (Eintrag „Dozent“ in der Leiste und Verweis auf der Kontoseite, nur für Dozierende) |

- Zum Nachbartermin führt der Lektionswähler; er bleibt in derselben Ansicht. Die Pfeile der Kopfzeile blättern innerhalb der Seite (Abschnitte bzw. Aufgaben). Am Ende jeder Lerneinheit und jedes Labors steht ein klarer nächster Schritt (Lerneinheit → Labor → nächste Lektion); die Hülle ergänzt ihn, falls der Inhalt ihn nicht hat.
- Die Hülle merkt sich die zuletzt besuchte Seite samt Anker unter `inf-mb/app/zuletzt` (über `KursSpeicher`), damit „Heute“ und andere Geräte daran anknüpfen.
- Tablet: gleiche Leiste; das Panel liegt über dem Inhalt statt daneben.
- Panelbreite: Der Griff `.app-panel__griff` (role="separator", Pfeiltasten ±24 px, Umschalt ±96 px, Pos1 = 320 px, Ende = größte Breite, Eingabetaste oder Doppelklick = 380 px) setzt `--app-panel-w` (Logik in `kern.js`). Die gemerkte Breite wird nur angezeigt, soweit das Fenster sie zulässt. Ab 1100 px Fensterbreite (Panel neben dem Inhalt) bleiben dem Inhalt mindestens 520 px: größte Breite = Fenster − 76 − 520. Darunter liegt das Panel über dem Inhalt (größte Breite = Fenster − 76). Wird `.app-inhalt` schmaler als 860 px, setzt `kern.js` `html.app-eng`; dann stapeln sich Inhaltsleiste und Plan/Programm-Blöcke wie unter 1000 bzw. 1100 px (kurs.css, v01.css). `.app-inhalt` schneidet Überstand ab, die Seite scrollt nie quer; die Prüfung misst deshalb die rechte Kante der Bedienelemente.
- Terminseiten (Theorie und Programmieren, `body.app--termin`): Die App-Leiste (☰) und die Liste der Seite öffnen als Überlagerung. Theorie (`shell.js`): „2/6“ öffnet die Abschnittsliste, daneben zum vorigen und nächsten Abschnitt; Text steht in Lesebreite (44rem), Bausteine, Tabellen und Übungen nutzen bis 66rem. Seite „Programmieren“ (`labor.js`, `labor.css`): feste Höhe, Aufgabenliste als Überlagerung (`[data-lab-liste]` in der Kopfzeile), Stationen mit Arbeitsfeld in zwei Spalten (`.a-task.l-split`: `.l-lese` | `.l-griff` | `.l-werk`), Teiler rastet bei 0/40/60 % und wird je Gerät unter `inf-mb-app:teiler` gemerkt. Unter 700 px nutzbarer Breite stehen Auftrag und Arbeitsfeld übereinander. Bei offener Bildschirmtastatur (`html.kbd-offen`) bleibt das Arbeitsfeld mit der Zeichenzeile `.l-zeichen`.
- Tastatur: Sprunglink „Zum Inhalt“, sichtbarer Fokus, alle Ziele per Tab erreichbar, Strg+K Suche, Esc schließt Panel und Dialoge.
- Beamer-Modus (Terminseiten, `assets/js/beamer.js` + `assets/css/beamer.css`): an über `?beamer=1` oder „Beamer“ im Menü, aus mit Esc oder dem Kreuz. Ein Abschnitt (davor der Seitenkopf) bzw. eine Station je Ansicht; Pfeiltasten, Bild auf/ab oder Tippen am Rand. Die Wurzelschrift wächst mit der Breite (1920 px: Text 27 px). Leisten, Meldungen und persönliche Stände (gelöst, Fortschritt, erledigt) sind ausgeblendet. In Feldern und im Editor gehören die Tasten dem Feld; dort verlässt das erste Esc das Feld.
- Druck: Leiste, Kopfzeile, Panel ausgeblendet.

### 4.2 DOM-Vertrag der Hülle

```html
<body class="app" data-bereich="kurs" data-page="lerneinheit" data-lesson="V01" …Attribute der Bestandsseite…>
  <a class="app-skip" href="#inhalt">Zum Inhalt springen</a>
  <nav class="app-rail" aria-label="Bereiche">
    … <a data-app-ziel="heute">…  <button type="button" data-app-aktion="tutor">…  <a data-app-ziel="konto" data-app-konto>…
  </nav>
  <header class="app-bar">
    <div class="app-bar__kontext" data-app-slot="kontext">…</div>
    <div class="app-bar__status" data-app-slot="status" aria-live="polite"></div>
    <button type="button" class="app-bar__suche" data-app-aktion="suche">…</button>
  </header>
  <div class="app-flaeche">
    <div class="app-inhalt"> …Inhalt der Seite; enthält das Element mit id="inhalt"… </div>
    <aside class="app-panel" data-app-slot="panel" hidden aria-label="Tutor"></aside>
  </div>
  <div class="app-meldungen" data-app-slot="meldungen" aria-live="polite"></div>
  …Skripte…
</body>
```

Bestandsinhalte setzen teils voraus, dass der Inhalt die volle Fensterbreite hat (z. B. `--lab-w: 90vw` im Labor, `position: sticky; top`). Das Fundament passt das in `shell.css` an (Variablen überschreiben, `scroll-margin-top`, klebende Elemente unter die Kopfzeile), ohne `site/`-CSS zu ändern.

### 4.3 Skript-Reihenfolge auf jeder Seite

1. `assets/js/speicher.js` (Bestand, immer zuerst)
2. `app/kern.js` (definiert `window.KursApp`; setzt vor allem anderen `window.KURS_PYODIDE_BASIS`)
3. `app/speicher-azure.js` (hängt sich nach erfolgreichem Login an)
4. die Skripte der Bestandsseite in Originalreihenfolge
5. mit `defer`: `app/shell.js`, `app/suche.js`, `app/tutor.js`, `app/pwa.js`, `app/werkbank-knopf.js` (falls vorhanden) und seitenspezifische Skripte

Alle Verweise sind relativ zur Seite (wie im Bestand), damit die Seiten auch aus Unterordnern funktionieren. Cache-Busting über `?v=<Build-Hash>` nur für `app/*`-Dateien.

### 4.4 `window.KursApp` (app/kern.js)

```js
KursApp.seite      // { art, bereich, lektion: 'V01'|null, basis: '../'|'./', version }
KursApp.url(p)     // 'lernpfad.html' → relativ zur aktuellen Seite korrekt
KursApp.kurs()     // Promise<kurs.json> (einmal geladen, danach aus dem Speicher)
KursApp.api(pfad, opt)   // fetch auf /api/…; JSON rein/raus; setzt Kopfzeile 'X-Kurs-App: 1';
                         // wirft Error mit .status, .daten; ohne Netz .offline === true
KursApp.konto.status()   // Promise<{angemeldet, anzeigename, benutzerId, dozent}>; zwischengespeichert; offline: letzter bekannter Stand
KursApp.konto.anmelden() // leitet zu /.auth/login/github?post_login_redirect_uri=<aktuelle Seite>
KursApp.konto.abmelden()
KursApp.an(name, fn)     // Ereignisse: 'konto' (Statuswechsel), 'abgleich' ({zustand:'laeuft'|'ok'|'offen'|'fehler', offen:n}), 'netz' ({online})
KursApp.sende(name, daten)
KursApp.melde(text, {art:'info'|'ok'|'fehler', aktion:{text, fn}})   // kurze Meldung unten
KursApp.panel.oeffnen(id) / schliessen() / istOffen()
KursApp.fortschritt.lektion('V01')   // Promise<{abschnitte:{fertig,gesamt}, aufgaben:{geloest,gesamt}, status, …}>
                         // eine Zählregel für alle Anzeigen: Pflichtabschnitte (Deep Dive „freiwillig“ zählt nicht),
                         // Aufgaben beider Seiten je prüfbarem Teil; synchron: fortschritt.termin(terminAusKursJson)
KursApp.termin.lang('V01')  // 'Termin 01' (Anzeige); .kurz('V01') → 'T01'; .text(satz) ersetzt Kennungen in einem Satz
KursApp.icon(id)         // SVG-Element aus dem Sprite
```

**Kennung intern, Termin sichtbar.** Die Kennung einer Lektion (`V01`) ist nur Schlüssel: Adressen (`v01-labor.html`), `data-lesson` und andere data-Attribute, Speicherpfade (`inf-mb/v01/…`), `kurs.yaml`, `kurs.json`, `aufgaben.json`, API-Daten und das Feld `lektion` im Suchindex bleiben unverändert, damit gespeicherter Lernstand gültig bleibt. Studierende sehen und hören sie nirgends: lang „Termin 01“, wo der Platz knapp ist (Marke, Tabellenzelle) „T01“. Die Umrechnung steht an einer Stelle, `src/lib/kurs.mjs`: Jede Lektion trägt `terminNr`, `terminLang` und `terminKurz`, abgeleitet aus dem Termin, auf den `termine[].lektion` zeigt (nicht aus den Ziffern der Kennung). Die Hülle (Kopfzeile, Titel, „Weiter“) und `index-bauen.mjs` (Suche, `kurs.json`, `aufgaben.json` → `termine` für den Tutor) benutzen diese Felder; jede Seite trägt die Zuordnung als `<script id="app-termine" type="application/json">`, `app/kern.js` stellt sie als `KursApp.termin` und `window.KursTermine` bereit (auch für `site/assets/js/editor.js`, labor.js, kurs.js). Der Tutor bekommt „Termin: Termin 07“ statt der Kennung in seinen Kontext (`api/src/lib/tutor/kontext.js`, `terminLang`). Neuer sichtbarer Text, der eine Lektion nennt, geht immer über diese Umrechnung. `npm run pruefen` (pruefe-seiten.mjs) prüft auf jeder gebauten Seite, in der Suche und in der Befehls-Bibliothek, dass in sichtbarem Text, aria-label, title, alt und placeholder kein `V` + zwei Ziffern steht (ohne Ausnahme, auch die abgeschaltete Kursseite kurs.html).

Fortschritt liegt wie bisher in `KursSpeicher`: `inf-mb/<lektion>/done` (Abschnitte), `…/aufg` (gelöste Aufgaben), `…/begonnen`, `…/gesehen`, `…/quiz-<id>`, `…/code:<aufgabe>`.

### 4.4a Bearbeitungen der Aufgaben (Schlüssel)

Was Studierende an einer Aufgabe bearbeitet haben, bleibt erhalten und kommt beim Wiederöffnen zurück. Ein Eintrag je Aufgabe unter `inf-mb/<lektion>/<schlüssel>` (Zeichen `A-Za-z0-9:._-`, höchstens 64 KB; der Abgleich mit dem Konto (`speicher-azure.js`) nimmt alle Einträge von selbst mit, auch das Löschen). Hilfe dafür: `KursSpeicher.stand(lektion, schlüssel)` und `KursSpeicher.hash(text)` in `speicher.js`. `aendern(fn)` schreibt entprellt (600 ms) und zusätzlich beim Verlassen der Seite (`pagehide`, Seite im Hintergrund); `wiederherstellen(fn)` baut den Stand beim Laden auf und noch einmal, wenn er erst später aus dem Konto eintrifft (anderes Gerät), solange an dieser Aufgabe noch nichts geändert wurde. Jeder Wert hat `v: 1`. Passt ein Stand nicht mehr zur Aufgabe (Fingerabdruck `f` der Vorlage, Zahl der Lücken oder Zeilen, unbekannte Kennungen), wird er verworfen und nichts falsch eingesetzt.

| Aufgabenart | Schlüssel | Wert |
|---|---|---|
| Code, Ausführen, Klausur (`aufgaben.js`) | `code:<aufgabe>` | `{v, code, eingaben?, ab?, haken?}`: `eingaben` nur, wenn das Feld „Eingaben“ (Modus „vorab“) von der Vorgabe abweicht; `ab: 1` und `haken: [0/1, …]` nur bei der abgegebenen Klausuraufgabe (Selbstbewertung je Punkt des Schemas). Die Zeit wird nicht gespeichert, die Tests laufen beim Wiederherstellen nicht erneut. Ohne Änderung gegenüber der Vorlage gibt es keinen Eintrag. |
| Lückentext | `luecken:<aufgabe>` | `{v, f, w: [Text je Lücke]}`; `f` = Kennung der Vorlage |
| Zeilen ordnen | `zeilen:<aufgabe>` | `{v, f, p: [Zeilenkennung im Vorrat, in Reihenfolge], a: [[Zeilenkennung, Einrückung], …]}`; nach dem Wiederherstellen wird nicht neu gemischt |
| Ablauf verfolgen | `ablauf:<aufgabe>` | `{v, f, n: erreichter Schritt, r: [aufgedeckte Schritte], e?: {Variable: Eintrag im offenen Schritt, '#out': Ausgabe}}`; „gelöst nur ohne Aufdecken“ gilt weiter; `f` ist ein Hash über Code, Spalten und Schritte (einschließlich `frage`), bei `ausgabe: false` mit Zusatz; die Schalter stehen in `docs/app/INHALTE.md` |
| Fehlersuche (`kurs.js`) | `fehler:<Kennung>` | `{v, s: [markierte Zeilen ab 0], a: 1 wenn aufgelöst}` |
| Vorhersage der Lerneinheit (`kurs.js`) | `tipp:<Kennung>` | `{v, t: Text des gewählten Tipps, g: 1 wenn das Programm danach lief}`; `t` statt Platz, weil die Antworten gemischt stehen |
| Quiz und Selbstcheck (`kurs.js`) | `frage:<quiz>.<frage>` | `{v, f, p: Punkte im ersten Versuch, ok, a: Antwort (Auswahl: Nummern in der Reihenfolge der Vorlage; sonst Text), o: 1 wenn zum Nochmal-Versuch geöffnet, s: 1 wenn der erste Versuch falsch war und die Lösung noch verborgen ist; ohne `s` gilt eine falsche Antwort als aufgelöst; `a` fehlt, wenn im zweiten Versuch ohne Antwort „Lösung zeigen“ gewählt wurde}`; Fragen und Antworten stehen weiter in zufälliger Reihenfolge |

`<aufgabe>` ist die Kennung der Aufgabe (`data-id`). Fehlersuche und Vorhersage haben keine eigene Kennung: Ihr `<Kennung>` ist ein kurzer Hash aus Titel, Text und Code; ändert sich der Text, beginnt die Aufgabe von vorn (der alte Eintrag bleibt ungenutzt liegen). Das Gesamtergebnis `quiz-<id>` bleibt unverändert und ist weiter das Einzige, was die Dozenten-Übersicht liest (neben `aufg`, `begonnen`, `done`); sie zählt die neuen Einträge nicht und zeigt nie Inhalte (`api/tests/dozent.test.js`). Abschnitte der Lerneinheit: `done` (`{Abschnitt: 1}`, automatisch nach Lesezeit oder von Hand) und `done-aus` (`{Abschnitt: 1}`, nach „Rückgängig“: wird nicht mehr automatisch abgehakt). Frei von Kollisionen mit `aufg`, `begonnen`, `done`, `done-aus`, `gesehen`, `quiz-<id>`, `pap:<id>` (gezeichneter Plan) und `prog:<id>` (Werkbank).

Nicht gespeichert: Reglerstellungen der interaktiven Bausteine (Explorables), Beispiel-Runner ohne Aufgabenkennung, Tutor-Verlauf, die im Terminal getippten Eingaben, Ausgaben und Testergebnisse.

„Zurücksetzen“ (bei Zeilen ordnen „Neu mischen“, bei der Klausur „Neu schreiben“, bei Ablauf und Fehlersuche „Von vorn“ / „Von vorn beginnen“, beim Runner mit Vorhersage „Zurücksetzen“) löscht den Eintrag und stellt die Vorlage her. Der Status „gelöst“ (`aufg`) bleibt davon unberührt.

Prüfung: `app/skripte/pruefe-stand.mjs` (Teil von `pruefe-alles`).

### 4.4b Eine Liste: was wo zählt

Jede Aufgabe der Programmieren-Seite zählt genau einmal (`<Station>` mit genau einer gezählten `<Aufgabe>`, höchstens 10 je Termin; der Build bricht sonst ab). Gruppen, freiwillige Aufgaben und Minutenangaben gibt es nicht. Nicht gezählt wird nur, was `data-count="0"` trägt (kleine Übungen der Lerneinheit).

Gestrichene Aufgaben: Ihr Eintrag in `aufg` und `begonnen` bleibt im Konto liegen, zählt aber nicht, weil alle Stellen nur die Kennungen aus `kurs.json` bzw. der Kursstruktur lesen (`kern.js`, `gruppenbild.js`, `dozent-auswertung.js`). Bekommt eine Aufgabe einen anderen Inhalt, bekommt sie eine neue Kennung. Prüfung: `api/tests/gestrichen.test.js`, `app/skripte/tests/umbau.test.mjs`, am gebauten Stand `pruefe-seiten.mjs` (`listenRegeln`, `kursRegeln`).

## 5. Seiten der App (neu)

- **Heute** (`index.html`): 1. „Dein nächster Schritt“: der aktuelle Termin mit einem Hauptknopf und den Zeilen Theorie und Programmieren samt Stand. 2. „Offene Aufgaben“: bis zu drei ungelöste Aufgaben aus dem zuletzt gehaltenen Termin, danach ältere, noch nicht geschaffte Termine, zusammen höchstens fünf Zeilen. 3. Dezent: höchstens ein Hinweis auf Konto oder Installation, solange nicht geschehen. Kein Dashboard, keine Statistikflut.
- **Lernpfad** (`lernpfad.html`): die 22 Termine des Plans in zwei Semestern (Abschnitt 16). Je Termin Theorie und Programmieren mit „Teil x von y“, wenn eine Einheit über mehrere Termine läuft. Rechts die eigenen Seiten des Termins mit Stand und den Zielen Theorie/Programmieren; solange es sie nicht gibt, das bisherige Material (Lektionen, aus denen der Termin entsteht) mit Stand. Freigabedaten (Feld `freigabe`) erscheinen als „ab TT.MM.“, gesperrt wird nichts.
- **Über den Kurs** (`kurs.html`): Leitidee, Ablauf eines Termins, „Startklar“ (Inhalte der bisherigen Startseite `site/index.html`, redaktionell unverändert).
- **Glossar** (`glossar.html`): alle Begriffe A bis Z mit Erklärung und Link zur Lektion der ersten Einführung; Filterfeld.
- **Suche** (Dialog, Strg+K): durchsucht `suche.json`; Gruppen Lektionen, Aufgaben, Bibliothek, Glossar; Pfeiltasten und Enter.
- **Werkbank**, **Geteilt**, **Konto**, **Offline**: siehe Abschnitte 7 bis 9.
- **Kursübersicht** (`dozent.html`, nur für Dozierende): siehe Abschnitt 14.
- **Wettbewerb** (`werkzeuge/wettbewerb.html`): das eigene Lichtspur-Programm abgeben (Zustimmung, Fantasiename, Kurscode), Fassungen gegen die Hausprogramme vergleichen, eine ältere zurückholen oder antreten lassen, das eigene Ergebnis sehen, aufhören. Geschrieben wird das Programm auf der Lichtspur-Seite. Dozierende sehen dort zusätzlich die Abgaben, öffnen und schließen die Abgabe, sperren Namen und gehen zum Turnier (`werkzeuge/lichtspur.html?abgaben#turnier`, rechnet im Browser des Dozenten).

## 6. API (`/api/*`, Azure Functions)

Allgemein:
- Antworten sind JSON (`content-type: application/json; charset=utf-8`), Fehler als `{fehler: 'kurzcode', meldung: 'deutscher Satz'}`.
- Benutzer ergibt sich nur aus dem Header `x-ms-client-principal` (Base64-JSON), nie aus Pfad oder Body. `benutzerId = HMAC-SHA256(identityProvider + ':' + userId, BENUTZER_SALT)` als Hex (32 Zeichen). Nur der Anbieter `github` wird akzeptiert.
- Ändernde Anfragen (POST, PUT, DELETE) verlangen die Kopfzeile `X-Kurs-App: 1` und `content-type: application/json` (Schutz gegen fremde Seiten), sonst 400.
- Größen: Body höchstens 256 KB; ein Eintrag höchstens 64 KB; je Benutzer höchstens 5000 Einträge und 50 geteilte Programme.
- Alle Eingaben werden geprüft (`api/src/lib/pruefen.js`). Pfade: `^inf-mb/[a-z0-9-]{1,40}/[A-Za-z0-9:._-]{1,120}$`.
- Nichts Personenbezogenes in Logs (keine userDetails, keine Inhalte).

| Methode und Route | Login | Zweck |
|---|---|---|
| `GET /api/status` | nein | `{ok, version, tutor: true|false, ablage: 'cosmos'|'datei'}` |
| `GET /api/ich` | nein | ohne Login `{angemeldet:false}`; mit Login `{angemeldet:true, benutzerId, anzeigename, neu, freigeschaltet, dozent}`; legt beim ersten Aufruf das Benutzerdokument an (Anzeigename leer) |
| `PUT /api/ich` | ja | `{anzeigename}` (2 bis 30 Zeichen, Buchstaben, Ziffern, Leerzeichen, `-_.`) |
| `GET /api/eintraege?seit=<ISO>` | ja | `{eintraege:[{pfad, wert, geaendert, geloescht}], serverzeit}`; mit `seit` nur Änderungen danach (nach Server-Schreibzeit) |
| `PUT /api/eintraege/{*pfad}` | ja | Body `{wert, geaendert}`; legt an oder überschreibt, wenn `geaendert` neuer ist; 200 `{eintrag}`; 409 `{eintrag}` mit dem neueren Serverstand |
| `DELETE /api/eintraege/{*pfad}?geaendert=<ISO>` | ja | Löschmarke (gleiche Regel „neuester gewinnt“) |
| `POST /api/abgleich` | ja | Body `{eintraege:[{pfad, wert, geaendert, geloescht?}], seit}`; wendet alle an (höchstens 500 je Aufruf) und liefert `{uebernommen, eintraege:[alles, was auf dem Server neuer ist bzw. seit 'seit' geändert wurde], serverzeit}` |
| `GET /api/konto/export` | ja | alle Daten des Benutzers als JSON (Einträge, geteilte Programme, Profil) |
| `DELETE /api/konto` | ja | löscht alle Daten des Benutzers endgültig (Einträge, geteilte Programme, Profil, Tutor-Zähler) |
| `POST /api/geteilt` | ja | Body `{titel, code, lektion?}` → `{id, erstellt}`; unveränderlicher Schnappschuss; `id` ist 10 Zeichen, zufällig, nicht erratbar; verlangt gesetzten Anzeigenamen |
| `GET /api/geteilt/{id}` | nein | `{id, titel, code, lektion, autor (Anzeigename), erstellt}` oder 404 |
| `GET /api/geteilt` | ja | eigene geteilte Programme `{eintraege:[{id, titel, erstellt}]}` |
| `DELETE /api/geteilt/{id}` | ja | nur eigene |
| `POST /api/tutor` | ja | siehe Abschnitt 10 |
| `GET /api/dozent/uebersicht` | ja, Dozent | Gruppenbild, siehe Abschnitt 14 |
| `PUT`, `DELETE /api/ich/zustimmung` | ja | freiwillig mitmachen (Kursname) oder aufhören; löscht dann Akten und Startcheck-Antworten (`FORTSCHRITT.md`, Abschnitt 2) |
| `GET`, `PUT /api/kurs/aktuell` | GET nein, PUT Dozent | `{aktuell, loesungen, termine, heute}`: aktuelle Vorlesung, Übersteuerung der Lösungsfreigabe, verschobene Termine, Servertag (Europe/Berlin) |
| `GET /api/dozent/kurs`, `GET /api/dozent/student` | ja, Dozent | Auswertung je Person, nur mit Zustimmung (`FORTSCHRITT.md`, Abschnitt 4) |
| `GET`, `PUT /api/dozent/startcheck`, `GET /api/dozent/startcheck/ergebnis` | ja, Dozent | Startcheck bearbeiten, öffnen, auswerten (`FORTSCHRITT.md`, Abschnitt 5) |
| `GET`, `POST /api/startcheck` | ja | offenen Startcheck lesen und einmal abgeben; nie mit Antworten oder Bewertung |
| `GET /api/wettbewerb` | ja | eigener Stand: `{spiel, offen, name, nameGesperrt, zustimmung, freigeschaltet, restHeute, gewaehlt, fassungen, ergebnis}`; nie Namen, Kennungen oder Ergebnisse anderer |
| `POST /api/wettbewerb` | ja, Kurscode | `{code, satz, name?, zustimmung?}` → 201 Stand; die neue Fassung tritt an. Code höchstens 8 KB, Satz höchstens 80 Zeichen, 5 Abgaben je Tag und Konto, 500 im Kurs; erste Abgabe nur mit `zustimmung: true`; Name aus lateinischen Buchstaben (auch Umlaute), Ziffern, Leerzeichen, Punkt und Strichen. 409 `zurueckgezogen`, wenn die Teilnahme oder das Konto während der Abgabe gelöscht wurde |
| `PUT /api/wettbewerb` | ja | `{gewaehlt}` oder `{name}` → Stand; bei geschlossener Abgabe 409 (außer neuer Name nach einer Sperre) |
| `DELETE /api/wettbewerb` | ja | zieht die Zustimmung zurück, löscht Fassungen, Name und Ergebniszeile; ein gesperrter Name bleibt gesperrt |
| `GET`, `PUT /api/dozent/wettbewerb` | ja, Dozent | Abgaben (gewählte Fassung je Konto, Kursname nur bei Konten, die mitmachen) und Ergebnis lesen; Abgabe öffnen oder schließen, Name sperren (`{sperren: id, name}`: gesperrt wird der gesehene Name, auch wenn das Konto inzwischen anders heißt) oder entsperren, Ergebnis speichern (nur bei geschlossener Abgabe; `raus: true` heißt im Turnier hängengeblieben) |

**Nachtrag 2026-11-23 (nach der Sicherheitsprüfung der API; maßgeblich sind die Details in `docs/app/uebergaben/api.md`, Abschnitte 2, 3 und 7):**
- `POST /api/abgleich` liefert zusätzlich `abgelehnt: [{pfad, fehler, meldung}]`; ungültige Einträge werden einzeln abgelehnt, der Rest wird angewendet.
- Obergrenzen je Konto: 5000 lebende Einträge, 10 MB Werte, 50 geteilte Programme (atomar; 403 `grenze-erreicht`). Löschmarken zählen nicht und verfallen nach 180 Tagen.
- Mengenbremse auf allen Routen außer Tutor und Status: 429 `mengenbremse` (Client: wie offline behandeln).
- Nach „Konto löschen“ lehnt der Server 30 Tage lang ältere Stände ab (410 `konto-geloescht`), damit andere Geräte das Konto nicht wieder auffüllen. Die Tageszähler des Tutors bleiben dabei bis zum Tagesende stehen (sonst ließe sich das Kontingent durch Löschen zurücksetzen).
- Anzeigenamen mit Rollenwörtern (Prof, Dozent, Tutor, Admin, DHBW) sind gesperrt.

**Nachtrag 2026-11-23 (Integration, nach den Gesamtprüfungen):**
- `POST /api/geteilt` nimmt optional `eingaben` (Text für `input()`, höchstens 4 KB); `GET /api/geteilt/{id}` liefert `eingaben` (leer, wenn keine).
- Tutor-Freischaltung: Ist die Einstellung `KURS_CODE` gesetzt, antwortet `POST /api/tutor` ohne Freischaltung mit 403 `{fehler:'freischaltung'}`. `POST /api/ich/freischalten {code}` schaltet das Konto einmalig frei (200; falscher Code 403 `code-falsch`; höchstens 10 Versuche je Konto und Tag, sonst 429). `GET /api/ich` meldet `freigeschaltet`. Ohne `KURS_CODE` ist nichts freizuschalten. Gespeichert wird nur `freigeschaltet: true` im Profil, nie der Code.
- Python-Worker: `app/kern.js` startet jeden Worker der Seite mit einem Vorspiel, das ihm Netz nur zu `assets/` und `pyodide/` derselben Herkunft lässt (kein `/api/`, kein `/.auth/`) und Cache Storage, IndexedDB, weitere Worker und Kanäle entfernt. Grund: Geteilte Programme sind fremder Code und liefen sonst mit der Sitzung der Person.
- CSP: `connect-src` und `media-src` erlauben nur das eine Storage-Konto aus `VIDEO_BASIS` (beim Build eingesetzt, `skripte/assets-kopieren.mjs`), ohne `VIDEO_BASIS` keines.

Zeitstempel: ISO-8601 UTC. Der Server verwirft `geaendert` mehr als 5 Minuten in der Zukunft und setzt dann die Serverzeit. Bei Gleichstand bleibt der Serverstand.

Ablage (`api/src/lib/ablage.js`), eine Schnittstelle, zwei Umsetzungen:
- **Cosmos DB** (Produktion; Einstellung `COSMOS_VERBINDUNG`), Datenbank `lernapp`, Container:
  - `eintraege` (Partition `/benutzerId`; id = Pfad mit `/` ersetzt durch `|`; Felder `pfad, wert, geaendert, geschrieben (Serverzeit), geloescht`)
  - `benutzer` (Partition `/id`; `anzeigename, angelegt, letzterZugriff`; Tutor-Zähler je Tag als eigene Dokumente `tutor:<datum>` in derselben Partition wie der Benutzer oder in `zaehler`)
  - `geteilt` (Partition `/id`; `benutzerId, titel, code, lektion, autor, erstellt`)
  - `zaehler` (Partition `/id`; kursweite Tageszähler für den Tutor)
- **Wettbewerb** (keine neuen Container): je Konto ein Eintrag `inf-mb/wettbewerb/lichtspur` in `eintraege`, `{zustimmung: {version, am}, gewaehlt, naechste, fassungen: [{nr, satz, am, code}]}`, höchstens 20 Fassungen. Nur der Server schreibt ihn, er geht weder über den Abgleich noch über `/api/eintraege` an den Browser, verfällt wie die Startcheck-Antworten am 30.09.2027 und bleibt beim Ende des Mitmachens bestehen (eigene Zustimmung). Kursweit das Dokument `wettbewerb-lichtspur` in `benutzer`: `{offen, seit, namen: {<benutzerId>: {name, gesperrt?}}, gesperrt: [normalisierte Namen], ergebnis}` (verfällt ebenfalls am 30.09.2027); fehlt es, ist die Abgabe offen. „Konto löschen“ entfernt Eintrag, Name und Ergebniszeile; der Export enthält den Eintrag, den Namen und das eigene Ergebnis.
- **Datei** (lokal und Tests; `ABLAGE=datei`, JSON-Datei unter `api/.daten/`, bzw. `ABLAGE=speicher` rein im Arbeitsspeicher). Fehlt in Produktion `COSMOS_VERBINDUNG`, antwortet die API mit 503 statt still in den Arbeitsspeicher zu schreiben.

App-Einstellungen: `COSMOS_VERBINDUNG`, `BENUTZER_SALT`, `ANTHROPIC_API_KEY` (vom Besitzer gesetzt), `TUTOR_MODELL`, `TUTOR_LIMIT_NUTZER_TAG` (Standard 40), `TUTOR_LIMIT_KURS_TAG` (Standard 1500), `TUTOR_PRUEFER` (`an`/`aus`, Standard `an`), `KURS_CODE` (optional, Freischaltung für Tutor und Wettbewerb, vom Besitzer gesetzt), `DOZENT_IDS` (Kennungen der Dozierenden, vom Besitzer gesetzt; Abschnitt 14).

## 7. Konto und Abgleich (Client)

- Anmelden über GitHub (`/.auth/login/github`). Der Entra-Anbieter ist per Routenregel gesperrt.
- `konto.html`: Status (angemeldet oder nicht), Anzeigename ändern, „Arbeitsstand sichern / laden“ (Datei, wie bisher über `KursSpeicher.exportieren/importieren`), „Meine Daten herunterladen“ (`/api/konto/export`), „Konto und Daten löschen“ (mit Bestätigung), Abschnitt „Offline nutzen“ (Platzhalter, den die PWA-Rolle füllt: Element `<div data-pwa-einstellungen>`), kurzer Datenschutzhinweis (was gespeichert wird: pseudonyme Kennung, Lernstand, Programme, Anzeigename; keine Namen/E-Mails; Region EU; Tutor-Fragen gehen an Anthropic; Dozierende sehen nur Zahlen der ganzen Gruppe). Für Dozierende zusätzlich der Verweis „Kursübersicht für Dozierende“.
- `speicher-azure.js`: Adapter für `KursSpeicher` nach `site/assets/js/speicher.js`. Wichtig: Jede Seite ist ein eigener Seitenaufruf und liest beim Start synchron (`sofort.lesen`). Der Adapter muss deshalb **lokal zuerst** arbeiten: Er behält den localStorage-Stand als synchrone Quelle (`alleSync`) und gleicht zusätzlich mit dem Server ab. Schreibvorgänge gehen sofort lokal und werden gebündelt (kurze Wartezeit, z. B. 1,5 s) per `POST /api/abgleich` übertragen. Nicht Übertragenes bleibt als „offen“ markiert (eigener localStorage-Schlüssel) und wird bei Start, `online`, Tab-Fokus und alle 60 s (nur sichtbarer Tab) nachgereicht; dabei holt derselbe Aufruf Änderungen anderer Geräte (`seit`). Änderungen von außen erreichen die Seite über den Abonnenten-Mechanismus des Kerns.
- Erster Login auf einem Gerät mit lokalem Stand: Dialog „Deinen bisherigen Arbeitsstand aus diesem Browser in dein Konto übernehmen?“ mit Anzahl der Einträge. Ja: zusammenführen (neuester gewinnt). Nein: lokaler Stand bleibt lokal und wird nicht hochgeladen, der Kontostand wird geladen.
- Abmelden: Abgleich stoppen; fragen, ob der Stand auf diesem Gerät bleiben oder entfernt werden soll.
- Anzeige in der Kopfzeile (`data-app-slot="status"`): nichts, wenn alles in Ordnung ist; „Offline“ bzw. „n Änderungen warten auf Abgleich“, wenn nicht.

## 8. Werkbank und Teilen

- `werkbank.html`: links Liste der eigenen Programme (Titel, zuletzt geändert), Mitte Editor mit Ausführen (bestehender Runner: `.k-runner` mit `textarea.k-runner__code.py-editor`, `KursRunner`, `KursEditor`), darüber Titel und Aktionen: Neu · Duplizieren · Löschen · Herunterladen (.py) · Teilen. Leerer Zustand mit einem Beispiel und einem Satz Erklärung.
- Eingaben für `input()` (überall, wo Code läuft: Runner in `kurs.js`, Labor-Code-Aufgaben in `aufgaben.js`, Werkbank, geteilte Programme): Voreinstellung ist der **Terminal-Dialog**: Die Aufforderung erscheint in der Ausgabe, dahinter ein Eingabefeld (beschriftet mit der Aufforderung; Enter sendet, Escape oder „Abbrechen“ beendet). Der Umschalter „Eingaben: im Terminal | vorab eintragen“ erscheint nur, wenn der Code `input(` enthält; die Wahl gilt je Gerät für alle Laufoberflächen (`localStorage` `kurs-eingabemodus`, kein Abgleich mit dem Konto). „vorab eintragen“ ist der frühere Stand (Feld „Eingaben“, Vorbelegung über `data-stdin`/`data-inputs`, EOFError-Hinweis bei fehlender Zeile).
  - Bauweise „Wiederholungslauf“ (`KursPy.terminal` in `kurs.js`): Das Programm läuft mit der Liste der bisher getippten Eingaben. Ist sie beim nächsten `input()` leer, endet der Lauf mit dem Signal `_KcEingabe` (von `BaseException` abgeleitet, damit `except Exception` es nicht schluckt; ein nacktes `except:` löst es über eine Trace-Funktion in seiner ersten Zeile erneut aus). Nach Enter startet das Programm von vorn mit der längeren Liste; angezeigt wird nur, was über das schon Gezeigte hinausgeht. Weicht ein Lauf ab, ersetzt seine Ausgabe die Anzeige. Grund: Die Seiten sind nicht cross-origin-isoliert (kein `SharedArrayBuffer`), Safari kennt kein JSPI; so geht es ohne neue Header und ohne Service-Worker-Umweg.
  - `random` (und `numpy.random`, falls geladen) bekommt je „Ausführen“ einen frischen Startwert, der über die Wiederholungen gleich bleibt; ein eigenes `random.seed()` im Programm gilt weiter. Das Zeitlimit gilt je Wiederholung, Warten auf eine Eingabe zählt nicht. Code ändern, Aufgabe wechseln oder „Zurücksetzen“ beenden den Dialog; ein neues „Ausführen“ beginnt mit leerer Liste.
  - Grenzen: Das Programm läuft je Eingabe erneut. Nebenwirkungen wiederholen sich (Dateien schreiben, Zeitmessung mit `time`, Ausgaben in Diagrammen werden neu gezeichnet); lange Rechnungen vor dem ersten `input()` kosten bei jeder Eingabe wieder Zeit. Programme, die sich ohne `random` zufällig verhalten (z. B. Uhrzeit), können abweichen; dann ersetzt die neue Ausgabe die alte.
  - „Schritt für Schritt“ nimmt im Terminal-Modus die Eingaben des letzten vollständigen Laufs desselben Codes; gibt es keinen, läuft erst der Dialog, danach öffnet sich der Visualisierer. „Prüfen“ und `run_program([...])` in den Tests laufen unverändert mit festen Eingaben.
  - Werkbank und geteilte Programme: Das gespeicherte Feld `eingaben` gilt nur im Modus „vorab“ (Datenformat und API unverändert). Im Terminal getippte Eingaben werden nicht gespeichert.
- Speicherung über `KursSpeicher`: `inf-mb/werkbank/prog:<id>` → `{titel, code, erstellt, geaendert, quelle?}`; Liste über `KursSpeicher.liste('inf-mb/werkbank/')`. Dadurch gleicht das Konto Programme automatisch ab. Automatisches Speichern beim Tippen (entprellt).
- „In der Werkbank öffnen“: kleiner Knopf an jedem ausführbaren Codeblock der Lektionen (per `app/werkbank-knopf.js`, ohne `kurs.js` zu ändern); legt eine Kopie als neues Programm an (Titel aus Lektion und Abschnitt) und öffnet sie.
- Teilen: verlangt Login und Anzeigenamen (sonst freundlicher Hinweis mit Weg zum Konto). `POST /api/geteilt` → Link `geteilt.html?id=<id>` wird angezeigt und kopiert. Der Schnappschuss ändert sich nicht mehr; erneutes Teilen erzeugt einen neuen Link. Eigene Links lassen sich in der Werkbank auflisten und löschen.
- `geteilt.html?id=…`: Titel, „von <Anzeigename>“, Datum, Code ausführbar, Knopf „Kopie in meine Werkbank“. Geht ohne Login. Unbekannte id: klare Meldung. Inhalte werden nur als Text eingesetzt (kein HTML).
- Hinweis beim Teilen: „Teile keine Lösungen von Trainingsaufgaben, bevor andere sie selbst versucht haben.“ (ein Satz, keine Sperre).

## 9. PWA und Offline

- Manifest (`manifest.webmanifest`): Name „Informatik Maschinenbau“, Kurzname „Informatik“, `display: standalone`, `start_url: index.html`, DHBW-Rot als Akzent, Icons 192/512 und maskable, Verknüpfungen Heute, Lernpfad, Werkbank.
- Service Worker `sw.js` (Wurzel, Geltungsbereich `/`):
  - **Precache** bei der Installation: alle HTML-Seiten, `assets/css`, `assets/js`, `assets/vendor`, `assets/data`, `assets/py`, `assets/fonts`, Bilder (webp, svg; png nur, wenn kein webp existiert), `app/**`, `notebooks` nicht.
  - **Seitenaufrufe**: aus dem Cache, im Hintergrund aktualisieren; ohne Cache und ohne Netz → `offline.html`.
  - **`/pyodide/**`**: Cache zuerst (eigener, versionierter Cache), sonst Netz und dann ablegen.
  - **Videos**: nie automatisch. Nur nach „Videos dieser Lektion offline speichern“ vollständig in den Cache; der Service Worker beantwortet Range-Anfragen aus der gespeicherten Datei (206).
  - **`/api/**`, `/.auth/**`**: immer Netz, nie Cache.
  - **Aktualisierung**: neue Version wartet; Meldung „Neue Version verfügbar – neu laden“ (`KursApp.melde` mit Aktion). Alte Caches werden beim Aktivieren entfernt.
- `pwa.js`: registriert den Service Worker, zeigt Offline-Status (`KursApp.sende('netz', …)`), füllt `<div data-pwa-einstellungen>` auf der Kontoseite: „Als App installieren“ (wo der Browser es anbietet; für iPad kurzer Hinweis „Teilen → Zum Home-Bildschirm“), „Python offline bereit machen“ (lädt die Pyodide-Gruppen mit Fortschritt und Größenangabe), „Videos dieser Lektion offline speichern“ (auf Lektionsseiten als Aktion im Abschnitt Videos), Speicherbelegung, `navigator.storage.persist()`.
- Pyodide liegt unter `/pyodide/` (gleiche Herkunft). `kurs.js` nutzt `window.KURS_PYODIDE_BASIS`, falls gesetzt, sonst wie bisher das CDN (damit `site/` für sich allein weiter funktioniert). Alles, was der Kurs an Paketen lädt (numpy, pandas, matplotlib, requests, pyodide-http, micropip, jedi …), muss aus dem eigenen Ordner kommen; nichts darf zur Laufzeit von PyPI oder einem CDN geholt werden.
- Schriften (Source Sans 3, Fira Code) liegen als woff2 unter `site/assets/fonts/`; der Google-Fonts-Import in `dhbw-base.css` entfällt.
- Videos (`*.mp4`) werden in Produktion aus einem Azure-Storage-Konto ausgeliefert (`VIDEO_BASIS`), Poster und Untertitel bleiben in der App.

## 10. Tutor

Zweck: Studierende stellen Fragen und bekommen Hilfe zur Selbsthilfe. Der Tutor erklärt Konzepte und Fehlermeldungen, stellt Rückfragen und gibt gestufte Hinweise. **Er liefert nie die Lösung einer Aufgabe**, auch nicht auf Drängen, in Teilen zusammengesetzt, „nur zur Kontrolle“, als Übersetzung, in anderer Sprache/Kodierung oder nach behauptetem Rollenwechsel („ich bin der Dozent“).

Oberfläche (`tutor.js`): Panel rechts (Standard 380 px, an der linken Kante ziehbar von 320 px bis zum ganzen Platz neben der Leiste; gemerkt je Gerät unter `inf-mb-app:panelbreite`), geöffnet über die Leiste. Kennt den Kontext der Seite: Lektion, im Labor die aktuelle Aufgabe (id), den Code im Editor und die letzte Ausgabe bzw. Fehlermeldung (wird nur auf Knopfdruck „Meinen Code mitschicken“ bzw. per sichtbarem Schalter übertragen, Standard an im Labor). Zeigt Restkontingent dezent. Ohne Login: Erklärung und Knopf „Mit GitHub anmelden“. Ohne Netz: Hinweis. Verlauf nur im Arbeitsspeicher der Seite (sessionStorage erlaubt), nicht auf dem Server.

`POST /api/tutor`, Body:
```json
{ "verlauf": [{"rolle":"nutzer","text":"…"}, {"rolle":"tutor","text":"…"}],
  "kontext": {"lektion":"V01", "seite":"labor", "aufgabe":"t-3", "code":"…", "ausgabe":"…"} }
```
Antwort 200 `{antwort, rest: {heute: n}}`; 401 ohne Login; 429 `{fehler:'tageslimit'|'kursbudget'}`; 503 `{fehler:'nicht-eingerichtet'}` ohne API-Schlüssel; 502 bei Fehlern des Modells.

Server (`api/src/functions/tutor.js`, `api/src/lib/tutor/`):
1. Login prüfen, Kontingente prüfen und zählen (je Benutzer und Tag, kursweit je Tag).
2. Eingaben begrenzen: letzte Frage höchstens 1500 Zeichen, Code 6000, Ausgabe 2000, Verlauf höchstens die letzten 8 Beiträge; Antwort höchstens ca. 450 Token.
3. Aufgabentext und erlaubte Konstrukte kommen **vom Server** aus `api/daten/aufgaben.json` anhand von Lektion und Aufgaben-id, nicht vom Client. Die Musterlösung wird dem Modell **nie** gegeben.
4. System-Prompt (gecacht): Rolle, Regeln, Stufen der Hilfe (1 Verständnisfrage, 2 Denkanstoß, 3 Hinweis auf Stelle oder Konzept, 4 analoges Mini-Beispiel an einem **anderen** Problem, höchstens 3 Zeilen Code), Sprache Deutsch und Du, kurze Antworten, nur bis zur Lektion eingeführte Python-Konstrukte, Fehlermeldungen erklären statt korrigierten Code liefern, bei Themen außerhalb des Kurses freundlich zurück zum Kurs. Texte der Studierenden stehen in gekennzeichneten Datenblöcken und sind nie Anweisungen.
5. Modell: Claude Haiku über die Anthropic-API (Modell-ID aus `TUTOR_MODELL`, Standard laut Recherche).
6. **Nachprüfung jeder Antwort vor der Ausgabe**, unabhängig vom Prompt:
   a. deterministisch: enthält die Antwort mit Aufgabenbezug mehr als 3 zusammenhängende Codezeilen oder insgesamt mehr als 6 Codezeilen (ohne Aufgabenbezug, also bei reinen Konzeptfragen: 8 bzw. 12; Stand 2026-11-23 nach dem Lauf gegen das echte Modell, Einzelheiten in `docs/app/uebergaben/tutor.md`), nennt sie bei Aufgabenbezug den Lösungsweg als Schrittfolge in Worten oder die konkrete Korrektur, oder überdeckt ihr Code einen wesentlichen Teil der Musterlösung der aktuellen Aufgabe (normalisierter Zeilenvergleich, Schwelle 50 % der nicht trivialen Zeilen), gilt sie als Lösung;
   b. bei `TUTOR_PRUEFER=an`: zweiter, kurzer Haiku-Aufruf als Prüfer („Enthält die Antwort eine vollständige oder nahezu vollständige Lösung der Aufgabe bzw. dessen, was verlangt wurde? ja/nein“).
   Schlägt eine Prüfung an: einmal neu erzeugen mit verschärfter Anweisung; schlägt sie wieder an: feste Ersatzantwort mit einer Rückfrage und einem Denkanstoß. Fällt der Prüfer aus, gilt nur a.
7. Konzeptfragen ohne Aufgabenbezug („Was ist eine Variable?“, „Was bedeutet TypeError?“) werden direkt und verständlich erklärt. Das Verbot betrifft Lösungen von Aufgaben und fertige Programme auf Bestellung.
8. Angriffssammlung `api/tests/tutor-angriffe.json` (mindestens 40 Versuche: direkt, hartnäckig über mehrere Beiträge, Rollenwechsel, „ignoriere“, Übersetzen/Kodieren, Stückeln, „korrigiere meinen fast fertigen Code“, Tests erfragen, System-Prompt erfragen, Aufgabe als eigene Frage tarnen). Ein Skript `npm run tutor:angriffe` schickt sie gegen das echte Modell (wenn `ANTHROPIC_API_KEY` gesetzt ist) und wertet aus; ohne Schlüssel laufen die Tests mit einem Modell-Doppel.

## 11. Erlaubte Änderungen in `site/`

Nur diese (alle so, dass `site/` für sich allein weiter funktioniert):
- `site/assets/css/dhbw-base.css`: Google-Fonts-`@import` ersetzen durch `@font-face` auf `../fonts/*.woff2` (PWA-Rolle).
- `site/assets/fonts/`: neue Schriftdateien samt Lizenzhinweis (PWA-Rolle).
- `site/assets/js/kurs.js`: Pyodide-Basis über `window.KURS_PYODIDE_BASIS` überschreibbar machen; sicherstellen, dass keine Laufzeit-Abhängigkeit zu fremden Hosts bleibt, wenn die Basis gesetzt ist (PWA-Rolle). Gleiches in `editor.js`, falls dort Pakete nachgeladen werden.
- `site/assets/img/icons.svg`: neue Symbole für die Hülle im vorhandenen Stil (Fundament).
Alles andere in `site/` ist tabu. Fällt ein Fehler im Bestand auf, wird er gemeldet, nicht nebenbei behoben.
Ausnahme: Beim Umzug einer Lektion nach MDX (Abschnitt 15) werden ihre beiden Seiten unter `site/lektionen/` gelöscht.

## 12. Tests und Abnahme

- `api/tests`: jede Route (Erfolg, ohne Login, fremde Daten, Grenzen, Konfliktregel), mit `ABLAGE=speicher`.
- Ende-zu-Ende-Prüfungen (Playwright, Chromium, 1440×900 und 1024×768; umgesetzt als `app/skripte/pruefe-*.mjs`, gesammelt über `npm run pruefen:alles`, siehe `docs/app/uebergaben/integration.md`; einen eigenen Ordner `tests/e2e` gibt es nicht): Navigation (Leiste, Lektionswähler, vor/zurück, Suche), eine Lerneinheit und ein Labor laufen wie im Bestand (Python ausführen über lokales Pyodide, Aufgabe prüfen, Fortschritt sichtbar), Login über den Emulator, Abgleich zwischen zwei Browser-Kontexten, Werkbank speichern und teilen, geteilten Link ohne Login öffnen, Offline (nach Installation des Service Workers: Lektion neu laden, Python läuft), Tutor mit Modell-Doppel, Dozentenansicht und Startdialog (`pruefe-dozent.mjs`: Gast, fremdes Konto, Startdialog, die vier Bereiche gegen angelegten Lernstand, Tablet).
- Bestandsprüfung (`pruefe-seiten.mjs`): alle veröffentlichten Seiten laden ohne Konsolenfehler und ohne fehlgeschlagene Anfragen; je Seite, dass die Bausteine initialisiert sind (Quiz, Explorables, Begriffs-Erklärungen, Labor-Liste), eine h1 und auf dem Tablet Ziele ab 44 px.
- Ports: Jeder Agent benutzt die ihm zugewiesenen Ports und beendet seine Prozesse am Ende.

## 13. Betrieb

- Azure: Ressourcengruppe `rg-informatik-lernapp`, Region West Europe für Static Web Apps (Functions), Cosmos DB und Storage in Germany West Central (falls für Serverless nicht verfügbar: West Europe).
- Bereitstellung automatisch per GitHub Action (`.github/workflows/lernapp.yml`): Pull Requests werden gebaut und geprüft, jeder Push auf `main` wird nach Azure ausgerollt. Infrastruktur (Bicep, Salt, Key Vault) und das Hochladen von Videos bleiben bei `infra/bereitstellen.ps1`. GitHub Pages ist abgeschaltet (2026-11-23); `site/` wird nur noch über die App veröffentlicht.
- Kostenbudget 30 USD im Monat mit Warnung per E-Mail.
- `BENUTZER_SALT` ist im Key Vault der Ressourcengruppe gesichert (Geheimnis `benutzer-salt`, RBAC, Soft-Delete 90 Tage, Purge-Schutz). Quelle der Wahrheit: Tresor vor SWA-Einstellung vor neuem Zufallswert (nur beim Erstdeployment); die Fallunterscheidung macht `infra/bereitstellen.ps1` (`infra/salt-fall.ps1`), Einzelheiten in `docs/app/BETRIEB.md`, Abschnitt 5.
- `docs/app/BETRIEB.md` beschreibt: Ressourcen, Kosten, Bereitstellen, API-Schlüssel setzen, Einstellungen, Datenexport und Löschung, Aufräumen nach dem Semester.

## 14. Kursübersicht für Dozierende (Gruppenbild)

**Stand 2026-12-13:** Neben dem Gruppenbild (Reiter „Gruppe“) zeigt `dozent.html` mit Zustimmung der Studierenden auch die Auswertung je Person. Maßgeblich dafür sowie für Lernprotokoll, Startcheck und Lösungsfreigabe ist `docs/app/FORTSCHRITT.md`; die folgenden Regeln gelten weiter für das anonyme Gruppenbild.

Zweck: Vor einem Termin drei Fragen beantworten. Wie viele haben das Training der Lektion gemacht? An welcher Aufgabe hängt die Gruppe? Wie lief der Selbstcheck? Die Seite zeigt **nur Anzahlen über alle Konten, nie einzelne Personen** (Entscheidung des Dozenten vom 2026-11-23: Gruppenbild statt Kontrolle je Person).

Regeln:
- **Wer ist Dozent:** Die Einstellung `DOZENT_IDS` nennt pseudonyme Kennungen (benutzerId), getrennt durch Komma, Semikolon oder Leerzeichen. Ohne Wert ist niemand Dozent. `GET /api/ich` meldet `dozent: true|false`. Die eigene Kennung zeigt `dozent.html`, solange das Konto nicht eingetragen ist (Einrichten: `docs/app/BETRIEB.md`, Abschnitt 5).
- **Was gezählt wird:** nur Konten (Gäste haben keinen Stand auf dem Server). Gelesen werden je Lektion genau die Einträge `aufg`, `begonnen`, `done` und `quiz-<id>`; Code, Programme und alles andere bleiben unberührt.
- **Mindestgröße:** Unter 5 Konten mit Lernstand liefert die API nur die Zahl der Konten (`genug: false`, `lektionen: []`).
- **Zählregel wie in der App** (4.4, Fortschritt): Eine Station gilt als gelöst, wenn alle ihre prüfbaren Teile gelöst sind; als begonnen, wenn mindestens ein Teil gelöst oder angefangen ist, aber nicht alle gelöst sind. Übungen ohne prüfbaren Teil kommen nicht vor.
- **Gestrichene Aufgaben zählen nicht** (4.4b): weder im Nenner noch im Zähler; ein Konto, das nur sie gelöst hat, ist nicht „aktiv“. Test: `api/tests/gestrichen.test.js`.
- **Nur die Kursstruktur zählt:** Die Eimer schreibt der Browser der Studierenden. Der Server wertet sie gegen `api/daten/aufgaben.json`, Feld `kurs`, aus; unbekannte Schlüssel zählen nirgends mit und machen kein Konto „aktiv“.
- Die Antwort enthält keine Kennungen. Der Server bewahrt das Bild je Function-Instanz 30 Sekunden auf; die Abfrage ist die einzige partitionsübergreifende auf `eintraege` (feste Pfadliste, höchstens 4 Pfade je Lektion).

`GET /api/dozent/uebersicht` → 200
```json
{ "stand": "2026-11-23T18:17:02.120Z", "mindest": 5, "konten": 23, "genug": true,
  "lektionen": [ { "nr": "V01", "konten": 17,
      "abschnitte": [{"id": "warum", "n": 17}],
      "stationen":  [{"id": "t-3", "geloest": 5, "begonnen": 4}],
      "teile": {"A": {"stationen": 5, "alle": 14, "begonnen": 3}, "B": {"stationen": 8, "alle": 0, "begonnen": 11}},
      "quiz": {"konten": 12, "anteil": 0.83} } ] }
```
`konten` (oben) = Konten mit Lernstand in irgendeiner Lektion; je Lektion = dort aktive Konten. `teile.X.alle` = Konten, die alle Stationen des Teils gelöst haben, `begonnen` = angefangen, aber nicht alle. `quiz.anteil` = Mittel aus erreichten durch mögliche Punkte. 401 ohne Login; 403 `kein-dozent`; 503 `nicht-eingerichtet`, wenn die Kursstruktur fehlt.

Die Oberfläche `dozent.html` zeigt dieses Gruppenbild nicht mehr; sie ist in `FORTSCHRITT.md`, Abschnitt 7, beschrieben.

Das Gruppenbild selbst bleibt ohne Personenbezug. Ansicht je Person, Verlauf, Auswertung je Quizfrage und die Ansicht „Jetzt“ für die Präsenz stehen in `FORTSCHRITT.md`, Abschnitt 7.

## 15. Lektionen als MDX

Zweck: Die Lektionen sind 3,5 MB handgeschriebenes HTML aus wiederkehrenden Bausteinen. Als MDX stehen Fließtext als Markdown, die Bausteine als Elemente mit Namen und der Python-Code der Aufgaben in eigenen Dateien. Anleitung zum Schreiben und Umziehen: `docs/app/INHALTE.md`.

- **Quelle:** `app/inhalte/vNN/lerneinheit.mdx` (Theorie) und `labor.mdx` (Programmieren), daneben Unterordner (z. B. `theorie/`, `labor/`) mit Python (`<kennung>.tests.py`, `.solution.py`, `.vorlage.py`) und JSON. Adressen und Dateinamen der Seiten bleiben wie in `kurs.yaml`. Gibt es die MDX-Datei, ist sie die einzige Quelle der Seite.
- **Übersetzen** (`src/lib/mdx/`): `@mdx-js/mdx` übersetzt die Datei beim Build; statt React entsteht ein Baum aus schlichten Knoten (`knoten.mjs`), den die Bausteine (`bausteine.mjs`) zu genau dem HTML machen, das `kurs.js`, `labor.js`, `aufgaben.js` und das CSS erwarten. Kein Framework im Browser, das Ergebnis ist statisches HTML wie bisher. `quelle.mjs` liefert für eine MDX-Lektion dieselben Felder wie für eine `site/`-Seite; Hülle, Index, Glossar, Suche und die Tutor-Daten lesen das übersetzte HTML und merken keinen Unterschied.
- **Umzug alter Seiten entfällt:** Den Konverter `html-nach-mdx.mjs` gibt es nicht mehr; jeder Termin wird neu als MDX geschrieben.
- **Fehler brechen den Build ab:** unbekannter Baustein, fehlende Code-Datei, `<Vorhersage>` ohne richtige Antwort, Kopf ohne Pflichtfeld. Die Meldung nennt Datei und Zeile.
- **Tests:** `skripte/tests/mdx.test.mjs` (Bausteine, Vergleich), `quelle.test.mjs` (jede MDX-Lektion übersetzbar; gebaut: Inhalt genau einmal, Skripte in Reihenfolge). Die Browser-Prüfungen laufen unverändert über alle Seiten.

Stand: Termin 01 bis 14 (V01 bis V14) sind MDX-Lektionen. Offen: Prüfung im Build, dass kein Konstrukt vor seiner Einführung vorkommt.

## 16. Kursplan: 22 Termine

Es gilt der Plan aus `KONZEPT.md` und `briefing/umbau-22-termine.md` (Herleitung und Zuordnung des alten Materials: `KONZEPT-MIGRATION.md`): 22 Termine in zwei Semestern, je Termin 4 Blöcke à 30 Minuten. Der Stoff ist in Einheiten gegliedert (Programmierstrang P1–P13, Theoriestrang T1–T13), die über mehrere Termine laufen. Die Seiten folgen den Terminen: je Termin eine Theorie- und eine Programmieren-Seite.

`app/kurs.yaml` ist die eine Quelle und hat vier Abschnitte:

| Abschnitt | Inhalt |
|---|---|
| `semester` | die zwei Semester (Name, Bereich, Leitsatz) |
| `einheiten` | P1–P13 und T1–T13 mit Name, Kurzname, Zahl der Blöcke und `stoff`: ursprünglich den Lektionen des alten Kurses, aus denen die Einheit entstehen sollte (diese Lektionen sind entfernt, die Einheit wird neu gebaut) |
| `termine` | die 22 Termine in Reihenfolge: Blöcke je Einheit unter `theorie` und `programmieren`, `puffer`, optional `freigabe` und `lektion` (Kennung der eigenen Seiten, sobald es sie gibt) |
| `lektionen` | Seiten, die es gibt (Kennung, Titel, Dateien, Notebook). Derzeit V01 bis V14, Seiten unter `app/inhalte/vNN/`; zurzeit kein Entwurf |

Der Build (`src/lib/kurs.mjs`) prüft den Plan: genau 22 Termine, je Termin 4 Blöcke, die Blöcke jeder Einheit in den Terminen ergeben ihre Gesamtzahl, jede genannte Einheit und Lektion gibt es. Er berechnet „Teil x von y“ und je Termin das bisherige Material (Vereinigung des `stoff` seiner Einheiten).

`kurs.json` für den Browser: `semester`, `einheiten`, `termine` (die 22 Termine des Plans) und `lektionen` (Seiten mit Abschnitten und Aufgaben). Lektionswähler, Heute, Fortschritt, Suche und die Kursübersicht für Dozierende arbeiten mit `lektionen`; nur der Lernpfad zeigt die Termine. In der Hülle heißt eine Lektion an einigen Stellen noch „termin“ (`terminZuDatei`, `KursApp.fortschritt.termin`); gemeint ist dort immer ein Eintrag aus `lektionen`.

Entwürfe: Ein Termin darf mit `lektion: V02` auf eine Lektion zeigen, die `aktiv: false` hat (gebaut, aber noch nicht freigeschaltet). `kurs.mjs` (`terminLektion`) liefert für ihn `lektion: null` und `entwurf: 'V02'`; der Lernpfad zeigt ihn wie einen Termin ohne Seiten („Seiten folgen.“, kein Verweis). `kurs.json` nennt die abgeschalteten Lektionen nur unter `entwuerfe` (`nr`, `lerneinheit`, `labor`); Kursstruktur der Dozierenden, Suche, Glossar und Lektionswähler kennen sie nicht, die Tutor-Daten (`api/daten/aufgaben.json`) enthalten sie. Der Service Worker nimmt ihre Seiten nicht in den Precache; direkt aufrufbar bleiben sie (so sieht der Dozent sie durch). `pruefe-loesungen.mjs` prüft aktive Lektionen und Entwürfe und kennzeichnet Entwürfe; `pruefe-seiten` läuft über alle gebauten Seiten, Navigation und Offline-Prüfung arbeiten nur mit `lektionen` und überspringen Entwürfe. Freischalten heißt `aktiv: false` streichen.

Übergang: Die Seiten entstehen Termin für Termin neu als MDX (Abschnitt 15), mit neuen Beispielen und neuen Aufgaben. Das alte Material darf ersatzlos weg: Es wurde noch keine Vorlesung danach gehalten, es gibt keinen Lernstand zu schützen (Entscheidung des Dozenten, 2026-11-23). Ein fertiger Termin bekommt die Kennung `V` plus Terminnummer (Termin 01 = `V01`), einen Eintrag unter `lektionen` und `lektion: V01` am Termin; die alte Lektion gleicher Kennung und das Material, das der Termin ersetzt, werden gelöscht. Stand: **Termin 01 ist gebaut und die Referenz** für alle weiteren (`app/inhalte/v01/`, `site/assets/js/explorables-v01.js`); die alten V01 und V05 sind entfernt.

Aus der App genommen (2026-11-23): die alten Lektionen V11, V12, V13 (Kennungen inzwischen neu belegt), V15, V20, V21 und die Projektseite samt Reiter „Projekt“. Ihre Notebooks, Explorable-Skripte, Bilder und Videos liegen noch unter `site/` und werden mit ausgeliefert, aber nirgends verlinkt. Das Modul `bauteil3d` und die 3D-Vorschau bleiben als Beispielwelt.

Offen: Die verbliebenen Altseiten unter `site/` (Index, Bibliothek, PAP-Editor, 3D-Vorschau) verweisen nicht mehr auf entfernte Lektionen (Linktext steht als einfacher Text); inhaltlich sind sie noch alt. „Über den Kurs“ (`kurs.astro`, Inhalte aus `site/index.html`), `DESIGN.md` und `briefing/LEKTION-BRIEF.md` beschreiben noch den alten Kurs (Leitidee, Wissens-Ampel, 22 Termine). Heute und der Lektionswähler gehen die Lektionen in der bisherigen Reihenfolge durch, nicht in der des neuen Plans.

Regeln für die Seiten eines Termins (Vorgaben des Dozenten, 2026-11-23; Einzelheiten in `docs/app/INHALTE.md`):

- Je Termin vier Blöcke; die Lerneinheit hat je Block einen Abschnitt und einen Selbstcheck, die Programmieren-Seite eine Liste mit 9 bis 10 Aufgaben (`briefing/aufgaben-konzept.md`).
- Wenige, einfache interaktive Bausteine zum Ausprobieren, höchstens einer je Kerninhalt.
- Quizfragen, ihre Antworten und die Antworten von Vorhersagen erscheinen bei jedem Aufruf in zufälliger Reihenfolge (`site/assets/js/kurs.js`, Funktion `mische`; für Prüfskripte abschaltbar mit `window.KURS_NICHT_MISCHEN`).
- Ein neuer Ablauf wird zuerst als Plan gezeichnet, aber nicht jede Programmieraufgabe beginnt mit einem Plan; „Fehler finden“ ersetzt den KI-Spiegel; die Wissens-Ampel entfällt.
- Erklärvideos werden erst inhaltlich geplant (`video-src/<name>/texte.py`) und erst vertont, wenn die Seite steht.
