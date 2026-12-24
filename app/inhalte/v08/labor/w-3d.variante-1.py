from bauteil3d import *

def schraube(d, l):
    schaft = verschiebe(zylinder(d, l), 0, 0, d)
    return vereinige(schaft, zylinder(d * 2, d))

gross = schraube(10, 40)
klein = verschiebe(schraube(6, 25), 40, 0, 0)
zeige(vereinige(gross, klein))
