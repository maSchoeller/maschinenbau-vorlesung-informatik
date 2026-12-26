from bauteil3d import *

for i in range(6):
    hoehe = 10 + 10 * i
    setze(zylinder(20, hoehe), 25 * i, 0, 0)
zeige()
