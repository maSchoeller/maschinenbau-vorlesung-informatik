def _pruefe(n):
    z = zeilen(run_program([str(n)]))
    letzte = z[-1] if z else ""
    fest = n * n
    abh = int(n * (n + 1) / 2)
    text = "fest: %s, abhängig: %s" % (fest, abh)
    w = zahlen(letzte)
    assert len(w) >= 2 and w[0] == fest and w[1] == abh, "Bei n = %s soll zuletzt '%s' stehen. Dein Programm gibt zuletzt aus: '%s'" % (n, text, letzte)

def test_domino():
    """n = 7 (Augenzahlen 0 bis 6): fest: 49, abhängig: 28"""
    _pruefe(7)

def test_klein():
    """n = 3: fest: 9, abhängig: 6"""
    _pruefe(3)

def test_zehn():
    """n = 10: fest: 100, abhängig: 55"""
    _pruefe(10)

def test_hundert():
    """n = 100: fest: 10000, abhängig: 5050"""
    _pruefe(100)

def test_grenzfall_eins():
    """Grenzfall n = 1: beide Fassungen laufen genau einmal"""
    _pruefe(1)

def test_grenzfall_null():
    """Grenzfall n = 0: keine Schleife läuft, beide Zähler bleiben 0"""
    _pruefe(0)
