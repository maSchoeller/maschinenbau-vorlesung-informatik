def _pruefe(werte, grenze, erwartet):
    if "anzahl_ueber" not in globals() or not callable(anzahl_ueber):
        fehler("Funktion anzahl_ueber(werte, grenze) fehlt", tipp="Steht def anzahl_ueber(werte, grenze): im Programm?")
    liste = list(werte)
    soll = list(liste)
    ist = anzahl_ueber(liste, grenze)
    aufruf = "anzahl_ueber(%s, %s)" % (soll, grenze)
    if ist is None:
        fehler("%s gibt None statt %s" % (aufruf, erwartet), tipp="Fehlt ein return? print zeigt nur an.")
    if liste != soll:
        fehler("Liste verändert: %s statt %s" % (liste, soll), tipp="Die Funktion liest die Liste nur.")
    if ist != erwartet:
        tipp = None
        if ist == len([w for w in werte if w >= grenze]):
            tipp = "Gleich der Grenze zählt nicht: größer, nicht größer oder gleich."
        fehler("%s gibt %s statt %s" % (aufruf, ist, erwartet), tipp=tipp)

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
