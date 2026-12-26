# Challenges im Kurs: Konzept, zweite Fassung

Stand 26.12.2026. Gebaut ist nur Lichtspur (`docs/LICHTSPUR.md`), seit dem 26.12.2026 auch mit eigener Abgabe (Etappe A aus `briefing/wettbewerb-hosting.md`), im Kurs noch nicht erprobt. Die übrigen Spiele sind Entwurf und kommen erst, wenn sich Lichtspur bewährt hat.

Das Repo ist öffentlich. Lösungswege, Vergleichsprogramme und Messwerte stehen deshalb nur im Spielheft (`.werkzeuge/wettbewerb/spielheft.md`, von Git ignoriert).

## 1. Die Idee

Alle zwei bis drei Termine gibt es **ein neues Spiel**. Du spielst es nicht selbst, du schreibst das Programm, das es spielt. Gewonnen wird mit der besseren Idee, nicht mit schnellen Fingern.

Jedes Mal ist es eine andere Art von Wettbewerb: ein Duell, eine Suche, ein Markt, eine Optimierung. So liegen hoffentlich nicht immer dieselben vorn, und niemand schleppt einen Rückstand mit.

Jedes Spiel erfüllt vier Bedingungen:

1. **In zwei Sätzen erklärt.** Das Startprogramm läuft sofort und hat höchstens fünf Zeilen (Ausnahme: Schiffe versenken).
2. **Viele Wege.** Es gibt mindestens drei verschiedene Ideen, die deutlich mehr bringen als das Startprogramm, und die erste ist mit einer kleinen Änderung zu haben.
3. **Zuschauen lohnt sich.** Am Beamer sieht man, warum jemand gewinnt.
4. **Können schlägt Glück.** Entschieden wird über so viele Partien, dass das bessere Programm auch oben steht.

## 2. Die sechs Spiele

| Challenge | Auflösung | Spiel | Art | Stoff |
|---|---|---|---|---|
| 06 (19.01.) | 07 (26.01.) | Ölfeld | Suche | Schleifen mit `range` |
| **08 (02.02.)** | 09 (09.02.) | **Lichtspur** | Duell | Funktionen mit `return` |
| 10 (16.02.) | 11 | Bruchtest | Herausfinden mit möglichst wenig Kosten | `while`, Zahlenraten |
| 13 | 14 | Auktion | Markt, alle gegen alle | Funktionen, zum Wiedereinstieg |
| 15 | 16 | Bohrplan | Optimierung | Listen |
| 18 | 21 | Schiffe versenken | Kursmeisterschaft | Raster |

### Lichtspur (Termin 08), das Hauptspiel im 1. Semester

Zwei Fahrzeuge starten gleichzeitig in einer Halle mit Kisten. Jedes zieht eine Mauer hinter sich her, und wer zuerst anstößt, verliert. Das Programm entscheidet vor jedem Schritt nur eines: geradeaus, links oder rechts.

```python
def zug(vorn, links, rechts):
    if vorn > 0:
        return "vor"
    else:
        return "rechts"
```

`vorn`, `links` und `rechts` sind die freien Felder bis zum nächsten Hindernis. Wer mehr will, bekommt drei Kursbefehle: in Gedanken weiterfahren und sich umsehen (`weit("vor", 2, "links")`) und die Lage des Gegners (`gegner_vorn()`, `gegner_rechts()`).

Das kommt deiner Videoidee am nächsten: Zwei Figuren in einer Arena, und wer besser programmiert, spielt sichtbar besser. Vor dem Programmieren fährt jemand aus dem Kurs von Hand gegen ein Hausprogramm.

### Ölfeld (Termin 06), der kleine Einstieg

Unter einer 1000 Meter langen Strecke liegt Öl, mal viel, mal wenig. Du hast 20 Bohrungen, deine beste zählt.

```python
for meter in range(0, 20):
    menge = bohre(meter)
    print(meter, menge)
```

Der erste Erfolg ist hier am leichtesten zu haben, danach wird es knifflig. Wer mag, zeichnet zu Hause ein möglichst gemeines Ölfeld für die anderen. Dann gibt es zwei Sieger, den besten Bohrer und das gemeinste Feld.

### Bruchtest (Termin 10), „wer findet es am günstigsten heraus?“

