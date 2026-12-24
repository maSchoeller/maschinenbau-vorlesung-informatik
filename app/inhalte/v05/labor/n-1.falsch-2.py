from bauteil3d import *

# Fehler: um eine Stufe verrechnet
treppe = zylinder(20, 60)
for i in range(1, 6):
    saeule = zylinder(20, 70 - 10 * i)
    neu = verschiebe(saeule, 25 * i)
    treppe = vereinige(treppe, neu)
zeige(treppe)
