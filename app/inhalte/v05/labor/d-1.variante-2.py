from bauteil3d import *

# gleiche Höhen wie vorher, aber von rechts nach links gestellt
for i in range(1, 7):
    setze(zylinder(20, 10 * i), 150 - 25 * i, 0, 0)
zeige()
