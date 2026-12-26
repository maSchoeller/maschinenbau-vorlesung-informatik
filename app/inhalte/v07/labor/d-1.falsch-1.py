from bauteil3d import *

# Fehler: x und y beim Aufruf vertauscht
def bein(x, y):
    setze(zylinder(8, 70), x, y, 0)

bein(0, 0)
bein(0, 120)
bein(60, 0)
bein(60, 120)
setze(quader(140, 80, 6), 60, 30, 70)
zeige()
