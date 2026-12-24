# Fehler: Stopp 100 lässt die letzte Säule weg
from bauteil3d import *
reihe = zylinder(10, 30)
for x in range(25, 100, 25):
    reihe = vereinige(reihe, verschiebe(zylinder(10, 30), x))
zeige(reihe)
