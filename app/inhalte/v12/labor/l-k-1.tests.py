def _pruefe(n):
    if "einsen" not in globals() or not callable(einsen):
        fehler("Funktion einsen(n) fehlt", tipp="Steht def einsen(n): im Programm?")
    soll = format(n, "b").count("1")
    ist = einsen(n)
    if ist != soll:
        fehler("einsen(%d) gibt %s statt %d" % (n, ist, soll),
               tipp="Fehlt ein return?" if ist is None else "%d ist im Zweiersystem %s." % (n, format(n, "b")))

def test_null():
    """Grenzfall einsen(0) ist 0"""
    _pruefe(0)

def test_eine_eins():
    """einsen(1) ist 1 und einsen(128) ist 1"""
    _pruefe(1)
    _pruefe(128)

def test_mehrere():
    """einsen(170) ist 4 und einsen(214) ist 5"""
    _pruefe(170)
    _pruefe(214)

def test_grenzfall_255():
    """Grenzfall einsen(255) ist 8"""
    _pruefe(255)

def test_alle_zahlen():
    """Alle Zahlen von 0 bis 255 stimmen"""
    for n in range(256):
        _pruefe(n)
