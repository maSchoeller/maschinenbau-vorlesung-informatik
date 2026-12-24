def _pruefe(z, k, soll):
    ist = verschiebe(z, k)
    if ist != soll:
        fehler("verschiebe(%r, %d) gibt %r statt %r" % (z, k, ist, soll))

def test_weiter():
    """Ein Buchstabe rückt weiter"""
    _pruefe("A", 1, "B")
    _pruefe("G", 7, "N")

def test_umlauf():
    """Nach Z geht es bei A weiter"""
    _pruefe("Z", 3, "C")
    _pruefe("U", 7, "B")

def test_zurueck():
    """Mit einer negativen Zahl geht es zurück"""
    _pruefe("A", -7, "T")
    _pruefe("N", -7, "G")