Ein Bauteil geht ab einer unbekannten Fallhöhe zwischen 1 und 100 kaputt. Dein Programm muss die Höhe genau finden. Jeder Test kostet 1 Euro, jedes kaputte Teil zusätzlich `preis` Euro. Zum Üben sind es 5 Euro. Dazu gibt es ein Säulenbild: So brachen 200 frühere Teile.

```python
hoehe = 1
while not falltest(hoehe):
    hoehe = hoehe + 1
melde(hoehe)
```

Der Reiz: **Der Preis wird erst beim Turnier gewürfelt.** Das Programm bekommt ihn in der Variablen `preis` und muss mit billigen wie mit teuren Teilen zurechtkommen. Es knüpft direkt an das Zahlenraten an, ist aber eine andere Aufgabe.

### Auktion (Termin 13), das Spiel ohne Musterlösung

Vier Bieter haben je 120 Euro, zwölf Kisten kommen nacheinander unter den Hammer. Der Wert jeder Kiste ist offen, geboten wird verdeckt. Wer am Ende den höchsten Kistenwert hat, gewinnt.

```python
def gebot(wert, geld, rest):
    return 10
```

Dazu kommt ein Kursbefehl: `reichster()` sagt, wie viel Geld der reichste andere Bieter noch hat. Welches Programm gut ist, hängt davon ab, was die anderen bieten. Deshalb gibt es zwei Turniere: eines am Ende der 20 Minuten, das zweite im nächsten Termin. Dazwischen kann jeder umbauen. Auch eine KI weiß nicht, was dieser Kurs abgibt. Nach der Praxisphase hilft außerdem, dass das Startprogramm nur aus einer Rückgabe besteht.

### Bohrplan (Termin 15), die Optimierung aus eurem Fach

Eine Platte braucht 60 Bohrungen. In welcher Reihenfolge fährt die Maschine, damit der Weg möglichst kurz wird?

```python
for i in range(1, len(x)):
    bohre(i)
```

Man sieht die Unterschiede sofort: Am Anfang ist der Weg ein Wollknäuel, am Ende eine saubere Schleife. Hier können sich die Starken lange festbeißen, nach oben ist viel Luft.

### Schiffe versenken (Termine 18 bis 21), die Kursmeisterschaft

Das Spiel steht ohnehin im Plan. Dazu kommen nur zwei Funktionen: `schuss(feld, rest)` wählt das nächste Feld, und mit `lege()` kann man die eigene Flotte aufstellen. Jeder gegen jeden, das Finale läuft in Termin 21 am Beamer.

Du hast recht, dass es komplex ist. Es ist das einzige Spiel, das nicht klein anfängt: Das Gerüst mit Randprüfung und Zufallsschuss hat 16 Zeilen, die erste gute Verbesserung rund sieben eigene. **Zwei Planänderungen sind nötig:** Im Kurs sind bisher Schiffe der Länge 1 vorgesehen, damit gibt es nichts zu gewinnen. Das Turnier braucht die Längen 5, 4, 3, 3, 2, und die Schiffe dürfen sich nicht berühren.

### Und die Roboter?

Die Roboteraufträge bleiben, wie sie sind. Die vier Lager-Challenges aus der ersten Fassung (Ölflecken, Schilderpost, Nachtschicht, Eilaufträge) sind durchgerechnet und liegen bereit. Sie können ein Spiel ersetzen, wenn du lieber beim Lager bleibst. Ein einzelner Bestwert „so wenige Schritte wie möglich“ passt auch zu normalen Aufträgen, aber nur dort, wo es mehrere sinnvolle Wege gibt.

## 3. So läuft eine Challenge

**Im Termin, rund 20 Minuten**

1. **Von Hand spielen.** Jemand fährt, bohrt oder bietet selbst. Danach ist das Spiel erklärt.
2. Startprogramm laufen lassen und fragen: Was macht es dumm?
3. Alle verbessern. Nach der Hälfte kommt ein Tipp für alle.

**Dazwischen** übt weiter, wer Lust hat, gegen vier bis sechs Hausprogramme. Gezeigt werden nur ihr Name und ihr Stil, nicht ihr Code. Sie sind das eigentliche Ziel für die meisten, denn sie hängen nicht davon ab, wie gut die anderen sind.

**Im nächsten Termin, rund 10 Minuten, statt des Auftakts**

