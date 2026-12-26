from bauteil3d import *

# Fehler: die Parameter werden nicht benutzt, alle Beine stehen am selben Platz
def bein(x, y):
    setze(zylinder(8, 70), 0, 0, 0)

bein(0, 0)
bein(120, 0)
bein(0, 60)
bein(120, 60)
setze(quader(140, 80, 6), 60, 30, 70)
zeige()
