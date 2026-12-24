# Geprüft werden beide Zähler (feste, dann abhängige Fassung), in einer oder zwei Zeilen, nicht der Wortlaut.

def _pruefe(n):
    fest = n * n
    abh = n * (n + 1) // 2
    tipps = {}
    if n > 1:
        tipps[n * (n - 1) // 2] = "Die innere Schleife beginnt bei a, nicht bei a + 1."
    pruefe_ausgabe([n], zahlen=[fest, abh], zusammen=True, tipps=tipps,
                   bei="Bei n = %s" % n, beispiel="fest: %s, abhängig: %s" % (fest, abh))

def test_domino():
    """n = 7 (Augenzahlen 0 bis 6): fest 49 Durchläufe, abhängig 28"""
    _pruefe(7)

def test_klein():
    """n = 3: fest 9, abhängig 6"""
    _pruefe(3)

def test_zehn():
    """n = 10: fest 100, abhängig 55"""
    _pruefe(10)

def test_hundert():
    """n = 100: fest 10000, abhängig 5050"""
    _pruefe(100)

def test_grenzfall_eins():
    """Grenzfall n = 1: beide Fassungen laufen genau einmal"""
    _pruefe(1)

def test_grenzfall_null():
    """Grenzfall n = 0: keine Schleife läuft, beide Zähler bleiben 0"""
    _pruefe(0)
