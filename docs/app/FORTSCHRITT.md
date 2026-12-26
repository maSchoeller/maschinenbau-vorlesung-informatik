# Lernprotokoll, Dozentenansicht, Startcheck und Lösungsfreigabe

Stand 2026-12-13. Ersetzt für die Dozentenseite die Entscheidung vom 2026-11-23 „Gruppenbild statt Kontrolle je Person“.

## 1. Entscheidungen des Dozenten

- Je Person so viel Einblick wie sinnvoll: wer hat was gemacht, wie, wann erstmals richtig, wo hängt es, wann werden die Aufgaben gelöst. Statistiken je Aufgabe (Median, Lösungsquote, Fehlerart).
- Studierende nennen freiwillig einen Namen oder Fantasienamen. Ohne Zustimmung wird nichts je Person ausgewertet.
- Abschreiben vom Nachbarn ist hingenommene Unschärfe: keine Einfüge-Erkennung, kein Verdacht-Kennzeichen.
- Der KI-Tutor wird nicht ausgewertet.
- Lösungen ALLER Aufgabenarten bleiben bis zu ihrem Freigabetag verborgen. Seit 25.12.2026: ab dem nächsten Termin, spätestens eine Woche nach dem eigenen (Termin 01 bis 04: offen).
- Das Repository bleibt öffentlich. Die Lösungssperre ist deshalb ein Sichtschutz in der Oberfläche, kein Schutz; Lösungen bleiben im HTML.
- Alle Werte kommen aus dem Browser und sind fälschbar. Sie sind Hinweise, keine Noten. Das steht auch in der Oberfläche.
- Lieferung vollständig bis Dienstag 2026-12-15.

Nicht geändert: keine neuen Azure-Ressourcen, keine Änderung an `infra/` (Bicep läuft nicht über CI).

## 2. Zustimmung

- Speicherort: Profil im Container `benutzer`: `kursname` (2 bis 30 Zeichen, Prüfung wie `anzeigename`), `zustimmung: {version: 1, am: ISO}`. Getrennt vom öffentlichen `anzeigename`.
- `GET /api/ich` liefert zusätzlich `kursname` (String, '' wenn keiner), `zustimmung` (`{version, am}` oder `null`) und `loeschenOffen` (Boolean: ein Widerruf lief nicht zu Ende; die Kontoseite bietet dann „Aufhören“ erneut an).
- `PUT /api/ich/zustimmung {kursname}` → `{kursname, zustimmung}`. 401 ohne Anmeldung, 400 bei ungültigem Namen. Erneutes PUT ändert nur den Namen, `am` bleibt.
- Startdialog: `GET /api/ich` liefert auch `fragen` (nicht zugestimmt und seit dem letzten Termin weder abgelehnt noch aufgehört; beim Dozenten false) und `nameVorschlag` (GitHub-Name aus dem Anmeldeprofil, nur ohne Zustimmung, nur für das eigene Konto, wird nicht gespeichert). „Ohne Mitmachen weiter“: `PUT /api/ich/zustimmung {ablehnen: true}` → `{fragen: false}`.
- `DELETE /api/ich/zustimmung` → `{kursname: '', zustimmung: null}`. Löscht (Löschmarken) alle Akten und Startcheck-Antworten des Kontos und entfernt Name und Zustimmung. Nachzügler eines gleichzeitigen Abgleichs werden beim erneuten Zustimmen gelöscht, bevor die Zustimmung wieder gilt. Abgaben zum Wettbewerb bleiben: Sie haben eine eigene Zustimmung (`ARCHITEKTUR.md`, Abschnitt 6).
- Text in der App (Konto, Abschnitt „Mitmachen“, Anker `konto.html#mitmachen`), sinngemäß:
  „Dein Dozent möchte sehen, wo du gut vorankommst und wo du hängst. Wenn du mitmachst, sieht er unter dem Namen, den du hier angibst: welche Aufgaben du gelöst hast (auch schon früher gelöste), wann, wie viele Prüfversuche du gebraucht hast, die Art der Fehlermeldung, ungefähr wie lange du daran gearbeitet hast, wie viele Tipps du geöffnet hast, ob und wann du die Musterlösung geöffnet hast, deinen Code, deine Antworten im Startcheck und was du selbst anklickst („Ich hänge“, leicht/ging/schwer). Du kannst einen Fantasienamen nehmen. Die Angaben fließen nicht in die Note ein. Du kannst jederzeit aufhören; dann werden die Aufzeichnungen gelöscht. Spätestens am 30.09.2027 werden sie automatisch gelöscht.“
