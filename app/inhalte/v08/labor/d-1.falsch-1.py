from bauteil3d import *

# Fehler: verschobenen Schaft nicht gespeichert
def schraube(d, l):
    kopf = zylinder(2 * d, d)
    schaft = zylinder(d, l)
    verschiebe(schaft, 0, 0, d)
    return vereinige(kopf, schaft)

setze(schraube(10, 40), 0, 0, 0)
setze(schraube(6, 25), 40, 0, 0)
zeige()
