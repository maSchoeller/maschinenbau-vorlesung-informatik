# Wettbewerbe über das Hosting: Konzept

Stand 26.12.2026. Etappe A ist am 26.12.2026 gebaut worden, im Kurs noch nicht erprobt. Alles Weitere ist Entwurf; in Azure wurde dafür nichts angelegt oder ausprobiert. Ergänzt `briefing/wettbewerb-konzept.md` und ersetzt dort die „Etappe 2“ aus Abschnitt 6.

Das Repo ist öffentlich. Lösungswege und starke Gegner stehen nicht hier.

## 1. Kurzfassung

- Es gibt schon mehr als eine statische Seite: Dahinter laufen eine API (Azure Functions) und eine Datenbank (Cosmos DB). Sie können Programme annehmen, speichern und Ergebnisse ausliefern.
- Es fehlt nur ein Ort, an dem fremde Programme gefahrlos laufen. In der API dürfen sie das nicht, denn dort liegen alle Schlüssel.
- Ein eigener Webserver ist dafür nicht nötig. Azure vermietet abgeschottete Python-Umgebungen nach Stunden. Die API schickt die Programme dorthin und bekommt die Ergebnisse zurück.
- Auf der neuen Seite **Wettbewerb** gibt man ab und vergleicht seine Fassungen. Später sieht man dort auch, wo eine Fahrt verloren ging, und spielt mit dem ganzen Kurs gegen einen geheimen Gegner.
- Ich würde in zwei Schritten bauen: zuerst Abgabe und Seite, dann das Rechnen auf dem Server.
- Eine Tabelle, die Tag und Nacht läuft, empfehle ich nicht. Der Grund steht in Abschnitt 5.

## 2. Wo die Programme laufen

| Weg | Urteil |
|---|---|
| **Abgeschottete Python-Umgebung von Azure** (Container Apps, „Code Interpreter“) | **Empfohlen.** Laut Microsoft für Code gemacht, den Fremde in einer Webanwendung einreichen. Jede Umgebung ist eine eigene virtuelle Maschine, das Netz nach außen ist gesperrt |
| Browser des Dozenten | Reserve. Kostet nichts und ist schon abgeschirmt, aber ohne dich gibt es kein Ergebnis |
| In der vorhandenen API | Nein. Im Versuch brach Python aus Pyodide aus und las Dateien des Rechners. Daneben lägen Datenbankschlüssel und Tutor-Schlüssel |
| Eigener Webserver oder eigener Container | Nein. Mehr Kosten, mehr Pflege, und die Abschottung müsste man selbst bauen |
| GitHub Actions | Nein. Die Bedingungen schließen so einen Dienst aus, und die Protokolle wären öffentlich |

**Rechenzeit** ist bei einfachen Programmen kein Problem: Das Turnier mit 25 Programmen dauert auf dem Entwicklungsrechner rund 17 Sekunden. Mit aufwendigen Programmen werden es Minuten. Deshalb rechnet es in Stücken, und jedes Programm hat ein Zeitlimit.

**Kosten:** 0,03 USD je angefangene Stunde und Umgebung. Jede Abgabe bekommt ihre eigene Umgebung, die nach fünf Minuten Ruhe verschwindet, und kostet damit 0,03 USD. Geben 25 Leute zweimal je Woche ab, sind das rund 6,50 USD im Monat, also etwas mehr als unser Ziel von 5 USD für alles zusammen. Ein Zähler erlaubt im ganzen Kurs höchstens 25 Läufe am Tag, damit bleiben es höchstens rund 23 USD. Ist der Zähler voll, wird die Abgabe gespeichert und später gerechnet. Das Azure-Budget hilft hier nicht, es warnt nur.

## 3. Was auf der Seite passiert

**Abgeben.** Ein Knopf auf der Lichtspur-Seite und auf der Wettbewerbsseite. Vorher prüft die Seite wie heute, ob das Programm läuft und nur Kursstoff benutzt. Dazu kommt ein Satz: „Was hast du geändert?“ Es zählt die zuletzt gewählte Fassung.

