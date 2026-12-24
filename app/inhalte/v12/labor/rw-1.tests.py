def soll_farben(lager):
    tabelle = [lager.schilder[(spalte, 2)] for spalte in (1, 2, 3, 4)]
    return {ort: tabelle[int(text)] for ort, text in lager.schilder.items() if text.isdigit()}

def test_ohne_abbruch():
    """Der Roboter fährt die Reihe ab, ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_farben():
    """Jedes Feld mit Nummer hat die passende Farbe, die anderen bleiben ohne Farbe"""
    pruefe_farben(soll_farben)
