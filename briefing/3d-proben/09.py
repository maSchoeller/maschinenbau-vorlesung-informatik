from bauteil3d import *
import random
def haus(x, y):
    hoehe = random.randint(2, 12) * 10
    setze(quader(20, 20, hoehe), x, y, 0)
    return hoehe
hoechstes = 0
for r in range(5):
    for s in range(6):
        h = haus(30 * s, 30 * r)
        if h > hoechstes:
            hoechstes = h
print("Höchstes Haus:", hoechstes, "mm")
zeige()