1. Turnier am Beamer in neuen Hallen, auf neuen Platten, mit neuen Kisten. Wer nur die Übungsfälle auswendig gelernt hat, fällt durch. Beim Bruchtest ist der gewürfelte Preis das Neue.
2. Finale, der Raum tippt vorher.
3. Wer gewonnen hat, erklärt die Idee in zwei Sätzen. Das ist der eigentliche Lerngewinn und darf nicht wegfallen.

Die Meisterschaft im Schiffeversenken zieht sich dagegen über Termin 18 bis 21.

## 4. Regeln, die für alle Spiele gelten

- Freiwillig, zählt weder für den Fortschritt noch für die Klausur.
- Geübt wird allein oder zu zweit, im Turnier von Etappe 1 tritt je Tischgruppe ein Programm an (Abschnitt 6). Reden ist erlaubt, Code weitergeben nicht.
- **Antreten darf nur, was man erklären kann.** Das ist auch die KI-Regel.
- Fantasienamen am Beamer. Gezeigt wird nur die Spitze, das eigene Ergebnis sieht jeder für sich.
- Wer praktisch gleich gut ist, teilt sich den Platz. Bei Lichtspur heißt das: weniger als drei Prozentpunkte Abstand.
- Jede Challenge beginnt bei null. Es gibt keine Gesamtwertung, keine Punkte, Abzeichen oder Serien.

`briefing/umbau-22-termine.md` und `docs/app/ARCHITEKTUR.md` schließen Ranglisten bisher ganz aus. Stimmst du zu, müssen beide angepasst werden: Die Spitze je Challenge darf sichtbar sein, sonst bleibt alles wie dort beschrieben.

## 5. Was die Prüfung ergeben hat

Zu jedem Spiel wurden Programme verschiedener Stufen geschrieben und gegeneinander gerechnet, auch mit billigen Tricks. Das Ergebnis:

| Spiel | Stärke | Schwäche |
|---|---|---|
| Lichtspur | Bestes Bild, gut zu verfolgen | Nach dem ersten Erfolg liegen vier Ideen fast gleichauf, erst die nächste bringt wieder viel. Das kann entmutigen |
| Ölfeld | Erfolg für alle | Danach liegen die Wege eng beieinander, nur mit 200 Feldern fair |
| Bruchtest | Kein Glück in der Wertung | Wenig zu sehen. Der gewürfelte Preis ist gerechnet, aber noch nicht als Spiel gebaut |
| Auktion | Wechselnde Sieger, KI hilft wenig | Weniger Bild, braucht einige Hundert Runden |
| Bohrplan | Viel Luft nach oben | Ab der Mitte lange Programme, viele werden vorher aufhören |
| Schiffe versenken | Zwei Aufgaben, schießen und legen | Die stärkste Schussstrategie ist bekannt, KI liefert sie |

**Aussortiert:**

- **Risikowürfeln:** Eine bekannte Vierzeilen-Regel ist fast perfekt, danach entscheidet das Glück. Schön als Auftakt mit echten Würfeln in Termin 09.
- **Mondlandung:** Es gibt nur ein richtiges Manöver, und die naheliegende Formel stürzt ab.
- **Schere, Stein, Papier, Hölzchen und Gefangenendilemma:** nach einer Idee erschöpft oder reiner Zufall.
- **Zuschnitt von Stangen:** Blindes Mischen schlägt die klugen Ideen.
- **Gedankenleser** (Programm errät, ob du links oder rechts tippst): verblüffend, aber nach der ersten Idee ist Schluss. Gut für zehn Minuten.

**Auf der Ersatzbank:** Autorennen mit knappem Tank, „der billigste Anbieter“ (wer den Auftrag gewinnt, hat sich meist verschätzt), Schlange, ein Messgerät, das manchmal lügt, ein Programm, das ein Bild aus Rechtecken nachmalt, und ein Containerhafen. Beschrieben sind sie im Spielheft.

## 6. Technik

Programme aus dem Kurs können auf deinem Rechner gegeneinander antreten. Die App sperrt den Python-Teil des Browsers schon heute von `/api` und der Anmeldung ab (`app/public/app/kern.js`).

