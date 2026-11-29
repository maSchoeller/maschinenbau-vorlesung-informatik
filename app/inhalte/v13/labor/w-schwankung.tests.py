def _pruefe(werte, erwartet):
    assert "schwankung" in globals() and callable(schwankung), "Die Funktion schwankung(werte) fehlt. Steht def schwankung(werte): im Programm?"
    liste = list(werte)
    soll = list(liste)
    ist = schwankung(liste)
    assert ist is not None, "Deine Funktion gibt nichts zurück. print zeigt nur an, return gibt zurück."
    assert isinstance(ist, (int, float)), "Die Funktion soll eine Zahl zurückgeben. Sie gibt %r zurück." % (ist,)
    assert liste == soll, "Deine Funktion hat die Liste verändert: Aus %s wurde %s. Die Schwankung soll die Liste nur lesen." % (soll, liste)
    hilfe = ""
    if ist == max(werte) and len(werte) > 1 and min(werte) != 0:
        hilfe = " Das ist der größte Wert. Es fehlt der Unterschied zum kleinsten."
    elif ist == -erwartet and erwartet != 0:
        hilfe = " Das Vorzeichen stimmt nicht: größter Wert minus kleinster Wert."
    assert abs(ist - erwartet) < 1e-9, "schwankung(%s) soll %s ergeben. Deine Funktion gibt %s zurück.%s" % (werte, erwartet, ist, hilfe)

def test_fuenf_werte():
    """schwankung([4, -3, 8, 0, 2]) ergibt 11"""
    _pruefe([4, -3, 8, 0, 2], 11)

def test_grenzfall_ein_element():
    """Grenzfall schwankung([5]) ergibt 0"""
    _pruefe([5], 0)

def test_nur_minuswerte():
    """schwankung([-5, -2, -8]) ergibt 6"""
    _pruefe([-5, -2, -8], 6)

def test_maximum_in_der_mitte():
    """schwankung([3, 9, 1]) ergibt 8"""
    _pruefe([3, 9, 1], 8)
