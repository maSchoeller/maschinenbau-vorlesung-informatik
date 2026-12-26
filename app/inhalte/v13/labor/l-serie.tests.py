# Geprüft wird die Länge als einzige Zahl nach der letzten Eingabe, nicht der Wortlaut.

def _pruefe(werte, soll):
    zeile = pruefe_ausgabe([len(werte)] + list(werte), zahlen=[soll], zusammen=True,
                           bei="Bei den Würfen %s" % werte)
    if len(zahlen(zeile)) != 1:
        fehler("%d Zahlen nach der letzten Eingabe statt 1" % len(zahlen(zeile)), ausgabe=zeile,
               tipp="Gib nach der Schleife nur die Länge der längsten Serie aus.")

def test_beispiel():
    """Würfe 3, 3, 5, 5, 5, 2, 2: 3"""
    _pruefe([3, 3, 5, 5, 5, 2, 2], 3)

def test_grenzfall_ein_wurf():
    """Grenzfall ein Wurf 4: 1"""
    _pruefe([4], 1)

def test_keine_serie():
    """Würfe 2, 5, 2, 5, 2: 1, gleiche Zahlen mit Abstand zählen nicht"""
    _pruefe([2, 5, 2, 5, 2], 1)

def test_alles_gleich():
    """Würfe 6, 6, 6, 6, 6, 6, 6, 6: 8"""
    _pruefe([6] * 8, 8)

def test_beste_in_der_mitte():
    """Würfe 2, 2, 1, 1, 1, 1, 3, 3, 3: 4"""
    _pruefe([2, 2, 1, 1, 1, 1, 3, 3, 3], 4)

def test_beste_am_anfang():
    """Würfe 5, 5, 5, 5, 5, 1, 1, 2: 5"""
    _pruefe([5, 5, 5, 5, 5, 1, 1, 2], 5)

def test_serie_am_ende():
    """Würfe 1, 2, 2, 4, 6, 6, 6: 3"""
    _pruefe([1, 2, 2, 4, 6, 6, 6], 3)
