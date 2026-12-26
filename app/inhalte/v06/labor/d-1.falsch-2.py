from bauteil3d import *

# Fehler: beginnt bei 0, unten liegt eine Sprosse auf dem Boden
setze(quader(8, 8, 280), -30, 0, 0)
setze(quader(8, 8, 280), 30, 0, 0)
for z in range(0, 271, 40):
    setze(quader(60, 6, 6), 0, 0, z)
zeige()
