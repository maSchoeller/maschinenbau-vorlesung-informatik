def _pruefe(werte, erwartet):
    assert "glatt" in globals() and callable(glatt), "Die Funktion glatt(werte) fehlt. Steht def glatt(werte): im Programm?"
    liste = list(werte)
    soll = list(liste)
    ist = glatt(liste)
    assert ist is not None, "Deine Funktion gibt nichts zurück. print zeigt nur an, return gibt zurück."
    assert isinstance(ist, list), "Die Funktion soll eine Liste zurückgeben. Sie gibt %r zurück." % (ist,)
    assert liste == soll, "Deine Funktion hat die alte Liste verändert: Aus %s wurde %s. Gib eine neue Liste zurück." % (soll, liste)
    hilfe = ""
    if len(ist) == len(erwartet) and ist != erwartet and all(abs(a - b) < 0.005 for a, b in zip(ist, erwartet)):
        hilfe = " Die Werte sollen auf zwei Stellen gerundet sein: round(mittel, 2)."
    elif len(ist) != len(erwartet):
        hilfe = " Die neue Liste hat %s Elemente, erwartet sind %s. Sie ist zwei Elemente kürzer als die alte." % (len(ist), len(erwartet))
    assert ist == erwartet, "glatt(%s) soll %s ergeben. Deine Funktion gibt %s zurück.%s" % (werte, erwartet, ist, hilfe)

def test_vier_werte():
    """glatt([3, 6, 9, 12]) ergibt [6.0, 9.0]"""
    _pruefe([3, 6, 9, 12], [6.0, 9.0])

def test_genau_drei_werte():
    """glatt([4, 4, 4]) ergibt [4.0]"""
    _pruefe([4, 4, 4], [4.0])

def test_grenzfall_zu_kurz():
    """Grenzfall glatt([1, 2]) ergibt []"""
    _pruefe([1, 2], [])

def test_sechs_werte():
    """glatt([2, 8, 5, 1, 9, 3]) ergibt [5.0, 4.67, 5.0, 4.33]"""
    _pruefe([2, 8, 5, 1, 9, 3], [5.0, 4.67, 5.0, 4.33])

def test_fuenf_werte_letzter_aendert():
    """glatt([10, 0, 10, 0, 10]) ergibt [6.67, 3.33, 6.67]"""
    _pruefe([10, 0, 10, 0, 10], [6.67, 3.33, 6.67])
