from bauteil3d import *

def bein(stelle_x, stelle_y):
    saeule = zylinder(8, 70)
    setze(saeule, stelle_x, stelle_y, 0)

setze(quader(140, 80, 6), 60, 30, 70)
for i in range(2):
    bein(120 * i, 0)
    bein(120 * i, 60)
zeige()
