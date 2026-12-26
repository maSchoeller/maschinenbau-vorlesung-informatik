from bauteil3d import *

# Fehler: Kopf oben statt unten
def schraube(d, l):
    kopf = verschiebe(zylinder(2 * d, d), 0, 0, l)
    schaft = zylinder(d, l)
    return vereinige(kopf, schaft)

setze(schraube(10, 40), 0, 0, 0)
setze(schraube(6, 25), 40, 0, 0)
zeige()
