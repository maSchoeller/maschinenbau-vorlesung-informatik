from bauteil3d import *

hoehe = 60
treppe = zylinder(20, hoehe)
for i in range(1, 6):
    hoehe = hoehe - 10
    saeule = zylinder(20, hoehe)
    treppe = vereinige(treppe, verschiebe(saeule, 25 * i))
zeige(treppe)
