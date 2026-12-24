def _pruefe(liste, nr, punkte):
    pruefe_ausgabe([nr], liste=("punkte", liste), zeile_mit="anzahl", zahlen=[len(liste)], bereich="alles")
    pruefe_ausgabe([nr], liste=("punkte", liste), zeile_mit="punkte", zahlen=[punkte], bereich="alles")

def test_index_zwei():
    """Index 2: Anzahl: 4, Punkte: 12"""
    _pruefe([8, 5, 12, 6], 2, 12)

def test_grenzfall_erstes_element():
    """Grenzfall Index 0, das erste Element: Punkte: 8"""
    _pruefe([8, 5, 12, 6], 0, 8)

def test_grenzfall_letztes_element():
    """Grenzfall Index 3, das letzte Element: Punkte: 6"""
    _pruefe([8, 5, 12, 6], 3, 6)

def test_index_eins():
    """Index 1: Punkte: 5"""
    _pruefe([8, 5, 12, 6], 1, 5)

def test_andere_liste():
    """Andere Liste mit fünf Elementen: Anzahl: 5, der letzte Wert entscheidet"""
    _pruefe([3, 9, 1, 7, 2], 4, 2)
