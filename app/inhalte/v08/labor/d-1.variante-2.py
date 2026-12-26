from bauteil3d import *

def schraube(d, l):
    breite = d + d
    teil = vereinige(zylinder(breite, d), verschiebe(zylinder(d, l), 0, 0, d))
    return teil

klein = verschiebe(schraube(6, 25), 40, 0, 0)
beide = vereinige(schraube(10, 40), klein)
zeige(beide)
