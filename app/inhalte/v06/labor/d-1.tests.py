import sys
import bauteil3d
from bauteil3d import _pruefe_szene, quader

def test_leiter():
    """Zwei Holme und sieben Sprossen, die Unterseiten bei 30, 70, 110 und so weiter bis 270 mm"""
    run_program([])
    holme = [(quader(8, 8, 280), x, 0, 0) for x in (-30, 30)]
    sprossen = [(quader(60, 6, 6), 0, 0, 30 + 40 * i) for i in range(7)]
    _pruefe_szene(holme + sprossen, fehler,
                  tipp="Die unterste Sprosse beginnt bei 30 mm, die oberste bei 270 mm, dazwischen liegen immer 40 mm.")

def test_schleife():
    """Die Sprossen entstehen in einer Schleife"""
    # Merkt sich, aus welchen Zeilen setze() aufgerufen wird: zwei Holme und sieben einzelne Sprossen wären neun Zeilen.
    orte = []
    echt = bauteil3d.setze
    def setze(*a, **k):
        orte.append(sys._getframe(1).f_lineno)
        return echt(*a, **k)
    bauteil3d.setze = setze
    try:
        run_program([])
    finally:
        bauteil3d.setze = echt
    if len(orte) <= 2:
        fehler("Es sind noch keine Sprossen da")
    if len(set(orte)) >= 9:
        fehler("Jede Sprosse steht einzeln im Programm", tipp="In einer Schleife genügt eine Zeile mit setze für alle Sprossen.")
