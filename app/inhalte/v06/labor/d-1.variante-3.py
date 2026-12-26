from bauteil3d import *

# mit while statt for
setze(quader(8, 8, 280), -30, 0, 0)
setze(quader(8, 8, 280), 30, 0, 0)
z = 30
while z <= 270:
    setze(quader(60, 6, 6), 0, 0, z)
    z = z + 40
zeige()
