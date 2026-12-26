from bauteil3d import *
import random

# eine Schleife über alle 30 Plätze, mit while
nr = 0
rekord = 20
while nr < 30:
    hoch = random.randint(20, 120)
    x = 30 * (nr % 6)
    y = 30 * (nr // 6)
    setze(quader(20, 20, hoch), x, y, 0)
    if hoch >= rekord:
        rekord = hoch
    nr = nr + 1
print(rekord)
zeige()
