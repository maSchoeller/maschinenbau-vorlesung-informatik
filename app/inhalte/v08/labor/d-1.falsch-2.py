from bauteil3d import *

# Fehler: feste Zahlen statt d und l
def schraube(d, l):
    kopf = zylinder(20, 10)
    schaft = verschiebe(zylinder(10, 40), 0, 0, 10)
    return vereinige(kopf, schaft)

setze(schraube(10, 40), 0, 0, 0)
setze(schraube(6, 25), 40, 0, 0)
zeige()
