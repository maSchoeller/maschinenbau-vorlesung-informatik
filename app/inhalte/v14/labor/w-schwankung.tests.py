def _pruefe(werte, erwartet):
    if isinstance(globals().get("schwankung"), (int, float)):
        fehler("schwankung ist am Ende eine Zahl, keine Funktion mehr", tipp="Speichere das Ergebnis unter einem anderen Namen als die Funktion.")
    if "schwankung" not in globals() or not callable(schwankung):
        fehler("Funktion schwankung(werte) fehlt", tipp="Steht def schwankung(werte): im Programm?")
    liste = list(werte)
    soll = list(liste)
    ist = schwankung(liste)
    aufruf = "schwankung(%s)" % soll
    if ist is None:
        fehler("%s gibt None statt %s" % (aufruf, erwartet), tipp="Fehlt ein return? print zeigt nur an.")
    if not isinstance(ist, (int, float)):
        fehler("%s gibt %r statt einer Zahl" % (aufruf, ist))
    if liste != soll:
        fehler("Liste verändert: %s statt %s" % (liste, soll), tipp="Die Schwankung liest die Liste nur.")
    if abs(ist - erwartet) >= 1e-9:
        tipp = None
        if ist == max(werte) and len(werte) > 1 and min(werte) != 0:
            tipp = "Das ist der größte Wert. Es fehlt der Unterschied zum kleinsten."
        elif ist == -erwartet and erwartet != 0:
            tipp = "Größter Wert minus kleinster Wert, nicht umgekehrt."
        fehler("%s gibt %s statt %s" % (aufruf, ist, erwartet), tipp=tipp)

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
