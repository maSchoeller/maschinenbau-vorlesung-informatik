def _pruefe(werte, erwartet):
    if "glatt" not in globals() or not callable(glatt):
        fehler("Funktion glatt(werte) fehlt", tipp="Steht def glatt(werte): im Programm?")
    liste = list(werte)
    soll = list(liste)
    ist = glatt(liste)
    aufruf = "glatt(%s)" % soll
    if ist is None:
        fehler("%s gibt None statt %s" % (aufruf, erwartet), tipp="Fehlt ein return? print zeigt nur an.")
    if not isinstance(ist, list):
        fehler("%s gibt %r statt einer Liste" % (aufruf, ist))
    if liste != soll:
        fehler("alte Liste verändert: %s statt %s" % (liste, soll), tipp="Gib eine neue Liste zurück, ändere die alte nicht.")
    if ist != erwartet:
        tipp = None
        if len(ist) == len(erwartet) and all(abs(a - b) < 0.005 for a, b in zip(ist, erwartet)):
            tipp = "Die Werte sollen auf zwei Stellen gerundet sein: round(mittel, 2)."
        elif len(ist) != len(erwartet):
            tipp = "Die neue Liste ist zwei Elemente kürzer als die alte."
        fehler("%s gibt %s statt %s" % (aufruf, ist, erwartet), tipp=tipp)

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