- Die bisherigen Sätze „Wir speichern weder deinen Namen …“, „Keine Namen …“ und „Dozierende sehen nur Zahlen der Gruppe …“ auf konto.html werden passend geändert.

## 3. Akte: Aufzeichnung je Aufgabe und Gerät

Gespeichert als normaler Eintrag über den bestehenden `window.KursSpeicher` und `/api/abgleich` (kein neuer Schreibweg, offline-fähig). Je Gerät ein eigener Pfad, damit sich Geräte nicht überschreiben:

`inf-mb/<lektion klein>/akte:<aufgabenId>:<geraet>`

`<geraet>`: 8 Zeichen [a-z0-9], einmal erzeugt, localStorage `inf-mb-app:geraet`. `<aufgabenId>`: das `data-id` der prüfbaren Aufgabe; Quizfragen `quiz.<quizId>.<frageId>`. Nur Zeichen aus `[A-Za-z0-9:._-]`, Gesamtlänge des letzten Pfadteils höchstens 120.

Wert:

```
{ v: 1,
  za: ISO       zustimmung.am, unter der die Akte begonnen wurde; passt sie nicht zur aktuellen, verwirft
                der Browser die lokale Akte, der Server nimmt sie nicht an und die Dozenten-API
                liefert sie nicht aus (maßgeblich ist nur za, nicht die Gerätezeit `geaendert`)
  g: ISO        erstmals bearbeitet
  z: ISO        letzte Aktivität
  n: Zahl       Prüfversuche
  f: Zahl       davon nicht bestanden
  l: ISO|null   erstmals richtig gelöst
  nl: Zahl|null Prüfversuche bis dahin (einschließlich)
  a: Zahl       aktive Sekunden
  t: Zahl       geöffnete Tipps
  s: ISO|null   Musterlösung erstmals angesehen
  e: String|null Art des letzten Fehlschlags: 'SyntaxError','IndentationError','NameError','TypeError','ValueError','IndexError','ZeroDivisionError','Zeitlimit','Ergebnis' (Tests nicht bestanden) oder 'Andere'
  r: [bestanden, gesamt]|null   letzter Prüflauf
  h: ISO|null   „Ich hänge“ gedrückt (null nach Zurücknehmen oder Lösen)
  hz: ISO|null  wann zuletzt Hilfe gewünscht war (bleibt)
  m: 'leicht'|'ging'|'schwer'|null   Selbsteinschätzung
  c: String|null Code beim ersten richtigen Lösen, höchstens 4000 Zeichen
  log: [[ISO, ok 0|1, bestanden, gesamt, fehlerart|null], …]  höchstens die letzten 20 Prüfversuche
}
```

Aufgezeichnet wird nur, wenn angemeldet UND `zustimmung` gesetzt (Stand aus `KursApp.konto`). Aktive Zeit: Abstand zwischen aufeinanderfolgenden Eingaben (keydown, input, pointerup auf Bedienelementen) innerhalb derselben Aufgabe, nur Abstände bis 120 s zählen, nur bei sichtbarem Tab. Antippen oder eine Taste allein legt noch keine Akte an: erst eine Änderung, „Ausführen“ oder „Prüfen“ (die Zeit davor zählt dann mit). Geschrieben wird gebündelt (nicht bei jedem Tastendruck; höchstens alle 20 s für reine Zeit, sofort bei Prüfversuch, Lösen, Tipp, „Ich hänge“, Einschätzung).

Server: Pfade mit `akte:` bekommen beim Schreiben ein `ttl` bis 2027-09-30T00:00:00Z.

Studierende sehen keine Zeiten, keine Mediane, keine Etiketten.

## 4. Dozenten-API

Das Dozentenkonto zählt nirgends mit (Listen, Gruppenbild, Lager). Jede Person trägt `nr`: eine feste Nummer je Konto („Konto 07“), beim ersten Sehen nach Anlagezeit vergeben, gespeichert im Dokument `konto-nummern`, nie neu vergeben.

