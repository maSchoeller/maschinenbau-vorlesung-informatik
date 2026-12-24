# Geprüft werden je Runde die Zahlen der Zeile (Runde, dann neuer Stand).
# Die Ausgabe entsteht mitten in der Schleife, deshalb zählt die ganze Ausgabe (bereich="alles").

def _pruefe(punkte):
    stand = 0
    for i, p in enumerate(punkte, 1):
        stand = stand + p
        pruefe_ausgabe(punkte, zahlen=[i, stand], woerter=["runde"], nicht=["runde 4"], bereich="alles",
                       bei="Bei den Punkten %s" % ", ".join(str(x) for x in punkte),
                       beispiel="Runde %d: %d Punkte" % (i, stand))

def test_drei_runden():
    """12, 9, 15: Stand 12, 21, 36"""
    _pruefe([12, 9, 15])

def test_grenzfall_nullen():
    """Grenzfall 0, 0, 7: Stand 0, 0, 7"""
    _pruefe([0, 0, 7])

def test_dreimal_fuenf():
    """5, 5, 5: Stand 5, 10, 15"""
    _pruefe([5, 5, 5])
