from bauteil3d import *

# Fehler: nur drei Beine
def bein(x, y):
    setze(zylinder(8, 70), x, y, 0)

bein(0, 0)
bein(120, 0)
bein(0, 60)
setze(quader(140, 80, 6), 60, 30, 70)
zeige()
