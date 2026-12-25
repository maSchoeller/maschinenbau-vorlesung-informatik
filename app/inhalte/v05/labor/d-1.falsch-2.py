from bauteil3d import *

# Fehler: nur fünf Säulen
for i in range(5):
    hoehe = 60 - 10 * i
    setze(zylinder(20, hoehe), 25 * i, 0, 0)
zeige()