**Meine Fassungen.** Schon vor dem Abgeben vergleicht man das neue Programm mit der letzten Abgabe, je Hausprogramm in denselben 100 Hallen, so oft man will. Unterschiede unter zehn Fahrten nennt die Seite „kaum verändert“, denn so viel kann Zufall sein. Gespeichert wird nur, was man abgibt. Eine alte Fassung holt man mit einem Klick zurück.

**Der Wendepunkt.** Die Seite sucht in einer verlorenen Fahrt gegen ein Hausprogramm die letzte Stelle, an der eine andere Antwort gewonnen hätte, springt dorthin und zeigt, was das Programm dort gesehen hat. „Hier hätte ‚links‘ gewonnen. Warum hat dein Programm ‚vor‘ gesagt?“ Bei vier der fünf geprüften Hausprogramme gibt es so eine Stelle in 87 bis 100 % der Niederlagen, beim fünften in 67 %.

**Unser Kurs.** Alle zusammen gegen einen starken Gegner, dessen Code nur auf dem Server liegt. Ein Raster zeigt 200 Hallen. Eine Halle leuchtet, sobald irgendein Programm aus dem Kurs sie gewonnen hat, und jeder sieht für sich, welche er selbst gewonnen hat. In einer Probe holten sechs Hausprogramme einzeln 36 bis 89 Hallen, zusammen 170. Der Gegner muss also stärker sein als die Hausprogramme, sonst ist das Raster zu schnell voll. „Nur du“ zeigt die Seite nicht an: Die zwei einfachsten Programme holten fast nichts, was nicht auch ein anderes schaffte.

**Turnier.** Du drückst „Abgabe schließen“. Dann treten alle in neuen Hallen gegeneinander an, zuerst in deinem Browser, ab Etappe B auf dem Server. Im Raum zeigst du die ersten drei und das Finale, vorher wird getippt. Sein eigenes Ergebnis sieht jeder nur für sich.

**Danach offenlegen.** Wer vorn lag und zustimmt, gibt sein Programm mit zwei Sätzen zur Idee frei. Andere dürfen darauf aufbauen, die Seite vermerkt es. Bis dahin bleibt es dabei, dass Code nicht weitergegeben wird.

### Was davon den Server wirklich braucht

Fassungen vergleichen und den Wendepunkt suchen kann der eigene Browser, beides gegen Hausprogramme. Das Ergebnis sieht nur, wer es selbst rechnet, Schummeln lohnt sich nicht. Den Server braucht es, wenn fremde Programme oder der geheime Gegner mitspielen. Das hält die Kosten klein, und das meiste geht weiter, wenn die Python-Umgebung einmal ausfällt.

## 4. Was damit noch möglich ist

In der Reihenfolge, in der ich es bauen würde:

1. **Besprechungsblatt für dich:** drei lehrreiche Fahrten ohne Namen und die häufigste Verlustursache, vor dem Termin unter „Vorbereiten“.
2. **Hausgegner in Stufen:** Der nächste erscheint, wenn man den vorigen in mehr als der Hälfte der Fahrten schlägt. Er hängt am Können, nicht am Kalender.
3. **Auktion mit zwei Runden (Termin 13):** Nach der ersten Runde sieht man, wie der Kurs geboten hat, dann passt jeder an. Das geht nur mit dem ganzen Feld, hier nützt der Server am meisten.
4. **Bohrplan mit Bestmarken (Termin 15):** eigene Bestmarke auf geheimen Platten, dazu feste Hausmarken. Für „über Wochen verbessern“ das beste Spiel: Der Wert wird nie schlechter, nur weil andere besser werden.
5. **Schiffe versenken (Termin 18 bis 21)** als Kursmeisterschaft über dieselbe Abgabe.
6. **Mannschaft von 2027:** Drei Programme bleiben mit Zustimmung als Gegner für den nächsten Jahrgang. Der Bauplan schließt einen Verlauf früherer Kurse bisher aus, das wäre am Kursende deine Entscheidung.

