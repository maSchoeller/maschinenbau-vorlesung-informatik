def _pruefe(liste, soll):
    pruefe_ausgabe([], liste=("noten", liste), zeile_mit="durchschnitt", zahlen=[soll], toleranz=0.005,
                   tipps={liste[-1]: "Das ist die letzte Note. Gesucht ist der Durchschnitt.",
                          sum(liste): "Das ist die Summe. Teil sie durch die Zahl der Noten."})

def test_fuenf_noten():
    """noten = [2, 1, 3, 2, 4]: Durchschnitt: 2.40"""
    _pruefe([2, 1, 3, 2, 4], 2.4)

def test_grenzfall_ein_element():
    """Grenzfall noten = [5]: Durchschnitt: 5.00"""
    _pruefe([5], 5.0)

def test_zwei_noten():
    """noten = [1, 5]: Durchschnitt: 3.00"""
    _pruefe([1, 5], 3.0)

def test_sechs_noten():
    """noten = [3, 1, 4, 1, 5, 2]: Durchschnitt: 2.67"""
    _pruefe([3, 1, 4, 1, 5, 2], 2.67)
