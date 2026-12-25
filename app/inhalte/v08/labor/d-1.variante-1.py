from bauteil3d import *

def schraube(d, l):
    schaft = zylinder(d, l)
    schaft = verschiebe(schaft, 0, 0, d)
    return vereinige(schaft, zylinder(d * 2, d))

gross = schraube(10, 40)
setze(gross, 0, 0, 0)
klein = schraube(6, 25)
setze(klein, 40, 0, 0)
zeige()
