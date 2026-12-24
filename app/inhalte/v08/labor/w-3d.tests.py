import bauteil3d as _b

def _mass(d, l):
    if not ("schraube" in globals() and callable(schraube)):
        fehler("Funktion schraube(d, l) fehlt", tipp="Steht def schraube(d, l): im Programm?")
    k = schraube(d, l)
    if not (isinstance(k, dict) and "vertices" in k):
        fehler("schraube(%s, %s) gibt keinen Körper zurück" % (d, l), tipp="Steht in der Funktion return vereinige(kopf, schaft)?")
    return k, _b.abmessungen(k)

def _z(x):
    return ("%.1f" % x).rstrip("0").rstrip(".")

def _misst(b):
    return " x ".join(_z(x) for x in b) + " mm"

def _gleich(ist, soll):
    return abs(ist - soll) <= 0.5

def test_gross():
    """schraube(10, 40) misst 20 x 20 x 50 mm: Kopf 20 breit und 10 hoch, Schaft 40 lang darauf"""
    k, b = _mass(10, 40)
    if _gleich(b[0], 80) and _gleich(b[2], 50):
        fehler("%s statt 20 x 20 x 50 mm" % _misst(b), tipp="Der erste Parameter ist der Durchmesser, der zweite die Länge.")
    if _gleich(b[0], 20) and _gleich(b[2], 40):
        fehler("%s statt 20 x 20 x 50 mm" % _misst(b), tipp="Der Schaft steckt im Kopf: Er muss um die Kopfhöhe d nach oben. Speichere, was verschiebe zurückgibt.")
    if _gleich(b[0], 25) and _gleich(b[2], 40):
        fehler("%s statt 20 x 20 x 50 mm" % _misst(b), tipp="Der Schaft ist zur Seite geschoben: verschiebe(…, 0, 0, d).")
    if not (_gleich(b[0], 20) and _gleich(b[1], 20) and _gleich(b[2], 50)):
        fehler("%s statt 20 x 20 x 50 mm" % _misst(b))

def test_mittel():
    """schraube(6, 25) misst 12 x 12 x 31 mm: die Parameter wirken"""
    k, b = _mass(6, 25)
    if not (_gleich(b[0], 12) and _gleich(b[1], 12) and _gleich(b[2], 31)):
        fehler("%s statt 12 x 12 x 31 mm" % _misst(b), tipp="Stehen in der Funktion feste Zahlen statt d und l?")

def test_grenzfall_klein():
    """Grenzfall schraube(4, 10): die kleinste Schraube misst 8 x 8 x 14 mm"""
    k, b = _mass(4, 10)
    if not (_gleich(b[0], 8) and _gleich(b[1], 8) and _gleich(b[2], 14)):
        fehler("%s statt 8 x 8 x 14 mm" % _misst(b))

def test_volumen():
    """Volumen von schraube(10, 40): Kopf und Schaft haben je rund 3133 mm3, zusammen rund 6265 mm3"""
    k, b = _mass(10, 40)
    soll = _b.volumen(_b.zylinder(20, 10)) + _b.volumen(_b.zylinder(10, 40))
    v = _b.volumen(k)
    if abs(v - soll) > 0.01 * soll:
        fehler("%.0f mm3 statt %.0f mm3" % (v, soll), tipp="Ist der Kopf doppelt so breit wie der Schaft und so hoch, wie der Schaft breit ist?")
