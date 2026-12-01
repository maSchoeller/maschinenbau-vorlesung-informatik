# Geprüft wird das Ergebnis a hoch b (steht irgendwo in der Ausgabe), nicht der Satz drumherum.

def _pruefe(a, b):
    soll = a ** b
    tipps = {}
    if a * b not in (a, b, soll):
        tipps[a * b] = "Das ist a mal b. Gesucht ist a hoch b."
    pruefe_ausgabe([a, b], zahlen=[soll], tipps=tipps,
                   bei="Bei %s und %s" % (a, b),
                   beispiel="%s hoch %s ist %s" % (a, b, soll))

def test_zwei_hoch_zehn():
    """2 hoch 10 gleich 1024"""
    _pruefe(2, 10)

def test_drei_hoch_vier():
    """3 hoch 4 gleich 81"""
    _pruefe(3, 4)

def test_grenzfall_hoch_null():
    """Grenzfall 5 hoch 0 gleich 1"""
    _pruefe(5, 0)

def test_grenzfall_null_hoch():
    """Grenzfall 0 hoch 3 gleich 0"""
    _pruefe(0, 3)

def test_hoch_eins():
    """7 hoch 1 gleich 7"""
    _pruefe(7, 1)

def test_zehn_hoch_drei():
    """10 hoch 3 gleich 1000"""
    _pruefe(10, 3)

def test_neun_hoch_fuenf():
    """9 hoch 5 gleich 59049, der letzte Wert ändert das Ergebnis"""
    _pruefe(9, 5)
