# Geprüft werden erst die zwei Schrauben in 3D, dann die Funktion mit anderen Maßen.
import bauteil3d as _b
from bauteil3d import _pruefe_szene, zylinder

def _funktion(d, l):
    if not ("schraube" in globals() and callable(schraube)):
        fehler("Funktion schraube(d, l) fehlt", tipp="Steht def schraube(d, l): im Programm?")
    k = schraube(d, l)
    if not (isinstance(k, dict) and "vertices" in k):
        fehler("schraube(%s, %s) gibt kein Teil zurück" % (d, l), tipp="Die letzte Zeile der Funktion gibt Kopf und Schaft mit return zurück.")
    return k

def _z(x):
    return ("%.1f" % x).rstrip("0").rstrip(".")

def _misst(b):
    return " × ".join(_z(x) for x in b) + " mm"

def _pruefe(d, l, soll):
    k = _funktion(d, l)
    b = _b.abmessungen(k)
    aufruf = "schraube(%s, %s)" % (d, l)
    if not all(abs(a - s) <= 0.5 for a, s in zip(b, soll)):
        fehler("%s misst %s statt %s" % (aufruf, _misst(b), _misst(soll)),
               tipp="Rechnet die Funktion mit d und l? Und sitzt der Schaft mittig auf dem Kopf, nicht in ihm?")
    voll = _b.volumen(zylinder(soll[0], d)) + _b.volumen(zylinder(d, l))
    if abs(_b.volumen(k) - voll) > 0.01 * voll:
        fehler("%s: Kopf oder Schaft hat nicht die richtige Größe" % aufruf, tipp="Vergleich beide Zylinder mit dem Plan.")

def test_szene():
    """Zwei Schrauben stehen nebeneinander"""
    soll = [(zylinder(20, 10), 0, 0, 0), (zylinder(10, 40), 0, 0, 10),
            (zylinder(12, 6), 40, 0, 0), (zylinder(6, 25), 40, 0, 6)]
    _pruefe_szene(soll, fehler, tipp="Jede Schraube besteht aus zwei Zylindern: unten der Kopf, darauf der Schaft.")

def test_klein():
    """schraube(4, 10) misst 8 × 8 × 14 mm"""
    _pruefe(4, 10, (8, 8, 14))

def test_gross():
    """schraube(8, 60) misst 16 × 16 × 68 mm"""
    _pruefe(8, 60, (16, 16, 68))
