from bauteil3d import *

durchmesser = [20, 26, 21, 14, 19, 20, 29, 20]
x = 0
for d in durchmesser:
    setze(zylinder(d, 50), x, 0, 0)
    x = x + 35
zeige()
