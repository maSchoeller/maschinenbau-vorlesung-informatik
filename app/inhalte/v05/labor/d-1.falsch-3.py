from bauteil3d import *

# Fehler: zeige() fehlt
for i in range(6):
    hoehe = 60 - 10 * i
    setze(zylinder(20, hoehe), 25 * i, 0, 0)