- `PUT /api/dozent/erledigt {id, termin: 'V05', aufgaben: [id], bis: ISO}` → `{erledigt: true}`. Hakt Hilfewünsche ab: `akte.h` ≤ `bis` kommt danach als null; ein neuer Druck zählt wieder. Dokument `hilfe-erledigt`.
- `GET /api/dozent/ablauf?termin=V05` → `{termin, titel, html}` aus `api/daten/ablauf.json` (schreibt der App-Build); 404 ohne Plan.
- `GET /api/kurs/lager` (jedes angemeldete Konto) → `{termin, pakete, ziel, marke}`: gelöste Aufgaben des laufenden Termins über alle Konten; `ziel` = Aufgaben × beteiligte Konten, `marke` = 6 Aufgaben × beteiligte Konten; beide null unter fünf Konten. 30 s zwischengespeichert. Laufender Termin: `aktuell`, sonst der jüngste mit erreichtem Datum (`freigabe` in der Kursstruktur, verschoben über `termine`).
- `PUT /api/kurs/aktuell` nimmt außerdem `kursgroesse` (1 bis 500 oder null).

Alle unter `/api/dozent`: 401 ohne Anmeldung, 403 `kein-dozent`, `gebremst`, ändernde mit `pruefen.body`. Konten ohne `zustimmung` liefern NIE Daten je Person.

`GET /api/dozent/kurs?termin=V04` (ohne `termin`: alle Lektionen)
```
{ stand: ISO,
  studierende: [{ id, kuerzel (erste 4 Zeichen der id), name (kursname), seit (zustimmung.am) }],
  ohneZustimmung: Zahl   Konten mit Lernstand zu diesen Lektionen, aber ohne Zustimmung,
  akten: { <id>: { <lektion 'V04'>: { <aufgabenId>: Akte (über Geräte zusammengeführt, ohne c) } } },
  geloest: { <id>: { <lektion>: [aufgabenId, …] } }   aus dem vorhandenen Eimer aufg (auch vor der Zustimmung)
}
```
Zusammenführen: g=min, z=max, n/f/a=Summe, l=min, nl und c vom Gerät mit dem kleinsten l, t=max, s=min, e/r vom Eintrag mit größtem z, h=jüngstes nicht-null, außer l ist jünger als h; hz=max; m vom größten z mit m≠null; log vereinigt, nach Zeit, letzte 40.

`GET /api/dozent/student?id=<id>` → `{student: {…wie oben}, akten: {lektion: {aufgabe: Akte mit c}}, code: {lektion: {aufgabe: {code, geaendert}}}, startcheck: [Antworteinträge]}` (code aus `code:<id>`-Einträgen). 404 ohne Zustimmung oder unbekannt.

## 5. Startcheck

Kurzer Check ohne Hilfen zu Beginn eines Termins.

- Ablage: Dokument `startcheck` im Container `benutzer`: `{id:'startcheck', offen, termin, fragen:[{id, text, code, antwort}], durchgang (String, neu bei jedem Öffnen), seit}`.
- `GET /api/dozent/startcheck` → Dokument (mit Antworten) plus `vorschlaege: {V04:[…], V05:[…]}` (Startfragen aus `api/src/lib/startcheck-vorschlaege.js`).
- `PUT /api/dozent/startcheck {offen, termin, fragen}` → Dokument. Ein neuer `durchgang` beginnt beim Öffnen und wenn sich bei offenem Check Termin, Kennungen, Fragetexte oder Code ändern (nicht bei der erwarteten Antwort). 1 bis 5 Fragen; text ≤ 500, code ≤ 2000, antwort 1 bis 200 Zeichen.
- `GET /api/startcheck` (angemeldet) → `{offen:false}` oder `{offen:true, durchgang, termin, fragen:[{id,text,code}], abgegeben: bool}`. Nie mit Antworten.
- `POST /api/startcheck {durchgang, antworten:{id: text}}` → `{abgegeben:true}`. Nur mit Zustimmung (403 `keine-zustimmung`), nur solange offen und durchgang passt (409 `geschlossen`), nur einmal (409 `schon-abgegeben`). Server bewertet (Leerzeichen an Zeilenenden und am Rand weg, mehrfache Leerzeichen zusammengefasst, Groß/klein egal) und speichert in der Partition des Kontos unter `inf-mb/startcheck/<durchgang>`: `{termin, antworten, richtig:{id:bool}, am}`. Studierende sehen das Ergebnis nicht.
- Wird nur die erwartete Antwort berichtigt (auch bei geschlossenem Check), bewertet das Ergebnis die vorhandenen Abgaben neu. Liegen Abgaben vor und begänne das Speichern einen neuen Durchgang, fragt die Dozentenseite vorher nach.
- `GET /api/dozent/startcheck/ergebnis` → `{durchgang, fragen, abgaben:[{id, name, kuerzel, antworten, richtig, am}]}`.
- Studierendenseite `startcheck.html`; auf der Startseite („Heute“) erscheint bei offenem, noch nicht abgegebenem Check ein Hinweis mit Link.

