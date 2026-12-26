from bauteil3d import *

# von oben nach unten gebaut
setze(quader(8, 8, 280), -30, 0, 0)
setze(quader(8, 8, 280), 30, 0, 0)
for z in range(270, 29, -40):
    setze(quader(60, 6, 6), 0, 0, z)
zeige()
