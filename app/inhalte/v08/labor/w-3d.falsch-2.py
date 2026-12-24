from bauteil3d import *

def schraube(d, l):
    kopf = zylinder(20, 10)
    schaft = verschiebe(zylinder(10, 40), 0, 0, 10)
    return vereinige(kopf, schaft)

gross = schraube(10, 40)
klein = verschiebe(schraube(6, 25), 40, 0, 0)
zeige(vereinige(gross, klein))