## 6. Lösungsfreigabe

- Regel für Termin 01 bis 04: Lösungen sind sichtbar ab dem Kalendertag NACH dem Vorlesungsdatum (`freigabe` des Termins in `app/kurs.yaml`), Zeitzone Europe/Berlin. Ohne Datum: gesperrt. Ab Termin 05 gilt für alle Aufgaben eine Regel: ab dem Tag des nächsten Termins (verschoben wie unten), spätestens eine Woche nach dem eigenen. „frei“ gibt sofort frei. Termin 01 und 02 bekommen die Daten 2026-11-24 und 2026-12-01.
- Verschieben zur Laufzeit: `app/kurs.yaml` trägt nur den Plan. Die Dozentin oder der Dozent setzt je Lektion „Vorlesung am“ und bei Bedarf „Lösungen ab“ (Einstellungen → Termine und Lösungen). Ablage im Dokument `kurs-einstellung`, Feld `termine: {V05: {ab?, loesungenAb?}}`. Reihenfolge für die Lösungen: „frei“/„gesperrt“ → `loesungenAb` → Regel oben, gerechnet mit `ab` statt des Datums aus `kurs.yaml`. `ab` gilt auch für „ab 14.01.“ im Lernpfad und auf „Heute“ sowie für „Offene Aufgaben“ (`KursApp.termine` in `kern.js`).
- Übersteuern: Die Dozentin oder der Dozent kann je Lektion „frei“, „gesperrt“ oder „nach Datum“ wählen. Ablage im Dokument `kurs-einstellung`, Feld `loesungen: {V04:'frei'|'zu'}`.
- `GET /api/kurs/aktuell` → `{aktuell, loesungen: {…}, termine: {…}, heute: 'JJJJ-MM-TT' (Server, Europe/Berlin)}`. `PUT /api/kurs/aktuell` nimmt `aktuell`, `loesungen: {V04: 'frei'|'zu'|null}` und/oder `termine: {V05: {ab?, loesungenAb?}|null}` (ersetzt den Eintrag der Lektion).
- Client `window.KursLoesung`: `frei()` → bool, `abText()` → „Ab Mittwoch, 16.12. sichtbar.“, `an(fn)` bei Änderungen. Beide gelten für die ganze Seite. Lektionsseiten tragen `data-loesungen-ab="JJJJ-MM-TT"` am `body` (fehlt = gesperrt); Seiten ohne `data-lesson` der Form `V04` sind frei (auch die Werkbank mit `PAP`). Ausklappkästen mit Ergebnissen und anderer Überschrift tragen `data-loesung`. Servertag und Übersteuerung werden in localStorage gemerkt; ohne Netz gilt das Gerätedatum. Dozentenkonten sehen immer alles.
- Gesperrt werden alle ausdrücklichen Auflösungen: Musterlösung (Code, Klausur, Lücken, PAP), „Lösung dieser Zeile zeigen“ (Ablauf verfolgen), Lösung bei Zeilen ordnen, „Lösung zeigen“ und die Auflösung nach dem zweiten falschen Prüfen (Quiz), die Erklärung und die übersehenen Zeilen bei Fehlersuche. Erlaubt bleiben: Tipps, richtig/falsch, „Prüfen“ bei Fehlersuche (zeigt Treffer und Fehlalarme; ist die Lösung frei, löst erst das zweite falsche Prüfen auf), Testmeldungen, Erklärung nach richtiger Antwort, Vorhersage (der Programmlauf zeigt die Ausgabe ohnehin), Startcode aus einer Vorstufe.
- Nach der Freigabe ist kein eigener Versuch mehr nötig (auch `data-loesung-nach-tipps` entfällt dann).
- Vor der Freigabe steht am gesperrten Knopf und in der Statuszeile `abText()`. Kein Layoutsprung.

