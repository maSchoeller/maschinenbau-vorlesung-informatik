def _pruefe(liste, soll):
    pruefe_ausgabe([], liste=("punkte", liste), zeile_mit="durchschnitt", zahlen=[soll], toleranz=0.005,
                   tipps={liste[-1] / len(liste): "Es zählt nur der letzte Wert: Steht summe = 0 in der Schleife?",
                          sum(liste): "Das ist die Summe. Teil sie durch die Zahl der Punkte."})

def test_vier_punkte():
    """punkte = [8, 5, 9, 6]: Durchschnitt: 7.00"""
    _pruefe([8, 5, 9, 6], 7.0)

def test_grenzfall_ein_element():
    """Grenzfall punkte = [7]: Durchschnitt: 7.00"""
    _pruefe([7], 7.0)

def test_zwei_punkte():
    """punkte = [2, 4]: Durchschnitt: 3.00"""
    _pruefe([2, 4], 3.0)

def test_drei_punkte():
    """punkte = [1, 2, 2]: Durchschnitt: 1.67"""
    _pruefe([1, 2, 2], 1.67)
