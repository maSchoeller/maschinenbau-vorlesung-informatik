from bauteil3d import *

setze(quader(8, 8, 280), -30, 0, 0)
setze(quader(8, 8, 280), 30, 0, 0)
for i in range(7):
    setze(quader(60, 6, 6), 0, 0, 30 + 40 * i)
zeige()
