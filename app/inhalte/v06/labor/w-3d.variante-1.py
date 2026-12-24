from bauteil3d import *
reihe = zylinder(10, 30)
for nummer in range(1, 5):
    reihe = vereinige(reihe, verschiebe(zylinder(10, 30), 25 * nummer))
zeige(reihe)
