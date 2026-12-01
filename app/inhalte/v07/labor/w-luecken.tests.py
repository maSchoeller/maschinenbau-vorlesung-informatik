# Geprüft werden je Runde die Zahlen der Zeile (erst die Runde, dann die Punkte) und dass es keine vierte Runde gibt.
# Die Ausgabe entsteht mitten in der Schleife, deshalb zählt die ganze Ausgabe (bereich="alles").

def _pruefe(punkte):
    for i, p in enumerate(punkte, 1):
        pruefe_ausgabe(punkte, zahlen=[i, p], woerter=["runde"], nicht=["runde 4"], bereich="alles",
                       bei="Bei den Punkten %s" % ", ".join(str(x) for x in punkte),
                       beispiel="Runde %d: %d Punkte" % (i, p))

def test_drei_runden():
    """12, 9, 15: drei Zeilen mit Runde und Punkten"""
    _pruefe([12, 9, 15])

def test_grenzfall_nullen():
    """Grenzfall 0, 0, 7: Runde 3 hat 7 Punkte, der letzte Wert zählt"""
    _pruefe([0, 0, 7])

def test_dreimal_fuenf():
    """5, 5, 5: dreimal 5 Punkte, mit der Nummer der Runde davor"""
    _pruefe([5, 5, 5])
