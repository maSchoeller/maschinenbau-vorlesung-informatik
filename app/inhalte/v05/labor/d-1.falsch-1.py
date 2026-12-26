from bauteil3d import *

# Fehler: um eine Stufe verrechnet, links 70 mm
for i in range(6):
    hoehe = 70 - 10 * i
    setze(zylinder(20, hoehe), 25 * i, 0, 0)
zeige()
