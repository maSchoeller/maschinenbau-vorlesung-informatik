def _rufe(werte):
    assert "mittelwert" in globals() and callable(mittelwert), "Die Funktion mittelwert(werte) fehlt. Steht def mittelwert(werte): im Programm?"
    liste = list(werte)
    soll = list(liste)
    ist = mittelwert(liste)
    assert ist is not None, "Deine Funktion gibt nichts zurück. print zeigt nur an, return gibt zurück."
    assert isinstance(ist, (int, float)), "Die Funktion soll eine Zahl zurückgeben. Sie gibt %r zurück." % (ist,)
    assert liste == soll, "Deine Funktion hat die Liste verändert: Aus %s wurde %s. Der Mittelwert soll die Liste nur lesen." % (soll, liste)
    return ist

def _pruefe(werte, erwartet, stellen=None):
    ist = _rufe(werte)
    vergleich = round(ist, stellen) if stellen is not None else ist
    hilfe = ""
    if ist == sum(werte) and len(werte) > 1:
        hilfe = " Das ist die Summe. Hast du durch len(werte) geteilt?"
    elif ist == werte[-1] and len(werte) > 1:
        hilfe = " Das ist der letzte Wert. Hast du alle Werte addiert?"
    assert abs(vergleich - erwartet) < 1e-9, "mittelwert(%s) soll %s ergeben. Deine Funktion gibt %s zurück.%s" % (werte, erwartet, ist, hilfe)

def test_fuenf_werte():
    """mittelwert([2, 1, 3, 2, 4]) ergibt 2.4"""
    _pruefe([2, 1, 3, 2, 4], 2.4)

def test_grenzfall_ein_element():
    """Grenzfall mittelwert([5]) ergibt 5"""
    _pruefe([5], 5)

def test_negative_werte():
    """mittelwert([-2, 2]) ergibt 0"""
    _pruefe([-2, 2], 0)

def test_vier_werte():
    """mittelwert([7, 3, 9, 4]) ergibt 5.75"""
    _pruefe([7, 3, 9, 4], 5.75)

def test_letzter_wert_aendert():
    """mittelwert([3, 1, 4, 1, 5, 2]) ergibt gerundet 2.67"""
    _pruefe([3, 1, 4, 1, 5, 2], 2.67, 2)
