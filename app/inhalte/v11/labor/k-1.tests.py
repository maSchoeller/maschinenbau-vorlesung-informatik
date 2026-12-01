def test_null():
    """Grenzfall einsen(0) ist 0"""
    ist = einsen(0)
    assert ist == 0, "Die Zahl 0 hat im Zweiersystem keine Eins. Dein Programm gibt %s zurück." % ist

def test_eine_eins():
    """einsen(1) ist 1 und einsen(128) ist 1"""
    assert einsen(1) == 1, "Die Zahl 1 ist im Zweiersystem 1, also eine Eins. Dein Programm gibt %s zurück." % einsen(1)
    assert einsen(128) == 1, "Die Zahl 128 ist im Zweiersystem 1000 0000, also eine Eins. Dein Programm gibt %s zurück." % einsen(128)

def test_mehrere():
    """einsen(170) ist 4 und einsen(214) ist 5"""
    assert einsen(170) == 4, "Die Zahl 170 ist im Zweiersystem 1010 1010, also vier Einsen. Dein Programm gibt %s zurück." % einsen(170)
    assert einsen(214) == 5, "Die Zahl 214 ist im Zweiersystem 1101 0110, also fünf Einsen. Dein Programm gibt %s zurück." % einsen(214)

def test_grenzfall_255():
    """Grenzfall einsen(255) ist 8"""
    ist = einsen(255)
    assert ist == 8, "Die Zahl 255 ist im Zweiersystem 1111 1111, also acht Einsen. Dein Programm gibt %s zurück." % ist

def test_alle_zahlen():
    """Alle Zahlen von 0 bis 255 stimmen"""
    for n in range(256):
        soll = format(n, "b").count("1")
        ist = einsen(n)
        assert ist == soll, "Die Zahl %s ist im Zweiersystem %s, also %s Einsen. Dein Programm gibt %s zurück." % (n, format(n, "b"), soll, ist)
