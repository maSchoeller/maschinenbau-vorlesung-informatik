FEHLWERT = 85.0

def karte(lager):
    gute = [t for t in lager.temperaturen.values() if t != FEHLWERT]
    mittel = sum(gute) / len(gute)
    return {feld: "grau" if t == FEHLWERT else "rot" if t > mittel else "blau" for feld, t in lager.temperaturen.items()}

def test_karte():
    """Warme Felder sind rot, die anderen blau, Fehlmessungen grau"""
    pruefe_farben(karte)
