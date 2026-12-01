def _pruefe(summe):
    z = zeilen(run_program([str(summe)]))
    letzte = z[-1] if z else ""
    soll = len([1 for a in range(0, 7) for b in range(a, 7) if a + b == summe])
    w = zahlen(letzte)
    text = "Steine mit Augensumme %s: %s" % (summe, soll)
    assert w and w[-1] == soll, "Bei der Augensumme %s soll zuletzt '%s' stehen. Dein Programm gibt zuletzt aus: '%s'" % (summe, text, letzte)

def test_sechs():
    """Augensumme 6: 4 Steine (0-6, 1-5, 2-4, 3-3)"""
    _pruefe(6)

def test_sieben():
    """Augensumme 7: 3 Steine (1-6, 2-5, 3-4)"""
    _pruefe(7)

def test_null():
    """Grenzfall Augensumme 0: 1 Stein (0-0)"""
    _pruefe(0)

def test_zwoelf():
    """Grenzfall Augensumme 12: 1 Stein (6-6)"""
    _pruefe(12)

def test_zu_gross():
    """Augensumme 13: kein Stein, 0"""
    _pruefe(13)

def test_eins():
    """Augensumme 1: 1 Stein (0-1), der Stein 1-0 zählt nicht extra"""
    _pruefe(1)
