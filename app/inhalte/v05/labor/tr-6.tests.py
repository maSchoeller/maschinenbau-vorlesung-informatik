# Geprüft werden Zahl der Verstöße und Summe der Bußgelder (in dieser Reihenfolge), nicht der genaue Satz.

def _pruefe(tempos, anzahl, euro):
    pruefe_ausgabe([len(tempos)] + tempos, zahlen=[anzahl, euro],
                   bei="Bei den Tempos %s" % ", ".join(str(t) for t in tempos),
                   beispiel="Verstöße: %s, Bußgelder: %s Euro" % (anzahl, euro))

def test_gemischt():
    """45, 60, 80: zwei Verstöße, 100 Euro"""
    _pruefe([45, 60, 80], 2, 100)

def test_grenzfall_50_und_70():
    """Grenzfall 50, 70: nur 70 ist ein Verstoß, 30 Euro"""
    _pruefe([50, 70], 1, 30)

def test_knapp_darueber():
    """51, 71: zwei Verstöße, 100 Euro"""
    _pruefe([51, 71], 2, 100)

def test_keiner():
    """40: keine Verstöße, 0 Euro"""
    _pruefe([40], 0, 0)

def test_mehrere_schnelle():
    """90, 90, 50, 30: zwei Verstöße, 140 Euro"""
    _pruefe([90, 90, 50, 30], 2, 140)
