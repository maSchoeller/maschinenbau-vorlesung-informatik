# Geprüft werden erst der Tisch in 3D, dann die Aufrufe von bein(x, y).
import sys
from bauteil3d import _pruefe_szene, quader, zylinder

def _aufrufe_von_bein():
    anzahl = []
    def spur(frame, ereignis, wert):
        if ereignis == "call" and frame.f_code.co_name == "bein":
            anzahl.append(frame.f_code.co_argcount)
    alt = sys.getprofile()
    sys.setprofile(spur)
    try:
        run_program([])
    finally:
        sys.setprofile(alt)
    return anzahl

def test_tisch():
    """Vier Beine an den richtigen Stellen, darauf die Platte"""
    run_program([])
    soll = [(zylinder(8, 70), x, y, 0) for x in (0, 120) for y in (0, 60)]
    soll.append((quader(140, 80, 6), 60, 30, 70))
    _pruefe_szene(soll, fehler, tipp="Jedes Bein hat seine eigene Stelle. Vergleich sie mit der Liste im Auftrag.")

def test_funktion():
    """Die vier Beine stellt deine Funktion bein(x, y) auf"""
    aufrufe = _aufrufe_von_bein()
    if not aufrufe:
        fehler("bein(x, y) wird nie aufgerufen", tipp="Leg die Funktion mit def an und ruf sie mit Klammern auf.")
    if aufrufe[0] != 2:
        fehler("bein braucht zwei Parameter", tipp="In die Klammer hinter bein gehören die Stelle in x und die in y.")
    if len(aufrufe) != 4:
        fehler("bein wird %d-mal aufgerufen statt 4-mal" % len(aufrufe), tipp="Ein Tisch hat vier Beine, jedes bekommt einen Aufruf.")