**Etappe 1, ohne neue Serverfunktion:** Übungsseite mit Hausprogrammen für alle. Im Turnier treten **Tischgruppen** an, zwei bis vier Leute mit einem gemeinsamen Programm. So passen alle 25 in rund acht Programme, niemand steht allein vorn, und nur eine Person je Gruppe braucht ein Konto für den Teilen-Link. Am Beamer erscheinen nur die ersten drei, ihr Ergebnis gibst du den anderen Gruppen auf Wunsch.

**Etappe 2, wenn es ankommt:** ein Knopf „Abgeben“, ein Turnier mit allen Einzelnen und das eigene Ergebnis nur für einen selbst. Dafür muss der Text zur Einwilligung ergänzt werden, denn er verspricht heute, dass nur du die Namen siehst. Das Turnier mit allen macht erst die Auktion richtig gut, deshalb sollte Etappe 2 bis Termin 13 stehen.

Vor jedem Turnier prüft die Seite, dass ein Programm nur Kursstoff benutzt. Sonst könnte es sich zum Beispiel die Schiffe des Gegners direkt aus dem Speicher holen. Ganz dicht ist so eine Prüfung nie. Ebenso gilt: Hausprogramme laufen im Browser, wer sucht, findet ihren Code dort und im öffentlichen Repo. Die stärksten sollten deshalb erst nach der Auflösung dazukommen.

**Noch nicht gemessen:** wie lange ein Turnier in der echten Python-Umgebung der App dauert und wie das Üben auf einem iPad läuft. Beides gehört an den Anfang des Baus. Der Entwurf benutzt einen eigenen kleinen Python-Ausschnitt.

## 7. Zeit

Jede Challenge braucht rund 30 Minuten. Das 1. Semester hat keinen Puffer, bei drei Spielen wären es 90 Minuten. Sicher eingespart sind davon keine. Vorschlag:

| Termin | Was nach Hause wandert | Noch offen |
|---|---|---|
| 06 | „Säulenreihe“ | etwa 10 Minuten |
| 08 | „Mauer“ am Beamer, „Schraube“ macht jeder im eigenen Tempo | etwa 10 Minuten |
| 10 | „Wärmer, kälter“, Komprimieren nur erzählen | bis 20 Minuten |
| 07, 09, 11 | nichts, das Turnier ersetzt den Auftakt | je etwa 3 Minuten |

**Meine Empfehlung: im 1. Semester nur Lichtspur und Bruchtest.** Von deren 60 Minuten sind dann bis zu 36 nicht gedeckt. Wird der Bruchtest in Termin 10 nur vorgestellt (10 Minuten) und freiwillig zu Hause programmiert, sind es noch rund 26. Die musst du an anderer Stelle streichen, das löst dieses Konzept nicht. Ölfeld ist das schwächste der sechs Spiele und kommt in dreieinhalb Wochen. Ich würde es nur nehmen, wenn dir ein früher Start wichtig ist.

## 8. Reihenfolge und Abbruch

1. Lichtspur für den 02.02. bauen, Turnier am 09.02.
2. Danach ein Zettel ohne Namen: „Welche Hausprogramme hast du geschlagen?“ (mehr als die Hälfte von 100 Fahrten) und „Nächste Challenge? ja, egal, nein“.
3. Weiter mit Bruchtest, wenn auf mindestens 60 % der Zettel „Nachseher“ steht, das zweitleichteste Hausprogramm, **und** unter allen, die darüber nicht hinausgekommen sind, mehr Leute ja als nein sagen. Begeisterte Starke allein sind kein Erfolg.
4. In der Praxisphase entstehen Etappe 2 und die Spiele für das 2. Semester.

## 9. Was unsicher bleibt

- **Mit Studierenden ist nichts erprobt.** Alle Zahlen stammen aus Programmen, die für die Prüfung geschrieben wurden.
- **Dieselben Leute können trotzdem oft vorn liegen.** Verschiedene Spielarten, Paare und Hausprogramme mildern das, lösen es aber nicht.
- **KI** schreibt für jedes Spiel ein ordentliches Programm. Bei der Auktion hilft das am wenigsten, beim Schiffeversenken am meisten. Dagegen steht nur die Erklärregel.
- **Der Nutzen für das Lernen ist nicht belegt.** Studien zu Spielelementen im Unterricht zeigen im Schnitt leichte bis mittlere Vorteile, eine mit Rangliste und Abzeichen aber sinkende Motivation. Zu Programmierwettbewerben für Anfänger habe ich keine kontrollierte Studie gefunden.