Abgabe, Fassungen, Turnier und Raster sind für alle Spiele gleich. Neu sind je Spiel nur die Spielregeln und die Zeichnung.

## 5. Was ich nicht bauen würde

- **Dauerliga mit Punktzahl.** Dasselbe Programm holt gegen drei schwache Hausprogramme 72 %, gegen drei starke 54 %. Wird der Kurs besser, rutscht also auch ab, wer nichts falsch gemacht hat, und oben stehen wochenlang dieselben. Ständig zu rechnen bringt auch nichts, weil das ganze Feld schnell fertig ist.
- **Der Server sucht nachts die besten Zahlenwerte.** Er nähme den Studierenden genau das Nachdenken ab. Für die Starken ist es eine gute Knobelaufgabe, selbst geschrieben mit einer Schleife.
- **Live-Zuschauen im Netz, Kommentare, Wetten mit Punkten, Vergleich ganzer Jahrgänge.**

## 6. Sicherheit

- In die Python-Umgebung gehen nur Programme, neutrale Nummern und Hallennummern. Keine Namen, keine Schlüssel.
- Jede Abgabe läuft in einer eigenen Umgebung, darin liegen nur dieses Programm und der geheime Gegner. Wer dort aus der Prüfung ausbricht, könnte den Gegner auslesen, aber keine anderen Abgaben.
- Nur im Turnier liegen alle Programme zusammen, in einer frischen Umgebung. Ein Ausbruch könnte dort fremde Programme lesen und das Ergebnis fälschen. Bevor du die ersten drei zeigst, rechnet dein Browser deshalb ihre Fahrten gegeneinander nach.
- Vor jedem Lauf gilt dieselbe Prüfung auf Kursstoff wie heute, aber auf dem Server. Sie fängt Endlosschleifen ab, aber nicht jede zu lange Rechnung. Deshalb kommt ein Zeitlimit von außen dazu.
- Die App bekommt einen Zugang, mit dem sie nur Programme starten darf. Das Passwort dazu liegt nur auf dem Server und muss etwa einmal im Jahr erneuert werden.
- Höchstens fünf Abgaben je Tag und Konto, nur mit eingegebenem Kurscode.

## 7. Was sich an unseren Regeln ändert

1. **Speichern:** `docs/app/ARCHITEKTUR.md`, Grundsatz 4, erlaubt die ersten drei am Beamer „ohne Speicherung“. Neu: Fassungen und Ergebnisse je Challenge werden gespeichert und wie die Aufzeichnungen spätestens am 30.09.2027 gelöscht. Weiterhin keine Gesamtwertung, keine Punkte, keine Abzeichen.
2. **Einwilligung:** Die Kontoseite sagt heute nicht, dass Mitstudierende etwas sehen. Beim ersten Abgeben braucht es deshalb eine eigene Zustimmung: Der Kurs sieht Fantasiename und Fahrspuren der ersten drei, nie Kursname oder GitHub-Name. Code sieht er nur, wenn jemand sein Programm nach dem Turnier ausdrücklich freigibt. Du siehst Code und Zuordnung. Ob das nach den Regeln der DHBW reicht, habe ich nicht geprüft.
3. **Konto:** Abgeben geht nur mit Anmeldung und Kurscode. Den Kurscode verlangt bisher nur der Tutor. Grundsatz 2 und die Kontoseite müssen das nennen. Wer kein Konto will, tritt mit jemandem zusammen an. Üben bleibt ohne Konto und offline möglich.
4. **Turnier:** heute höchstens acht Programme und je Tischgruppe eines, künftig bis zu 25 von Einzelnen und Paaren. Rechnet ein Programm zu lange, verliert es seine Fahrten, und das Turnier läuft weiter. Heute bricht es dann ab.
5. **Fantasienamen** müssen eindeutig sein, und du kannst einen Namen sperren.
6. **Löschen und Export** im Konto müssen die Abgaben mit erfassen.

