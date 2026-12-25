# Die Stadt wird mit mehreren festen Zufallsfolgen gebaut. Geprüft werden erst die Häuser in 3D, dann die Zahl.
# Wie und in welcher Reihenfolge randint aufgerufen wird, ist egal. Zwei Läufe ziehen immer die kleinste oder immer die
# größte Zahl: So zeigen sich die Grenzen genau, auch bei randint(2, 12) * 10.
import random
import re
import bauteil3d

SAATEN = (1, 2, 3, 4, 5, 6, 7, 8)
KLEIN, GROSS = "kleinste Zahl", "größte Zahl"
_stadt = {}
_gezogen = {}

def _lauf(saat):
    # (Häuser als (x, y, z, Breite, Tiefe, Höhe), Ausgabezeilen mit Zahlen) für eine Zufallsfolge oder für KLEIN und GROSS
    if saat not in _stadt:
        echt = random.randint
        _gezogen[saat] = 0
        def fest(a, b):
            _gezogen[saat] += 1
            return a if saat == KLEIN else b
        if saat in (KLEIN, GROSS):
            random.randint = fest
        else:
            random.seed(saat)
        try:
            aus = run_program([])
        finally:
            random.randint = echt
        haeuser = []
        if bauteil3d._gezeigt:
            haeuser = [tuple(round(c, 2) + 0.0 for c in k[:6]) for k in bauteil3d._koerper(bauteil3d._gezeigt[-1])]
        text = [z for z in zeilen(aus) if not z.startswith("3D-Vorschau") and zahlen(z)]
        _stadt[saat] = (haeuser, text)
    return _stadt[saat]

def _haeuser(saat):
    haeuser = _lauf(saat)[0]
    if not haeuser:
        fehler("Es ist nichts in 3D zu sehen", tipp="Am Ende des Programms zeigt zeige() alles, was du hingestellt hast.")
    return haeuser

def test_raster():
    """30 Häuser stehen in 5 Reihen zu je 6, jedes 20 mm breit und tief"""
    haeuser = _haeuser(1)
    if len(haeuser) != 30:
        fehler("%d %s statt 30" % (len(haeuser), "Haus" if len(haeuser) == 1 else "Häuser"),
               tipp="Steht noch das Haus aus der Vorlage?" if len(haeuser) == 31 else "Eine Schleife setzt eine Reihe, eine zweite wiederholt die Reihen.")
    ist = sorted((h[1], h[0]) for h in haeuser)
    soll = sorted((30.0 * r, 30.0 * s) for r in range(5) for s in range(6))
    if ist != soll:
        fehlt = [p for p in soll if p not in ist]
        fehler("Bei x = %g, y = %g fehlt ein Haus" % (fehlt[0][1], fehlt[0][0]) if fehlt else "Zwei Häuser stehen am selben Platz",
               tipp="6 Häuser nebeneinander in x-Richtung, 5 Reihen in y-Richtung, von Mitte zu Mitte 30 mm.")
    for x, y, z, breite, tiefe, hoehe in haeuser:
        if (breite, tiefe) != (20, 20):
            fehler("Das Haus bei x = %g, y = %g misst %g × %g mm statt 20 × 20 mm" % (x, y, breite, tiefe))
        if z != 0:
            fehler("Das Haus bei x = %g, y = %g steht nicht auf dem Boden" % (x, y), tipp="Die Unterseite liegt bei z = 0.")

def test_hoehen():
    """Jedes Haus hat eine eigene zufällige Höhe von 20 bis 120 mm"""
    staedte = []
    for saat in SAATEN:
        haeuser = sorted(_haeuser(saat), key=lambda h: (h[1], h[0]))
        hoehen = [h[5] for h in haeuser]
        for x, y, z, breite, tiefe, hoehe in haeuser:
            if not 20 <= hoehe <= 120:
                fehler("Ein Haus ist %g mm hoch, erlaubt sind 20 bis 120 mm" % hoehe)
        reihen = [set(h[5] for h in haeuser if h[1] == y) for y in set(h[1] for h in haeuser)]
        spalten = [set(h[5] for h in haeuser if h[0] == x) for x in set(h[0] for h in haeuser)]
        wo = "In der ganzen Stadt" if len(set(hoehen)) == 1 else "In jeder Reihe" if max(map(len, reihen)) == 1 else "Hintereinander" if max(map(len, spalten)) == 1 else ""
        if wo:
            fehler(wo + " sind alle Häuser gleich hoch", tipp="Wo muss randint stehen, damit jedes Haus seine eigene Höhe bekommt?")
        staedte.append(tuple(hoehen))
    if len(set(staedte)) < 2:
        fehler("Die Stadt sieht bei jedem Lauf gleich aus", tipp="Die Höhen zieht random.randint, ohne festen Startwert.")
    for saat, soll, wort in ((KLEIN, 20, "niedrigste"), (GROSS, 120, "höchste")):
        hoehen = [h[5] for h in _haeuser(saat)]
        ist = min(hoehen) if saat == KLEIN else max(hoehen)
        if _gezogen[saat] and ist != soll:
            fehler("Das %s Haus, das dein Programm würfeln kann, ist %g mm hoch statt %d mm" % (wort, ist, soll),
                   tipp="Bei randint gehören beide Grenzen dazu.")

def test_hoechstes():
    """Ausgegeben wird die Höhe des höchsten Hauses"""
    for saat in SAATEN + (KLEIN, GROSS):
        hoch = max(h[5] for h in _haeuser(saat))
        text = _lauf(saat)[1]
        if not text:
            fehler("Keine Ausgabe mit einer Zahl", ausgabe="")
        if len(text) > 1:
            fehler("%d Zeilen mit Zahlen statt einer" % len(text), ausgabe=text[-1],
                   tipp="Ausgegeben wird erst, wenn alle Häuser stehen.")
        if not any(abs(z - hoch) < 0.5 for z in zahlen(text[0])):
            tausend = any(abs(z - f * hoch) < 0.001 * f * hoch for z in zahlen(text[0]) for f in (1000, 0.001))
            if saat in (KLEIN, GROSS) and _gezogen[saat]:
                fehler("Zieht randint immer die %s, ist das höchste Haus %g m hoch. Deine Ausgabe nennt etwas anderes" % (saat, hoch), ausgabe=text[0],
                       tipp="Welchen Wert hat dein höchstes Haus, bevor das erste steht?")
            fehler("Das höchste Haus ist %g m hoch, deine Ausgabe nennt etwas anderes" % hoch, ausgabe=text[0],
                   tipp="1 mm in der Stadt ist 1 m in Wirklichkeit." if tausend else "Vergleich jedes neue Haus mit dem höchsten bisher, auch über die Reihen hinweg.")
        if re.search(r"\d\s*(mm|cm|km)\b", text[0]) and not re.search(r"\d\s*m\b|Meter", text[0]):
            fehler("Die Einheit passt nicht zur Wirklichkeit", ausgabe=text[0], tipp="1 mm in der Stadt ist 1 m in Wirklichkeit.")
