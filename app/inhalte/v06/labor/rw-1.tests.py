# Zwei Hallen mit verschiedener Breite.

def test_alles_blau():
    """Jedes Feld ist blau"""
    pruefe_farben(lambda lager: {(s, z): "blau" for s in range(1, lager.spalten + 1) for z in range(1, lager.zeilen + 1)})

def test_kurz():
    """Höchstens 16 Befehlszeilen"""
    pruefe_zeilen(16)