## 8. Reihenfolge

| Etappe | Inhalt | Neuer Azure-Dienst | Wann |
|---|---|---|---|
| **A. Abgabe und Seite** | Abgeben, Zustimmung, Fassungen vergleichen, Turnier für bis zu 25 Programme, eigenes Ergebnis. Das Rechnen startest du per Knopf in deinem Browser | nein, nur neue API-Funktionen | bis Termin 08, 02.02. |
| **Versuch** | Python-Umgebung anlegen, ein Turnier darin fahren, ein hängendes Programm abbrechen, Zeit und Kosten ansehen | ja, zum Ausprobieren | neben A |
| **B. Server rechnet** | Turnier und „Unser Kurs“ auf dem Server, dazu der Wendepunkt | ja | nach dem Turnier am 09.02. |
| **C. Weitere Spiele** | Auktion, Bohrplan, Besprechungsblatt | nein | Praxisphase |

**Warum B erst nach dem 09.02.?** Mit A läuft schon alles über die Seite, nur das Rechnen nicht. Für ein einzelnes Turnier macht das keinen Unterschied, du drückst so oder so einen Knopf. Der Server lohnt sich, wenn laufend abgegeben wird, und das sieht man erst dann. Dazu passt die Schwelle aus `briefing/wettbewerb-konzept.md`, Abschnitt 8. Willst du ihn schon am 09.02., geht das nur, wenn der Versuch früh gelingt. Die Rückfallebene ist A.

Wird A nicht rechtzeitig fertig, bleibt das Turnier für Tischgruppen, wie es heute gebaut ist.

**Der Versuch muss vier Fragen beantworten:**

1. Darf dein Azure-Konto für die App einen eigenen Zugang anlegen (App-Registrierung)? Bei Hochschulkonten ist das oft gesperrt. Wenn nicht, entfällt B.
2. Kommt die App mit einem Zugang aus, der nur Programme starten und beenden darf? Microsoft beschreibt das widersprüchlich. Bräuchte sie weitergehende Rechte, bauen wir B nicht.
3. Lässt sich ein hängendes Programm sicher abbrechen?
4. Wie schnell rechnet die Umgebung, und in wie viele Stücke muss das Turnier geteilt werden? Eine Anfrage an die API darf nur 45 Sekunden dauern.

## 9. Was unsicher bleibt

- **Der Aufwand kommt vor dem Beweis.** Bisher sollte die Abgabe erst entstehen, wenn Lichtspur ankommt. Etappe A lohnt sich trotzdem, weil sie das Einsammeln per Link ersetzt und jedes weitere Spiel sie braucht.
- **Das Plateau.** Nach dem ersten Erfolg sind mehrere Ideen fast gleich gut. Wer dann nichts sieht, hört auf. Deshalb Vergleich je Gegner und der Wendepunkt, nicht nur eine Gesamtzahl.
- **Der Wendepunkt** zeigt, dass eine andere Antwort gewonnen hätte, nicht warum. Manchmal war es Zufall. Deshalb steht dort eine Frage und keine Lösung.
- **Lernen:** Dass Turniere den Lernerfolg steigern, ist nicht belegt. Ob es zum freiwilligen Programmieren anregt, zeigt erst der 09.02.

## Quellen

Alle abgerufen am 26.12.2026.

- Grenzen der vorhandenen API: https://learn.microsoft.com/en-us/azure/static-web-apps/apis-overview
- Python-Umgebungen: https://learn.microsoft.com/en-us/azure/container-apps/sessions-code-interpreter und https://learn.microsoft.com/en-us/azure/container-apps/session-pool
- Abrechnung: https://learn.microsoft.com/en-us/azure/container-apps/billing, Preis aus https://prices.azure.com/api/retail/prices
- GitHub Actions: https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features
- Laufzeiten, Wendepunkt, Raster und Ausbruch: eigene Versuche mit den Hausprogrammen auf dem Entwicklungsrechner
