# Fehler: beginnt bei 0, dort steht schon eine Säule
from bauteil3d import *
reihe = zylinder(10, 30)
for x in range(0, 101, 25):
    reihe = vereinige(reihe, verschiebe(zylinder(10, 30), x))
zeige(reihe)
