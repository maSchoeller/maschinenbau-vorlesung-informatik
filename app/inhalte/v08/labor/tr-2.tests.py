# Geprüft wird die Anzahl der geraden Zahlen von 1 bis n in einer Zeile mit dem Wort gerade (oder Anzahl).

def _pruefe(n, soll):
    tipps = {}
    tipps.setdefault(len([i for i in range(1, n) if i % 2 == 0]), "Die Zahl n selbst fehlt. range(1, n) hört vor n auf, range(1, n + 1) nimmt n mit.")
    tipps.setdefault(n - soll, "Du zählst die ungeraden Zahlen. Gerade heißt Rest 0 bei der Division durch 2.")
    tipps.pop(soll, None)
    pruefe_ausgabe([n], zahlen=[soll], woerter=[("gerade", "Anzahl")], tipps=tipps,
                   bei="Bei n = %s" % n, beispiel="Gerade Zahlen: %d" % soll)

def test_zehn():
    """n = 10: fünf gerade Zahlen"""
    _pruefe(10, 5)

def test_sechs():
    """n = 6: drei gerade Zahlen, die 6 zählt mit"""
    _pruefe(6, 3)

def test_fuenf():
    """n = 5: zwei gerade Zahlen, die 5 zählt nicht mit"""
    _pruefe(5, 2)

def test_grenzfall_eins():
    """Grenzfall n = 1: keine gerade Zahl"""
    _pruefe(1, 0)

def test_zwei():
    """n = 2: eine gerade Zahl"""
    _pruefe(2, 1)

def test_grenzfall_null():
    """Grenzfall n = 0: keine gerade Zahl, die Schleife läuft nie"""
    _pruefe(0, 0)

def test_dreizehn():
    """n = 13: sechs gerade Zahlen"""
    _pruefe(13, 6)
