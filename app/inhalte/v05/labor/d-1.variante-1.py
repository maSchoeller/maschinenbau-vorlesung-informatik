from bauteil3d import *

hoehe = 60
for i in range(6):
    setze(zylinder(20, hoehe), 25 * i, 0, 0)
    hoehe = hoehe - 10
zeige()
