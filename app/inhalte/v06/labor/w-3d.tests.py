import bauteil3d as _b

# Sollwerte der facettierten Säule (48 Ecken): 2349,46 mm3 je Säule, nicht pi * r * r * l
_SAEULE = _b.volumen(_b.zylinder(10, 30))

def _reihe():
    if not ("reihe" in globals() and isinstance(reihe, dict) and "vertices" in reihe):
        fehler("Variable reihe fehlt", tipp="Steht reihe = zylinder(10, 30) noch im Programm?")
    return reihe

def test_abmessungen():
    """Die Reihe misst 110 x 10 x 30 mm: erste Säule bei x = 0, letzte bei x = 100"""
    b = _b.abmessungen(_reihe())
    if abs(b[0] - 10) <= 0.5:
        fehler("Breite 10.0 mm statt 110 mm", tipp="Es ist nur eine Säule übrig. Wächst reihe in jedem Durchlauf?")
    if abs(b[0] - 85) <= 0.5:
        fehler("Breite %.1f mm statt 110 mm" % b[0], tipp="Es fehlt eine Säule am Ende. Der Stoppwert gehört nicht dazu.")
    if abs(b[0] - 110) > 0.5:
        fehler("Breite %.1f mm statt 110 mm" % b[0])
    if abs(b[1] - 10) > 0.5 or abs(b[2] - 30) > 0.5:
        fehler("Tiefe %.1f und Höhe %.1f mm statt 10 und 30 mm" % (b[1], b[2]))

def test_erste_saeule_bei_null():
    """Die Reihe beginnt mit der Säule bei x = 0 und endet mit der Säule bei x = 100"""
    xs = [p[0] for p in _reihe()["vertices"]]
    if abs(min(xs) + 5) > 0.5:
        fehler("Linke Kante bei x = %.1f mm statt -5 mm" % min(xs), tipp="Die erste Säule steht bei x = 0.")
    if abs(max(xs) - 105) > 0.5:
        fehler("Rechte Kante bei x = %.1f mm statt 105 mm" % max(xs), tipp="Die letzte Säule steht bei x = 100.")

def test_volumen():
    """Fünf Säulen: das Volumen ist das Fünffache einer Säule, rund 11747 mm3"""
    v = _b.volumen(_reihe())
    soll = 5 * _SAEULE
    if abs(v - 6 * _SAEULE) <= 0.01 * soll and max(p[0] for p in _reihe()["vertices"]) < 105.5:
        fehler("%.0f mm3 statt %.0f mm3" % (v, soll), tipp="Zwei Säulen stehen am selben Platz. Die erste steht schon bei 0.")
    if abs(v - soll) > 0.01 * soll:
        fehler("%.0f mm3 statt %.0f mm3" % (v, soll), tipp="Wie viele Säulen stehen in der Reihe?")
