from bauteil3d import *

# Fehler: Schrittweite und Höhe verwechselt, die Sprossen liegen 30 mm auseinander
setze(quader(8, 8, 280), -30, 0, 0)
setze(quader(8, 8, 280), 30, 0, 0)
for z in range(30, 271, 30):
    setze(quader(60, 6, 6), 0, 0, z)
zeige()
