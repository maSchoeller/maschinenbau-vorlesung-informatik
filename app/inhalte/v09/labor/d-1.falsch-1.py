from bauteil3d import *
import random

# Fehler: nur einmal gewürfelt, alle Häuser gleich hoch
hoehe = random.randint(20, 120)
for reihe in range(5):
    for platz in range(6):
        setze(quader(20, 20, hoehe), 30 * platz, 30 * reihe, 0)
print(f"Höchstes Haus: {hoehe} m")
zeige()
