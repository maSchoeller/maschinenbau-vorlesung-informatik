from bauteil3d import *

# Fehler: die Funktion stellt selbst auf und gibt nichts zurück
def schraube(d, l):
    setze(zylinder(2 * d, d), 0, 0, 0)
    setze(zylinder(d, l), 0, 0, d)

schraube(10, 40)
schraube(6, 25)
zeige()
