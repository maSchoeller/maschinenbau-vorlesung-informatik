from bauteil3d import *

# Fehler: die zweite Liste fehlt, nur gezählt
durchmesser = [20, 26, 21, 14, 19, 20, 29, 20]
anzahl = 0
x = 0
for d in durchmesser:
    if d >= 19 and d <= 21:
        setze(zylinder(d, 50), x, 0, 0)
        anzahl = anzahl + 1
    else:
        setze(zylinder(d, 50), x, 60, 0)
    x = x + 35
print("Gut:", anzahl, "Ausschuss:", len(durchmesser) - anzahl)
zeige()
