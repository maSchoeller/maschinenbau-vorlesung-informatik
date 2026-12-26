from bauteil3d import *
import random

# nur sechs verschiedene Höhen, von 20 bis 120 mm
hoechstes = 0
for reihe in range(5):
    for platz in range(6):
        hoehe = random.randint(1, 6) * 20
        setze(quader(20, 20, hoehe), 30 * platz, 30 * reihe, 0)
        if hoehe > hoechstes:
            hoechstes = hoehe
print(f"Höchstes Haus: {hoechstes} m")
zeige()
