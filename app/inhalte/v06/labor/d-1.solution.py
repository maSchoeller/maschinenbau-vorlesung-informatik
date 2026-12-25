from bauteil3d import *

setze(quader(8, 8, 280), -30, 0, 0)
setze(quader(8, 8, 280), 30, 0, 0)
for z in range(30, 271, 40):
    setze(quader(60, 6, 6), 0, 0, z)
zeige()
