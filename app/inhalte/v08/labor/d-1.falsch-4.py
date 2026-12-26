from bauteil3d import *

# Fehler: nur eine Schraube aufgestellt
def schraube(d, l):
    kopf = zylinder(2 * d, d)
    schaft = verschiebe(zylinder(d, l), 0, 0, d)
    return vereinige(kopf, schaft)

setze(schraube(10, 40), 0, 0, 0)
zeige()
