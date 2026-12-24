from bauteil3d import *

treppe = zylinder(20, 10)
for i in range(1, 6):
    saeule = zylinder(20, 10 + 10 * i)
    neu = verschiebe(saeule, 25 * i)
    treppe = vereinige(treppe, neu)
zeige(treppe)
