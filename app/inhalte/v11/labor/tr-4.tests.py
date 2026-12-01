def _pruefe(liste, erste, letzte):
    pruefe_ausgabe([], liste=("noten", liste), zeile_mit="erste", zahlen=[erste])
    pruefe_ausgabe([], liste=("noten", liste), zeile_mit="letzte", zahlen=[letzte])

def test_erste_und_letzte():
    """noten = [2, 1, 3, 4]: Erste Note: 2, Letzte Note: 4"""
    _pruefe([2, 1, 3, 4], 2, 4)

def test_grenzfall_zwei_elemente():
    """Grenzfall zwei Noten [5, 3]: Erste Note: 5, Letzte Note: 3"""
    _pruefe([5, 3], 5, 3)

def test_grenzfall_ein_element():
    """Grenzfall eine einzige Note [4]: Erste und Letzte sind dieselbe Note"""
    _pruefe([4], 4, 4)

def test_andere_liste():
    """Andere Liste [1, 6, 2, 5, 3]: der letzte Wert entscheidet"""
    _pruefe([1, 6, 2, 5, 3], 1, 3)