## 7. Oberflächen

### Studierende
- Startdialog (`app/startdialog.js`) auf „Heute“ und den Terminseiten, solange `/api/ich` `fragen: true` meldet: „Wie heißt du im Kurs?“, vorbelegt mit `nameVorschlag`, ein Satz, „Los geht’s“ und „Ohne Mitmachen weiter“ (auch Esc). Er legt sich nicht über einen anderen offenen Dialog; auf Touch bekommt das Feld nicht sofort den Fokus.
- Hinweisstreifen unter der Kopfleiste nur noch für Gäste („Melde dich an, damit dein Dozent dir helfen kann.“), wegklickbar für den Tag.
- An jeder prüfbaren Aufgabe (nur wenn aufgezeichnet wird): Knopf „Ich hänge“ (Umschalter) und nach dem Lösen „Wie war’s? leicht · ging · schwer“. Platz vorab reservieren.
- „Unser Lager“ (`app/lager.js`): füllt `[data-app-slot="lager"]` (nur angemeldet). Ein Regal mit festem Seitenverhältnis 3:1, ein Fach je Paket des Ziels, rote Marke bei 70 %; unter fünf Konten ohne Ziel. Nur Summen. `KursLager.zeige(ort, {takt})` → `{lade, stop}`, `KursLager.beamer()`; neue Pakete fallen nur ohne `prefers-reduced-motion` herein.

### Dozent (`dozent.html`, nur Dozentenkonto)
Eintrag „Dozent“ in der App-Leiste (`[data-app-dozent]`, nur für dieses Konto). Vier Bereiche (Adresse per #anker), dazu Terminwahl, „Namen zeigen“ und „Aktualisieren“ in einer Zeile; alle 20 s bei sichtbarem Tab neu:
1. **Vorbereiten** (vorbelegt: nächster Termin): Verweise auf Theorie und Programmieren, Ablaufplan (`dozent/ablauf`), die drei schwierigsten Aufgaben des vorigen Termins, Startcheck (öffnen, Fragen, Abgaben).
2. **Unterricht** (laufender Termin): wer hängt, neueste zuerst, mit Wartezeit und „Erledigt“; Stand der Aufgaben heute; Lager und „Am Beamer zeigen“ (ohne Namen).
3. **Kurs**: vier Kopfzahlen; Sicht „Konten“ (eine Zeile je Konto nach Handlungsbedarf, eine Spalte je Termin mit Seiten, „still“ = seit zwei Terminen nichts gelöst; Klick öffnet seitlich die Aufgaben mit Stand, Läufen, Zeit, Tipps, häufigstem Fehler, Code) und Sicht „Aufgaben“ (Quote, Median Zeit und Prüfläufe, mit Tipp, Fehler).
4. **Einstellungen**: aktuelle Vorlesung, Kursgröße, CSV-Export (Zellen, die mit = + - @ Tab CR beginnen, mit ' voranstellen), Termine verschieben (auf Wunsch alle folgenden mit) und Lösungsfreigabe.

Konten heißen „Konto 07“, Namen erst auf Wunsch. Hinweiszeile „Aus dem Browser gemeldet, nicht überprüft.“ Das anonyme Gruppenbild hat keine Oberfläche mehr, die Route `/api/dozent/uebersicht` gibt es noch. Titel der Selbstcheck-Fragen und der Aufgaben „Fehler finden“ schreibt `index-bauen.mjs` in `kurs.json`.
Gestaltung nach DESIGN.md; Desktop und Tablet. Dateien: `dozent.js` (Rahmen), `dozent-{vorbereiten,startcheck,unterricht,kurs,einstellungen}.js`, `dozent-auswertung.js` (Rechnen ohne DOM). Prüfung: `skripte/pruefe-dozent.mjs`.
