def muster(lager):
    farben = ["rot", "gelb", "blau"]
    return {(s, z): farben[(s + z) % 3]
            for s in range(1, lager.spalten + 1) for z in range(1, lager.zeilen + 1)}

def test_ohne_abbruch():
    """Der Roboter fährt ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_muster():
    """Jedes Feld hat seine Farbe"""
    pruefe_farben(muster)
