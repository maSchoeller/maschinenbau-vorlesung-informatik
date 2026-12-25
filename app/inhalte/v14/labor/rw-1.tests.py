def balken(lager):
    werte = {feld[0]: int(text) for feld, text in lager.schilder.items()}
    hoechster = max(werte.values())
    return {(spalte, lager.zeilen - stufe): "rot" if wert == hoechster else "blau"
            for spalte, wert in werte.items() for stufe in range(1, wert + 1)}

def test_balken():
    """Über jedem Schild steht ein Balken in der richtigen Höhe und Farbe"""
    pruefe_farben(balken)
