def _f(x):
    return "%.10g" % x

def _pruefe(bits, soll):
    z = zeilen(run_program([str(b) for b in bits]))
    letzte = z[-1] if z else ""
    w = zahlen(letzte)
    if w and abs(w[-1] - soll) < 0.01:
        return
    tipp = None
    if w and abs(w[-1] - int("".join(str(b) for b in reversed(bits)), 2)) < 0.01:
        tipp = "Das erste Bit hat den größten Stellenwert, das letzte zählt 1."
    fehler("%s statt %s" % (_f(w[-1]), _f(soll)) if w else "Zahl %s fehlt" % _f(soll), ausgabe=letzte, tipp=tipp)

def test_beispiel():
    """Bits 0, 0, 1, 0, 1, 1, 0, 1: zuletzt die Dezimalzahl 45"""
    _pruefe([0, 0, 1, 0, 1, 1, 0, 1], 45)

def test_alle_eins():
    """Achtmal 1: zuletzt 255"""
    _pruefe([1] * 8, 255)

def test_alle_null():
    """Grenzfall achtmal 0: zuletzt 0"""
    _pruefe([0] * 8, 0)

def test_nur_links():
    """Bits 1, 0, 0, 0, 0, 0, 0, 0: zuletzt 128"""
    _pruefe([1, 0, 0, 0, 0, 0, 0, 0], 128)

def test_nur_rechts():
    """Bits 0, 0, 0, 0, 0, 0, 0, 1: zuletzt 1, das letzte Bit zählt mit"""
    _pruefe([0, 0, 0, 0, 0, 0, 0, 1], 1)

def test_zweihundert():
    """Bits 1, 1, 0, 0, 1, 0, 0, 0: zuletzt 200"""
    _pruefe([1, 1, 0, 0, 1, 0, 0, 0], 200)

def test_einhundertsechsundsechzig():
    """Bits 1, 0, 1, 0, 0, 1, 1, 0: zuletzt 166"""
    _pruefe([1, 0, 1, 0, 0, 1, 1, 0], 166)
