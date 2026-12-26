from bauteil3d import *
import random

# Fehler: das Haus aus der Vorlage steht noch da
setze(quader(20, 20, 60), 0, 0, 0)
hoechstes = 0
for reihe in range(5):
    for platz in range(6):
        hoehe = random.randint(20, 120)
        setze(quader(20, 20, hoehe), 30 * platz, 30 * reihe, 0)
        if hoehe > hoechstes:
            hoechstes = hoehe
print(f"Höchstes Haus: {hoechstes} m")
zeige()
