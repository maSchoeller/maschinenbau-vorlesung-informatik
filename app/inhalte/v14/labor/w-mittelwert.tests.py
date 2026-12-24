def _rufe(werte):
    if "mittelwert" not in globals() or not callable(mittelwert):
        fehler("Funktion mittelwert(werte) fehlt", tipp="Steht def mittelwert(werte): im Programm?")
    liste = list(werte)
    soll = list(liste)
    ist = mittelwert(liste)
    if ist is None:
        fehler("mittelwert(%s) gibt None" % soll, tipp="Fehlt ein return? print zeigt nur an.")
    if not isinstance(ist, (int, float)):
        fehler("mittelwert(%s) gibt %r statt einer Zahl" % (soll, ist))
    if liste != soll:
        fehler("Liste verändert: %s statt %s" % (liste, soll), tipp="Der Mittelwert liest die Liste nur.")
    return ist

def _pruefe(werte, erwartet, stellen=None):
    ist = _rufe(werte)
    vergleich = round(ist, stellen) if stellen is not None else ist
    if abs(vergleich - erwartet) >= 1e-9:
        tipp = None
        if ist == sum(werte) and len(werte) > 1:
            tipp = "Das ist die Summe. Hast du durch len(werte) geteilt?"
        elif ist == werte[-1] and len(werte) > 1:
            tipp = "Das ist der letzte Wert. Hast du alle Werte addiert?"
        fehler("mittelwert(%s) gibt %s statt %s" % (werte, ist, erwartet), tipp=tipp)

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
