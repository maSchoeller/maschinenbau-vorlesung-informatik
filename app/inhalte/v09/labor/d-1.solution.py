from bauteil3d import *
import random

hoechstes = 0
for reihe in range(5):
    for platz in range(6):
        hoehe = random.randint(20, 120)
        x = 30 * platz
        y = 30 * reihe
        setze(quader(20, 20, hoehe), x, y, 0)
        if hoehe > hoechstes:
            hoechstes = hoehe
print(f"Höchstes Haus: {hoechstes} m")
zeige()
