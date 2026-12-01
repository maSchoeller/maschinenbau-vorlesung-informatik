# Geprüft wird die mittlere Wertung (die Zahl), nicht der Satz davor. In der Zeile darf nur diese eine Zahl stehen.

def _pruefe(a, b, c, mitte):
    zeile = pruefe_ausgabe([a, b, c], zahlen=[mitte],
                           tipps={min(a, b, c): "Das ist die kleinste Wertung, gewertet wird die mittlere.",
                                  max(a, b, c): "Das ist die größte Wertung, gewertet wird die mittlere."},
                           bei="Bei den Wertungen %s, %s und %s" % (a, b, c), beispiel="Gewertet: %s" % mitte)
    if len(zahlen(zeile)) != 1:
        fehler("%d Zahlen statt nur der mittleren" % len(zahlen(zeile)), ausgabe=zeile, tipp="In der Zeile steht nur die mittlere Wertung.")

def test_beispiel():
    """7, 9 und 3: gewertet wird die 7"""
    _pruefe(7, 9, 3, 7)

def test_jede_reihenfolge():
    """3, 7 und 9 in allen sechs Reihenfolgen: immer die 7"""
    _pruefe(3, 7, 9, 7)
    _pruefe(3, 9, 7, 7)
    _pruefe(7, 3, 9, 7)
    _pruefe(7, 9, 3, 7)
    _pruefe(9, 3, 7, 7)
    _pruefe(9, 7, 3, 7)

def test_zwei_gleiche_unten():
    """Grenzfall zwei gleiche Wertungen: 5, 5 und 8 in jeder Reihenfolge ergeben die 5"""
    _pruefe(5, 5, 8, 5)
    _pruefe(5, 8, 5, 5)
    _pruefe(8, 5, 5, 5)

def test_zwei_gleiche_oben():
    """Grenzfall zwei gleiche Wertungen: 8, 8 und 5 in jeder Reihenfolge ergeben die 8"""
    _pruefe(8, 8, 5, 8)
    _pruefe(8, 5, 8, 8)
    _pruefe(5, 8, 8, 8)

def test_alle_gleich():
    """6, 6 und 6: gewertet wird die 6"""
    _pruefe(6, 6, 6, 6)
