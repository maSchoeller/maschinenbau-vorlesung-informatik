# Geprüft werden die Anzahl (in einer Zeile mit Löcher oder Anzahl) und je Loch die Zahlen x und y in der Reihenfolge Reihe für Reihe, in jeder Reihe von links nach rechts.

def _pruefe(breite, hoehe, abstand):
    soll = [(x, y) for y in range(0, hoehe + 1, abstand) for x in range(0, breite + 1, abstand)]
    eingaben = "%s, %s, %s" % (breite, hoehe, abstand)
    pruefe_ausgabe([breite, hoehe, abstand], zahlen=[len(soll)], woerter=[("Löcher", "Anzahl", "Gesamt")],
                   bei="Bei den Eingaben %s" % eingaben, beispiel="Löcher: %d" % len(soll))
    ist = []
    for l in zeilen(run_program([str(breite), str(hoehe), str(abstand)])):
        w = zahlen(l)
        # Lochzeile: „Loch bei x = 0, y = 25“ oder einfach zwei Zahlen („x = 0, y = 25“, „0 25“); die Zeile mit der Anzahl zählt nicht
        if (len(w) == 2 or (len(w) > 2 and enthaelt(l, "loch"))) and not enthaelt(l, ("Löcher", "Anzahl", "Gesamt")):
            ist.append((int(w[-2]), int(w[-1])))
    kopf = "Bei den Eingaben %s sollen die Löcher Reihe für Reihe erscheinen, in jeder Reihe von links nach rechts." % eingaben
    if len(ist) != len(soll):
        raise AssertionError("%s\nErwartet sind %d Zeilen mit x und y (zum Beispiel „Loch bei x = %d, y = %d“), dein Programm gibt %d solche Zeilen aus." % (kopf, len(soll), soll[0][0], soll[0][1], len(ist)))
    for k in range(len(soll)):
        if ist[k] != soll[k]:
            raise AssertionError("%s\nDas %d. Loch soll bei x = %d, y = %d liegen. Dein Programm gibt dort x = %d, y = %d aus." % (kopf, k + 1, soll[k][0], soll[k][1], ist[k][0], ist[k][1]))

def test_klein():
    """50, 25, 25: sechs Löcher, zuerst x = 0, 25, 50 für y = 0, dann für y = 25"""
    _pruefe(50, 25, 25)

def test_stopp_auf_schritt():
    """100, 50, 50: der Stoppwert fällt genau auf einen Schritt, sechs Löcher"""
    _pruefe(100, 50, 50)

def test_vier_mal_drei():
    """60, 40, 20: zwölf Löcher, vier je Reihe, drei Reihen"""
    _pruefe(60, 40, 20)

def test_stopp_daneben():
    """45, 30, 20: sechs Löcher, das letzte bei x = 40, y = 20"""
    _pruefe(45, 30, 20)

def test_grenzfall_nur_ecke():
    """Grenzfall 0, 0, 10: nur ein Loch in der Ecke"""
    _pruefe(0, 0, 10)

def test_grenzfall_abstand_gross():
    """Grenzfall 30, 30, 40: der Abstand ist größer als die Platte, nur die Ecke"""
    _pruefe(30, 30, 40)
