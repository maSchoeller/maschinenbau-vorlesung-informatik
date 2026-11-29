def _pruefe(werte, grenze, erwartet):
    assert "anzahl_ueber" in globals() and callable(anzahl_ueber), "Die Funktion anzahl_ueber(werte, grenze) fehlt. Steht def anzahl_ueber(werte, grenze): im Programm?"
    liste = list(werte)
    soll = list(liste)
    ist = anzahl_ueber(liste, grenze)
    assert ist is not None, "Deine Funktion gibt nichts zurück. print zeigt nur an, return gibt zurück."
    assert liste == soll, "Deine Funktion hat die Liste verändert: Aus %s wurde %s." % (soll, liste)
    hilfe = ""
    if ist == len([w for w in werte if w >= grenze]) and ist != erwartet:
        hilfe = " Gleich der Grenze zählt nicht: Der Vergleich heißt größer, nicht größer oder gleich."
    assert ist == erwartet, "anzahl_ueber(%s, %s) soll %s ergeben. Deine Funktion gibt %s zurück.%s" % (werte, grenze, erwartet, ist, hilfe)

def test_gemischt():
    """anzahl_ueber([3, 8, 5, 9], 5) ergibt 2"""
    _pruefe([3, 8, 5, 9], 5, 2)

def test_keiner_darueber():
    """anzahl_ueber([1, 2], 5) ergibt 0"""
    _pruefe([1, 2], 5, 0)

def test_ein_element():
    """anzahl_ueber([6], 5) ergibt 1"""
    _pruefe([6], 5, 1)

def test_grenzfall_gleich_zaehlt_nicht():
    """Grenzfall anzahl_ueber([5, 5], 5) ergibt 0"""
    _pruefe([5, 5], 5, 0)

def test_letzter_wert_aendert():
    """anzahl_ueber([2, 9, 1, 7], 5) ergibt 2"""
    _pruefe([2, 9, 1, 7], 5, 2)
