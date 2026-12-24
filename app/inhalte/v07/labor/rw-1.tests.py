def unten(lager):
    return [(s, lager.zeilen) for s in range(1, lager.spalten + 1) if (s, lager.zeilen) not in lager.regale]

def test_ohne_abbruch():
    """Der Roboter fährt ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_ziel():
    """Der Roboter steht am Ende auf dem Ziel"""
    pruefe_position(am_ziel=True)

def test_unten():
    """Er war auf jedem freien Feld der untersten Reihe"""
    pruefe_besucht(unten)
