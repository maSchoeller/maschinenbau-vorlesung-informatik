from bauteil3d import *

# Fehler: Stopp 270 lässt die oberste Sprosse weg
setze(quader(8, 8, 280), -30, 0, 0)
setze(quader(8, 8, 280), 30, 0, 0)
for z in range(30, 270, 40):
    setze(quader(60, 6, 6), 0, 0, z)
zeige()
