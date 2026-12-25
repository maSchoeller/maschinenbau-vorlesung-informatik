# Alle Lager sind gleich groß, die grauen Felder liegen jedes Mal anders.

def negativ(lager):
    soll = {}
    for spalte in range(1, lager.spalten + 1):
        for reihe in range(1, lager.zeilen + 1):
            soll[(spalte, reihe)] = "weiss" if lager.farben.get((spalte, reihe)) == "grau" else "grau"
    return soll

def test_ohne_abbruch():
    """Der Roboter fährt ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_negativ():
    """Jedes graue Feld ist jetzt weiß, jedes andere grau"""
    pruefe_farben(negativ)
