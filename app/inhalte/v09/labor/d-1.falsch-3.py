from bauteil3d import *
import random

# Fehler: gibt das zuletzt gebaute Haus aus
for reihe in range(5):
    for platz in range(6):
        hoehe = random.randint(20, 120)
        setze(quader(20, 20, hoehe), 30 * platz, 30 * reihe, 0)
print(f"Höchstes Haus: {hoehe} m")
zeige()
